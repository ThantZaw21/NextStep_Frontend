
import { useMemo, useState } from "react";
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
  Clock,
  Globe,
  User,
  Building2,
  BriefcaseBusiness,
  FileText,
  Settings,
  LockKeyhole,
  Download,
  Filter,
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

function StatItem({ label, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-[#F59E42]/50">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-500">{label}</p>

          <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#181818]">
            {value}
          </h3>

          <p className="mt-1 text-xs text-zinc-400">{description}</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F59E42]/10 text-[#F59E42]">
          <Icon size={20} />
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
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700">
      <Icon size={14} />
      {category}
    </span>
  );
}

function SeverityBadge({ severity }) {
  const styles = {
    Normal: "bg-zinc-100 text-zinc-600",
    Warning: "bg-[#F59E42]/10 text-[#A65D12]",
    Critical: "bg-red-50 text-red-600",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
        styles[severity] || styles.Normal
      }`}
    >
      {severity === "Critical" ? (
        <AlertTriangle size={14} />
      ) : severity === "Warning" ? (
        <AlertTriangle size={14} />
      ) : (
        <ShieldCheck size={14} />
      )}
      {severity}
    </span>
  );
}

function getToday() {
  return new Date().toISOString().slice(0, 10);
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
      const searchValue = search.toLowerCase();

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
  }, [logs, search, categoryFilter, severityFilter, dateFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredLogs.length / itemsPerPage)
  );

  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "nextstep-audit-logs.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const resetPage = () => setCurrentPage(1);

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#181818]">
            Audit Logs
          </h1>

          <p className="mt-1 text-sm text-zinc-500">
            Monitor and review important activities across the platform.
          </p>
        </div>

        <button
          onClick={handleExport}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-[#181818] transition hover:border-[#F59E42] hover:bg-[#F59E42]/5"
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatItem
          label="Total Activities"
          value={stats.total}
          icon={Activity}
          description="All recorded activities"
        />

        <StatItem
          label="Today's Activities"
          value={stats.today}
          icon={Clock}
          description="Activities recorded today"
        />

        <StatItem
          label="User Actions"
          value={stats.userActions}
          icon={Users}
          description="User-related activity records"
        />

        <StatItem
          label="Security Events"
          value={stats.security}
          icon={ShieldCheck}
          description="Authentication and security events"
        />
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <div className="flex flex-col gap-3">
          {/* Search */}
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <input
              type="text"
              placeholder="Search actor, action, target or IP address..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
              className="h-12 w-full rounded-xl border border-zinc-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#F59E42] focus:ring-2 focus:ring-[#F59E42]/10"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                resetPage();
              }}
              className="h-11 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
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
              className="h-11 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
            >
              <option value="All">All Severity</option>
              <option value="Normal">Normal</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                resetPage();
              }}
              className="h-11 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
            />

            {(search ||
              categoryFilter !== "All" ||
              severityFilter !== "All" ||
              dateFilter) && (
              <button
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("All");
                  setSeverityFilter("All");
                  setDateFilter("");
                  resetPage();
                }}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-zinc-200 px-4 text-sm text-zinc-500 transition hover:bg-zinc-100"
              >
                <X size={15} />
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] text-left">
            <thead className="border-b border-zinc-200 bg-zinc-50/80">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Actor
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Action
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Target
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Category
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Date & Time
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Severity
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {paginatedLogs.map((log) => (
                <tr
                  key={log.id}
                  className="transition hover:bg-zinc-50/70"
                >
                  {/* Actor */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500">
                        <User size={17} />
                      </div>

                      <div>
                        <p className="text-sm font-medium text-[#181818]">
                          {log.actor}
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          {log.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Action */}
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-[#181818]">
                      {log.action}
                    </p>
                  </td>

                  {/* Target */}
                  <td className="px-6 py-4">
                    <p className="text-sm text-zinc-600">
                      {log.target}
                    </p>
                  </td>

                  {/* Category */}
                  <td className="px-6 py-4">
                    <CategoryBadge category={log.category} />
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4">
                    <p className="text-sm text-zinc-600">
                      {formatDateTime(log.date)}
                    </p>
                  </td>

                  {/* Severity */}
                  <td className="px-6 py-4">
                    <SeverityBadge severity={log.severity} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex justify-end">
                      <button
                        onClick={() => setSelectedLog(log)}
                        title="View details"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:border-[#F59E42] hover:bg-[#F59E42]/10 hover:text-[#181818]"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty state */}
              {paginatedLogs.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                      <Activity size={22} />
                    </div>

                    <p className="mt-4 font-medium text-[#181818]">
                      No activity records found
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
                      Try adjusting your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredLogs.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-zinc-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">
              Showing{" "}
              <span className="font-medium text-[#181818]">
                {(currentPage - 1) * itemsPerPage + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium text-[#181818]">
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredLogs.length
                )}
              </span>{" "}
              of{" "}
              <span className="font-medium text-[#181818]">
                {filteredLogs.length}
              </span>{" "}
              activities
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-[#181818] px-3 text-sm font-medium text-white">
                {currentPage}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[#181818]">
                  Activity Details
                </h2>

                <p className="mt-1 text-sm text-zinc-500">
                  Audit record #{selectedLog.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedLog(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-6 px-6 py-6">
              {/* Action title */}
              <div>
                <h3 className="text-lg font-semibold text-[#181818]">
                  {selectedLog.action}
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  <CategoryBadge category={selectedLog.category} />
                  <SeverityBadge severity={selectedLog.severity} />
                </div>
              </div>

              {/* Actor */}
              <div className="flex items-start gap-3">
                <User size={18} className="mt-0.5 text-zinc-400" />

                <div>
                  <p className="text-xs font-medium text-zinc-400">
                    Actor
                  </p>

                  <p className="mt-1 text-sm font-medium text-[#181818]">
                    {selectedLog.actor}
                  </p>

                  <p className="mt-1 text-sm text-zinc-500">
                    {selectedLog.email}
                  </p>
                </div>
              </div>

              {/* Target */}
              <div className="flex items-start gap-3">
                <FileText size={18} className="mt-0.5 text-zinc-400" />

                <div>
                  <p className="text-xs font-medium text-zinc-400">
                    Target
                  </p>

                  <p className="mt-1 text-sm text-[#181818]">
                    {selectedLog.target}
                  </p>
                </div>
              </div>

              {/* Date */}
              <div className="flex items-start gap-3">
                <Calendar size={18} className="mt-0.5 text-zinc-400" />

                <div>
                  <p className="text-xs font-medium text-zinc-400">
                    Date & Time
                  </p>

                  <p className="mt-1 text-sm text-[#181818]">
                    {formatDateTime(selectedLog.date)}
                  </p>
                </div>
              </div>

              {/* IP Address */}
              <div className="flex items-start gap-3">
                <Globe size={18} className="mt-0.5 text-zinc-400" />

                <div>
                  <p className="text-xs font-medium text-zinc-400">
                    IP Address
                  </p>

                  <p className="mt-1 text-sm text-[#181818]">
                    {selectedLog.ip}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-xs font-medium text-zinc-400">
                  Description
                </p>

                <div className="mt-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-sm leading-6 text-zinc-600">
                    {selectedLog.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end border-t border-zinc-200 bg-zinc-50 px-6 py-4">
              <button
                onClick={() => setSelectedLog(null)}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-zinc-500 transition hover:bg-zinc-100"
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
