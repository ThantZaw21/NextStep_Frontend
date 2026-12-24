import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Search,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Clock3,
  Users,
  BriefcaseBusiness,
  UserCheck,
  Building2,
  CalendarDays,
  X,
  ClipboardList,
  ArrowUpDown,
  FileText,
} from "lucide-react";

import api from "../../../../services/axios";

const MODULES = ["jobs", "applicants", "interviews", "company", "recruiters"];

const MODULE_ICONS = {
  jobs: BriefcaseBusiness,
  applicants: Users,
  interviews: CalendarDays,
  company: Building2,
  recruiters: UserCheck,
};

const ACTION_STYLES = {
  created: "bg-emerald-50 text-emerald-700",
  updated: "bg-indigo-50 text-indigo-700",
  deleted: "bg-red-50 text-red-700",
  applied: "bg-blue-50 text-blue-700",
  shortlisted: "bg-violet-50 text-violet-700",
  rejected: "bg-red-50 text-red-700",
  offered: "bg-amber-50 text-amber-700",
  offer_accepted: "bg-emerald-50 text-emerald-700",
  offer_declined: "bg-red-50 text-red-700",
  status_updated: "bg-indigo-50 text-indigo-700",
  scheduled: "bg-blue-50 text-blue-700",
  rescheduled: "bg-amber-50 text-amber-700",
  cancelled: "bg-red-50 text-red-700",
  registered: "bg-emerald-50 text-emerald-700",
  profile_updated: "bg-indigo-50 text-indigo-700",
  logo_updated: "bg-violet-50 text-violet-700",
  recruiter_removed: "bg-red-50 text-red-700",
  invited: "bg-amber-50 text-amber-700",
  invitation_resent: "bg-blue-50 text-blue-700",
  invitation_cancelled: "bg-red-50 text-red-700",
  invitation_accepted: "bg-emerald-50 text-emerald-700",
};

const formatLabel = (value) =>
  String(value || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (date) => {
  if (!date) return "Unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Unavailable";

  return parsed.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitials = (name) =>
  String(name || "System")
    .trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

function FilterSelect({ value, onChange, children, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={onChange}
        className="h-9 w-full appearance-none rounded-lg border border-[#E4E4E7] bg-white pl-3 pr-8 text-[11px] font-medium text-[#52525B] outline-none transition hover:border-[#A1A1AA] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/5"
      >
        {children}
      </select>

      <ChevronDown
        size={13}
        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
      />
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <tr className="animate-pulse border-b border-[#F0F0F1]">
      {[1, 2, 3, 4, 5].map((item) => (
        <td key={item} className="px-4 py-5">
          <div className="h-4 w-24 rounded bg-[#F4F4F5]" />
        </td>
      ))}
    </tr>
  );
}

function ActivityRow({ activity }) {
  const action = String(activity.action || "activity").toLowerCase();
  const module = String(activity.module || "general").toLowerCase();

  const ModuleIcon = MODULE_ICONS[module] || Activity;

  const userName = activity.user?.name || activity.user?.email || "System";

  const subjectName =
    activity.properties?.job_title ||
    activity.properties?.company_name ||
    activity.properties?.applicant_name ||
    activity.properties?.recruiter_name ||
    activity.properties?.invitation_email ||
    activity.subject?.title ||
    activity.subject?.name ||
    (activity.subject_id
      ? `${formatLabel(module)} #${activity.subject_id}`
      : "");

  return (
    <tr className="group border-b border-[#F0F0F1] transition-colors last:border-b-0 hover:bg-[#F8F9FC]">
      {/* Action */}
      <td className="whitespace-nowrap px-4 py-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[10px] font-semibold ${
            ACTION_STYLES[action] || "bg-[#F4F4F5] text-[#52525B]"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
          {formatLabel(action)}
        </span>
      </td>

      {/* Activity */}
      <td className="min-w-[240px] max-w-[380px] px-4 py-4">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F2F5FF] text-[#1936B8]">
            <ModuleIcon size={14} strokeWidth={1.8} />
          </div>

          <div className="min-w-0">
            <p className="line-clamp-2 text-[11px] font-medium leading-5 text-[#3F3F46]">
              {activity.description ||
                `${formatLabel(action)} in ${formatLabel(module)}`}
            </p>

            {subjectName && (
              <div className="mt-1.5 flex min-w-0 items-center gap-1.5 text-[10px] text-[#A1A1AA]">
                <FileText size={11} className="shrink-0" />
                <span className="truncate">{subjectName}</span>
              </div>
            )}
          </div>
        </div>
      </td>

      {/* Module */}
      <td className="whitespace-nowrap px-4 py-4">
        <span className="text-[11px] font-medium text-[#71717A]">
          {formatLabel(module)}
        </span>
      </td>

      {/* Actor */}
      <td className="min-w-[160px] whitespace-nowrap px-4 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[9px] font-bold text-[#1936B8]">
            {getInitials(userName)}
          </div>

          <div className="min-w-0">
            <p className="max-w-[150px] truncate text-[11px] font-semibold text-[#3F3F46]">
              {userName}
            </p>

            {activity.user?.email && activity.user?.name && (
              <p className="max-w-[150px] truncate text-[10px] text-[#A1A1AA]">
                {activity.user.email}
              </p>
            )}
          </div>
        </div>
      </td>

      {/* Date */}
      <td className="whitespace-nowrap px-4 py-4">
        <p className="text-[11px] font-medium tabular-nums text-[#52525B]">
          {formatDate(activity.created_at)}
        </p>

        <p className="mt-1 flex items-center gap-1 text-[10px] tabular-nums text-[#A1A1AA]">
          <Clock3 size={10} />
          {formatTime(activity.created_at) || "Unavailable"}
        </p>
      </td>

    </tr>
  );
}

export default function ActivityLog({ companyId, companyLoading = false }) {
  const [activities, setActivities] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("7days");

  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: 15,
  });

  const fetchActivities = useCallback(
    async (page = 1) => {
      if (!companyId) return;

      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/v1/companies/${companyId}/activities`,
          {
            params: {
              page,
              per_page: 15,
              module: moduleFilter !== "all" ? moduleFilter : undefined,
              status_id: statusFilter !== "all" ? statusFilter : undefined,
            },
          },
        );

        const result = response?.data?.data;
        setStatuses(
          Array.isArray(response?.data?.statuses) ? response.data.statuses : [],
        );

        const records = Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result)
            ? result
            : [];

        setActivities(records);

        setPagination({
          current_page: result?.current_page || page,
          last_page: result?.last_page || 1,
          total: result?.total ?? records.length,
          per_page: result?.per_page || 15,
        });

        setCurrentPage(result?.current_page || page);
      } catch (err) {
        console.error("Failed to load company activities:", err);

        setActivities([]);

        setError(
          err.response?.data?.message ||
            "Unable to load activity history. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    },
    [companyId, moduleFilter, statusFilter],
  );

  useEffect(() => {
    if (companyLoading) return;

    if (!companyId) {
      setLoading(false);
      setError("No company information is available.");
      return;
    }

    fetchActivities(1);
  }, [companyId, companyLoading, fetchActivities]);

  const filteredActivities = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return activities.filter((item) => {
      const searchableText = [
        item.user?.name,
        item.user?.email,
        item.description,
        item.action,
        item.module,
        item.subject?.title,
        item.subject?.name,
        ...Object.values(item.properties || {}),
      ]
        .filter((value) => value !== null && value !== undefined)
        .map((value) =>
          typeof value === "object" ? JSON.stringify(value) : String(value),
        )
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(keyword);

      const matchesDate = (() => {
        if (dateFilter === "all" || !item.created_at) {
          return true;
        }

        const activityDate = new Date(item.created_at);

        if (Number.isNaN(activityDate.getTime())) return false;

        const now = new Date();

        if (dateFilter === "today") {
          return activityDate.toDateString() === now.toDateString();
        }

        const cutoff = new Date();
        cutoff.setDate(now.getDate() - 7);

        return activityDate >= cutoff && activityDate <= now;
      })();

      return matchesSearch && matchesDate;
    });
  }, [activities, search, dateFilter]);

  const clearFilters = () => {
    setSearch("");
    setModuleFilter("all");
    setStatusFilter("all");
    setDateFilter("all");
    setCurrentPage(1);
  };

  const hasFilters =
    search !== "" ||
    moduleFilter !== "all" ||
    statusFilter !== "all" ||
    dateFilter !== "all";

  const changePage = (page) => {
    if (page < 1 || page > pagination.last_page || loading) return;

    fetchActivities(page);
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5 pb-8">
      {/* Page Header */}
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-[#A1A1AA]">
            <span>Workspace</span>
            <ChevronRight size={13} />
            <span className="text-[#52525B]">Activity Log</span>
          </div>

          <h1 className="text-[25px] font-bold tracking-tight text-[#18181B] sm:text-[27px]">
            Activities
          </h1>

          <p className="mt-1 text-[12px] text-[#71717A]">
            Monitor and review activity across your company workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchActivities(currentPage)}
          disabled={loading || !companyId}
          className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-[11px] font-semibold text-[#52525B] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </header>

      {/* Main Activity Panel */}
      <section className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_2px_10px_rgba(24,24,27,0.025)]">
        {/* Panel Heading */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#E4E4E7] px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[13px] font-bold text-[#18181B]">
                Activity History
              </h2>

              <span className="rounded-md bg-[#F2F5FF] px-2 py-1 text-[10px] font-semibold text-[#1936B8]">
                {pagination.total} records
              </span>
            </div>

            <p className="mt-1 text-[10px] text-[#A1A1AA]">
              A chronological record of company actions and updates.
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-[#71717A]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Activity tracking
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col gap-3 border-b border-[#E4E4E7] bg-[#FCFCFD] px-4 py-3 sm:px-5">
          <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:flex xl:flex-wrap">
              <FilterSelect
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full xl:w-[125px]"
              >
                <option value="all">All time</option>
                <option value="today">Today</option>
                <option value="7days">Last 7 days</option>
              </FilterSelect>

              <FilterSelect
                value={moduleFilter}
                onChange={(e) => {
                  setModuleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full xl:w-[145px]"
              >
                <option value="all">All modules</option>
                {MODULES.map((module) => (
                  <option key={module} value={module}>
                    {formatLabel(module)}
                  </option>
                ))}
              </FilterSelect>

              {/* <FilterSelect
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="col-span-2 w-full sm:col-span-1 xl:w-[155px]"
              >
                <option value="all">All statuses</option>
                {statuses.map((status) => (
                  <option key={status.id} value={status.id}>
                    {`${status.label} (${formatLabel(status.category.replace(/_status$/, ""))})`}
                  </option>
                ))}
              </FilterSelect> */}
            </div>

            <div className="relative w-full xl:max-w-[260px]">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search activities..."
                className="h-9 w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-9 text-[11px] outline-none transition placeholder:text-[#A1A1AA] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/5"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#18181B]"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] text-[#A1A1AA]">
              Showing{" "}
              <span className="font-semibold text-[#52525B]">
                {filteredActivities.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#52525B]">
                {pagination.total}
              </span>{" "}
              activities on this page
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1936B8] transition hover:text-[#142A8F]"
              >
                <X size={12} />
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#F8F9FC]">
                <th className="w-[145px] px-4 py-3 text-[9px] font-bold uppercase tracking-[0.1em] text-[#71717A]">
                  Action
                </th>

                <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-[0.1em] text-[#71717A]">
                  Activity
                </th>

                <th className="w-[130px] px-4 py-3 text-[9px] font-bold uppercase tracking-[0.1em] text-[#71717A]">
                  Module
                </th>

                <th className="w-[180px] px-4 py-3 text-[9px] font-bold uppercase tracking-[0.1em] text-[#71717A]">
                  Actor
                </th>

                <th className="w-[145px] px-4 py-3 text-[9px] font-bold uppercase tracking-[0.1em] text-[#71717A]">
                  Date & Time
                </th>

              </tr>
            </thead>

            <tbody>
              {loading || companyLoading ? (
                [1, 2, 3, 4, 5].map((item) => <ActivitySkeleton key={item} />)
              ) : error ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                      <X size={19} />
                    </div>

                    <p className="text-[12px] font-bold text-[#18181B]">
                      Unable to load activities
                    </p>

                    <p className="mt-1 text-[11px] text-[#71717A]">{error}</p>

                    <button
                      type="button"
                      onClick={() => fetchActivities(1)}
                      className="mt-4 inline-flex h-8 items-center gap-2 rounded-lg bg-[#1936B8] px-3 text-[10px] font-semibold text-white hover:bg-[#142A8F]"
                    >
                      <RefreshCw size={12} />
                      Try again
                    </button>
                  </td>
                </tr>
              ) : filteredActivities.length > 0 ? (
                filteredActivities.map((activity) => (
                  <ActivityRow key={activity.id} activity={activity} />
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#71717A]">
                      <ClipboardList size={19} />
                    </div>

                    <p className="text-[12px] font-bold text-[#18181B]">
                      {pagination.total === 0
                        ? "No activities yet"
                        : "No activities found"}
                    </p>

                    <p className="mt-1 text-[11px] text-[#A1A1AA]">
                      {pagination.total === 0
                        ? "Company activities will appear here when actions are recorded."
                        : "Try changing your search or filters."}
                    </p>

                    {hasFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-3 text-[11px] font-semibold text-[#1936B8]"
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && !error && pagination.last_page > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4E7] px-4 py-3.5 sm:px-5">
            <p className="text-[10px] text-[#71717A]">
              Page{" "}
              <span className="font-semibold text-[#18181B]">
                {pagination.current_page}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#18181B]">
                {pagination.last_page}
              </span>
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changePage(currentPage - 1)}
                disabled={currentPage <= 1 || loading}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-3 text-[10px] font-semibold text-[#52525B] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={13} />
                Previous
              </button>

              <button
                type="button"
                onClick={() => changePage(currentPage + 1)}
                disabled={currentPage >= pagination.last_page || loading}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-3 text-[10px] font-semibold text-[#52525B] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E4E7] bg-[#FCFCFD] px-4 py-3 sm:px-5">
          <span className="text-[10px] text-[#A1A1AA]">
            Company Activity History
          </span>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#A1A1AA]">
            <ArrowUpDown size={11} />
            Newest first
          </span>
        </div>
      </section>
    </div>
  );
}
