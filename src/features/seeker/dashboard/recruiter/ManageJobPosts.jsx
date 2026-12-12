import { useEffect, useMemo, useState } from "react";
import {
  Search,
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Clock3,
  Plus,
  Trash2,
  MapPin,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  X,
} from "lucide-react";
import axiosClient from "../../../../services/axios";

const statusStyles = {
  published: "bg-emerald-50 text-emerald-700",
  draft: "bg-gray-100 text-gray-600",
  paused: "bg-amber-50 text-amber-700",
  closed: "bg-rose-50 text-rose-700",
};

export default function ManageJobPosts({ onCreateJob }) {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("job");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  // Retrieve the authenticated company's job postings.
  const fetchJobs = async (currentPage = 1) => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosClient.get("/v1/company/jobs", {
        params: { page: currentPage },
      });

      // Support both direct paginator and wrapped API responses.
      const paginator = response?.data ?? response;

      setJobs(paginator?.data || []);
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

  // Determine whether a posting is an internship.
  // This follows the job_type.value structure from the API.
  const isInternship = (job) => {
    return job.job_type?.value === "internship";
  };

  // Separate regular jobs and internships.
  const regularJobs = useMemo(
    () => jobs.filter((job) => !isInternship(job)),
    [jobs],
  );

  const internships = useMemo(
    () => jobs.filter((job) => isInternship(job)),
    [jobs],
  );

  // Select the current tab's postings.
  const currentPostings = activeTab === "job" ? regularJobs : internships;

  // Apply search and status filters to the selected tab.
  const filteredPostings = useMemo(() => {
    return currentPostings.filter((job) => {
      const term = search.trim().toLowerCase();

      const matchesSearch = job.title?.toLowerCase().includes(term);

      const status = job.status?.value?.toLowerCase() || "";

      const matchesStatus = statusFilter === "all" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [currentPostings, search, statusFilter]);

  // Summary metrics.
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
    {
      label: "Published",
      value: publishedJobs,
      icon: Users,
    },
    {
      label: "Drafts",
      value: draftJobs,
      icon: Clock3,
    },
    {
      label: "Closed",
      value: closedJobs,
      icon: BriefcaseBusiness,
    },
  ];

  // Format the job creation date.
  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Format the salary range.
  const formatSalary = (job) => {
    if (job.payment_min == null && job.payment_max == null) {
      return "Salary not specified";
    }

    if (!job.payment_min && !job.payment_max) {
      return "Salary not specified";
    }

    const currency = job.currency || "MMK";

    const minimum = Number(job.payment_min || 0).toLocaleString();
    const maximum = Number(job.payment_max || 0).toLocaleString();

    if (job.payment_min && job.payment_max) {
      return `${minimum} - ${maximum} ${currency}`;
    }

    return `${job.payment_min ? minimum : maximum} ${currency}`;
  };

  // Delete a job posting.
  const handleDelete = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job posting?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(jobId);
      setError("");

      await axiosClient.delete(`/v1/company/jobs/${jobId}`);

      // Reload the current page after deletion.
      await fetchJobs(page);
    } catch (err) {
      setError(err.message || "Unable to delete this job posting.");
    } finally {
      setDeletingId(null);
    }
  };

  // Change tabs and reset search and status filters.
  const changeTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
    setStatusFilter("all");
  };

  // Clear search and filters.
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
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100"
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
                  ? "text-[#2563EB]"
                  : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              <BriefcaseBusiness size={17} />
              Jobs
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isJobTab
                    ? "bg-blue-50 text-[#2563EB]"
                    : "bg-[#F4F4F5] text-[#71717A]"
                }`}
              >
                {regularJobs.length}
              </span>
              {isJobTab && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#2563EB]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => changeTab("internship")}
              className={`relative flex items-center gap-2.5 pb-4 text-sm font-semibold transition ${
                !isJobTab
                  ? "text-emerald-600"
                  : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              <GraduationCap size={18} />
              Internships
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  !isJobTab
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-[#F4F4F5] text-[#71717A]"
                }`}
              >
                {internships.length}
              </span>
              {!isJobTab && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-emerald-500" />
              )}
            </button>
          </div>
        </div>

        {/* Current Tab Heading and Filters */}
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
              {/* Search */}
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
                  className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-9 text-sm text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10"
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

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-10 rounded-lg border border-[#E4E4E7] bg-white px-3 text-sm text-[#52525B] outline-none transition hover:border-[#D4D4D8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10"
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
                  className="text-xs font-semibold text-[#2563EB] transition hover:text-blue-700"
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
          <div className="mx-5 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:mx-6">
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

        {/* Loading State */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#71717A]">
            <LoaderCircle size={19} className="animate-spin text-[#2563EB]" />
            Loading job postings...
          </div>
        ) : (
          <>
            {/* Posting List */}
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
                      {/* Posting Header */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-base font-semibold tracking-tight text-[#18181B] transition-colors group-hover:text-[#2563EB]">
                              {job.title}
                            </h3>

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                statusStyles[status] ||
                                "bg-gray-100 text-gray-600"
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {statusLabel}
                            </span>
                          </div>

                          {/* Posting Metadata */}
                          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#71717A]">
                            <span className="font-medium text-[#52525B]">
                              {job.category?.name || "Uncategorized"}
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

                          {/* Internship Information */}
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

                        {/* Delete Action */}
                        <button
                          type="button"
                          onClick={() => handleDelete(job.id)}
                          disabled={deletingId === job.id}
                          title="Delete posting"
                          className="shrink-0 rounded-lg p-2 text-[#A1A1AA] transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === job.id ? (
                            <LoaderCircle size={18} className="animate-spin" />
                          ) : (
                            <Trash2 size={18} />
                          )}
                        </button>
                      </div>

                      {/* Posting Details */}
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

                        {/* Applicant Count */}
                        <div className="flex items-center gap-2.5 rounded-lg border border-[#E4E4E7] px-3.5 py-2.5">
                          <Users size={17} className="text-[#71717A]" />

                          <span className="text-sm font-semibold text-[#18181B]">
                            {job.applications_count ?? 0}
                          </span>

                          <span className="text-xs text-[#71717A]">
                            Applicants
                          </span>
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
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#2563EB] transition hover:text-blue-700"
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
    </section>
  );
}
