import { useMemo, useState, useEffect } from "react";
import {
  Search,
  Activity,
  Users,
  ShieldCheck,
  AlertTriangle,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Calendar,
  Globe,
  User,
  Building2,
  BriefcaseBusiness,
  FileText,
  Settings,
  LockKeyhole,
  Download,
  SlidersHorizontal,
  Clock,
} from "lucide-react";

const mockLogs = [
  {
    id: 1,
    actor: "Admin User",
    email: "admin@nextstep.com",
    action: "Company Verified",
    category: "Company",
    target: "Tech Solutions Myanmar",
    description:
      "The company registration and verification documents were reviewed and the company was verified.",
    date: "2026-12-01T09:30:00",
    ip: "192.168.1.10",
    severity: "Normal",
  },
  {
    id: 2,
    actor: "Admin User",
    email: "admin@nextstep.com",
    action: "User Suspended",
    category: "User",
    target: "John Doe",
    description:
      "The user account was suspended following a review of reported activities.",
    date: "2026-12-01T08:45:00",
    ip: "192.168.1.10",
    severity: "Warning",
  },
  {
    id: 3,
    actor: "Recruiter",
    email: "recruiter@company.com",
    action: "Job Post Created",
    category: "Post",
    target: "Frontend Developer",
    description:
      "A new job post for Frontend Developer was created and submitted to the platform.",
    date: "2026-12-01T08:20:00",
    ip: "192.168.1.25",
    severity: "Normal",
  },
  {
    id: 4,
    actor: "Admin User",
    email: "admin@nextstep.com",
    action: "Post Removed",
    category: "Moderation",
    target: "Suspicious Job Listing",
    description:
      "A reported job post was removed after moderation review.",
    date: "2026-11-30T16:10:00",
    ip: "192.168.1.10",
    severity: "Warning",
  },
  {
    id: 5,
    actor: "Jane Smith",
    email: "jane@example.com",
    action: "Login Successful",
    category: "Security",
    target: "User Account",
    description:
      "The user successfully authenticated and accessed the platform.",
    date: "2026-11-30T14:30:00",
    ip: "192.168.1.50",
    severity: "Normal",
  },
  {
    id: 6,
    actor: "Admin User",
    email: "admin@nextstep.com",
    action: "Settings Updated",
    category: "System",
    target: "Platform Settings",
    description:
      "Platform configuration settings were updated by the administrator.",
    date: "2026-11-30T13:15:00",
    ip: "192.168.1.10",
    severity: "Warning",
  },
  {
    id: 7,
    actor: "Recruiter",
    email: "hr@company.com",
    action: "Company Profile Updated",
    category: "Company",
    target: "ABC Technology",
    description:
      "Company profile information was updated, including the company description and contact details.",
    date: "2026-11-29T11:40:00",
    ip: "192.168.1.31",
    severity: "Normal",
  },
  {
    id: 8,
    actor: "Admin User",
    email: "admin@nextstep.com",
    action: "Report Resolved",
    category: "Moderation",
    target: "Report #104",
    description:
      "A reported user profile was reviewed and the report was marked as resolved.",
    date: "2026-11-29T10:15:00",
    ip: "192.168.1.10",
    severity: "Normal",
  },
  {
    id: 9,
    actor: "Mark Wilson",
    email: "mark@example.com",
    action: "Login Failed",
    category: "Security",
    target: "User Account",
    description:
      "An unsuccessful login attempt occurred due to invalid credentials.",
    date: "2026-11-28T18:50:00",
    ip: "192.168.1.66",
    severity: "Critical",
  },
  {
    id: 10,
    actor: "Admin User",
    email: "admin@nextstep.com",
    action: "Notification Sent",
    category: "System",
    target: "Platform Announcement",
    description:
      "A platform-wide notification was sent to all registered users.",
    date: "2026-11-28T15:20:00",
    ip: "192.168.1.10",
    severity: "Normal",
  },
  {
    id: 11,
    actor: "Recruiter",
    email: "hr@company.com",
    action: "Candidate Shortlisted",
    category: "Application",
    target: "Application #245",
    description:
      "A candidate was shortlisted for the Software Developer position.",
    date: "2026-11-27T14:00:00",
    ip: "192.168.1.31",
    severity: "Normal",
  },
  {
    id: 12,
    actor: "Admin User",
    email: "admin@nextstep.com",
    action: "Company Verification Rejected",
    category: "Company",
    target: "Unknown Company",
    description:
      "Company verification was rejected because the submitted documents were incomplete.",
    date: "2026-11-27T09:10:00",
    ip: "192.168.1.10",
    severity: "Warning",
  },
];

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const formatDateTime = (date) =>
  new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

function getToday() {
  const date = new Date();
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function StatCard({ label, value, icon: Icon, description, color }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="group rounded-[22px] border border-[#EAEAF2] bg-white p-5 shadow-[0_3px_15px_rgba(30,30,60,0.025)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(30,30,60,0.07)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#77798B]">
            {label}
          </p>

          <h3 className="mt-3 text-[27px] font-semibold tracking-tight text-[#202033]">
            {value}
          </h3>

          <p className="mt-1 text-xs text-[#A1A2B1]">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${
            colors[color] || colors.indigo
          }`}
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  );
}

function CategoryBadge({ category }) {
  const icons = {
    User: Users,
    Company: Building2,
    Post: BriefcaseBusiness,
    Moderation: ShieldCheck,
    Security: LockKeyhole,
    System: Settings,
    Application: FileText,
  };

  const Icon = icons[category] || Activity;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600">
      <Icon size={13} />
      {category}
    </span>
  );
}

function SeverityBadge({ severity }) {
  const styles = {
    Normal: "bg-emerald-50 text-emerald-700",
    Warning: "bg-amber-50 text-amber-700",
    Critical: "bg-rose-50 text-rose-600",
  };

  const dots = {
    Normal: "bg-emerald-500",
    Warning: "bg-amber-500",
    Critical: "bg-rose-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
        styles[severity] || styles.Normal
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          dots[severity] || dots.Normal
        }`}
      />
      {severity}
    </span>
  );
}

function IconButton({ onClick, title, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
    >
      {children}
    </button>
  );
}

function DetailItem({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-500 shadow-sm">
        <Icon size={16} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-medium text-[#A1A2B1]">
          {label}
        </p>

        <div className="mt-1 text-sm font-medium text-[#303145]">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function AuditLogs() {
  const [logs] = useState(mockLogs);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");

  const [selectedLog, setSelectedLog] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 7;

  // Statistics
  const stats = useMemo(() => {
    const today = getToday();

    return {
      total: logs.length,
      today: logs.filter(
        (log) => log.date.slice(0, 10) === today
      ).length,
      userActions: logs.filter(
        (log) => log.category === "User"
      ).length,
      security: logs.filter(
        (log) => log.category === "Security"
      ).length,
    };
  }, [logs]);

  // Search and filters
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        log.actor.toLowerCase().includes(searchValue) ||
        log.email.toLowerCase().includes(searchValue) ||
        log.action.toLowerCase().includes(searchValue) ||
        log.target.toLowerCase().includes(searchValue) ||
        log.description.toLowerCase().includes(searchValue) ||
        log.ip.toLowerCase().includes(searchValue);

      const matchesCategory =
        categoryFilter === "All" ||
        log.category === categoryFilter;

      const matchesSeverity =
        severityFilter === "All" ||
        log.severity === severityFilter;

      const matchesDate =
        !dateFilter || log.date.slice(0, 10) === dateFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesSeverity &&
        matchesDate
      );
    });
  }, [
    logs,
    search,
    categoryFilter,
    severityFilter,
    dateFilter,
  ]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredLogs.length / itemsPerPage)
  );

  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const resetPage = () => setCurrentPage(1);

  // Export filtered logs
  const handleExport = () => {
    const headers = [
      "Actor",
      "Email",
      "Action",
      "Category",
      "Target",
      "Description",
      "Date",
      "IP Address",
      "Severity",
    ];

    const rows = filteredLogs.map((log) => [
      log.actor,
      log.email,
      log.action,
      log.category,
      log.target,
      log.description,
      log.date,
      log.ip,
      log.severity,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "nextstep-audit-logs.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setSeverityFilter("All");
    setDateFilter("");
    resetPage();
  };

  const hasActiveFilters =
    search ||
    categoryFilter !== "All" ||
    severityFilter !== "All" ||
    dateFilter;

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#A1A2B1]">
            <span>Administration</span>
            <span>/</span>
            <span className="text-indigo-600">Audit Logs</span>
          </div>

          <h1 className="text-[26px] font-semibold tracking-tight text-[#202033]">
            Audit Logs
          </h1>

          <p className="mt-1 text-sm text-[#858698]">
            Monitor and review important activities across the platform.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={filteredLogs.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#EAEAF2] bg-white px-5 py-3 text-sm font-semibold text-[#55566B] shadow-[0_2px_8px_rgba(30,30,60,0.02)] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Activities"
          value={stats.total}
          icon={Activity}
          color="indigo"
          description="All recorded activities"
        />

        <StatCard
          label="Today's Activities"
          value={stats.today}
          icon={Clock}
          color="violet"
          description="Activities recorded today"
        />

        <StatCard
          label="User Actions"
          value={stats.userActions}
          icon={Users}
          color="emerald"
          description="User-related activity records"
        />

        <StatCard
          label="Security Events"
          value={stats.security}
          icon={ShieldCheck}
          color="amber"
          description="Authentication and security events"
        />
      </div>

      {/* Audit Logs Section */}
      <div className="overflow-hidden rounded-[22px] border border-[#EAEAF2] bg-white shadow-[0_3px_15px_rgba(30,30,60,0.025)]">
        {/* Section Header */}
        <div className="flex flex-col gap-3 border-b border-[#F0F0F5] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#202033]">
              Activity History
            </h2>

            <p className="mt-1 text-xs text-[#A1A2B1]">
              Review administrative, user, and system activities.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#EAEAF2] bg-[#FAFAFC] px-3 py-2 text-xs font-medium text-[#77798B]">
            <Activity size={14} className="text-indigo-500" />
            {filteredLogs.length} records found
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4 border-b border-[#F0F0F5] p-5">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A2B1]"
            />

            <input
              type="text"
              placeholder="Search actor, action, target or IP address..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
              className="h-11 w-full rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] pl-11 pr-4 text-sm text-[#343548] outline-none transition placeholder:text-[#A1A2B1] focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex items-center gap-2 text-xs font-medium text-[#A1A2B1]">
              <SlidersHorizontal size={15} />
              Filters
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                resetPage();
              }}
              className="h-10 min-w-[160px] rounded-xl border border-[#E9E9F0] bg-white px-3 text-sm text-[#686A7D] outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              <option value="All">All Categories</option>
              <option value="User">User</option>
              <option value="Company">Company</option>
              <option value="Post">Post</option>
              <option value="Moderation">Moderation</option>
              <option value="Security">Security</option>
              <option value="System">System</option>
              <option value="Application">Application</option>
            </select>

            <select
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                resetPage();
              }}
              className="h-10 min-w-[145px] rounded-xl border border-[#E9E9F0] bg-white px-3 text-sm text-[#686A7D] outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              <option value="All">All Severity</option>
              <option value="Normal">Normal</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
            </select>

            <div className="relative">
              <Calendar
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A2B1]"
              />

              <input
                type="date"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  resetPage();
                }}
                className="h-10 rounded-xl border border-[#E9E9F0] bg-white pl-9 pr-3 text-sm text-[#686A7D] outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#EAEAF2] px-4 text-sm font-medium text-[#77798B] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <X size={15} />
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] text-left">
            <thead className="border-b border-[#EEEEF4] bg-[#FAFAFC]">
              <tr>
                {[
                  "Actor",
                  "Action",
                  "Target",
                  "Category",
                  "Date & Time",
                  "Severity",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-6 py-4 text-[10px] font-semibold uppercase tracking-[1.1px] text-[#9293A3]"
                  >
                    {heading}
                  </th>
                ))}

                <th className="px-6 py-4 text-right text-[10px] font-semibold uppercase tracking-[1.1px] text-[#9293A3]">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F1F1F5]">
              {paginatedLogs.map((log) => (
                <tr
                  key={log.id}
                  className="transition-colors duration-150 hover:bg-[#FAFAFD]"
                >
                  {/* Actor */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-indigo-50 text-indigo-600">
                        <User size={17} strokeWidth={1.8} />
                      </div>

                      <div>
                        <p className="text-[13px] font-semibold text-[#303145]">
                          {log.actor}
                        </p>

                        <p className="mt-1 text-xs text-[#A1A2B1]">
                          {log.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Action */}
                  <td className="px-6 py-4">
                    <p className="text-[13px] font-semibold text-[#45465A]">
                      {log.action}
                    </p>
                  </td>

                  {/* Target */}
                  <td className="px-6 py-4">
                    <p className="text-sm text-[#686A7D]">
                      {log.target}
                    </p>
                  </td>

                  {/* Category */}
                  <td className="px-6 py-4">
                    <CategoryBadge category={log.category} />
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4">
                    <p className="text-xs font-medium text-[#686A7D]">
                      {formatDate(log.date)}
                    </p>

                    <p className="mt-1 text-[11px] text-[#A1A2B1]">
                      {new Date(log.date).toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </td>

                  {/* Severity */}
                  <td className="px-6 py-4">
                    <SeverityBadge severity={log.severity} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex justify-end">
                      <IconButton
                        title="View activity details"
                        onClick={() => setSelectedLog(log)}
                      >
                        <Eye size={16} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty State */}
              {paginatedLogs.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
                      <Activity size={23} strokeWidth={1.7} />
                    </div>

                    <p className="mt-4 text-sm font-semibold text-[#303145]">
                      No activity records found
                    </p>

                    <p className="mt-1 text-xs text-[#A1A2B1]">
                      Try adjusting your search or filters.
                    </p>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-4 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
                      >
                        Clear all filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredLogs.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-[#F0F0F5] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#9293A3]">
              Showing{" "}
              <span className="font-semibold text-[#303145]">
                {(currentPage - 1) * itemsPerPage + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-[#303145]">
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredLogs.length
                )}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#303145]">
                {filteredLogs.length}
              </span>{" "}
              activities
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white shadow-[0_3px_8px_rgba(79,70,229,0.2)]">
                {currentPage}
              </span>

              <span className="px-1 text-xs text-[#A1A2B1]">
                of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Activity Details Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17172B]/35 p-4 backdrop-blur-[3px]"
          onClick={() => setSelectedLog(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-details-title"
            className="w-full max-w-[560px] overflow-hidden rounded-[24px] border border-white/70 bg-white shadow-[0_25px_80px_rgba(20,20,50,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#F0F0F5] px-6 py-5">
              <div>
                <h2
                  id="activity-details-title"
                  className="text-lg font-semibold text-[#202033]"
                >
                  Activity Details
                </h2>

                <p className="mt-1 text-xs text-[#999AA8]">
                  Audit record #{selectedLog.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#9293A3] transition hover:bg-[#F4F4F8] hover:text-[#303145]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="max-h-[70vh] space-y-6 overflow-y-auto px-6 py-6">
              {/* Activity Heading */}
              <div>
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] bg-indigo-50 text-indigo-600">
                    <Activity size={21} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold leading-6 text-[#303145]">
                      {selectedLog.action}
                    </h3>

                    <p className="mt-1 text-xs text-[#A1A2B1]">
                      {selectedLog.target}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <CategoryBadge category={selectedLog.category} />
                  <SeverityBadge severity={selectedLog.severity} />
                </div>
              </div>

              {/* Activity Information */}
              <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#EEEEF4] bg-[#FAFAFC] p-4 sm:grid-cols-2">
                <DetailItem icon={User} label="Actor">
                  {selectedLog.actor}
                </DetailItem>

                <DetailItem icon={Globe} label="IP Address">
                  <span className="font-mono text-[13px]">
                    {selectedLog.ip}
                  </span>
                </DetailItem>

                <DetailItem icon={Calendar} label="Date">
                  {formatDate(selectedLog.date)}
                </DetailItem>

                <DetailItem icon={Clock} label="Time">
                  {new Date(selectedLog.date).toLocaleTimeString(
                    "en-US",
                    {
                      hour: "numeric",
                      minute: "2-digit",
                    }
                  )}
                </DetailItem>
              </div>

              {/* Email */}
              <DetailItem icon={Users} label="Actor Email">
                <span className="break-all">{selectedLog.email}</span>
              </DetailItem>

              {/* Target */}
              <DetailItem icon={FileText} label="Target">
                {selectedLog.target}
              </DetailItem>

              {/* Description */}
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <FileText size={15} className="text-indigo-500" />

                  <p className="text-xs font-semibold text-[#55566B]">
                    Activity Description
                  </p>
                </div>

                <div className="rounded-xl border border-[#EEEEF4] bg-[#FAFAFC] p-4">
                  <p className="text-sm leading-6 text-[#686A7D]">
                    {selectedLog.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t border-[#F0F0F5] bg-[#FCFCFE] px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#858698] transition hover:bg-[#F1F1F6] hover:text-[#303145]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}