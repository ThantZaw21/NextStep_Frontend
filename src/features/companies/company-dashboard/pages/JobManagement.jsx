import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axiosClient from "../../../../services/axios";
import Toast from "../../../../components/common/Toast";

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
  CheckCircle2,
  FileText,
  CirclePause,
  CircleX,
  RefreshCw,
} from "lucide-react";

// --------------------------------------------------
// STATUS CONFIGURATION
// --------------------------------------------------

const statusStyles = {
  Active: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Published: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Draft: "border-zinc-200 bg-zinc-50 text-zinc-600",
  Scheduled: "border-blue-200 bg-blue-50 text-blue-700",
  Paused: "border-amber-200 bg-amber-50 text-amber-700",
  Closed: "border-red-200 bg-red-50 text-red-700",
};

const statusTransitions = {
  Draft: ["Published"],
  Scheduled: ["Draft"],
  Published: ["Draft"],
};

// --------------------------------------------------
// STATISTICS CARD
// --------------------------------------------------

function StatCard({ label, value, icon: Icon, description }) {
  return (
    <div className="group flex min-h-[154px] flex-col justify-between rounded-2xl border border-[#E4E4E7] bg-white p-5 transition-all duration-200 hover:border-[#D4D4D8] hover:shadow-[0_5px_20px_rgba(0,0,0,0.035)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-[#71717A]">{label}</p>

          <h3 className="mt-3 text-[30px] font-semibold leading-none tracking-tight text-[#18181B] tabular-nums">
            {value.toLocaleString()}
          </h3>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F3FF] text-[#1936B8] transition-colors group-hover:bg-[#1936B8] group-hover:text-white">
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-5 border-t border-[#F0F0F1] pt-3 text-[11px] text-[#A1A1AA]">
        {description}
      </p>
    </div>
  );
}

// --------------------------------------------------
// STATUS BADGE
// --------------------------------------------------

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
        statusStyles[status] || statusStyles.Draft
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

// --------------------------------------------------
// FILTER DROPDOWN
// --------------------------------------------------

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
        className={`h-10 w-full appearance-none rounded-xl border border-[#E4E4E7] bg-white pr-9 text-[12px] font-medium text-[#52525B] outline-none transition hover:border-[#A1A1AA] focus:border-[#1936B8] focus:ring-4 focus:ring-[#1936B8]/5 sm:w-auto ${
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

// --------------------------------------------------
// STATUS TRANSITION ICON
// --------------------------------------------------

function getStatusIcon(status) {
  const icons = {
    Active: CheckCircle2,
    Paused: CirclePause,
    Closed: CircleX,
    Draft: FileText,
    Published: CheckCircle2,
  };

  return icons[status] || RefreshCw;
}

// --------------------------------------------------
// POSTING LIST
// --------------------------------------------------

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
              className="group px-5 py-5 transition-colors hover:bg-[#FAFBFD] sm:px-6"
            >
              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                {/* POSTING INFORMATION */}
                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0F3FF] text-[#1936B8]">
                    <Icon size={19} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-[13px] font-semibold text-[#18181B] transition-colors group-hover:text-[#1936B8] sm:text-sm">
                        {posting.title}
                      </h3>

                      <StatusBadge status={posting.status} />
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#71717A]">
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
                      <p className="mt-2 text-[11px] font-medium text-blue-700">
                        Publishes {posting.scheduledAt}
                      </p>
                    )}

                    <p className="mt-2 text-[11px] text-[#71717A]">
                      {posting.salary}
                      <span className="mx-2 text-[#D4D4D8]">•</span>
                      {posting.workplace}
                    </p>

                    {posting.postingType === "internship" && (
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#71717A]">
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
                  <div className="min-w-[75px]">
                    <div className="flex items-center gap-1.5">
                      <Users size={14} className="text-[#71717A]" />

                      <span className="text-[15px] font-semibold tabular-nums text-[#18181B]">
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
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-[#52525B] transition hover:border-[#1936B8]/20 hover:bg-[#F0F3FF] hover:text-[#1936B8]"
                    >
                      <Users size={15} />
                    </button>

                    <button
                      type="button"
                      title={`Edit ${posting.title}`}
                      aria-label={`Edit ${posting.title}`}
                      onClick={() => editPosting(posting.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-[#52525B] transition hover:border-[#1936B8]/20 hover:bg-[#F0F3FF] hover:text-[#1936B8]"
                    >
                      <Pencil size={15} />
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
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                          openMenu === posting.id
                            ? "border-[#1936B8]/20 bg-[#F0F3FF] text-[#1936B8]"
                            : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#D4D4D8] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        <MoreHorizontal size={17} />
                      </button>

                      {openMenu === posting.id && (
                        <div className="absolute right-0 top-11 z-30 w-48 overflow-hidden rounded-xl border border-[#E4E4E7] bg-white py-1.5 shadow-[0_12px_35px_rgba(0,0,0,0.09)]">
                          {transitions.length > 0 && (
                            <>
                              <p className="px-3.5 pb-1.5 pt-2 text-[9px] font-bold uppercase tracking-wider text-[#A1A1AA]">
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
                                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-[11px] font-medium text-[#52525B] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
                                  >
                                    <StatusIcon size={14} />
                                    {status === "Draft"
                                      ? "Save to Draft"
                                      : "Publish Post"}
                                  </button>
                                );
                              })}

                              <div className="my-1 border-t border-[#F0F0F1]" />
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => deletePosting(posting.id)}
                            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-[11px] font-medium text-red-600 transition hover:bg-red-50"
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
        <div className="px-5 py-16 text-center sm:px-6">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0F3FF] text-[#1936B8]">
            <Icon size={21} />
          </div>

          <h3 className="text-sm font-semibold text-[#18181B]">
            {emptyMessage}
          </h3>

          <p className="mt-1.5 text-[11px] text-[#A1A1AA]">
            No {postingLabel.toLowerCase()} match your current filters.
          </p>
        </div>
      )}
    </div>
  );
}

// ==================================================
// JOB MANAGEMENT PAGE
// ==================================================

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

  const [toast, setToast] = useState(null);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // --------------------------------------------------
  // TOAST
  // --------------------------------------------------

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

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

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.state, location.pathname, navigate]);

  // --------------------------------------------------
  // FETCH JOBS
  // --------------------------------------------------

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

          postingType,
          employmentType: job.employment_type?.label || null,

          location: job.location || "Not specified",
          workplace: job.work_type?.label || "Not specified",
          salary,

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

  useEffect(() => {
    fetchCompanyJobs();
  }, [fetchCompanyJobs]);

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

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

  // --------------------------------------------------
  // POSTING TYPES
  // --------------------------------------------------

  const regularJobs = useMemo(
    () => jobs.filter((job) => job.postingType === "job"),
    [jobs],
  );

  const internships = useMemo(
    () => jobs.filter((job) => job.postingType === "internship"),
    [jobs],
  );

  const currentPostings = activeTab === "job" ? regularJobs : internships;

  // --------------------------------------------------
  // SEARCH AND FILTER
  // --------------------------------------------------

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

  // --------------------------------------------------
  // STATUS UPDATE
  // --------------------------------------------------

  const updateStatus = async (id, status) => {
    setOpenMenu(null);

    try {
      await axiosClient.put(`/v1/company/jobs/${id}`, {
        action: status.toLowerCase(),
      });
      await fetchCompanyJobs();
      showToast(
        status === "Draft"
          ? "Post saved as draft and unpublished."
          : "Post published successfully.",
        "success",
      );
    } catch (error) {
      console.error("Failed to update job posting status:", error);
      showToast(error.message || "Failed to update post status.", "error");
    }
  };

  // --------------------------------------------------
  // DELETE POSTING
  // --------------------------------------------------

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

  // --------------------------------------------------
  // EDIT POSTING
  // --------------------------------------------------

  const editPosting = (id) => {
    navigate(`/company/jobs/${id}/edit`);
  };

  // --------------------------------------------------
  // FILTER HELPERS
  // --------------------------------------------------

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
  };

  const hasFilters = search !== "" || statusFilter !== "All";

  const changeTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
    setStatusFilter("All");
    setOpenMenu(null);
  };

  const isJobTab = activeTab === "job";

  // ==================================================
  // RENDER
  // ==================================================

  return (
    <div className="w-full space-y-6">
      {/* -------------------------------------------- */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* -------------------------------------------- */}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[3px]"
          onClick={() => !isDeleting && setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
              <Trash2 size={21} className="text-red-500" />
            </div>

            <h2 className="text-lg font-bold text-[#18181B]">
              Delete job posting?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#71717A]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#18181B]">
                "{confirmDelete.title}"
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-xs font-semibold text-[#52525B] transition hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeletePosting}
                className="inline-flex min-w-[125px] items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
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

      {/* TOAST */}
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />

      {/* -------------------------------------------- */}
      {/* PAGE HEADER */}
      {/* -------------------------------------------- */}

      <header className="flex flex-col justify-between gap-5 border-b border-[#E4E4E7] pb-5 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-[#A1A1AA]">
            <span>Workspace</span>
            <ChevronRight size={13} className="text-[#D4D4D8]" />
            <span className="text-[#52525B]">Post Management</span>
          </div>

          <h1 className="text-[24px] font-bold tracking-tight text-[#18181B] sm:text-[27px]">
            Post Management
          </h1>

          <p className="mt-1.5 text-[12px] text-[#71717A] sm:text-[13px]">
            Create, manage, and track your job postings.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={fetchCompanyJobs}
            disabled={loading}
            title="Refresh jobs"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-[#52525B] transition hover:border-[#1936B8]/20 hover:bg-[#F0F3FF] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/company/jobs/create")}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-4 text-[12px] font-semibold text-white transition hover:bg-[#152D99] active:scale-[0.98]"
          >
            <Plus size={16} />
            Post a Job
          </button>
        </div>
      </header>

      {/* -------------------------------------------- */}
      {/* STATISTICS */}
      {/* -------------------------------------------- */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      {/* -------------------------------------------- */}
      {/* MAIN POSTING CONTAINER */}
      {/* -------------------------------------------- */}

      <section className="overflow-visible rounded-2xl border border-[#E4E4E7] bg-white">
        {/* TABS */}
        <div className="border-b border-[#E4E4E7] px-5 pt-4 sm:px-6">
          <div className="flex gap-7">
            <button
              type="button"
              onClick={() => changeTab("job")}
              className={`relative flex items-center gap-2.5 pb-4 text-[12px] font-semibold transition ${
                isJobTab
                  ? "text-[#1936B8]"
                  : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              <BriefcaseBusiness size={16} />
              Jobs
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  isJobTab
                    ? "bg-[#F0F3FF] text-[#1936B8]"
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
              className={`relative flex items-center gap-2.5 pb-4 text-[12px] font-semibold transition ${
                !isJobTab
                  ? "text-[#1936B8]"
                  : "text-[#71717A] hover:text-[#18181B]"
              }`}
            >
              <GraduationCap size={17} />
              Internships
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  !isJobTab
                    ? "bg-[#F0F3FF] text-[#1936B8]"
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

        {/* SECTION HEADING AND FILTERS */}
        <div className="border-b border-[#F0F0F1] p-5 sm:p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-[14px] font-semibold text-[#18181B]">
                {isJobTab ? "Job Postings" : "Internship Postings"}
              </h2>

              <p className="mt-1 text-[11px] text-[#A1A1AA]">
                {isJobTab
                  ? "Manage your regular employment opportunities."
                  : "Manage your student internship opportunities."}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              {/* SEARCH */}
              <div className="relative sm:w-[250px]">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                />

                <input
                  type="text"
                  placeholder={`Search ${isJobTab ? "jobs" : "internships"}...`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white pl-9 pr-9 text-[12px] text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:ring-4 focus:ring-[#1936B8]/5"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] transition hover:text-[#18181B]"
                  >
                    <X size={14} />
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
                <option value="Scheduled">Scheduled</option>
                <option value="Draft">Draft</option>
                <option value="Closed">Closed</option>
              </FilterSelect>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-10 px-2 text-[11px] font-semibold text-[#71717A] transition hover:text-[#1936B8]"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* RESULT COUNT */}
          <div className="mt-4 flex items-center gap-2 border-t border-[#F0F0F1] pt-4 text-[11px] text-[#71717A]">
            <FileText size={13} className="text-[#A1A1AA]" />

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

        {/* ------------------------------------------ */}
        {/* LOADING STATE */}
        {/* ------------------------------------------ */}

        {loading && (
          <div className="divide-y divide-[#F0F0F1]">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center gap-4 px-5 py-5 sm:px-6"
              >
                <div className="h-11 w-11 shrink-0 rounded-xl bg-zinc-100" />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-4 w-40 max-w-full rounded bg-zinc-200" />
                  <div className="h-3 w-56 max-w-full rounded bg-zinc-100" />

                  <div className="flex gap-2 pt-1">
                    <div className="h-5 w-20 rounded-md bg-zinc-100" />
                    <div className="h-5 w-16 rounded-md bg-zinc-100" />
                  </div>
                </div>

                <div className="hidden w-20 space-y-2 md:block">
                  <div className="h-3 w-16 rounded bg-zinc-100" />
                  <div className="h-4 w-10 rounded bg-zinc-200" />
                </div>

                <div className="hidden w-20 md:block">
                  <div className="h-6 w-16 rounded-full bg-zinc-200" />
                </div>

                <div className="h-9 w-9 shrink-0 rounded-xl bg-zinc-100" />
              </div>
            ))}
          </div>
        )}

        {/* ------------------------------------------ */}
        {/* ERROR STATE */}
        {/* ------------------------------------------ */}

        {!loading && error && (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <CircleX size={21} />
            </div>

            <p className="mt-3 text-[12px] font-medium text-red-600">{error}</p>

            <button
              type="button"
              onClick={fetchCompanyJobs}
              className="mt-3 text-[11px] font-semibold text-[#1936B8] hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* ------------------------------------------ */}
        {/* POSTING LIST */}
        {/* ------------------------------------------ */}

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

        {/* ------------------------------------------ */}
        {/* LIST FOOTER */}
        {/* ------------------------------------------ */}

        {!loading && !error && (
          <div className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3.5 sm:px-6">
            <p className="text-[10px] text-[#A1A1AA]">
              {filteredPostings.length} {isJobTab ? "jobs" : "internships"}{" "}
              displayed
            </p>
          </div>
        )}
      </section>

      {/* -------------------------------------------- */}
      {/* CLOSE ACTION MENU WHEN CLICKING OUTSIDE */}
      {/* -------------------------------------------- */}

      {openMenu !== null && (
        <button
          type="button"
          aria-label="Close action menu"
          onClick={() => setOpenMenu(null)}
          className="fixed inset-0 z-20 cursor-default"
        />
      )}

      {/* -------------------------------------------- */}
      {/* PAGE FOOTER */}
      {/* -------------------------------------------- */}

      <footer className="flex flex-col justify-between gap-2 border-t border-[#E4E4E7] pt-4 sm:flex-row sm:items-center">
        <p className="text-[10px] text-[#A1A1AA]">Recruitment workspace</p>

        <p className="text-[10px] text-[#A1A1AA]">
          {regularJobs.length} Jobs
          <span className="mx-2 text-[#D4D4D8]">·</span>
          {internships.length} Internships
        </p>
      </footer>
    </div>
  );
}
