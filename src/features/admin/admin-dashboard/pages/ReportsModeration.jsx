import { useEffect, useMemo, useState } from "react";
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
  SlidersHorizontal,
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
  new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

function StatCard({ label, value, icon: Icon, description, accent }) {
  return (
    <div className="group rounded-[22px] border border-[#EAEAF2] bg-white p-5 shadow-[0_3px_15px_rgba(30,30,60,0.025)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(30,30,60,0.07)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#77798B]">
            {label}
          </p>

          <h3 className="mt-3 text-[28px] font-bold tracking-tight text-[#202033]">
            {value.toLocaleString()}
          </h3>

          <p className="mt-1 text-xs text-[#A1A2B1]">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${accent}`}
        >
          <Icon size={20} strokeWidth={1.9} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    "Under Review": "bg-indigo-50 text-indigo-600",
    Resolved: "bg-emerald-50 text-emerald-700",
    Dismissed: "bg-[#F1F1F6] text-[#77798B]",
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
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
        styles[status] || styles.Pending
      }`}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}

function TypeBadge({ type }) {
  const isJobPost = type === "Job Post";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-semibold ${
        isJobPost
          ? "bg-indigo-50 text-indigo-600"
          : "bg-violet-50 text-violet-600"
      }`}
    >
      {type}
    </span>
  );
}

function getInitials(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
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
  const stats = useMemo(
    () => ({
      total: reports.length,
      pending: reports.filter(
        (report) => report.status === "Pending"
      ).length,
      reviewing: reports.filter(
        (report) => report.status === "Under Review"
      ).length,
      resolved: reports.filter((report) =>
        ["Resolved", "Dismissed", "Removed"].includes(report.status)
      ).length,
    }),
    [reports]
  );

  // Search and filtering
  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const searchValue = search.toLowerCase().trim();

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

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Update report status
  const handleUpdateStatus = (reportId, newStatus) => {
    setReports((previous) =>
      previous.map((report) =>
        report.id === reportId
          ? { ...report, status: newStatus }
          : report
      )
    );

    setSelectedReport(null);
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">

      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[1.8px] text-indigo-500">
            Administration / Reports
          </p>

          <h1 className="text-[28px] font-bold tracking-tight text-[#202033]">
            Reports & Moderation
          </h1>

          <p className="mt-1.5 text-sm text-[#898A9B]">
            Review reported accounts and content to maintain platform integrity.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#EAEAF2] bg-white px-4 py-2.5 text-sm text-[#77798B] shadow-sm">
          <Flag size={16} className="text-indigo-500" />

          <span>
            <strong className="text-[#202033]">
              {filteredReports.length}
            </strong>{" "}
            reports found
          </span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Reports"
          value={stats.total}
          icon={MessageSquareWarning}
          description="All submitted reports"
          accent="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          label="Pending"
          value={stats.pending}
          icon={Clock}
          description="Waiting for review"
          accent="bg-amber-50 text-amber-600"
        />

        <StatCard
          label="Under Review"
          value={stats.reviewing}
          icon={Eye}
          description="Currently being reviewed"
          accent="bg-violet-50 text-violet-600"
        />

        <StatCard
          label="Resolved"
          value={stats.resolved}
          icon={CircleCheck}
          description="Completed or dismissed"
          accent="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Main Reports Section */}
      <section className="overflow-hidden rounded-[22px] border border-[#EAEAF2] bg-white shadow-[0_3px_15px_rgba(30,30,60,0.025)]">

        {/* Section Heading and Filters */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#F0F0F5] px-5 py-5 lg:flex-row lg:items-center lg:px-6">
          <div>
            <h2 className="text-[16px] font-bold text-[#202033]">
              All Reports
            </h2>

            <p className="mt-1 text-xs text-[#9697A6]">
              Browse, review and manage reported content.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            {/* Search */}
            <div className="relative min-w-0 sm:w-[260px]">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A2A3B1]"
              />

              <input
                type="text"
                placeholder="Search reports..."
                value={search}
                onChange={(e) =>
                  handleFilterChange(setSearch, e.target.value)
                }
                className="h-11 w-full rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] pl-10 pr-4 text-[13px] text-[#303044] outline-none transition placeholder:text-[#A5A6B3] focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            {/* Type Filter */}
            <div className="relative">
              <SlidersHorizontal
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9293A2]"
              />

              <select
                value={typeFilter}
                onChange={(e) =>
                  handleFilterChange(setTypeFilter, e.target.value)
                }
                className="h-11 w-full appearance-none rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] pl-10 pr-9 text-[13px] text-[#55566A] outline-none transition focus:border-indigo-300 sm:w-[145px]"
              >
                <option value="All">All Types</option>
                <option value="Job Post">Job Post</option>
                <option value="User">User</option>
              </select>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) =>
                handleFilterChange(setStatusFilter, e.target.value)
              }
              className="h-11 rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] px-3 text-[13px] text-[#55566A] outline-none transition focus:border-indigo-300 sm:w-[145px]"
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

        {/* Results Summary */}
        <div className="flex items-center justify-between px-6 py-3">
          <p className="text-xs text-[#9697A6]">
            Showing{" "}
            <strong className="text-[#444558]">
              {filteredReports.length === 0
                ? 0
                : (currentPage - 1) * itemsPerPage + 1}
              {"–"}
              {Math.min(
                currentPage * itemsPerPage,
                filteredReports.length
              )}
            </strong>{" "}
            of{" "}
            <strong className="text-[#444558]">
              {filteredReports.length}
            </strong>{" "}
            reports
          </p>

          {(search || statusFilter !== "All" || typeFilter !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
                setTypeFilter("All");
                setCurrentPage(1);
              }}
              className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Reports Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead>
              <tr className="bg-[#FAFAFC]">
                {[
                  "REPORTED ITEM",
                  "TYPE",
                  "REASON",
                  "REPORTER",
                  "DATE",
                  "STATUS",
                  "ACTIONS",
                ].map((heading) => (
                  <th
                    key={heading}
                    className={`px-6 py-4 text-[10px] font-bold tracking-[1.1px] text-[#9697A6] ${
                      heading === "ACTIONS" ? "text-right" : ""
                    }`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F1F1F5]">
              {paginatedReports.map((report) => (
                <tr
                  key={report.id}
                  className="transition-colors hover:bg-[#FAFAFD]"
                >
                  {/* Reported Item */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        {report.type === "Job Post" ? (
                          <FileText size={18} />
                        ) : (
                          <UserRound size={18} />
                        )}
                      </div>

                      <div>
                        <p className="text-[13px] font-semibold text-[#303044]">
                          {report.reportedItem}
                        </p>

                        <p className="mt-1 text-xs text-[#999AA8]">
                          {report.reportedUser}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Type */}
                  <td className="px-6 py-4">
                    <TypeBadge type={report.type} />
                  </td>

                  {/* Reason */}
                  <td className="px-6 py-4">
                    <span className="text-[12px] font-medium text-[#55566A]">
                      {report.reason}
                    </span>
                  </td>

                  {/* Reporter */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-50 text-[10px] font-bold text-violet-600">
                        {getInitials(report.reporter)}
                      </div>

                      <span className="text-[12px] font-medium text-[#55566A]">
                        {report.reporter}
                      </span>
                    </div>
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4 text-[12px] text-[#77798B]">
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
                        type="button"
                        onClick={() => setSelectedReport(report)}
                        title="Review report"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#858698] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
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
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2F2F8] text-[#A0A1B0]">
                      <Flag size={21} />
                    </div>

                    <p className="mt-4 text-sm font-semibold text-[#303044]">
                      No reports found
                    </p>

                    <p className="mt-1 text-xs text-[#999AA8]">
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
          <div className="flex flex-col justify-between gap-3 border-t border-[#F0F0F5] px-6 py-4 sm:flex-row sm:items-center">
            <p className="text-xs text-[#9697A6]">
              Showing{" "}
              <strong className="text-[#444558]">
                {(currentPage - 1) * itemsPerPage + 1}–
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredReports.length
                )}
              </strong>{" "}
              of{" "}
              <strong className="text-[#444558]">
                {filteredReports.length}
              </strong>{" "}
              reports
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:bg-[#F5F5FA] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm shadow-indigo-200">
                {currentPage}
              </span>

              <span className="px-1 text-xs text-[#9697A6]">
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
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:bg-[#F5F5FA] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Report Review Modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17172B]/35 p-4 backdrop-blur-[3px]"
          onClick={() => setSelectedReport(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
            className="w-full max-w-[500px] overflow-hidden rounded-[24px] border border-white/70 bg-white shadow-[0_25px_80px_rgba(20,20,50,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#F0F0F5] px-6 py-5">
              <div>
                <h2
                  id="report-modal-title"
                  className="text-[17px] font-bold text-[#202033]"
                >
                  Review Report
                </h2>

                <p className="mt-1 text-xs text-[#999AA8]">
                  Report #{selectedReport.id} · Review submitted content
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#999AA8] transition hover:bg-[#F3F3F8] hover:text-[#303044]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="max-h-[65vh] space-y-6 overflow-y-auto px-6 py-6">

              {/* Reported Item */}
              <div className="flex items-start gap-4">
                <div className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <AlertTriangle size={24} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-[16px] font-bold text-[#202033]">
                    {selectedReport.reportedItem}
                  </h3>

                  <p className="mt-1 text-xs text-[#999AA8]">
                    {selectedReport.reportedUser}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <TypeBadge type={selectedReport.type} />
                    <StatusBadge status={selectedReport.status} />
                  </div>
                </div>
              </div>

              {/* Report Information */}
              <div className="space-y-5 rounded-2xl bg-[#FAFAFC] p-5">
                <div className="flex items-center gap-3">
                  <UserRound size={17} className="text-indigo-500" />

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">
                      Reported By
                    </p>

                    <p className="mt-1 text-[13px] font-medium text-[#414256]">
                      {selectedReport.reporter}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Flag size={17} className="text-indigo-500" />

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">
                      Report Reason
                    </p>

                    <p className="mt-1 text-[13px] font-medium text-[#414256]">
                      {selectedReport.reason}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar size={17} className="text-indigo-500" />

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">
                      Report Date
                    </p>

                    <p className="mt-1 text-[13px] font-medium text-[#414256]">
                      {formatDate(selectedReport.date)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-indigo-500" />

                  <h3 className="text-sm font-bold text-[#303044]">
                    Report Details
                  </h3>
                </div>

                <div className="rounded-2xl border border-[#EEEEF4] bg-white p-4">
                  <p className="text-[13px] leading-7 text-[#77798B]">
                    {selectedReport.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-[#F0F0F5] bg-[#FCFCFE] px-6 py-4">
              <div className="flex flex-col gap-2">
                {selectedReport.status !== "Resolved" &&
                  selectedReport.status !== "Dismissed" &&
                  selectedReport.status !== "Removed" && (
                    <>
                      {selectedReport.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateStatus(
                              selectedReport.id,
                              "Under Review"
                            )
                          }
                          className="flex items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-2.5 text-[13px] font-semibold text-indigo-600 transition hover:bg-indigo-100"
                        >
                          <Eye size={16} />
                          Mark Under Review
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateStatus(
                            selectedReport.id,
                            "Resolved"
                          )
                        }
                        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700"
                      >
                        <CheckCircle2 size={16} />
                        Resolve Report
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateStatus(
                            selectedReport.id,
                            "Dismissed"
                          )
                        }
                        className="flex items-center justify-center gap-2 rounded-xl border border-[#E8E8F0] bg-white px-4 py-2.5 text-[13px] font-semibold text-[#696A7C] transition hover:bg-[#F7F7FA]"
                      >
                        <Ban size={16} />
                        Dismiss Report
                      </button>

                      {selectedReport.type === "Job Post" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateStatus(
                              selectedReport.id,
                              "Removed"
                            )
                          }
                          className="flex items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-[13px] font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          <ShieldAlert size={16} />
                          Remove Reported Post
                        </button>
                      )}
                    </>
                  )}

                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="rounded-xl px-4 py-2.5 text-[13px] font-semibold text-[#858698] transition hover:bg-[#F3F3F8] hover:text-[#303044]"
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