import { useEffect, useMemo, useState } from "react";
import {
  Search,
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Clock3,
  Plus,
  Trash2,
  Pencil,
  Building2,
  MapPin,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  X,
  Eye,
  Banknote,
  Clock,
  Globe,
  FileText,
  GraduationCap as EducationIcon,
} from "lucide-react";
import axiosClient from "../../../../services/axios";
import { getAuthUser } from "../../../../services/api/authStorage";

const BRAND = "#1936B8";
const BRAND_HOVER = "#142B91";

const statusStyles = {
  published: "border border-emerald-200 bg-emerald-50 text-emerald-700",
  draft: "border border-zinc-200 bg-zinc-100 text-zinc-600",
  paused: "border border-amber-200 bg-amber-50 text-amber-700",
  closed: "border border-red-200 bg-red-50 text-red-700",
};

const COMPANY_ROLES = {
  OWNER: 5,
  RECRUITER: 6,
};

const getCompanyRole = (company) => {
  const role =
    typeof company.role === "string"
      ? company.role
      : (company.role?.name ??
        company.pivot?.role?.name ??
        company.pivot?.role_name);

  if (role) return String(role).toLowerCase();

  const roleId = Number(company.role_id ?? company.pivot?.role_id);

  if (roleId === COMPANY_ROLES.OWNER) return "owner";
  if (roleId === COMPANY_ROLES.RECRUITER) return "recruiter";

  return "";
};

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatSalary = (job) => {
  if (job.payment_min == null && job.payment_max == null) {
    return "Salary not specified";
  }

  const currency = job.currency || "MMK";
  const minimum = Number(job.payment_min || 0).toLocaleString();
  const maximum = Number(job.payment_max || 0).toLocaleString();

  if (job.payment_min != null && job.payment_max != null) {
    return `${minimum} - ${maximum} ${currency}`;
  }

  return `${job.payment_min != null ? minimum : maximum} ${currency}`;
};

const getValue = (value) => {
  if (value == null || value === "") return null;

  if (typeof value === "object") {
    if (Array.isArray(value)) {
      return value
        .map((item) =>
          typeof item === "object"
            ? item.name || item.label || item.title || ""
            : item,
        )
        .filter(Boolean)
        .join(", ");
    }

    return value.label || value.name || value.value || null;
  }

  return String(value);
};

const DetailSection = ({ title, content }) => {
  if (!content) return null;

  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold text-[#18181B]">{title}</h3>

      <div className="whitespace-pre-line text-sm leading-7 text-[#52525B]">
        {content}
      </div>
    </section>
  );
};

const DetailItem = ({ icon: Icon, label, value }) => {
  if (!value) return null;

  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5]">
        <Icon size={17} className="text-[#52525B]" />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-[#71717A]">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-[#18181B]">
          {value}
        </p>
      </div>
    </div>
  );
};

export default function ManageJobPosts({ onCreateJob, onEditJob }) {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("job");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  // Selected job for the full-details modal.
  const [selectedJob, setSelectedJob] = useState(null);

  const authData = getAuthUser();
  const user = authData?.user ?? authData?.data?.user ?? authData;

  const companies = Array.isArray(user?.companies) ? user.companies : [];

  const isOwner = companies.some(
    (company) => getCompanyRole(company) === "owner",
  );

  const fetchJobs = async (currentPage = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosClient.get("/v1/company/jobs", {
        params: { page: currentPage },
      });

      const paginator = response?.data ?? response;

      setJobs(Array.isArray(paginator?.data) ? paginator.data : []);
      setPagination(paginator || null);
    } catch (err) {
      setError(err.message || "Unable to load job postings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(page);
  }, [page]);

  // Close the details modal using the Escape key.
  useEffect(() => {
    if (!selectedJob) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedJob(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [selectedJob]);

  const isInternship = (job) =>
    job.job_type?.value?.toLowerCase() === "internship";

  const regularJobs = useMemo(
    () => jobs.filter((job) => !isInternship(job)),
    [jobs],
  );

  const internships = useMemo(() => jobs.filter(isInternship), [jobs]);

  const currentPostings = activeTab === "job" ? regularJobs : internships;

  const filteredPostings = useMemo(() => {
    return currentPostings.filter((job) => {
      const term = search.trim().toLowerCase();
      const matchesSearch = job.title?.toLowerCase().includes(term);

      const status = job.status?.value?.toLowerCase() || "";
      const matchesStatus = statusFilter === "all" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [currentPostings, search, statusFilter]);

  const totalJobs = pagination?.total ?? jobs.length;

  const publishedJobs = jobs.filter(
    (job) => job.status?.value?.toLowerCase() === "published",
  ).length;

  const draftJobs = jobs.filter(
    (job) => job.status?.value?.toLowerCase() === "draft",
  ).length;

  const closedJobs = jobs.filter(
    (job) => job.status?.value?.toLowerCase() === "closed",
  ).length;

  const stats = [
    {
      label: "Total job posts",
      value: totalJobs,
      icon: BriefcaseBusiness,
    },
    { label: "Published", value: publishedJobs, icon: Users },
    { label: "Drafts", value: draftJobs, icon: Clock3 },
    { label: "Closed", value: closedJobs, icon: BriefcaseBusiness },
  ];

  const handleDelete = async (jobId) => {
    if (!isOwner || deletingId !== null) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this job posting?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(jobId);
      setError("");

      await axiosClient.delete(`/v1/company/jobs/${jobId}`);

      if (selectedJob?.id === jobId) {
        setSelectedJob(null);
      }

      await fetchJobs(page);
    } catch (err) {
      setError(err.message || "Unable to delete this job posting.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (job) => {
    setSelectedJob(null);
    onEditJob?.(job);
  };

  const changeTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
    setStatusFilter("all");
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
  };

  const hasFilters = search !== "" || statusFilter !== "all";
  const isJobTab = activeTab === "job";

  return (
    <section className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#71717A]">
            Recruiter workspace
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#18181B]">
            Manage job posts
          </h1>

          <p className="mt-1 text-sm text-[#71717A]">
            Manage and track your company's job opportunities.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateJob}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#181818] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#142B91] focus:outline-none focus:ring-4 focus:ring-[#1936B8]/10"
        >
          <Plus size={18} />
          Create job post
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E4E4E7] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#71717A]">{stat.label}</p>
                <Icon size={19} className="text-[#71717A]" />
              </div>

              <p className="mt-3 text-2xl font-semibold text-[#18181B]">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main Posting Container */}
      <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
        {/* Tabs */}
        <div className="border-b border-[#E4E4E7] px-5 pt-4 sm:px-6">
          <div className="flex gap-7">
            <button
              type="button"
              onClick={() => changeTab("job")}
              className={`relative flex items-center gap-2.5 pb-4 text-sm font-semibold transition ${
                isJobTab
                  ? "text-[#1936B8]"
                  : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              <BriefcaseBusiness size={17} />
              Jobs
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isJobTab
                    ? "bg-[#1936B8]/10 text-[#1936B8]"
                    : "bg-[#F4F4F5] text-[#71717A]"
                }`}
              >
                {regularJobs.length}
              </span>
              {isJobTab && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#1936B8]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => changeTab("internship")}
              className={`relative flex items-center gap-2.5 pb-4 text-sm font-semibold transition ${
                !isJobTab
                  ? "text-[#1936B8]"
                  : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              <GraduationCap size={18} />
              Internships
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  !isJobTab
                    ? "bg-[#1936B8]/10 text-[#1936B8]"
                    : "bg-[#F4F4F5] text-[#71717A]"
                }`}
              >
                {internships.length}
              </span>
              {!isJobTab && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#1936B8]" />
              )}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="border-b border-[#E4E4E7] px-5 py-6 sm:px-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#18181B]">
                {isJobTab ? "Job Postings" : "Internship Postings"}
              </h2>

              <p className="mt-1 text-sm text-[#71717A]">
                {isJobTab
                  ? "Manage your regular employment opportunities."
                  : "Manage your student internship opportunities."}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative sm:w-52">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Search ${isJobTab ? "jobs" : "internships"}...`}
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-9 text-sm text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#52525B]"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-10 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#52525B] outline-none transition hover:border-[#D4D4D8] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10"
              >
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="paused">Paused</option>
                <option value="closed">Closed</option>
              </select>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-[#1936B8] transition hover:text-[#142B91]"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#F0F0F1] pt-4 text-xs text-[#71717A]">
            <span>
              Showing{" "}
              <strong className="text-[#18181B]">
                {filteredPostings.length}
              </strong>{" "}
              of{" "}
              <strong className="text-[#18181B]">
                {currentPostings.length}
              </strong>{" "}
              {isJobTab ? "jobs" : "internships"}
            </span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mx-5 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => fetchJobs(page)}
              className="font-semibold hover:underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading and Posting List */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#71717A]">
            <LoaderCircle size={19} className="animate-spin text-[#1936B8]" />
            Loading job postings...
          </div>
        ) : (
          <>
            {filteredPostings.length > 0 ? (
              <div className="space-y-3 bg-[#FAFAFA] p-4 sm:p-5">
                {filteredPostings.map((job) => {
                  const status = job.status?.value?.toLowerCase() || "unknown";
                  const statusLabel = job.status?.label || "Unknown";

                  return (
                    <article
                      key={job.id}
                      className="group rounded-xl border border-[#E4E4E7] bg-white p-5 transition-all duration-200 hover:border-[#C7D2FE] hover:shadow-[0_4px_16px_rgba(24,24,27,0.04)] sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-base font-semibold tracking-tight text-[#18181B] transition-colors group-hover:text-[#1936B8]">
                              {job.title}
                            </h3>

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                statusStyles[status] ||
                                "border border-zinc-200 bg-zinc-100 text-zinc-600"
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {statusLabel}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#71717A]">
                            <span className="font-medium text-[#52525B]">
                              {job.category?.name || "Uncategorized"}
                            </span>

                            <span className="flex items-center gap-1.5">
                              <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                                <Building2
                                  size={14}
                                  className="text-[#A1A1AA]"
                                />

                                {job.company?.logo_url && (
                                  <img
                                    src={job.company.logo_url}
                                    alt={`${job.company?.name || "Company"} logo`}
                                    className="absolute inset-0 h-full w-full rounded-md bg-white object-contain"
                                    onError={(event) =>
                                      event.currentTarget.remove()
                                    }
                                  />
                                )}
                              </span>

                              {job.company?.name || "Company not specified"}
                            </span>

                            <span className="flex items-center gap-1.5">
                              <BriefcaseBusiness
                                size={14}
                                className="text-[#A1A1AA]"
                              />
                              {isJobTab
                                ? job.employment_type?.label || "Not specified"
                                : job.job_type?.label || "Internship"}
                            </span>

                            <span className="flex items-center gap-1.5">
                              <MapPin size={14} className="text-[#A1A1AA]" />
                              {job.location || "Location not specified"}
                            </span>

                            <span className="flex items-center gap-1.5">
                              <CalendarDays
                                size={14}
                                className="text-[#A1A1AA]"
                              />
                              {formatDate(job.created_at)}
                            </span>
                          </div>

                          {!isJobTab && (
                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#71717A]">
                              {job.internship_duration && (
                                <span>Duration: {job.internship_duration}</span>
                              )}

                              {job.student_eligibility && (
                                <span>
                                  Eligibility: {job.student_eligibility}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Update and Delete Actions */}
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(job)}
                            title="Update posting"
                            aria-label={`Edit ${job.title}`}
                            className="rounded-lg p-2 text-[#71717A] transition hover:bg-[#1936B8]/5 hover:text-[#1936B8]"
                          >
                            <Pencil size={18} />
                          </button>

                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => handleDelete(job.id)}
                              disabled={deletingId === job.id}
                              title="Delete posting"
                              aria-label={`Delete ${job.title}`}
                              className="rounded-lg p-2 text-[#A1A1AA] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingId === job.id ? (
                                <LoaderCircle
                                  size={18}
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 size={18} />
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-end justify-between gap-5 border-t border-[#F0F0F1] pt-5">
                        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                          <div>
                            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                              Salary range
                            </p>

                            <p className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                              {formatSalary(job)}
                            </p>
                          </div>

                          <div>
                            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                              Workplace
                            </p>

                            <span className="inline-flex rounded-md bg-[#F4F4F5] px-2.5 py-1 text-xs font-medium text-[#52525B]">
                              {job.work_type?.label || "Not specified"}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex items-center gap-2.5 rounded-lg border border-[#E4E4E7] px-3.5 py-2.5">
                            <Users size={17} className="text-[#71717A]" />

                            <span className="text-sm font-semibold text-[#18181B]">
                              {job.applications_count ?? 0}
                            </span>

                            <span className="text-xs text-[#71717A]">
                              Applicants
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedJob(job)}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#1936B8] px-3.5 py-2.5 text-xs font-semibold text-[#1936B8] transition hover:bg-[#1936B8] hover:text-white"
                          >
                            <Eye size={15} />
                            View Details
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5]">
                  {isJobTab ? (
                    <BriefcaseBusiness size={24} className="text-[#71717A]" />
                  ) : (
                    <GraduationCap size={25} className="text-[#71717A]" />
                  )}
                </div>

                <h3 className="mt-4 text-sm font-semibold text-[#18181B]">
                  {hasFilters
                    ? `No matching ${isJobTab ? "jobs" : "internships"} found`
                    : `No ${isJobTab ? "job" : "internship"} postings yet`}
                </h3>

                <p className="mt-1 max-w-sm text-sm text-[#71717A]">
                  {hasFilters
                    ? "Try changing your search or filters."
                    : `Your company has not created any ${isJobTab ? "job" : "internship"} postings yet.`}
                </p>

                {!hasFilters && (
                  <button
                    type="button"
                    onClick={onCreateJob}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#1936B8] transition hover:text-[#142B91]"
                  >
                    <Plus size={16} />
                    Create your first posting
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {/* Pagination */}
        {!loading && pagination && pagination.last_page > 1 && (
          <div className="flex flex-col gap-3 border-t border-[#E4E4E7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-[#71717A]">
              Showing{" "}
              <span className="font-semibold text-[#18181B]">
                {pagination.from || 0}–{pagination.to || 0}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#18181B]">
                {pagination.total}
              </span>{" "}
              job posts
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.prev_page_url}
                onClick={() => setPage((current) => current - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#52525B] transition hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="px-2 text-xs font-medium text-[#52525B]">
                Page {pagination.current_page} of {pagination.last_page}
              </span>

              <button
                type="button"
                disabled={!pagination.next_page_url}
                onClick={() => setPage((current) => current + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#52525B] transition hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[#E4E4E7] pt-4">
        <p className="text-[11px] text-[#A1A1AA]">Recruiter workspace</p>

        <p className="text-[11px] text-[#A1A1AA]">
          {regularJobs.length} Jobs · {internships.length} Internships
        </p>
      </div>

      {/* Full Job Details Modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-[2px] sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedJob(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-details-title"
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] px-5 py-5 sm:px-7">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#1936B8]/10 px-2.5 py-1 text-[10px] font-semibold text-[#1936B8]">
                    {selectedJob.job_type?.label ||
                      (isInternship(selectedJob) ? "Internship" : "Job")}
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      statusStyles[selectedJob.status?.value?.toLowerCase()] ||
                      "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {selectedJob.status?.label || "Unknown"}
                  </span>
                </div>

                <h2
                  id="job-details-title"
                  className="text-xl font-semibold tracking-tight text-[#18181B]"
                >
                  {selectedJob.title}
                </h2>

                <p className="mt-1 text-sm text-[#71717A]">
                  {selectedJob.company?.name || "Company not specified"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                aria-label="Close job details"
                className="shrink-0 rounded-lg p-2 text-[#71717A] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto px-5 py-6 sm:px-7">
              {/* Job Overview */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <DetailItem
                  icon={Building2}
                  label="Company"
                  value={selectedJob.company?.name}
                />

                <DetailItem
                  icon={MapPin}
                  label="Location"
                  value={getValue(selectedJob.location)}
                />

                <DetailItem
                  icon={BriefcaseBusiness}
                  label="Employment type"
                  value={getValue(selectedJob.employment_type)}
                />

                <DetailItem
                  icon={Globe}
                  label="Workplace"
                  value={getValue(selectedJob.work_type)}
                />

                <DetailItem
                  icon={Banknote}
                  label="Salary range"
                  value={formatSalary(selectedJob)}
                />

                <DetailItem
                  icon={Users}
                  label="Applicants"
                  value={String(selectedJob.applications_count ?? 0)}
                />

                <DetailItem
                  icon={CalendarDays}
                  label="Posted date"
                  value={formatDate(selectedJob.created_at)}
                />

                <DetailItem
                  icon={CalendarDays}
                  label="Application deadline"
                  value={formatDate(
                    selectedJob.application_deadline ||
                      selectedJob.deadline ||
                      selectedJob.closing_date,
                  )}
                />

                <DetailItem
                  icon={Clock}
                  label="Experience level"
                  value={getValue(
                    selectedJob.experience_level || selectedJob.experience,
                  )}
                />

                <DetailItem
                  icon={EducationIcon}
                  label="Education"
                  value={getValue(
                    selectedJob.education_level || selectedJob.education,
                  )}
                />

                {isInternship(selectedJob) && (
                  <>
                    <DetailItem
                      icon={Clock}
                      label="Internship duration"
                      value={selectedJob.internship_duration}
                    />

                    <DetailItem
                      icon={GraduationCap}
                      label="Student eligibility"
                      value={selectedJob.student_eligibility}
                    />
                  </>
                )}
              </div>

              <div className="my-6 border-t border-[#E4E4E7]" />

              {/* Job Description */}
              <div className="space-y-6">
                <DetailSection
                  title="Job Description"
                  content={getValue(
                    selectedJob.description || selectedJob.job_description,
                  )}
                />

                <DetailSection
                  title="Responsibilities"
                  content={getValue(
                    selectedJob.responsibilities ||
                      selectedJob.job_responsibilities,
                  )}
                />

                <DetailSection
                  title="Requirements"
                  content={getValue(
                    selectedJob.job_requirements || selectedJob.requirements,
                  )}
                />

                <DetailSection
                  title="Qualifications"
                  content={getValue(
                    selectedJob.qualifications ||
                      selectedJob.job_qualifications,
                  )}
                />

                <DetailSection
                  title="Required Skills"
                  content={getValue(
                    selectedJob.skills || selectedJob.required_skills,
                  )}
                />

                <DetailSection
                  title="Benefits"
                  content={getValue(
                    selectedJob.benefits || selectedJob.job_benefits,
                  )}
                />

                <DetailSection
                  title="Additional Information"
                  content={getValue(
                    selectedJob.additional_information ||
                      selectedJob.other_information,
                  )}
                />

                {!selectedJob.description &&
                  !selectedJob.job_description &&
                  !selectedJob.responsibilities &&
                  !selectedJob.job_responsibilities &&
                  !selectedJob.job_requirements &&
                  !selectedJob.requirements &&
                  !selectedJob.qualifications &&
                  !selectedJob.job_qualifications &&
                  !selectedJob.skills &&
                  !selectedJob.required_skills &&
                  !selectedJob.benefits &&
                  !selectedJob.job_benefits &&
                  !selectedJob.additional_information &&
                  !selectedJob.other_information && (
                    <div className="rounded-xl border border-dashed border-[#E4E4E7] bg-[#FAFAFA] px-4 py-8 text-center">
                      <FileText size={25} className="mx-auto text-[#A1A1AA]" />
                      <p className="mt-3 text-sm font-medium text-[#52525B]">
                        No additional job description available.
                      </p>
                      <p className="mt-1 text-xs text-[#A1A1AA]">
                        The API response does not contain further details for
                        this posting.
                      </p>
                    </div>
                  )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-4 sm:px-7">
              <p className="text-xs text-[#71717A]">
                Job Post ID: #{selectedJob.id}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-medium text-[#52525B] transition hover:bg-[#F4F4F5]"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={() => handleEdit(selectedJob)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1936B8] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#142B91]"
                >
                  <Pencil size={15} />
                  Edit Posting
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
