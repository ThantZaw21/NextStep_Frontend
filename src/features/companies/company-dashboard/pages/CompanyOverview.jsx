import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Users,
  CalendarDays,
  UserRoundCheck,
  Plus,
  MoreHorizontal,
  TrendingUp,
  ArrowUpRight,
  ChevronRight,
  MapPin,
  Clock,
  RefreshCw,
} from "lucide-react";

import axiosClient from "../../../../services/axios";

// API endpoints
const OVERVIEW_ENDPOINT = "/v1/company/overview";
const APPLICANTS_ENDPOINT = "/v1/company/applicants";
const JOBS_ENDPOINT = "/v1/company/jobs";

// Handles both normal Laravel responses and Axios-interceptor responses.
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

  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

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

  if (value === "shortlisted") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (value === "rejected") {
    return "bg-red-50 text-red-600";
  }

  if (value === "interview" || value === "interview_scheduled") {
    return "bg-blue-50 text-blue-700";
  }

  if (value === "reviewed") {
    return "bg-violet-50 text-violet-700";
  }

  return "bg-amber-50 text-amber-700";
};

function StatCard({ title, value, icon: Icon, iconStyle }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${iconStyle}`}>
          <Icon size={24} />
        </div>

        <MoreHorizontal size={21} className="text-gray-400" />
      </div>

      <div className="mt-6">
        <p className="text-sm text-gray-500">{title}</p>
        <h2 className="mt-2 text-3xl font-bold text-gray-900">{value ?? 0}</h2>
      </div>

      <div className="mt-5 flex items-center gap-2 text-sm text-gray-500">
        <TrendingUp size={16} className="text-emerald-600" />
        <span>Updated dashboard data</span>
      </div>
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

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      // Load all dashboard sections together.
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

          // If the endpoint already returns only active jobs,
          // don't remove records that have no status field.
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
    <div className="min-h-screen bg-[#F8F8FC] px-6 py-6 lg:px-10">
      {/* Page Header */}
      <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Company Overview
          </h1>

          <p className="mt-2 text-gray-500">
            Monitor your hiring performance and manage recruitment activities.
          </p>
        </div>

        <button
          onClick={() => navigate("/company/jobs/create")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={20} />
          Post a Job
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-2 font-medium"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-9 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Jobs"
          value={stats.active_jobs}
          icon={BriefcaseBusiness}
          iconStyle="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title="Total Applicants"
          value={stats.total_applicants}
          icon={Users}
          iconStyle="bg-purple-50 text-purple-600"
        />

        <StatCard
          title="Interviews"
          value={stats.scheduled_interviews}
          icon={CalendarDays}
          iconStyle="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Shortlisted"
          value={stats.shortlisted_applicants}
          icon={UserRoundCheck}
          iconStyle="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Dashboard Lists */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Applications */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white xl:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-6">
            <div>
              <h2 className="font-semibold text-gray-900">
                Recent Applications
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Latest candidates applying to your jobs
              </p>
            </div>

            <button
              onClick={() => navigate("/company/applicants")}
              className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all <ArrowUpRight size={16} />
            </button>
          </div>

          {loading ? (
            <div className="flex min-h-[250px] items-center justify-center text-sm text-gray-400">
              Loading applications...
            </div>
          ) : applications.length === 0 ? (
            <div className="flex min-h-[250px] items-center justify-center px-6 text-center text-sm text-gray-400">
              No applications found yet.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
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
                    className="flex flex-col gap-4 px-6 py-5 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-600">
                        {getInitials(applicantName)}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-semibold text-gray-900">
                          {applicantName}
                        </p>

                        <p className="mt-1 truncate text-sm text-gray-500">
                          {jobTitle}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Applied {formatDate(application.applied_at)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${getStatusStyle(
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

        {/* Active Jobs */}
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-6">
            <div>
              <h2 className="font-semibold text-gray-900">Active Jobs</h2>
              <p className="mt-1 text-sm text-gray-400">
                Currently published positions
              </p>
            </div>

            <MoreHorizontal size={21} className="text-gray-400" />
          </div>

          {loading ? (
            <div className="flex min-h-[250px] items-center justify-center text-sm text-gray-400">
              Loading jobs...
            </div>
          ) : jobs.length === 0 ? (
            <div className="flex min-h-[250px] items-center justify-center px-6 text-center text-sm text-gray-400">
              No published jobs found.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {jobs.map((job) => {
                const applicantCount =
                  job.applications_count ??
                  job.applicants_count ??
                  job.applications?.length ??
                  0;

                return (
                  <div
                    key={job.id}
                    className="px-6 py-5 transition hover:bg-gray-50"
                  >
                    <h3 className="font-semibold text-gray-900">
                      {job.title ?? "Untitled job"}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500">
                      {job.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={14} />
                          {job.location}
                        </span>
                      )}

                      {job.job_type?.name && <span>{job.job_type.name}</span>}

                      {job.type && <span>{job.type}</span>}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        <Users size={14} className="mr-1 inline" />
                        {applicantCount} Applicants
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        Published
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <button
            onClick={() => navigate("/company/jobs")}
            className="flex w-full items-center justify-center gap-2 border-t border-gray-100 px-6 py-5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            Manage all jobs
            <ChevronRight size={17} />
          </button>
        </section>
      </div>
    </div>
  );
}
