import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../../services/axios";

import {
  Plus,
  Search,
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Pencil,
  MoreHorizontal,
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
} from "lucide-react";

// Status styles
const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Published: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Draft: "bg-zinc-100 text-zinc-600 ring-zinc-200",
  Paused: "bg-amber-50 text-amber-700 ring-amber-100",
  Closed: "bg-red-50 text-red-600 ring-red-100",
};

// Available status transitions
const statusTransitions = {
  Active: ["Paused", "Closed"],
  Draft: ["Active"],
  Paused: ["Active", "Closed"],
  Closed: [],
  Published: [],
};

// Statistics card
function StatCard({ label, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-2xl border border-[#EAEAF2] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_8px_25px_rgba(79,70,229,0.05)]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#71717A]">{label}</p>

          <h3 className="mt-2 text-[28px] font-bold tracking-tight text-[#202033]">
            {value.toLocaleString()}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={21} strokeWidth={1.9} />
        </div>
      </div>

      <p className="mt-3 text-xs text-[#A1A1AA]">{description}</p>
    </div>
  );
}

// Posting status badge
function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${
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
        className={`h-10 w-full appearance-none rounded-xl border border-[#EAEAF2] bg-white pr-9 text-[13px] text-[#52525B] outline-none transition hover:border-[#D4D4E0] focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 sm:w-auto ${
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
  iconColor,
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
    <div className="divide-y divide-[#F1F1F5]">
      {postings.length > 0 ? (
        postings.map((posting) => {
          const transitions = statusTransitions[posting.status] || [];

          return (
            <article
              key={posting.id}
              className="group px-5 py-5 transition-colors hover:bg-[#FCFCFE] sm:px-6"
            >
              <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                {/* Posting information */}
                <div className="flex min-w-0 items-start gap-3.5">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconColor}`}
                  >
                    <Icon size={20} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-sm font-bold text-[#27272A] transition group-hover:text-indigo-700 sm:text-[15px]">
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

                {/* Applicants and actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 xl:justify-end xl:gap-7">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Users size={14} className="text-indigo-500" />

                      <span className="text-base font-bold tabular-nums text-[#27272A]">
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
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] bg-white text-[#71717A] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Users size={16} />
                    </button>

                    <button
                      type="button"
                      title={`Edit ${posting.title}`}
                      aria-label={`Edit ${posting.title}`}
                      onClick={() => editPosting(posting.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] bg-white text-[#71717A] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Pencil size={16} />
                    </button>

                    {/* More actions */}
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
                            ? "border-indigo-200 bg-indigo-50 text-indigo-600"
                            : "border-[#EAEAF2] bg-white text-[#71717A] hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                        }`}
                      >
                        <MoreHorizontal size={18} />
                      </button>

                      {openMenu === posting.id && (
                        <div className="absolute right-0 top-11 z-30 w-48 overflow-hidden rounded-xl border border-[#EAEAF2] bg-white py-1.5 shadow-[0_12px_35px_rgba(30,30,60,0.12)]">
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
                                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium text-[#52525B] transition hover:bg-[#F7F7FB] hover:text-indigo-600"
                                  >
                                    <StatusIcon size={14} />
                                    Mark as {status}
                                  </button>
                                );
                              })}

                              <div className="my-1 border-t border-[#F0F0F5]" />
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
          <div
            className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${iconColor}`}
          >
            <Icon size={21} />
          </div>

          <h3 className="text-sm font-bold text-[#27272A]">{emptyMessage}</h3>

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

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("job");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [openMenu, setOpenMenu] = useState(null);

  // Fetch company jobs and internships
  useEffect(() => {
    const fetchCompanyJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosClient.get("/v1/company/jobs");

        // Extract jobs from Laravel's paginated response.
        console.log("Company Jobs API Response:", response.data);

        const companyJobs = response.data.data;

        console.log("Extracted Company Jobs:", companyJobs);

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

            status: job.status?.label || "Unknown",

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
    };

    fetchCompanyJobs();
  }, []);

  // Dashboard statistics
  const stats = useMemo(
    () => [
      {
        label: "Total Jobs",
        value: jobs.filter((job) => job.postingType === "job").length,
        icon: BriefcaseBusiness,
        color: "bg-indigo-50 text-indigo-600",
        description: "Regular employment postings",
      },
      {
        label: "Total Internships",
        value: jobs.filter((job) => job.postingType === "internship").length,
        icon: GraduationCap,
        color: "bg-emerald-50 text-emerald-600",
        description: "Student internship opportunities",
      },
      {
        label: "Total Applicants",
        value: jobs.reduce((sum, job) => sum + job.applicants, 0),
        icon: Users,
        color: "bg-violet-50 text-violet-600",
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

  // Apply search and status filters to the selected tab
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

    if (
      !window.confirm(`Are you sure you want to delete "${posting.title}"?`)
    ) {
      return;
    }

    try {
      const response = await axiosClient.delete(`/v1/company/jobs/${id}`);

      // Update React state only after successful database deletion.
      setJobs((current) => current.filter((job) => job.id !== id));

      setOpenMenu(null);

      window.alert(
        response.data.message || "Job posting deleted successfully.",
      );
    } catch (error) {
      console.error("Delete posting error:", error.response || error);

      window.alert(
        error.response?.data?.message ||
          "Failed to delete posting. Please try again.",
      );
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
      {/* Page header */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#A1A1AA]">
            <Building2 size={14} />
            <span>Company</span>
            <span>/</span>
            <span className="text-indigo-600">Job Management</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#202033] sm:text-[28px]">
            Job Management
          </h1>

          <p className="mt-1.5 text-sm text-[#71717A]">
            Manage your job opportunities and internship programs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/company/jobs/create")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-[#4338CA] active:scale-[0.98]"
        >
          <Plus size={18} />
          Post a Job
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      {/* Main listing container */}
      <section className="overflow-hidden rounded-2xl border border-[#EAEAF2] bg-white">
        {/* Tabs */}
        <div className="border-b border-[#EAEAF2] px-5 pt-4 sm:px-6">
          <div className="flex gap-7">
            <button
              type="button"
              onClick={() => changeTab("job")}
              className={`relative flex items-center gap-2.5 pb-4 text-sm font-semibold transition ${
                isJobTab
                  ? "text-indigo-600"
                  : "text-[#71717A] hover:text-[#27272A]"
              }`}
            >
              <BriefcaseBusiness size={17} />
              Jobs
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isJobTab
                    ? "bg-indigo-50 text-indigo-600"
                    : "bg-[#F4F4F8] text-[#71717A]"
                }`}
              >
                {regularJobs.length}
              </span>
              {isJobTab && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-indigo-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => changeTab("internship")}
              className={`relative flex items-center gap-2.5 pb-4 text-sm font-semibold transition ${
                !isJobTab
                  ? "text-emerald-600"
                  : "text-[#71717A] hover:text-[#27272A]"
              }`}
            >
              <GraduationCap size={18} />
              Internships
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  !isJobTab
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-[#F4F4F8] text-[#71717A]"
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

        {/* Current tab heading and filters */}
        <div className="border-b border-[#F0F0F5] p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-[15px] font-bold text-[#202033]">
                {isJobTab ? "Job Postings" : "Internship Postings"}
              </h2>

              <p className="mt-1 text-xs text-[#A1A1AA]">
                {isJobTab
                  ? "Manage your regular employment opportunities."
                  : "Manage your student internship opportunities."}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              {/* Search */}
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
                  className="h-10 w-full rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] pl-9 pr-9 text-[13px] text-[#27272A] outline-none transition placeholder:text-[#A1A1AA] focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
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

              {/* Status filter */}
              <FilterSelect
                icon={SlidersHorizontal}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Published">Published</option>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Paused">Paused</option>
                <option value="Closed">Closed</option>
              </FilterSelect>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="h-10 px-2 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#F0F0F5] pt-4 text-xs text-[#71717A]">
            <FileText size={14} className="text-[#A1A1AA]" />

            <span>
              Showing{" "}
              <strong className="text-[#27272A]">
                {filteredPostings.length}
              </strong>{" "}
              of{" "}
              <strong className="text-[#27272A]">
                {currentPostings.length}
              </strong>{" "}
              {isJobTab ? "jobs" : "internships"}
            </span>
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="px-5 py-16 text-center">
            <RefreshCw
              size={22}
              className="mx-auto animate-spin text-indigo-500"
            />

            <p className="mt-3 text-sm text-[#71717A]">
              Loading company postings...
            </p>
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="px-5 py-16 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-3 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Try again
            </button>
          </div>
        )}

        {/* Selected tab listing */}
        {!loading && !error && (
          <PostingList
            postings={filteredPostings}
            icon={isJobTab ? BriefcaseBusiness : GraduationCap}
            iconColor={
              isJobTab
                ? "bg-indigo-50 text-indigo-600"
                : "bg-emerald-50 text-emerald-600"
            }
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

        {/* Listing footer */}
        {!loading && !error && (
          <div className="border-t border-[#F0F0F5] px-5 py-3.5 sm:px-6">
            <p className="text-[11px] text-[#A1A1AA]">
              {filteredPostings.length} {isJobTab ? "jobs" : "internships"}{" "}
              displayed
            </p>
          </div>
        )}
      </section>

      {/* Close action menu when clicking outside */}
      {openMenu !== null && (
        <button
          type="button"
          aria-label="Close action menu"
          onClick={() => setOpenMenu(null)}
          className="fixed inset-0 z-20 cursor-default"
        />
      )}

      {/* Page footer */}
      <div className="flex items-center justify-between border-t border-[#EAEAF2] pt-4">
        <p className="text-[11px] text-[#A1A1AA]">Recruitment workspace</p>

        <p className="text-[11px] text-[#A1A1AA]">
          {regularJobs.length} Jobs · {internships.length} Internships
        </p>
      </div>
    </div>
  );
}
