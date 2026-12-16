import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Users,
  CalendarDays,
  UserRoundCheck,
  Plus,
  ArrowUpRight,
  ChevronRight,
  MapPin,
  RefreshCw,
} from "lucide-react";

import axiosClient from "../../../../services/axios";

// API endpoints
const OVERVIEW_ENDPOINT = "/v1/company/overview";
const APPLICANTS_ENDPOINT = "/v1/company/applicants";
const JOBS_ENDPOINT = "/v1/company/jobs";

// Handles normal Laravel responses and Axios-interceptor responses.
const getResponseData = (response) => {
  let result = response?.data ?? response;

  if (result?.success !== undefined && result?.data !== undefined) {
    result = result.data;
  } else if (result?.data !== undefined) {
    result = result.data;
  }

  return result;
};

// Supports Laravel paginated resources and normal resource collections.
const getList = (response) => {
  const result = getResponseData(response);

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.items)) return result.items;

  return [];
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getInitials = (name) => {
  if (!name) return "NA";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const getStatusLabel = (status) => {
  if (!status) return "Pending";

  return String(status)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getStatusStyle = (status) => {
  const value = String(status || "").toLowerCase();

  if (["hired", "shortlisted", "accepted"].includes(value)) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (["rejected", "withdrawn", "cancelled"].includes(value)) {
    return "border-red-200 bg-red-50 text-red-700";
  }

  if (["interview", "interview_scheduled"].includes(value)) {
    return "border-blue-200 bg-blue-50 text-blue-700";
  }

  if (value === "reviewed") {
    return "border-violet-200 bg-violet-50 text-violet-700";
  }

  return "border-amber-200 bg-amber-50 text-amber-700";
};

// Statistics card
function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="group rounded-2xl border border-[#E4E4E7] bg-white p-5 transition-all duration-200 hover:border-[#D4D4D8] hover:shadow-[0_5px_20px_rgba(0,0,0,0.035)] sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#71717A]">{title}</p>

          <h2 className="mt-3 text-[32px] font-semibold leading-none tracking-tight text-[#18181B] tabular-nums">
            {value ?? 0}
          </h2>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] transition-colors group-hover:bg-[#F4F4F5]">
          <Icon size={21} strokeWidth={1.7} />
        </div>
      </div>

      <div className="mt-5 border-t border-[#F0F0F1] pt-3">
        <p className="text-xs text-[#A1A1AA]">{description}</p>
      </div>
    </div>
  );
}

// Section heading
function SectionHeading({ title, description, action }) {
  return (
    <div className="flex flex-col justify-between gap-3 border-b border-[#F0F0F1] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
      <div>
        <h2 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
          {title}
        </h2>

        <p className="mt-1 text-xs text-[#A1A1AA]">{description}</p>
      </div>

      {action}
    </div>
  );
}

// Loading placeholder
function LoadingState({ label }) {
  return (
    <div className="flex min-h-[250px] items-center justify-center gap-3 text-sm text-[#A1A1AA]">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#E4E4E7] border-t-[#18181B]" />
      {label}
    </div>
  );
}

// Empty state
function EmptyState({ title, description }) {
  return (
    <div className="flex min-h-[250px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] text-[#A1A1AA]">
        <BriefcaseBusiness size={21} strokeWidth={1.6} />
      </div>

      <p className="mt-4 text-sm font-semibold text-[#3F3F46]">{title}</p>

      <p className="mt-1 max-w-[260px] text-xs leading-5 text-[#A1A1AA]">
        {description}
      </p>
    </div>
  );
}

export default function CompanyOverview() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    active_jobs: 0,
    total_applicants: 0,
    scheduled_interviews: 0,
    shortlisted_applicants: 0,
  });

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard information.
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        axiosClient.get(OVERVIEW_ENDPOINT),
        axiosClient.get(APPLICANTS_ENDPOINT),
        axiosClient.get(JOBS_ENDPOINT),
      ]);

      // 1. Dashboard statistics
      if (results[0].status === "fulfilled") {
        const overview = getResponseData(results[0].value);

        setStats((previous) => ({
          ...previous,
          ...(overview?.stats ?? {}),
        }));
      }

      // 2. Recent applications
      if (results[1].status === "fulfilled") {
        const applicantList = getList(results[1].value);
        setApplications(applicantList.slice(0, 5));
      } else {
        console.error(
          "Failed to load company applications:",
          results[1].reason,
        );

        setApplications([]);
      }

      // 3. Active jobs
      if (results[2].status === "fulfilled") {
        const jobList = getList(results[2].value);

        // Only show published/active jobs.
        const activeJobs = jobList.filter((job) => {
          const status =
            job?.status?.value ?? job?.status ?? job?.job_status?.value;

          // Keep records without a status field.
          return !status || String(status).toLowerCase() === "published";
        });

        setJobs(activeJobs.slice(0, 5));
      } else {
        console.error("Failed to load company jobs:", results[2].reason);
        setJobs([]);
      }

      // Show an error only if every request failed.
      if (results.every((result) => result.status === "rejected")) {
        setError("Unable to load dashboard data. Please try again.");
      }
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError("Unable to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-zinc-400">
            <span>Workspace</span>
            <ChevronRight size={13} className="text-zinc-300" />
            <span className="text-zinc-600">Overview</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-[27px]">
              Company Overview
            </h1>

            <p className="text-sm text-zinc-500">
              Monitor hiring performance and manage recruitment activities.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
            title="Refresh dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/company/jobs/create")}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#18181B] px-4 text-sm font-semibold text-white transition hover:bg-[#27272A] active:scale-[0.98]"
          >
            <Plus size={16} />
            Post a Job
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center">
          <span>{error}</span>

          <button
            type="button"
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-2 font-semibold hover:text-red-800"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-[14px] font-semibold text-[#18181B]">
              Recruitment Summary
            </h2>

            <p className="mt-1 text-xs text-[#A1A1AA]">Overview statistics</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Active Jobs"
            value={stats.active_jobs}
            icon={BriefcaseBusiness}
            description="Currently active job postings"
          />

          <StatCard
            title="Total Applicants"
            value={stats.total_applicants}
            icon={Users}
            description="Applications received"
          />

          <StatCard
            title="Scheduled Interviews"
            value={stats.scheduled_interviews}
            icon={CalendarDays}
            description="Interviews arranged"
          />

          <StatCard
            title="Shortlisted"
            value={stats.shortlisted_applicants}
            icon={UserRoundCheck}
            description="Candidates shortlisted"
          />
        </div>
      </section>

      {/* DASHBOARD CONTENT */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-5">
        {/* RECENT APPLICATIONS */}
        <section className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white xl:col-span-3">
          <SectionHeading
            title="Recent Applications"
            description="The latest candidates applying to your jobs"
            action={
              <button
                type="button"
                onClick={() => navigate("/company/applicants")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] transition hover:text-[#18181B]"
              >
                View all
                <ArrowUpRight size={15} />
              </button>
            }
          />

          {loading ? (
            <div className="divide-y divide-zinc-100">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="flex animate-pulse items-center gap-4 px-5 py-5 sm:px-6"
                >
                  {/* Candidate Avatar */}
                  <div className="h-11 w-11 shrink-0 rounded-full bg-zinc-200" />

                  {/* Candidate Information */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-4 w-36 max-w-full rounded bg-zinc-200" />
                    <div className="h-3 w-48 max-w-full rounded bg-zinc-100" />
                  </div>

                  {/* Job Title */}
                  <div className="hidden w-32 space-y-2 md:block">
                    <div className="h-3 w-16 rounded bg-zinc-100" />
                    <div className="h-4 w-28 rounded bg-zinc-200" />
                  </div>

                  {/* Status */}
                  <div className="hidden w-20 md:block">
                    <div className="h-6 w-16 rounded-full bg-zinc-200" />
                  </div>

                  {/* Date */}
                  <div className="hidden w-24 lg:block">
                    <div className="h-3 w-20 rounded bg-zinc-100" />
                  </div>

                  {/* Action */}
                  <div className="h-8 w-8 shrink-0 rounded-lg bg-zinc-100" />
                </div>
              ))}
            </div>
          ) : applications.length === 0 ? (
            <EmptyState
              title="No applications yet"
              description="New candidate applications will appear here when someone applies to your jobs."
            />
          ) : (
            <div className="divide-y divide-[#F0F0F1]">
              {applications.map((application) => {
                const applicantName =
                  application?.user?.name ??
                  application?.applicant?.name ??
                  "Unknown applicant";

                const jobTitle =
                  application?.job?.title ??
                  application?.job_title ??
                  "Job title unavailable";

                const status =
                  application?.status?.value ??
                  application?.status?.label ??
                  application?.status ??
                  "pending";

                return (
                  <div
                    key={application.id}
                    className="flex flex-col justify-between gap-4 px-5 py-6 transition-colors hover:bg-[#FAFAFA] sm:flex-row sm:items-center sm:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      {/* APPLICANT AVATAR */}
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#F4F4F5] text-[13px] font-semibold text-[#52525B]">
                        {getInitials(applicantName)}
                      </div>

                      {/* APPLICANT INFORMATION */}
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#18181B]">
                          {applicantName}
                        </p>

                        <p className="mt-1 truncate text-[12px] text-[#71717A]">
                          {jobTitle}
                        </p>

                        <p className="mt-1.5 text-[11px] text-[#A1A1AA]">
                          Applied {formatDate(application.applied_at)}
                        </p>
                      </div>
                    </div>

                    {/* APPLICATION STATUS */}
                    <span
                      className={`w-fit shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${getStatusStyle(
                        status,
                      )}`}
                    >
                      {getStatusLabel(status)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ACTIVE JOBS */}
        <section className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white xl:col-span-2">
          <SectionHeading
            title="Active Jobs"
            description="Your currently published positions"
          />

          {loading ? (
            <div className="divide-y divide-zinc-100">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="flex animate-pulse items-center gap-4 px-5 py-5 sm:px-6"
                >
                  {/* Company Logo */}
                  <div className="h-12 w-12 shrink-0 rounded-xl bg-zinc-200" />

                  {/* Job Information */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-4 w-40 max-w-full rounded bg-zinc-200" />
                    <div className="h-3 w-52 max-w-full rounded bg-zinc-100" />
                    <div className="flex flex-wrap gap-2 pt-1">
                      <div className="h-5 w-20 rounded-md bg-zinc-100" />
                      <div className="h-5 w-24 rounded-md bg-zinc-100" />
                    </div>
                  </div>

                  {/* Applications */}
                  <div className="hidden w-20 space-y-2 md:block">
                    <div className="h-3 w-16 rounded bg-zinc-100" />
                    <div className="h-4 w-10 rounded bg-zinc-200" />
                  </div>

                  {/* Status */}
                  <div className="hidden w-20 md:block">
                    <div className="h-6 w-16 rounded-full bg-zinc-200" />
                  </div>

                  {/* Date */}
                  <div className="hidden w-24 space-y-2 lg:block">
                    <div className="h-3 w-14 rounded bg-zinc-100" />
                    <div className="h-3 w-20 rounded bg-zinc-200" />
                  </div>

                  {/* Action */}
                  <div className="h-8 w-8 shrink-0 rounded-lg bg-zinc-100" />
                </div>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <EmptyState
              title="No published jobs"
              description="Your published job postings will appear here."
            />
          ) : (
            <div className="divide-y divide-[#F0F0F1]">
              {jobs.map((job) => {
                const applicantCount =
                  job.applications_count ??
                  job.applicants_count ??
                  job.applications?.length ??
                  0;

                return (
                  <div
                    key={job.id}
                    className="px-5 py-6 transition-colors hover:bg-[#FAFAFA] sm:px-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="min-w-0 text-[13px] font-semibold leading-5 text-[#18181B]">
                        {job.title ?? "Untitled job"}
                      </h3>

                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Published
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-[#71717A]">
                      {job.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} />
                          {job.location}
                        </span>
                      )}

                      {job.job_type?.name && (
                        <span className="rounded-md border border-[#E4E4E7] px-2 py-1">
                          {job.job_type.name}
                        </span>
                      )}

                      {job.type && (
                        <span className="rounded-md border border-[#E4E4E7] px-2 py-1">
                          {job.type}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#F0F0F1] pt-3">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-[#71717A]">
                        <Users size={14} />
                        <span className="font-semibold text-[#3F3F46]">
                          {applicantCount}
                        </span>
                        Applicants
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* MANAGE JOBS */}
          <button
            type="button"
            onClick={() => navigate("/company/jobs")}
            className="flex w-full items-center justify-center gap-2 border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-4 text-[12px] font-semibold text-[#52525B] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            Manage all jobs
            <ChevronRight size={15} />
          </button>
        </section>
      </div>
    </div>
  );
}
