import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../../services/axios";
import Toast from "../../../../components/common/Toast";
import { useLocation } from "react-router-dom";

import {
  Plus,
  Search,
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Pencil,
  MoreHorizontal,
  ChevronRight,
  MapPin,
  Clock3,
  CalendarDays,
  SlidersHorizontal,
  ChevronDown,
  Trash2,
  X,
  Building2,
  CheckCircle2,
  FileText,
  CirclePause,
  CircleX,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react";

// Status styles
const statusStyles = {
  Active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Published: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Draft: "border-[#E4E4E7] bg-[#F4F4F5] text-[#52525B]",
  Scheduled: "border-blue-200 bg-blue-50 text-blue-700",
  Paused: "border-amber-200 bg-amber-50 text-amber-700",
  Closed: "border-red-200 bg-red-50 text-red-700",
};

// Available status transitions
const statusTransitions = {
  Active: ["Paused", "Closed"],
  Draft: ["Active"],
  Scheduled: [],
  Paused: ["Active", "Closed"],
  Closed: [],
  Published: [],
};

// Statistics card
function StatCard({ label, value, icon: Icon, description }) {
  return (
    <div className="group rounded-2xl border border-[#E4E4E7] bg-white p-5 transition-all duration-200 hover:border-[#D4D4D8] hover:shadow-[0_5px_20px_rgba(0,0,0,0.035)] sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#71717A]">{label}</p>

          <h3 className="mt-3 text-[30px] font-semibold leading-none tracking-tight text-[#18181B] tabular-nums">
            {value.toLocaleString()}
          </h3>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] transition-colors group-hover:bg-[#F4F4F5]">
          <Icon size={21} strokeWidth={1.7} />
        </div>
      </div>

      <p className="mt-5 border-t border-[#F0F0F1] pt-3 text-xs text-[#A1A1AA]">
        {description}
      </p>
    </div>
  );
}

// Posting status badge
function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
        statusStyles[status] || statusStyles.Draft
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

// Reusable filter dropdown
function FilterSelect({ icon: Icon, value, onChange, children }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
        />
      )}

      <select
        value={value}
        onChange={onChange}
        className={`h-10 w-full appearance-none rounded-xl border border-[#E4E4E7] bg-white pr-9 text-[13px] text-[#52525B] outline-none transition hover:border-[#A1A1AA] focus:border-[#18181B] focus:ring-4 focus:ring-[#18181B]/5 sm:w-auto ${
          Icon ? "pl-9" : "pl-3"
        }`}
      >
        {children}
      </select>

      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
      />
    </div>
  );
}

// Status transition icon
function getStatusIcon(status) {
  const icons = {
    Active: CheckCircle2,
    Paused: CirclePause,
    Closed: CircleX,
  };

  return icons[status] || RefreshCw;
}

// Reusable posting list
function PostingList({
  postings,
  icon: Icon,
  navigate,
  openMenu,
  setOpenMenu,
  updateStatus,
  deletePosting,
  editPosting,
  emptyMessage,
  postingLabel,
}) {
  return (
    <div className="divide-y divide-[#F0F0F1]">
      {postings.length > 0 ? (
        postings.map((posting) => {
          const transitions = statusTransitions[posting.status] || [];

          return (
            <article
              key={posting.id}
              className="group px-5 py-5 transition-colors hover:bg-[#FAFAFA] sm:px-6"
            >
              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                {/* POSTING INFORMATION */}
                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] text-[#52525B]">
                    <Icon size={20} strokeWidth={1.7} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-sm font-semibold text-[#18181B] transition-colors group-hover:text-[#52525B] sm:text-[15px]">
                        {posting.title}
                      </h3>

                      <StatusBadge status={posting.status} />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#71717A]">
                      <span className="inline-flex items-center gap-1.5">
                        <BriefcaseBusiness
                          size={13}
                          className="text-[#A1A1AA]"
                        />
                        {posting.department}
                      </span>

                      {posting.employmentType && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 size={13} className="text-[#A1A1AA]" />
                          {posting.employmentType}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={13} className="text-[#A1A1AA]" />
                        {posting.location}
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={13} className="text-[#A1A1AA]" />
                        {posting.posted}
                      </span>
                    </div>

                    {posting.status === "Scheduled" && posting.scheduledAt && (
                      <p className="mt-2 text-xs font-medium text-blue-700">
                        Publishes {posting.scheduledAt}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-[#A1A1AA]">
                      {posting.salary}
                      <span className="mx-2 text-[#D4D4D8]">•</span>
                      {posting.workplace}
                    </p>

                    {posting.postingType === "internship" && (
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#71717A]">
                        {posting.duration && (
                          <span>Duration: {posting.duration}</span>
                        )}

                        {posting.studentEligibility && (
                          <span>Eligibility: {posting.studentEligibility}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* APPLICANTS AND ACTIONS */}
                <div className="flex flex-wrap items-center justify-between gap-4 xl:justify-end xl:gap-7">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Users size={14} className="text-[#71717A]" />

                      <span className="text-base font-semibold tabular-nums text-[#18181B]">
                        {posting.applicants}
                      </span>
                    </div>

                    <p className="mt-1 text-[10px] text-[#A1A1AA]">
                      Applicants
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      title="View Applicants"
                      onClick={() => navigate("/company/applicants")}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
                    >
                      <Users size={16} />
                    </button>

                    <button
                      type="button"
                      title={`Edit ${posting.title}`}
                      aria-label={`Edit ${posting.title}`}
                      onClick={() => editPosting(posting.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
                    >
                      <Pencil size={16} />
                    </button>

                    {/* MORE ACTIONS */}
                    <div className="relative">
                      <button
                        type="button"
                        title="More actions"
                        aria-label={`More actions for ${posting.title}`}
                        aria-expanded={openMenu === posting.id}
                        onClick={() =>
                          setOpenMenu(
                            openMenu === posting.id ? null : posting.id,
                          )
                        }
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                          openMenu === posting.id
                            ? "border-[#A1A1AA] bg-[#F4F4F5] text-[#18181B]"
                            : "border-[#E4E4E7] bg-white text-[#52525B] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        <MoreHorizontal size={18} />
                      </button>

                      {openMenu === posting.id && (
                        <div className="absolute right-0 top-11 z-30 w-48 overflow-hidden rounded-xl border border-[#E4E4E7] bg-white py-1.5 shadow-[0_12px_35px_rgba(0,0,0,0.09)]">
                          {transitions.length > 0 && (
                            <>
                              <p className="px-3.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                                Change status
                              </p>

                              {transitions.map((status) => {
                                const StatusIcon = getStatusIcon(status);

                                return (
                                  <button
                                    key={status}
                                    type="button"
                                    onClick={() =>
                                      updateStatus(posting.id, status)
                                    }
                                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-[#52525B] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
                                  >
                                    <StatusIcon size={14} />
                                    Mark as {status}
                                  </button>
                                );
                              })}

                              <div className="my-1 border-t border-[#F0F0F1]" />
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => deletePosting(posting.id)}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                            Delete posting
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })
      ) : (
        <div className="px-5 py-16 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] text-[#71717A]">
            <Icon size={21} />
          </div>

          <h3 className="text-sm font-semibold text-[#18181B]">
            {emptyMessage}
          </h3>

          <p className="mt-1.5 text-xs text-[#A1A1AA]">
            No {postingLabel.toLowerCase()} match your current filters.
          </p>
        </div>
      )}
    </div>
  );
}

export default function JobManagement() {
  const navigate = useNavigate();
  const location = useLocation();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("job");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [openMenu, setOpenMenu] = useState(null);

  // Toast notification
  const [toast, setToast] = useState(null);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Automatically dismiss toast after 3 seconds.
  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [toast]);

  // Display toast received from CreateJob page.
  useEffect(() => {
    const incomingToast = location.state?.toast;

    if (!incomingToast) return;

    showToast(incomingToast.message, incomingToast.type);

    // Clear navigation state to prevent showing the same toast again.
    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.state, location.pathname, navigate]);

  // Fetch company jobs and internships
  const fetchCompanyJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosClient.get("/v1/company/jobs");

      const companyJobs = response.data.data;

      const formattedJobs = companyJobs.map((job) => {
        const postingType =
          job.job_type?.value === "internship" ? "internship" : "job";

        const salary =
          job.payment_min != null || job.payment_max != null
            ? `${job.payment_min ?? "—"} - ${job.payment_max ?? "—"} ${job.currency || ""}`.trim()
            : "Negotiable";

        return {
          id: job.id,
          title: job.title,
          department: job.category?.name || "Uncategorized",

          // Keep job type and employment type separate.
          postingType,
          employmentType: job.employment_type?.label || null,

          location: job.location || "Not specified",
          workplace: job.work_type?.label || "Not specified",
          salary,

          // The current API response does not include application counts.
          applicants: job.applications_count ?? 0,

          posted: job.created_at
            ? new Date(job.created_at).toLocaleDateString()
            : "Not available",

          status:
            job.scheduled_at && job.status?.value === "draft"
              ? "Scheduled"
              : job.status?.label || "Unknown",
          scheduledAt: job.scheduled_at
            ? new Date(job.scheduled_at).toLocaleString()
            : "",

          duration: job.internship_duration || null,
          studentEligibility: job.student_eligibility || null,
        };
      });

      setJobs(formattedJobs);
    } catch (error) {
      console.error("Failed to fetch company jobs:", error);
      setError(error.message || "Failed to load job postings.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch jobs when the page first loads
  useEffect(() => {
    fetchCompanyJobs();
  }, [fetchCompanyJobs]);

  // Dashboard statistics
  const stats = useMemo(
    () => [
      {
        label: "Total Jobs",
        value: jobs.filter((job) => job.postingType === "job").length,
        icon: BriefcaseBusiness,
        description: "Regular employment postings",
      },
      {
        label: "Total Internships",
        value: jobs.filter((job) => job.postingType === "internship").length,
        icon: GraduationCap,
        description: "Student internship opportunities",
      },
      {
        label: "Total Applicants",
        value: jobs.reduce((sum, job) => sum + job.applicants, 0),
        icon: Users,
        description: "Across all postings",
      },
    ],
    [jobs],
  );

  // Separate the two posting types
  const regularJobs = useMemo(
    () => jobs.filter((job) => job.postingType === "job"),
    [jobs],
  );

  const internships = useMemo(
    () => jobs.filter((job) => job.postingType === "internship"),
    [jobs],
  );

  // Select the current tab's postings
  const currentPostings = activeTab === "job" ? regularJobs : internships;

  // Apply search and status filters
  const filteredPostings = useMemo(() => {
    return currentPostings.filter((posting) => {
      const term = search.trim().toLowerCase();

      const matchesSearch =
        posting.title.toLowerCase().includes(term) ||
        posting.department.toLowerCase().includes(term) ||
        posting.location.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" || posting.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [currentPostings, search, statusFilter]);

  // Frontend-only status update for now
  const updateStatus = (id, status) => {
    setJobs((current) =>
      current.map((job) => (job.id === id ? { ...job, status } : job)),
    );

    setOpenMenu(null);
  };

  // Delete a posting from the database.
  const deletePosting = async (id) => {
    const posting = jobs.find((item) => item.id === id);

    if (!posting) return;

    setConfirmDelete(posting);
  };

  const confirmDeletePosting = async () => {
    if (!confirmDelete || isDeleting) return;

    const id = confirmDelete.id;

    try {
      setIsDeleting(true);

      const response = await axiosClient.delete(`/v1/company/jobs/${id}`);

      setJobs((current) => current.filter((job) => job.id !== id));
      setOpenMenu(null);
      setConfirmDelete(null);

      showToast(
        response.data?.message || "Job posting deleted successfully.",
        "success",
      );
    } catch (error) {
      console.error("Delete posting error:", error.response || error);

      setConfirmDelete(null);

      showToast(
        error.response?.data?.message ||
          "Failed to delete posting. Please try again.",
        "error",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const editPosting = (id) => {
    navigate(`/company/jobs/${id}/edit`);
  };

  // Clear search and filters
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
  };

  const hasFilters = search !== "" || statusFilter !== "All";

  // Change tabs and reset the search state
  const changeTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
    setStatusFilter("All");
    setOpenMenu(null);
  };

  const isJobTab = activeTab === "job";

  return (
    <div className="space-y-7">
      {/* DELETE CONFIRMATION MODAL */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[3px]"
          onClick={() => !isDeleting && setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-gray-100 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon */}
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
              <Trash2 size={21} className="text-red-500" />
            </div>

            {/* Content */}
            <h2 className="text-lg font-bold text-[#18181B]">
              Delete job posting?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#18181B]">
                "{confirmDelete.title}"
              </span>
              ? This action cannot be undone.
            </p>

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeletePosting}
                className="inline-flex min-w-[125px] items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isDeleting ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete posting"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REUSABLE TOAST NOTIFICATION */}
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-zinc-400">
            <span>Workspace</span>
            <ChevronRight size={13} className="text-zinc-300" />
            <span className="text-zinc-600">Post Management</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-[27px]">
              Post Management
            </h1>

            <p className="text-sm text-zinc-500">
              Create, manage, and track your job postings.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={fetchCompanyJobs}
            disabled={loading}
            title="Refresh jobs"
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

      {/* STATISTICS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      {/* MAIN LISTING CONTAINER */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
        {/* TABS */}
        <div className="border-b border-[#E4E4E7] px-5 pt-4 sm:px-6">
          <div className="flex gap-7">
            <button
              type="button"
              onClick={() => changeTab("job")}
              className={`relative flex items-center gap-2.5 pb-4 text-[13px] font-semibold transition ${
                isJobTab
                  ? "text-[#18181B]"
                  : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              <BriefcaseBusiness size={17} />
              Jobs
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  isJobTab
                    ? "bg-[#18181B] text-white"
                    : "bg-[#F4F4F5] text-[#71717A]"
                }`}
              >
                {regularJobs.length}
              </span>
              {isJobTab && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#18181B]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => changeTab("internship")}
              className={`relative flex items-center gap-2.5 pb-4 text-[13px] font-semibold transition ${
                !isJobTab
                  ? "text-[#18181B]"
                  : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              <GraduationCap size={18} />
              Internships
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  !isJobTab
                    ? "bg-[#18181B] text-white"
                    : "bg-[#F4F4F5] text-[#71717A]"
                }`}
              >
                {internships.length}
              </span>
              {!isJobTab && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#18181B]" />
              )}
            </button>
          </div>
        </div>

        {/* CURRENT TAB HEADING AND FILTERS */}
        <div className="border-b border-[#F0F0F1] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-[#18181B]">
                {isJobTab ? "Job Postings" : "Internship Postings"}
              </h2>

              <p className="mt-1 text-xs text-[#A1A1AA]">
                {isJobTab
                  ? "Manage your regular employment opportunities."
                  : "Manage your student internship opportunities."}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              {/* SEARCH */}
              <div className="relative sm:w-[260px]">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                />

                <input
                  type="text"
                  placeholder={`Search ${isJobTab ? "jobs" : "internships"}...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white pl-9 pr-9 text-[13px] text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#18181B] focus:ring-4 focus:ring-[#18181B]/5"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] transition hover:text-[#18181B]"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* STATUS FILTER */}
              <FilterSelect
                icon={SlidersHorizontal}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Published">Published</option>
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Draft">Draft</option>
                <option value="Paused">Paused</option>
                <option value="Closed">Closed</option>
              </FilterSelect>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-10 px-2 text-xs font-semibold text-[#52525B] transition hover:text-[#18181B]"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#F0F0F1] pt-4 text-xs text-[#71717A]">
            <FileText size={14} className="text-[#A1A1AA]" />

            <span>
              Showing{" "}
              <strong className="font-semibold text-[#18181B]">
                {filteredPostings.length}
              </strong>{" "}
              of{" "}
              <strong className="font-semibold text-[#18181B]">
                {currentPostings.length}
              </strong>{" "}
              {isJobTab ? "jobs" : "internships"}
            </span>
          </div>
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="divide-y divide-zinc-100">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center gap-4 px-5 py-5 sm:px-6"
              >
                {/* Company Logo */}
                <div className="h-12 w-12 shrink-0 rounded-xl bg-zinc-200" />

                {/* Company Information */}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-4 w-40 max-w-full rounded bg-zinc-200" />
                  <div className="h-3 w-56 max-w-full rounded bg-zinc-100" />
                  <div className="flex gap-2 pt-1">
                    <div className="h-5 w-20 rounded-md bg-zinc-100" />
                    <div className="h-5 w-16 rounded-md bg-zinc-100" />
                  </div>
                </div>

                {/* Posting Count */}
                <div className="hidden w-20 space-y-2 md:block">
                  <div className="h-3 w-16 rounded bg-zinc-100" />
                  <div className="h-4 w-10 rounded bg-zinc-200" />
                </div>

                {/* Status */}
                <div className="hidden w-20 md:block">
                  <div className="h-6 w-16 rounded-full bg-zinc-200" />
                </div>

                {/* Action */}
                <div className="h-8 w-8 shrink-0 rounded-lg bg-zinc-100" />
              </div>
            ))}
          </div>
        )}

        {/* ERROR STATE */}
        {!loading && error && (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <CircleX size={21} />
            </div>

            <p className="mt-3 text-sm font-medium text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-3 text-xs font-semibold text-[#18181B] hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* SELECTED TAB LISTING */}
        {!loading && !error && (
          <PostingList
            postings={filteredPostings}
            icon={isJobTab ? BriefcaseBusiness : GraduationCap}
            navigate={navigate}
            openMenu={openMenu}
            setOpenMenu={setOpenMenu}
            updateStatus={updateStatus}
            deletePosting={deletePosting}
            editPosting={editPosting}
            emptyMessage={
              hasFilters
                ? `No matching ${isJobTab ? "jobs" : "internships"} found`
                : `No ${isJobTab ? "job" : "internship"} postings yet`
            }
            postingLabel={isJobTab ? "Jobs" : "Internships"}
          />
        )}

        {/* LISTING FOOTER */}
        {!loading && !error && (
          <div className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3.5 sm:px-6">
            <p className="text-[11px] text-[#A1A1AA]">
              {filteredPostings.length} {isJobTab ? "jobs" : "internships"}{" "}
              displayed
            </p>
          </div>
        )}
      </section>

      {/* CLOSE ACTION MENU WHEN CLICKING OUTSIDE */}
      {openMenu !== null && (
        <button
          type="button"
          aria-label="Close action menu"
          onClick={() => setOpenMenu(null)}
          className="fixed inset-0 z-20 cursor-default"
        />
      )}

      {/* PAGE FOOTER */}
      <div className="flex flex-col justify-between gap-2 border-t border-[#E4E4E7] pt-4 sm:flex-row sm:items-center">
        <p className="text-[11px] text-[#A1A1AA]">Recruitment workspace</p>

        <p className="text-[11px] text-[#A1A1AA]">
          {regularJobs.length} Jobs · {internships.length} Internships
        </p>
      </div>
    </div>
  );
}
