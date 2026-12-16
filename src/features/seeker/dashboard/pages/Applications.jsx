import { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Building2,
  Eye,
  X,
  Search,
  Clock,
  FileText,
  ArrowUpRight,
  Globe,
  GraduationCap,
  Banknote,
  Users,
  LoaderCircle,
  ExternalLink,
} from "lucide-react";
import axiosClient from "../../../../services/axios";

const BRAND = "#1936B8";

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);

  // Fetch authenticated user's applications.
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axiosClient.get(
          "/v1/applications/my-applications",
        );

        setApplications(
          Array.isArray(response.data)
            ? response.data
            : response.data.data || [],
        );
      } catch (error) {
        console.error("Failed to fetch applications:", error);
        setError("Unable to load your applications. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  // Generate filters from actual application statuses.
  const filters = useMemo(() => {
    const statuses = [
      ...new Set(
        applications
          .map((application) => application.status?.label)
          .filter(Boolean),
      ),
    ];

    return ["All", ...statuses];
  }, [applications]);

  // Filter applications by status and search keyword.
  const filteredApplications = applications.filter((application) => {
    const jobTitle = application.job?.title || "";
    const company =
      application.job?.company?.name ||
      application.job?.company?.company_name ||
      "";

    const matchesFilter =
      filter === "All" || application.status?.label === filter;

    const matchesSearch =
      jobTitle.toLowerCase().includes(search.toLowerCase()) ||
      company.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const totalCount = applications.length;

  const interviewCount = applications.filter(
    (application) => normalizeStatus(application.status?.value) === "interview",
  ).length;

  const rejectedCount = applications.filter(
    (application) => normalizeStatus(application.status?.value) === "rejected",
  ).length;

  const inProgressCount = applications.filter((application) => {
    const status = normalizeStatus(application.status?.value);

    return !["accepted", "rejected", "withdrawn"].includes(status);
  }).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#18181B]">
              My Applications
            </h1>

            <span className="rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-xs font-semibold text-[#52525B]">
              {totalCount}
            </span>
          </div>

          <p className="mt-1 text-sm text-[#71717A]">
            Track and manage your job applications.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 shadow-sm">
          <FileText size={18} className="text-[#1936B8]" />
          <span className="text-sm font-semibold text-[#18181B]">
            {totalCount} applications
          </span>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total applications"
          count={totalCount}
          icon={<FileText size={19} />}
          color="blue"
        />

        <SummaryCard
          title="In progress"
          count={inProgressCount}
          icon={<Clock size={19} />}
          color="amber"
        />

        <SummaryCard
          title="Interviews"
          count={interviewCount}
          icon={<BriefcaseBusiness size={19} />}
          color="violet"
        />

        <SummaryCard
          title="Rejected"
          count={rejectedCount}
          icon={<X size={19} />}
          color="red"
        />
      </div>

      {/* Application List */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#18181B]">
              Application history
            </h2>

            <p className="mt-1 text-sm text-[#71717A]">
              Review your application progress.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full lg:max-w-[280px]">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs or companies..."
              className="w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] py-2.5 pl-10 pr-4 text-sm text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] focus:border-[#1936B8] focus:bg-white focus:ring-4 focus:ring-[#1936B8]/10"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-5 flex gap-2 overflow-x-auto border-b border-[#F4F4F5] pb-4">
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                filter === item
                  ? "border-[#1936B8] bg-[#1936B8] text-white shadow-sm"
                  : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#1936B8]/40 hover:bg-[#1936B8]/[0.04] hover:text-[#1936B8]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center">
            <LoaderCircle
              size={30}
              className="mx-auto animate-spin text-[#1936B8]"
            />

            <p className="mt-4 text-sm text-[#71717A]">
              Loading your applications...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
              <X size={19} />
            </div>

            <p className="mt-3 text-sm font-medium text-red-700">{error}</p>
          </div>
        )}

        {/* Application Cards */}
        {!loading && !error && (
          <div className="space-y-4">
            {filteredApplications.map((application) => (
              <ApplicationCard
                key={application.id}
                application={application}
                onView={() => setSelectedApplication(application)}
              />
            ))}

            {filteredApplications.length === 0 && (
              <div className="py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#A1A1AA]">
                  <Search size={24} />
                </div>

                <h3 className="mt-4 font-semibold text-[#18181B]">
                  {applications.length === 0
                    ? "No applications yet"
                    : "No applications found"}
                </h3>

                <p className="mt-2 text-sm text-[#71717A]">
                  {applications.length === 0
                    ? "Your submitted job applications will appear here."
                    : "Try another search or filter."}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full Job and Application Details */}
      {selectedApplication && (
        <ApplicationDetails
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
        />
      )}
    </div>
  );
}

/* Summary Card */
function SummaryCard({ title, count, icon, color }) {
  const styles = {
    blue: {
      icon: "bg-[#1936B8]/[0.07] text-[#1936B8]",
      accent: "bg-[#1936B8]",
    },
    amber: {
      icon: "bg-amber-50 text-amber-700",
      accent: "bg-amber-500",
    },
    violet: {
      icon: "bg-violet-50 text-violet-700",
      accent: "bg-violet-500",
    },
    red: {
      icon: "bg-red-50 text-red-600",
      accent: "bg-red-500",
    },
  };

  const style = styles[color];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#71717A]">{title}</p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-[#18181B]">
            {count}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${style.icon}`}>{icon}</div>
      </div>

      <div className={`absolute bottom-0 left-0 h-1 w-full ${style.accent}`} />
    </div>
  );
}

/* Normalize status values from the API. */
function normalizeStatus(status) {
  return String(status || "")
    .trim()
    .toLowerCase()
    .replaceAll("_", " ");
}

/* Status Styles */
function getStatusStyle(status) {
  const styles = {
    submitted: "border-blue-200 bg-blue-50 text-blue-800",
    "under review": "border-amber-200 bg-amber-50 text-amber-800",
    interview: "border-violet-200 bg-violet-50 text-violet-800",
    accepted: "border-emerald-200 bg-emerald-50 text-emerald-800",
    rejected: "border-red-200 bg-red-50 text-red-700",
    withdrawn: "border-zinc-200 bg-zinc-100 text-zinc-600",
    hired: "border-emerald-200 bg-emerald-50 text-emerald-800",
  };

  return (
    styles[normalizeStatus(status)] ||
    "border-[#E4E4E7] bg-[#F4F4F5] text-[#52525B]"
  );
}

/* Application Card */
function ApplicationCard({ application, onView }) {
  const job = application.job;
  const company = job?.company;

  const companyName = company?.name || company?.company_name || "Company";

  const appliedDate = formatDate(application.applied_at);

  const employmentType =
    getFieldName(job?.employment_type) || getFieldName(job?.job_type);

  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 transition duration-200 hover:border-[#1936B8]/30 hover:shadow-md sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-4">
          <CompanyAvatar company={company} name={companyName} />

          <div className="min-w-0">
            <h3 className="font-semibold text-[#18181B]">
              {job?.title || "Untitled position"}
            </h3>

            <p className="mt-1 text-sm text-[#71717A]">{companyName}</p>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#71717A]">
              {job?.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} />
                  {job.location}
                </span>
              )}

              {employmentType && (
                <span className="flex items-center gap-1.5">
                  <BriefcaseBusiness size={14} />
                  {employmentType}
                </span>
              )}
            </div>
          </div>
        </div>

        <span
          className={`w-fit shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
            application.status?.value,
          )}`}
        >
          {application.status?.label || "Unknown"}
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-[#F4F4F5] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm text-[#71717A]">
          <CalendarDays size={16} />
          Applied on {appliedDate}
        </p>

        <button
          onClick={onView}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-sm font-semibold text-[#18181B] transition hover:border-[#1936B8]/40 hover:bg-[#1936B8]/[0.04] hover:text-[#1936B8]"
        >
          <Eye size={16} />
          View details
          <ArrowUpRight size={15} />
        </button>
      </div>
    </div>
  );
}

/* Full Job and Application Details Modal */
function ApplicationDetails({ application, onClose }) {
  const [jobDetails, setJobDetails] = useState(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [jobError, setJobError] = useState(null);

  // Fetch the complete job post when the modal opens.
  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoadingJob(true);
        setJobError(null);

        const response = await axiosClient.get(
          `/v1/jobs/${application.job_id}`,
        );

        // Support common Laravel API response structures.
        const payload = response.data;

        const fullJob =
          payload?.data?.job || payload?.data || payload?.job || payload;

        setJobDetails(fullJob);
      } catch (error) {
        console.error("Failed to fetch full job details:", error);

        setJobError(
          "Unable to load the complete job details. Showing the available information instead.",
        );
      } finally {
        setLoadingJob(false);
      }
    };

    fetchJobDetails();
  }, [application.job_id]);

  // Use the full job response when available.
  const job = jobDetails || application.job || {};
  const company = job.company || application.job?.company || {};

  const companyName = company.name || company.company_name || "Company";

  const status = normalizeStatus(application.status?.value);

  const salary = getSalary(job);

  const employmentType =
    getFieldName(job.employment_type) || getFieldName(job.job_type);

  const workType = getFieldName(job.work_type);
  const experience = getFieldName(job.experience_level);

  const deadline = formatDate(job.application_deadline || job.deadline);

  const vacancies = job.vacancies ?? job.number_of_vacancies;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/20 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-start justify-between border-b border-[#E4E4E7] px-5 py-5 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1936B8]">
              Job and application details
            </p>

            <h2 className="mt-2 text-xl font-bold tracking-tight text-[#18181B] sm:text-2xl">
              {job.title || application.job?.title || "Job details"}
            </h2>

            <p className="mt-1 text-sm text-[#71717A]">{companyName}</p>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl border border-transparent p-2 text-[#71717A] transition hover:border-[#E4E4E7] hover:bg-[#F4F4F5] hover:text-[#18181B]"
            aria-label="Close details"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-7">
          {/* Job Loading */}
          {loadingJob && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#1936B8]/15 bg-[#1936B8]/[0.04] p-4">
              <LoaderCircle size={20} className="animate-spin text-[#1936B8]" />

              <p className="text-sm text-[#1936B8]">
                Loading complete job information...
              </p>
            </div>
          )}

          {/* Job Fetch Error */}
          {!loadingJob && jobError && (
            <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-800">{jobError}</p>
            </div>
          )}

          <div className="space-y-7">
            {/* Application Status */}
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-[#18181B]">
                    Application status
                  </h3>

                  <p className="mt-1 text-xs text-[#71717A]">
                    Current progress of your application
                  </p>
                </div>

                <span
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                    status,
                  )}`}
                >
                  {application.status?.label || "Unknown"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E4E4E7] bg-white p-4 sm:grid-cols-2">
                <InfoItem
                  icon={<FileText size={17} />}
                  label="Application reference"
                  value={application.application_reference}
                />

                <InfoItem
                  icon={<CalendarDays size={17} />}
                  label="Applied date"
                  value={formatDate(application.applied_at)}
                />
              </div>
            </section>

            {/* Job Overview */}
            <section>
              <SectionHeading
                title="Job overview"
                description="Important information about this position."
              />

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E4E4E7] bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
                <InfoItem
                  icon={<Building2 size={17} />}
                  label="Company"
                  value={companyName}
                />

                <InfoItem
                  icon={<MapPin size={17} />}
                  label="Location"
                  value={job.location}
                />

                <InfoItem
                  icon={<BriefcaseBusiness size={17} />}
                  label="Employment type"
                  value={employmentType}
                />

                <InfoItem
                  icon={<Globe size={17} />}
                  label="Work type"
                  value={workType}
                />

                <InfoItem
                  icon={<GraduationCap size={17} />}
                  label="Experience level"
                  value={experience}
                />

                <InfoItem
                  icon={<Banknote size={17} />}
                  label="Salary"
                  value={salary}
                />

                <InfoItem
                  icon={<CalendarDays size={17} />}
                  label="Application deadline"
                  value={deadline}
                />

                <InfoItem
                  icon={<Users size={17} />}
                  label="Vacancies"
                  value={vacancies}
                />
              </div>
            </section>

            {/* Job Description */}
            <ContentSection title="Job description" content={job.description} />

            {/* Responsibilities */}
            <ContentSection
              title="Responsibilities"
              content={job.responsibilities}
            />

            {/* Qualifications */}
            <ContentSection
              title="Requirements and Qualifications"
              content={job.qualifications}
            />

            {/* Skills */}
            <ContentSection title="Required skills" content={job.skills} list />

            {/* Company Information */}
            {(company.name ||
              company.company_name ||
              company.description ||
              company.industry ||
              company.website ||
              company.location) && (
              <section>
                <SectionHeading
                  title="About the company"
                  description="Company information provided with the job post."
                />

                <div className="rounded-xl border border-[#E4E4E7] bg-white p-5">
                  <div className="flex items-center gap-3">
                    <CompanyAvatar company={company} name={companyName} />

                    <div>
                      <h4 className="font-semibold text-[#18181B]">
                        {companyName}
                      </h4>

                      {company.industry && (
                        <p className="mt-1 text-xs text-[#71717A]">
                          {getFieldName(company.industry)}
                        </p>
                      )}
                    </div>
                  </div>

                  {company.description && (
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#52525B]">
                      {company.description}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-[#71717A]">
                    {company.location && (
                      <span className="flex items-center gap-2">
                        <MapPin size={15} />
                        {company.location}
                      </span>
                    )}

                    {company.size && (
                      <span className="flex items-center gap-2">
                        <Users size={15} />
                        {getFieldName(company.size)}
                      </span>
                    )}

                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 font-medium text-[#1936B8] transition hover:underline"
                      >
                        <ExternalLink size={15} />
                        Company website
                      </a>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Submitted Application */}
            <section>
              <SectionHeading
                title="Your submitted application"
                description="The information and documents you submitted."
              />

              {/* Cover Letter */}
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-4">
                <h4 className="text-sm font-semibold text-[#18181B]">
                  Cover letter
                </h4>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#52525B]">
                  {application.cover_letter || "No cover letter was provided."}
                </p>
              </div>

              {/* Resume */}
              <div className="mt-3 rounded-xl border border-[#E4E4E7] bg-white p-4">
                <h4 className="mb-3 text-sm font-semibold text-[#18181B]">
                  Submitted resume
                </h4>

                {application.resume ? (
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1936B8]/[0.07] text-[#1936B8]">
                      <FileText size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#18181B]">
                        {application.resume.file_name}
                      </p>

                      <p className="mt-1 text-xs text-[#71717A]">
                        Attached to this application
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#71717A]">No resume attached.</p>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:px-7">
          <button
            onClick={onClose}
            className="w-full rounded-xl bg-[#1936B8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#142B91] focus:outline-none focus:ring-4 focus:ring-[#1936B8]/15"
          >
            Close details
          </button>
        </div>
      </div>
    </div>
  );
}

/* Company Logo */
function getCompanyLogo(company) {
  const image =
    company?.logo_url ||
    company?.logo ||
    company?.profile_photo_url ||
    company?.profile_image_url ||
    company?.image_url ||
    company?.image?.url;

  if (typeof image === "string") return image;

  return image?.url || null;
}

/* Company Avatar */
function CompanyAvatar({ company, name }) {
  const logo = getCompanyLogo(company);

  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#18181B] text-white">
      <Building2 size={22} />

      {logo && (
        <img
          src={logo}
          alt={`${name} logo`}
          className="absolute inset-0 h-full w-full rounded-xl bg-white object-contain"
          onError={(event) => event.currentTarget.remove()}
        />
      )}
    </div>
  );
}

/* Section Heading */
function SectionHeading({ title, description }) {
  return (
    <div className="mb-3">
      <h3 className="font-semibold text-[#18181B]">{title}</h3>

      {description && (
        <p className="mt-1 text-xs text-[#71717A]">{description}</p>
      )}
    </div>
  );
}

/* Information Item */
function InfoItem({ icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="mt-0.5 shrink-0 text-[#1936B8]">{icon}</div>

      <div className="min-w-0">
        <p className="text-xs text-[#71717A]">{label}</p>

        <p className="mt-1 break-words text-sm font-semibold text-[#18181B]">
          {value === null || value === undefined || value === ""
            ? "Not specified"
            : value}
        </p>
      </div>
    </div>
  );
}

/* Job Content Section */
function ContentSection({ title, content, list = false }) {
  if (content === null || content === undefined || content === "") {
    return null;
  }

  const items = Array.isArray(content)
    ? content
    : typeof content === "string" && list
      ? content.split(/\r?\n/).filter(Boolean)
      : null;

  return (
    <section>
      <SectionHeading title={title} />

      <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
        {items ? (
          <ul className="space-y-2">
            {items.map((item, index) => {
              const text =
                typeof item === "string"
                  ? item
                  : item.name || item.label || item.title || "";

              return text ? (
                <li
                  key={item.id || index}
                  className="flex items-start gap-3 text-sm leading-6 text-[#52525B]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1936B8]" />
                  {text}
                </li>
              ) : null;
            })}
          </ul>
        ) : (
          <p className="whitespace-pre-wrap text-sm leading-7 text-[#52525B]">
            {typeof content === "string" ? content : JSON.stringify(content)}
          </p>
        )}
      </div>
    </section>
  );
}

/* Helpers */
function getFieldName(value) {
  if (!value) return null;

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return value.name || value.label || value.value || null;
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getSalary(job) {
  const salary = job.salary;

  if (!salary) {
    return null;
  }

  const minimum = salary.minimum;
  const maximum = salary.maximum;
  const currency = salary.currency || "";
  const period = salary.period || "";

  const formatAmount = (amount) => Number(amount).toLocaleString("en-US");

  let amount = "";

  if (minimum != null && maximum != null) {
    amount = `${formatAmount(minimum)} - ${formatAmount(maximum)}`;
  } else if (minimum != null) {
    amount = `From ${formatAmount(minimum)}`;
  } else if (maximum != null) {
    amount = `Up to ${formatAmount(maximum)}`;
  } else {
    return null;
  }

  return [currency, amount, period].filter(Boolean).join(" ");
}
