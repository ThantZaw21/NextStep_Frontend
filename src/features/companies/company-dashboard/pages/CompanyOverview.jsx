
import {
  BriefcaseBusiness,
  Users,
  CalendarDays,
  UserCheck,
  Plus,
  ArrowUpRight,
  MoreHorizontal,
  MapPin,
  Clock,
  ChevronRight,
} from "lucide-react";

const stats = [
  {
    title: "Active Jobs",
    value: "12",
    change: "+2 this month",
    icon: BriefcaseBusiness,
  },
  {
    title: "Total Applicants",
    value: "284",
    change: "+18.5% this month",
    icon: Users,
  },
  {
    title: "Interviews",
    value: "24",
    change: "8 upcoming",
    icon: CalendarDays,
  },
  {
    title: "Shortlisted",
    value: "36",
    change: "12 awaiting review",
    icon: UserCheck,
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
    <div className="bg-white border border-zinc-200 rounded-2xl p-5 hover:border-zinc-300 hover:shadow-sm transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className="w-11 h-11 rounded-xl bg-zinc-100 text-[#18181B] flex items-center justify-center">
          <Icon size={21} strokeWidth={1.8} />
        </div>

        <button
          type="button"
          aria-label={`More options for ${item.title}`}
          className="text-zinc-400 hover:text-[#18181B] transition"
        >
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="mt-5">
        <p className="text-sm text-zinc-500">{item.title}</p>
        <h2 className="text-3xl font-bold text-[#18181B] mt-1">
          {item.value}
        </h2>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <ArrowUpRight size={15} className="text-green-600" />
        <span className="text-xs text-zinc-500">{item.change}</span>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    "Under Review": "bg-blue-50 text-blue-700",
    Shortlisted: "bg-green-50 text-green-700",
    Interview: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`px-3 py-1.5 rounded-full text-xs font-medium ${
        styles[status] || "bg-zinc-100 text-zinc-600"
      }`}
    >
      {status}
    </span>
  );
}

export default function CompanyOverview() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500 mb-2">
            Monday, November 30, 2026
          </p>

          <h1 className="text-2xl md:text-3xl font-bold text-[#18181B]">
            Company Overview
          </h1>

          <p className="text-zinc-500 mt-2">
            Here's what's happening with your hiring activity.
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert("Connect this button to your Create Job page.")}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#18181B] text-white text-sm font-semibold hover:bg-zinc-700 transition-colors shadow-sm"
        >
          <Plus size={18} />
          Post a Job
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((item) => (
          <StatCard key={item.title} item={item} />
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <div className="xl:col-span-2 bg-white border border-zinc-200 rounded-2xl">
          <div className="flex items-center justify-between p-5 border-b border-zinc-100">
            <div>
              <h2 className="font-semibold text-[#18181B]">
                Recent Applications
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                Latest candidates applying to your jobs
              </p>
            </div>

            <button
              type="button"
              className="text-sm font-medium text-[#2563EB] hover:text-blue-700 flex items-center gap-1 transition"
            >
              View all <ChevronRight size={16} />
            </button>
          </div>

          <div className="divide-y divide-zinc-100">
            {applications.map((applicant) => (
              <div
                key={applicant.name}
                className="flex items-center justify-between gap-4 p-5 hover:bg-zinc-50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 shrink-0 rounded-full bg-zinc-100 text-[#18181B] flex items-center justify-center font-semibold text-sm">
                    {applicant.initials}
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-medium text-sm text-[#18181B]">
                      {applicant.name}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-1 truncate">
                      {applicant.position}
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      {applicant.date}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  <StatusBadge status={applicant.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Jobs */}
        <div className="bg-white border border-zinc-200 rounded-2xl">
          <div className="flex items-center justify-between p-5 border-b border-zinc-100">
            <div>
              <h2 className="font-semibold text-[#18181B]">Active Jobs</h2>
              <p className="text-sm text-zinc-500 mt-1">
                Your currently published jobs
              </p>
            </div>

            <button
              type="button"
              aria-label="More active job options"
              className="text-zinc-400 hover:text-zinc-700 transition"
            >
              <MoreHorizontal size={20} />
            </button>
          </div>

          <div className="divide-y divide-zinc-100">
            {jobs.map((job) => (
              <div
                key={job.title}
                className="p-5 hover:bg-zinc-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#18181B]">
                      {job.title}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-1">
                      {job.department}
                    </p>
                  </div>

                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-green-50 text-green-700">
                    Active
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-500 mt-3">
                  <MapPin size={14} />
                  {job.location}
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <Users size={14} />
                    {job.applicants} applicants
                  </div>

                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <Clock size={14} />
                    {job.type}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="w-full flex items-center justify-center gap-2 p-4 border-t border-zinc-100 text-sm font-medium text-[#18181B] hover:bg-zinc-50 transition-colors"
          >
            Manage Jobs <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
