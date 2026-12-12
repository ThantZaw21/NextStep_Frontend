import { useEffect, useMemo, useState } from "react";
import api from "../../../../services/axios";

import {
  ArrowRight,
  BriefcaseBusiness,
  Bookmark,
  Target,
  FileText,
  MapPin,
  Clock3,
  CheckCircle2,
  Hourglass,
} from "lucide-react";

// Convert API values into readable text.
// Prevents JavaScript objects from appearing as [object Object].
function getDisplayValue(value, fallback = "Not specified") {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (value && typeof value === "object" && !Array.isArray(value)) {
    const possibleValues = [
      value.name,
      value.title,
      value.label,
      value.company_name,
      value.city,
      value.formatted,
      value.description,
    ];

    const result = possibleValues.find(
      (item) => typeof item === "string" || typeof item === "number",
    );

    return result !== undefined ? String(result) : fallback;
  }

  return fallback;
}

// Extract company name from a job or application.
function getCompanyName(item) {
  return getDisplayValue(
    item?.job?.company?.name ||
      item?.company?.name ||
      item?.company_name ||
      item?.job?.company ||
      item?.company,
    "Company",
  );
}

// Extract job title from a job or application.
function getJobTitle(item) {
  return getDisplayValue(
    item?.job?.title || item?.position || item?.job_title || item?.title,
    "Job position",
  );
}

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-[22px] bg-white p-5">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-[#71717A]">{title}</p>

        <div className="rounded-xl bg-[#FFF7ED] p-2.5">
          <Icon size={19} className="text-[#F97316]" />
        </div>
      </div>

      <h3 className="text-3xl font-semibold tracking-tight text-[#18181B]">
        {value}
      </h3>

      <p className="mt-1 text-xs text-[#A1A1AA]">{description}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalizedStatus = getDisplayValue(status, "Submitted")
    .toLowerCase()
    .replaceAll("_", " ");

  const styles = {
    "under review": "bg-blue-50 text-blue-700",
    shortlisted: "bg-orange-50 text-orange-700",
    submitted: "bg-blue-50 text-blue-700",
    accepted: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-600",
  };

  const label = normalizedStatus.replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        styles[normalizedStatus] || "bg-zinc-100 text-zinc-600"
      }`}
    >
      {label}
    </span>
  );
}

function SectionHeading({ title, action, onClick }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-lg font-semibold text-[#18181B]">{title}</h2>

      {action && (
        <button
          onClick={onClick}
          className="flex items-center gap-1 text-sm font-medium text-[#F97316] hover:text-[#EA580C]"
        >
          {action}
          <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[22px] bg-white px-5 py-12 text-center">
      <div className="mb-3 rounded-full bg-[#FFF7ED] p-4">
        <BriefcaseBusiness size={24} className="text-[#F97316]" />
      </div>

      <p className="font-medium text-[#18181B]">{message}</p>

      <p className="mt-1 text-sm text-[#A1A1AA]">
        Your activity will appear here.
      </p>
    </div>
  );
}

export default function Overview({
  user = { name: "Thant" },
  jobs = [],
  savedJobs = [],
  loadingSavedJobs = false,
  onNavigate = () => {},
  onSaveJob = () => {},
  onApplyJob = () => {},
}) {
  const [applications, setApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(true);

  // Fetch the logged-in user's applications from Laravel.
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get("/v1/applications/my-applications");

        // Axios interceptor returns the Laravel response body directly.
        const applicationData = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.applications)
            ? response.applications
            : [];

        setApplications(applicationData);
      } catch (error) {
        console.error("Failed to fetch applications:", error);
        setApplications([]);
      } finally {
        setLoadingApplications(false);
      }
    };

    fetchApplications();
  }, []);

  // Normalize saved jobs into a Set of actual job IDs.
  const savedJobIds = useMemo(() => {
    if (savedJobs instanceof Set) {
      return new Set(
        [...savedJobs]
          .map(Number)
          .filter((id) => Number.isFinite(id) && id > 0),
      );
    }

    if (!Array.isArray(savedJobs)) {
      return new Set();
    }

    return new Set(
      savedJobs
        .map((saved) => {
          if (typeof saved === "number" || typeof saved === "string") {
            return Number(saved);
          }

          return Number(saved?.job_id ?? saved?.job?.id ?? saved?.id);
        })
        .filter((id) => Number.isFinite(id) && id > 0),
    );
  }, [savedJobs]);

  // Normalize application statuses before calculating statistics.
  const getStatus = (status) =>
    getDisplayValue(status, "submitted").toLowerCase().replaceAll("_", " ");

  const shortlistedCount = applications.filter(
    (application) => getStatus(application.status) === "shortlisted",
  ).length;

  const submittedCount = applications.filter((application) =>
    ["submitted", "under review"].includes(getStatus(application.status)),
  ).length;

  const savedCount = savedJobIds.size;

  // Get the three most recent applications.
  const recentApplications = [...applications]
    .sort(
      (a, b) =>
        new Date(b.applied_at || b.created_at || 0) -
        new Date(a.applied_at || a.created_at || 0),
    )
    .slice(0, 3);

  // Get the three highest-matching recommended jobs.
  const recommendedJobs = (Array.isArray(jobs) ? [...jobs] : [])
    .sort((a, b) => Number(b.match || 0) - Number(a.match || 0))
    .slice(0, 3);

  return (
    <div className="space-y-7">
      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#18181B] sm:text-[36px]">
            Hi, {user?.name?.split(" ")[0] || "there"}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#71717A] sm:text-base">
            Track your applications, discover opportunities, and take the next
            step in your career.
          </p>
        </div>

        <button
          onClick={() => onNavigate("browse")}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#333333]"
        >
          Find jobs
          <ArrowRight size={16} />
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Applications"
          value={loadingApplications ? "..." : applications.length}
          description="Total jobs applied"
          icon={FileText}
        />

        <StatCard
          title="Saved Jobs"
          value={loadingSavedJobs ? "..." : savedCount}
          description="Jobs saved for later"
          icon={Bookmark}
        />

        <StatCard
          title="Shortlisted"
          value={loadingApplications ? "..." : shortlistedCount}
          description="Applications shortlisted"
          icon={CheckCircle2}
        />

        <StatCard
          title="Applications in Progress"
          value={loadingApplications ? "..." : submittedCount}
          description="Awaiting employer response"
          icon={Hourglass}
        />
      </section>

      {/* Recent Applications */}
      <section>
        <SectionHeading
          title="Recent Applications"
          action="View all"
          onClick={() => onNavigate("applications")}
        />

        {loadingApplications ? (
          <div className="rounded-[22px] bg-white px-5 py-12 text-center text-sm text-[#71717A]">
            Loading applications...
          </div>
        ) : recentApplications.length > 0 ? (
          <div className="overflow-hidden rounded-[22px] bg-white">
            {recentApplications.map((application, index) => {
              const company = getCompanyName(application);
              const position = getJobTitle(application);

              const appliedDate =
                application.applied_at ||
                application.created_at ||
                application.date;

              return (
                <div
                  key={application.id}
                  className={`flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center ${
                    index !== recentApplications.length - 1
                      ? "border-b border-[#F0F0F0]"
                      : ""
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] font-semibold text-[#F97316]">
                      {company.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-[#18181B]">
                        {position}
                      </h3>

                      <p className="mt-1 text-sm text-[#71717A]">{company}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <span className="text-xs text-[#A1A1AA]">
                      {appliedDate
                        ? new Date(appliedDate).toLocaleDateString()
                        : "Recently applied"}
                    </span>

                    <StatusBadge status={application.status} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState message="No applications yet" />
        )}
      </section>

      {/* Recommended Jobs */}
      <section>
        <SectionHeading
          title="Recommended Jobs"
          action="Explore jobs"
          onClick={() => onNavigate("browse")}
        />

        {recommendedJobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {recommendedJobs.map((job) => {
              const jobId = Number(job.id);
              const isSaved = savedJobIds.has(jobId);

              const company = getCompanyName(job);
              const position = getJobTitle(job);

              const location = getDisplayValue(
                job.location,
                "Location not specified",
              );

              const employmentType = getDisplayValue(
                job.type || job.employment_type,
                "Full-time",
              );

              const salary = getDisplayValue(job.salary, "Negotiable");

              const match = Number(job.match);

              return (
                <div
                  key={job.id}
                  className="rounded-[22px] bg-white p-5 transition hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] text-lg font-semibold text-[#F97316]">
                        {company.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#18181B]">
                          {position}
                        </h3>

                        <p className="mt-1 truncate text-sm text-[#71717A]">
                          {company}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onSaveJob(jobId)}
                      title={isSaved ? "Remove saved job" : "Save job"}
                      className={`rounded-full p-2 transition ${
                        isSaved
                          ? "bg-[#FFF7ED] text-[#F97316]"
                          : "bg-[#F4F4F5] text-[#71717A] hover:text-[#F97316]"
                      }`}
                    >
                      <Bookmark
                        size={17}
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#71717A]">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {location}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock3 size={14} />
                      {employmentType}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F0F0F0] pt-4">
                    <div>
                      <p className="text-sm font-medium text-[#18181B]">
                        {salary}
                      </p>

                      {Number.isFinite(match) && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#F97316]">
                          <Target size={13} />
                          {match}% match
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => onApplyJob(job)}
                      className="rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#333333]"
                    >
                      View job
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState message="No recommendations available" />
        )}
      </section>
    </div>
  );
}
