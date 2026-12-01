import { useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Building2,
  Eye,
  X,
  Search,
  Clock,
  FileText,
  ArrowUpRight,
} from "lucide-react";

const sampleApplications = [
  {
    id: 1,
    jobTitle: "Junior Laravel Developer",
    company: "Tech Solutions Myanmar",
    location: "Yangon, Myanmar",
    employmentType: "Full-time",
    appliedDate: "Nov 25, 2026",
    status: "Under Review",
    description:
      "Your application is currently being reviewed by the recruitment team. They will contact you if you are shortlisted.",
  },
  {
    id: 2,
    jobTitle: "Frontend Developer Intern",
    company: "Digital Vision",
    location: "Yangon, Myanmar",
    employmentType: "Internship",
    appliedDate: "Nov 22, 2026",
    status: "Interview",
    description:
      "Congratulations! You have been shortlisted for an interview. The recruitment team will contact you regarding the interview schedule.",
  },
  {
    id: 3,
    jobTitle: "PHP Developer",
    company: "Myanmar Digital Group",
    location: "Yangon, Myanmar",
    employmentType: "Full-time",
    appliedDate: "Nov 18, 2026",
    status: "Pending",
    description:
      "Your application has been successfully submitted and is awaiting initial review.",
  },
  {
    id: 4,
    jobTitle: "Web Developer",
    company: "Creative Studio",
    location: "Yangon, Myanmar",
    employmentType: "Full-time",
    appliedDate: "Nov 15, 2026",
    status: "Rejected",
    description:
      "The employer has decided to proceed with other candidates for this position.",
  },
  {
    id: 5,
    jobTitle: "Software Engineer",
    company: "Future Tech",
    location: "Yangon, Myanmar",
    employmentType: "Full-time",
    appliedDate: "Nov 12, 2026",
    status: "Accepted",
    description:
      "Your application has been accepted. Please review your offer details in the Offers section.",
  },
];

const filters = [
  "All",
  "Pending",
  "Under Review",
  "Interview",
  "Accepted",
  "Rejected",
];

export default function Applications() {
  const [applications, setApplications] = useState(sampleApplications);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);

  const filteredApplications = applications.filter((application) => {
    const matchesFilter =
      filter === "All" || application.status === filter;

    const matchesSearch =
      application.jobTitle.toLowerCase().includes(search.toLowerCase()) ||
      application.company.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const totalCount = applications.length;
  const pendingCount = applications.filter(
    (a) => a.status === "Pending" || a.status === "Under Review"
  ).length;
  const interviewCount = applications.filter(
    (a) => a.status === "Interview"
  ).length;
  const rejectedCount = applications.filter(
    (a) => a.status === "Rejected"
  ).length;

  const handleWithdraw = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application?"
    );

    if (!confirmed) return;

    setApplications((prev) =>
      prev.filter((application) => application.id !== id)
    );

    setSelectedApplication(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#18181B]">
            My Applications
          </h1>

          <p className="mt-1 text-sm text-[#71717A]">
            Track and manage your job applications.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-4 py-3">
          <FileText size={18} className="text-[#F97316]" />
          <span className="text-sm font-medium text-[#18181B]">
            {totalCount} applications
          </span>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total applications"
          count={totalCount}
          icon={<FileText size={20} />}
          color="orange"
        />

        <SummaryCard
          title="In progress"
          count={pendingCount}
          icon={<Clock size={20} />}
          color="blue"
        />

        <SummaryCard
          title="Interviews"
          count={interviewCount}
          icon={<BriefcaseBusiness size={20} />}
          color="green"
        />

        <SummaryCard
          title="Rejected"
          count={rejectedCount}
          icon={<X size={20} />}
          color="gray"
        />
      </div>

      {/* Application list */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
        {/* Heading and search */}
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#18181B]">
              Application history
            </h2>

            <p className="mt-1 text-sm text-[#71717A]">
              Review your application progress
            </p>
          </div>

          <div className="relative w-full lg:max-w-[280px]">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs or companies..."
              className="w-full rounded-xl border border-[#E4E4E7] bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#F97316]"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === item
                  ? "bg-[#18181B] text-white"
                  : "bg-[#F4F4F5] text-[#71717A] hover:bg-[#E4E4E7]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Cards */}
        <div className="space-y-4">
          {filteredApplications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              onView={() => setSelectedApplication(application)}
            />
          ))}

          {filteredApplications.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#71717A]">
                <Search size={24} />
              </div>

              <h3 className="mt-4 font-semibold text-[#18181B]">
                No applications found
              </h3>

              <p className="mt-2 text-sm text-[#71717A]">
                Try another search or filter.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {selectedApplication && (
        <ApplicationDetails
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
          onWithdraw={() => handleWithdraw(selectedApplication.id)}
        />
      )}
    </div>
  );
}

/* Summary Card */
function SummaryCard({ title, count, icon, color }) {
  const styles = {
    orange: "bg-[#FFF7ED] text-[#F97316]",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    gray: "bg-[#F4F4F5] text-[#71717A]",
  };

  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#71717A]">{title}</p>

        <div className={`rounded-xl p-2.5 ${styles[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold text-[#18181B]">{count}</p>
    </div>
  );
}

/* Application Card */
function ApplicationCard({ application, onView }) {
  const statusStyles = {
    Pending: "bg-[#F4F4F5] text-[#71717A]",
    "Under Review": "bg-blue-50 text-blue-700",
    Interview: "bg-[#FFF7ED] text-[#C2410C]",
    Accepted: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-xl border border-[#E4E4E7] p-4 transition hover:border-[#FED7AA] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-4">
          {/* Company icon */}
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#18181B] text-white">
            <Building2 size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-[#18181B]">
              {application.jobTitle}
            </h3>

            <p className="mt-1 text-sm text-[#71717A]">
              {application.company}
            </p>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#71717A]">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} />
                {application.location}
              </span>

              <span className="flex items-center gap-1.5">
                <BriefcaseBusiness size={14} />
                {application.employmentType}
              </span>
            </div>
          </div>
        </div>

        <span
          className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
            statusStyles[application.status]
          }`}
        >
          {application.status}
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-[#F4F4F5] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-sm text-[#71717A]">
          <CalendarDays size={16} />
          Applied on {application.appliedDate}
        </p>

        <button
          onClick={onView}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-sm font-medium text-[#18181B] transition hover:border-[#F97316] hover:bg-[#FFF7ED]"
        >
          <Eye size={16} />
          View details
          <ArrowUpRight size={15} />
        </button>
      </div>
    </div>
  );
}

/* Application Details Modal */
function ApplicationDetails({ application, onClose, onWithdraw }) {
  const statusStyles = {
    Pending: "bg-[#F4F4F5] text-[#71717A]",
    "Under Review": "bg-blue-50 text-blue-700",
    Interview: "bg-[#FFF7ED] text-[#C2410C]",
    Accepted: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-600",
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-[#71717A]">
              {application.company}
            </p>

            <h2 className="mt-1 text-xl font-bold text-[#18181B]">
              {application.jobTitle}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#71717A] hover:bg-[#F4F4F5]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Status */}
        <div className="mt-5">
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              statusStyles[application.status]
            }`}
          >
            {application.status}
          </span>
        </div>

        {/* Details */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem
            icon={<MapPin size={18} />}
            label="Location"
            value={application.location}
          />

          <DetailItem
            icon={<BriefcaseBusiness size={18} />}
            label="Employment type"
            value={application.employmentType}
          />

          <DetailItem
            icon={<CalendarDays size={18} />}
            label="Application date"
            value={application.appliedDate}
          />
        </div>

        {/* Description */}
        <div className="mt-6">
          <h3 className="font-semibold text-[#18181B]">
            Application status information
          </h3>

          <div className="mt-3 rounded-xl bg-[#FAFAFA] p-4 text-sm leading-7 text-[#52525B]">
            {application.description}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {["Pending", "Under Review"].includes(application.status) && (
            <button
              onClick={onWithdraw}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <X size={18} />
              Withdraw application
            </button>
          )}

          <button
            onClick={onClose}
            className="flex flex-1 items-center justify-center rounded-xl bg-[#18181B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#27272A]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* Detail Item */
function DetailItem({ icon, label, value }) {
  return (
    <div className="rounded-xl border border-[#E4E4E7] p-4">
      <div className="flex items-center gap-2 text-[#71717A]">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>

      <p className="mt-2 text-sm font-semibold text-[#18181B]">
        {value}
      </p>
    </div>
  );
}
