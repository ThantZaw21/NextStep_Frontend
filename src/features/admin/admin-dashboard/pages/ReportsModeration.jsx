
import { useMemo, useState } from "react";
import {
  Search,
  Flag,
  Clock,
  CircleCheck,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  UserRound,
  Calendar,
  FileText,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Ban,
  MessageSquareWarning,
} from "lucide-react";

const mockReports = [
  {
    id: 1,
    reportedItem: "Frontend Developer Job",
    reportedUser: "TechVision Solutions",
    reporter: "Aung Aung",
    type: "Job Post",
    reason: "Misleading Information",
    date: "2026-11-29",
    status: "Pending",
    description:
      "The job posting contains misleading salary information. The salary displayed in the listing is different from the information provided after contacting the company.",
  },
  {
    id: 2,
    reportedItem: "Suspicious Account",
    reportedUser: "unknownuser@gmail.com",
    reporter: "Su Su",
    type: "User",
    reason: "Fake Account",
    date: "2026-11-28",
    status: "Under Review",
    description:
      "This account appears to be impersonating a legitimate recruiter and requesting personal information from job seekers.",
  },
  {
    id: 3,
    reportedItem: "Backend Developer Internship",
    reportedUser: "Global Digital Co.",
    reporter: "Kyaw Kyaw",
    type: "Job Post",
    reason: "Spam",
    date: "2026-11-27",
    status: "Pending",
    description:
      "The internship listing appears to be duplicated multiple times on the platform.",
  },
  {
    id: 4,
    reportedItem: "Inappropriate Profile",
    reportedUser: "Ei Ei",
    reporter: "Thiri",
    type: "User",
    reason: "Inappropriate Content",
    date: "2026-11-26",
    status: "Resolved",
    description:
      "The profile contains inappropriate content that violates platform guidelines.",
  },
  {
    id: 5,
    reportedItem: "UI/UX Designer",
    reportedUser: "Creative Studio",
    reporter: "Min Min",
    type: "Job Post",
    reason: "Expired Listing",
    date: "2026-11-25",
    status: "Dismissed",
    description:
      "The reporter believes the job listing is expired. After review, the post was still within its application period.",
  },
  {
    id: 6,
    reportedItem: "Recruiter Account",
    reportedUser: "recruiter@example.com",
    reporter: "Zaw Zaw",
    type: "User",
    reason: "Suspicious Activity",
    date: "2026-11-24",
    status: "Pending",
    description:
      "The recruiter is reportedly sending unrelated messages to job seekers.",
  },
  {
    id: 7,
    reportedItem: "Junior PHP Developer",
    reportedUser: "Future Tech Group",
    reporter: "Htet Htet",
    type: "Job Post",
    reason: "Misleading Information",
    date: "2026-11-23",
    status: "Under Review",
    description:
      "The job description does not match the requirements discussed during the interview.",
  },
  {
    id: 8,
    reportedItem: "Candidate Profile",
    reportedUser: "Aye Aye",
    reporter: "Mya Mya",
    type: "User",
    reason: "Spam",
    date: "2026-11-22",
    status: "Resolved",
    description:
      "The account was reported for sending repeated spam messages to other platform members.",
  },
];

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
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

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    "Under Review": "bg-[#F59E42]/10 text-[#A65D12]",
    Resolved: "bg-emerald-50 text-emerald-700",
    Dismissed: "bg-zinc-100 text-zinc-600",
    Removed: "bg-red-50 text-red-600",
  };

  const icons = {
    Pending: Clock,
    "Under Review": Eye,
    Resolved: CircleCheck,
    Dismissed: Ban,
    Removed: ShieldAlert,
  };

  const Icon = icons[status] || Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
        styles[status] || styles.Pending
      }`}
    >
      <Icon size={14} />
      {status}
    </span>
  );
}

function TypeBadge({ type }) {
  return (
    <span className="inline-flex items-center rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700">
      {type}
    </span>
  );
}

export default function ReportsModeration() {
  const [reports, setReports] = useState(mockReports);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selectedReport, setSelectedReport] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  // Statistics
  const stats = useMemo(() => {
    return {
      total: reports.length,
      pending: reports.filter((report) => report.status === "Pending").length,
      reviewing: reports.filter(
        (report) => report.status === "Under Review"
      ).length,
      resolved: reports.filter(
        (report) =>
          report.status === "Resolved" ||
          report.status === "Dismissed" ||
          report.status === "Removed"
      ).length,
    };
  }, [reports]);

  // Search and filtering
  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        report.reportedItem.toLowerCase().includes(searchValue) ||
        report.reportedUser.toLowerCase().includes(searchValue) ||
        report.reporter.toLowerCase().includes(searchValue) ||
        report.reason.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || report.status === statusFilter;

      const matchesType =
        typeFilter === "All" || report.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [reports, search, statusFilter, typeFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredReports.length / itemsPerPage)
  );

  const paginatedReports = filteredReports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Update report status
  const handleUpdateStatus = (reportId, newStatus) => {
    setReports((prevReports) =>
      prevReports.map((report) =>
        report.id === reportId
          ? { ...report, status: newStatus }
          : report
      )
    );

    setSelectedReport(null);
  };

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handleTypeFilter = (value) => {
    setTypeFilter(value);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#181818]">
            Reports & Moderation
          </h1>

          <p className="mt-1 text-sm text-zinc-500">
            Review reported accounts and content to maintain platform integrity.
          </p>
        </div>

        <p className="text-sm text-zinc-500">
          <span className="font-medium text-[#181818]">
            {filteredReports.length}
          </span>{" "}
          reports found
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatItem
          label="Total Reports"
          value={stats.total}
          icon={MessageSquareWarning}
          description="All submitted reports"
        />

        <StatItem
          label="Pending"
          value={stats.pending}
          icon={Clock}
          description="Waiting for review"
        />

        <StatItem
          label="Under Review"
          value={stats.reviewing}
          icon={Eye}
          description="Currently being reviewed"
        />

        <StatItem
          label="Resolved"
          value={stats.resolved}
          icon={CircleCheck}
          description="Completed or dismissed"
        />
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <input
              type="text"
              placeholder="Search reported item, user or reporter..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="h-12 w-full rounded-xl border border-zinc-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#F59E42] focus:ring-2 focus:ring-[#F59E42]/10"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={typeFilter}
              onChange={(e) => handleTypeFilter(e.target.value)}
              className="h-12 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
            >
              <option value="All">All Types</option>
              <option value="Job Post">Job Post</option>
              <option value="User">User</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilter(e.target.value)}
              className="h-12 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Under Review">Under Review</option>
              <option value="Resolved">Resolved</option>
              <option value="Dismissed">Dismissed</option>
              <option value="Removed">Removed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reports Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="border-b border-zinc-200 bg-zinc-50/80">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Reported Item
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Type
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Reason
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Reporter
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Date
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Status
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {paginatedReports.map((report) => (
                <tr
                  key={report.id}
                  className="transition hover:bg-zinc-50/70"
                >
                  {/* Reported Item */}
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-[#181818]">
                        {report.reportedItem}
                      </p>

                      <p className="mt-1 text-sm text-zinc-500">
                        {report.reportedUser}
                      </p>
                    </div>
                  </td>

                  {/* Type */}
                  <td className="px-6 py-4">
                    <TypeBadge type={report.type} />
                  </td>

                  {/* Reason */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-zinc-600">
                      {report.reason}
                    </span>
                  </td>

                  {/* Reporter */}
                  <td className="px-6 py-4">
                    <span className="text-sm text-zinc-600">
                      {report.reporter}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4 text-sm text-zinc-500">
                    {formatDate(report.date)}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <StatusBadge status={report.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end">
                      <button
                        onClick={() => setSelectedReport(report)}
                        title="Review report"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:border-[#F59E42] hover:bg-[#F59E42]/10 hover:text-[#181818]"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty State */}
              {paginatedReports.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                      <Flag size={22} />
                    </div>

                    <p className="mt-4 font-medium text-[#181818]">
                      No reports found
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
        {filteredReports.length > 0 && (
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
                  filteredReports.length
                )}
              </span>{" "}
              of{" "}
              <span className="font-medium text-[#181818]">
                {filteredReports.length}
              </span>{" "}
              reports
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

      {/* Report Review Modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedReport(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[#181818]">
                  Review Report
                </h2>

                <p className="mt-1 text-sm text-zinc-500">
                  Report #{selectedReport.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedReport(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-[#181818]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-6 px-6 py-6">
              {/* Reported Item */}
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F59E42]/10 text-[#F59E42]">
                  <AlertTriangle size={24} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-[#181818]">
                    {selectedReport.reportedItem}
                  </h3>

                  <p className="mt-1 text-sm text-zinc-500">
                    {selectedReport.reportedUser}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <TypeBadge type={selectedReport.type} />
                    <StatusBadge status={selectedReport.status} />
                  </div>
                </div>
              </div>

              {/* Report Information */}
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <UserRound size={18} className="mt-0.5 text-zinc-400" />

                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Reported By
                    </p>

                    <p className="mt-1 text-sm text-[#181818]">
                      {selectedReport.reporter}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Flag size={18} className="mt-0.5 text-zinc-400" />

                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Report Reason
                    </p>

                    <p className="mt-1 text-sm text-[#181818]">
                      {selectedReport.reason}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar size={18} className="mt-0.5 text-zinc-400" />

                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Report Date
                    </p>

                    <p className="mt-1 text-sm text-[#181818]">
                      {formatDate(selectedReport.date)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-xs font-medium text-zinc-400">
                  Report Details
                </p>

                <div className="mt-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-sm leading-6 text-zinc-600">
                    {selectedReport.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-4">
              <div className="flex flex-col gap-2">
                {selectedReport.status !== "Resolved" &&
                  selectedReport.status !== "Dismissed" &&
                  selectedReport.status !== "Removed" && (
                    <>
                      {selectedReport.status === "Pending" && (
                        <button
                          onClick={() =>
                            handleUpdateStatus(
                              selectedReport.id,
                              "Under Review"
                            )
                          }
                          className="flex items-center justify-center gap-2 rounded-xl border border-[#F59E42]/40 bg-[#F59E42]/10 px-4 py-2.5 text-sm font-medium text-[#181818] transition hover:bg-[#F59E42]/20"
                        >
                          <Eye size={16} />
                          Mark Under Review
                        </button>
                      )}

                      <button
                        onClick={() =>
                          handleUpdateStatus(selectedReport.id, "Resolved")
                        }
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#181818] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800"
                      >
                        <CheckCircle2 size={16} />
                        Resolve Report
                      </button>

                      <button
                        onClick={() =>
                          handleUpdateStatus(selectedReport.id, "Dismissed")
                        }
                        className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
                      >
                        <Ban size={16} />
                        Dismiss Report
                      </button>

                      {selectedReport.type === "Job Post" && (
                        <button
                          onClick={() =>
                            handleUpdateStatus(selectedReport.id, "Removed")
                          }
                          className="flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
                        >
                          <ShieldAlert size={16} />
                          Remove Reported Post
                        </button>
                      )}
                    </>
                  )}

                <button
                  onClick={() => setSelectedReport(null)}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-zinc-500 transition hover:bg-zinc-100"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
