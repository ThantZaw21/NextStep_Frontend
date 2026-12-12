
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Users,
  CalendarDays,
  UserCheck,
  Plus,
  TrendingUp,
  MoreHorizontal,
  MapPin,
  Clock,
  ChevronRight,
  ArrowUpRight,
  Building2,
} from "lucide-react";

const stats = [
  {
    title: "Active Jobs",
    value: "12",
    change: "+2 this month",
    icon: BriefcaseBusiness,
    iconColor: "text-indigo-600",
    iconBg: "bg-indigo-50",
  },
  {
    title: "Total Applicants",
    value: "284",
    change: "+18.5% this month",
    icon: Users,
    iconColor: "text-violet-600",
    iconBg: "bg-violet-50",
  },
  {
    title: "Interviews",
    value: "24",
    change: "8 upcoming",
    icon: CalendarDays,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-50",
  },
  {
    title: "Shortlisted",
    value: "36",
    change: "12 awaiting review",
    icon: UserCheck,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-50",
  },
];

const applications = [
  {
    name: "Aung Kyaw",
    position: "Frontend Developer",
    date: "Nov 30, 2026",
    status: "Under Review",
    initials: "AK",
  },
  {
    name: "Su Myat",
    position: "UI/UX Designer",
    date: "Nov 29, 2026",
    status: "Shortlisted",
    initials: "SM",
  },
  {
    name: "Min Thu",
    position: "Backend Developer",
    date: "Nov 29, 2026",
    status: "Interview",
    initials: "MT",
  },
  {
    name: "Ei Phyu",
    position: "Frontend Developer",
    date: "Nov 28, 2026",
    status: "Under Review",
    initials: "EP",
  },
];

const jobs = [
  {
    title: "Frontend Developer",
    department: "Engineering",
    location: "Yangon, Myanmar",
    applicants: 48,
    type: "Full-time",
  },
  {
    title: "UI/UX Designer",
    department: "Design",
    location: "Yangon, Myanmar",
    applicants: 32,
    type: "Full-time",
  },
  {
    title: "Backend Developer",
    department: "Engineering",
    location: "Remote",
    applicants: 67,
    type: "Full-time",
  },
];

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="group rounded-2xl border border-[#EAEAF2] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_8px_25px_rgba(79,70,229,0.06)]">
      <div className="flex items-center justify-between">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.iconBg} ${item.iconColor}`}
        >
          <Icon size={21} strokeWidth={1.9} />
        </div>

        <button
          type="button"
          aria-label={`More options for ${item.title}`}
          className="rounded-lg p-1.5 text-[#A1A1AA] transition hover:bg-[#F5F5FA] hover:text-[#52525B]"
        >
          <MoreHorizontal size={19} />
        </button>
      </div>

      <div className="mt-5">
        <p className="text-[13px] font-medium text-[#71717A]">
          {item.title}
        </p>

        <h2 className="mt-1.5 text-[30px] font-bold tracking-tight text-[#202033]">
          {item.value}
        </h2>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        <TrendingUp size={14} className="text-emerald-600" />
        <span className="text-xs font-medium text-[#71717A]">
          {item.change}
        </span>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    "Under Review": "bg-blue-50 text-blue-700",
    Shortlisted: "bg-emerald-50 text-emerald-700",
    Interview: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold ${
        styles[status] || "bg-zinc-100 text-zinc-600"
      }`}
    >
      {status}
    </span>
  );
}

export default function CompanyOverview() {
  const navigate = useNavigate();

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#A1A1AA]">
            <Building2 size={14} />
            <span>Company</span>
            <ChevronRight size={13} />
            <span className="text-indigo-600">Overview</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#202033] sm:text-[28px]">
            Company Overview
          </h1>

          <p className="mt-1.5 text-sm text-[#71717A]">
            Monitor your hiring performance and manage recruitment activities.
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
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.title} item={item} />
        ))}
      </section>

      {/* Dashboard Content */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Recent Applications */}
        <div className="overflow-hidden rounded-2xl border border-[#EAEAF2] bg-white xl:col-span-2">

          <div className="flex items-center justify-between border-b border-[#F0F0F5] px-5 py-5 sm:px-6">
            <div>
              <h2 className="text-[15px] font-bold text-[#202033]">
                Recent Applications
              </h2>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Latest candidates applying to your jobs
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/company/applicants")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
            >
              View all
              <ArrowUpRight size={15} />
            </button>
          </div>

          {/* Application List */}
          <div className="divide-y divide-[#F3F3F7]">
            {applications.map((applicant) => (
              <div
                key={applicant.name}
                className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-[#FAFAFD] sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-indigo-100 bg-indigo-50 text-xs font-bold text-indigo-600">
                    {applicant.initials}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-[13px] font-semibold text-[#27272A]">
                      {applicant.name}
                    </h3>

                    <p className="mt-1 truncate text-xs text-[#71717A]">
                      {applicant.position}
                    </p>

                    <p className="mt-1 text-[11px] text-[#A1A1AA]">
                      Applied {applicant.date}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  <StatusBadge status={applicant.status} />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/company/applicants")}
            className="flex w-full items-center justify-center gap-2 border-t border-[#F0F0F5] py-3.5 text-xs font-semibold text-[#71717A] transition hover:bg-[#FAFAFD] hover:text-indigo-600"
          >
            View all applications
            <ChevronRight size={15} />
          </button>
        </div>

        {/* Active Jobs */}
        <div className="overflow-hidden rounded-2xl border border-[#EAEAF2] bg-white">

          <div className="flex items-center justify-between border-b border-[#F0F0F5] px-5 py-5">
            <div>
              <h2 className="text-[15px] font-bold text-[#202033]">
                Active Jobs
              </h2>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Currently published positions
              </p>
            </div>

            <button
              type="button"
              aria-label="More active job options"
              className="rounded-lg p-1.5 text-[#A1A1AA] transition hover:bg-[#F5F5FA] hover:text-[#52525B]"
            >
              <MoreHorizontal size={19} />
            </button>
          </div>

          <div className="divide-y divide-[#F3F3F7]">
            {jobs.map((job) => (
              <div
                key={job.title}
                className="p-5 transition-colors hover:bg-[#FAFAFD]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-[13px] font-semibold text-[#27272A]">
                      {job.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      {job.department}
                    </p>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-[#71717A]">
                  <MapPin size={14} className="shrink-0 text-[#A1A1AA]" />
                  <span className="truncate">{job.location}</span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#F3F3F7] pt-3">
                  <div className="flex items-center gap-1.5 text-xs text-[#71717A]">
                    <Users size={14} className="text-[#A1A1AA]" />
                    <span className="font-semibold text-[#27272A]">
                      {job.applicants}
                    </span>
                    applicants
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#71717A]">
                    <Clock size={14} className="text-[#A1A1AA]" />
                    {job.type}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate("/company/jobs")}
            className="flex w-full items-center justify-center gap-2 border-t border-[#F0F0F5] py-3.5 text-xs font-semibold text-[#71717A] transition hover:bg-[#FAFAFD] hover:text-indigo-600"
          >
            Manage all jobs
            <ChevronRight size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}
