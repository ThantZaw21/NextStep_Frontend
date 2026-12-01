import {
  Users,
  Building2,
  BriefcaseBusiness,
  FileText,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  MoreHorizontal,
  CalendarDays,
} from "lucide-react";

const stats = [
  {
    title: "Total Users",
    value: "12,840",
    change: "+12.8%",
    positive: true,
    description: "Compared to last month",
    icon: Users,
  },
  {
    title: "Registered Companies",
    value: "486",
    change: "+8.4%",
    positive: true,
    description: "Compared to last month",
    icon: Building2,
  },
  {
    title: "Active Posts",
    value: "1,245",
    change: "+6.2%",
    positive: true,
    description: "Compared to last month",
    icon: BriefcaseBusiness,
  },
  {
    title: "Pending Verifications",
    value: "18",
    change: "-4.5%",
    positive: false,
    description: "Compared to last month",
    icon: FileText,
  },
];

const recentCompanies = [
  {
    name: "TechVision Solutions",
    email: "hr@techvision.com",
    date: "Nov 30, 2026",
    status: "Pending",
    initials: "TV",
  },
  {
    name: "Global Digital Co.",
    email: "contact@globaldigital.com",
    date: "Nov 29, 2026",
    status: "Approved",
    initials: "GD",
  },
  {
    name: "Creative Studio",
    email: "info@creativestudio.com",
    date: "Nov 28, 2026",
    status: "Pending",
    initials: "CS",
  },
  {
    name: "NextGen Technology",
    email: "admin@nextgen.com",
    date: "Nov 27, 2026",
    status: "Rejected",
    initials: "NG",
  },
];

const activities = [
  {
    title: "New company registration",
    description: "TechVision Solutions submitted a registration request.",
    time: "10 minutes ago",
    icon: Building2,
    color: "blue",
  },
  {
    title: "Company approved",
    description: "Global Digital Co. was successfully verified.",
    time: "1 hour ago",
    icon: CheckCircle2,
    color: "green",
  },
  {
    title: "New job post submitted",
    description: "A new Software Engineer position requires review.",
    time: "3 hours ago",
    icon: BriefcaseBusiness,
    color: "purple",
  },
  {
    title: "Content reported",
    description: "A job post was reported for inappropriate content.",
    time: "5 hours ago",
    icon: AlertCircle,
    color: "orange",
  },
];

function AdminOverview() {
  return (
    <div className="mx-auto max-w-[1600px] space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-gray-500">
            Monday, November 30, 2026
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Here's what's happening across your NextStep platform.
          </p>
        </div>

        <button className="flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50">
          <CalendarDays size={17} />
          Last 30 days
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>
                  <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#18181B]">
                    {stat.value}
                  </h2>
                </div>

                <div className="rounded-lg bg-blue-50 p-3 text-[#2563EB]">
                  <Icon size={21} />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span
                  className={`flex items-center gap-1 text-xs font-semibold ${
                    stat.positive ? "text-green-600" : "text-orange-600"
                  }`}
                >
                  {stat.positive ? (
                    <TrendingUp size={14} />
                  ) : (
                    <TrendingDown size={14} />
                  )}
                  {stat.change}
                </span>

                <span className="text-xs text-gray-400">
                  {stat.description}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent company registrations */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white xl:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div>
              <h3 className="font-semibold text-[#18181B]">
                Recent Company Registrations
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Latest companies registered on NextStep
              </p>
            </div>

            <button className="flex items-center gap-1 text-sm font-medium text-[#2563EB] hover:underline">
              View all
              <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-gray-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Registered Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {recentCompanies.map((company) => (
                  <tr key={company.name} className="hover:bg-gray-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold text-gray-600">
                          {company.initials}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            {company.name}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {company.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {company.date}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          company.status === "Approved"
                            ? "bg-green-50 text-green-700"
                            : company.status === "Pending"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {company.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        aria-label={`More actions for ${company.name}`}
                      >
                        <MoreHorizontal size={19} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Verification summary */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-[#18181B]">
                Verification Overview
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Company review status
              </p>
            </div>

            <ShieldCheckIcon />
          </div>

          <div className="mt-7 space-y-6">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-gray-600">Approved</span>
                <span className="text-sm font-semibold text-gray-800">
                  342
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full w-[75%] rounded-full bg-green-500" />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-gray-600">Pending</span>
                <span className="text-sm font-semibold text-gray-800">
                  18
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full w-[12%] rounded-full bg-amber-500" />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-gray-600">Rejected</span>
                <span className="text-sm font-semibold text-gray-800">
                  126
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full w-[28%] rounded-full bg-red-500" />
              </div>
            </div>
          </div>

          <button className="mt-8 w-full rounded-lg bg-[#18181B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800">
            Review Companies
          </button>
        </div>
      </div>

      {/* Recent activity */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h3 className="font-semibold text-[#18181B]">
              Recent Platform Activity
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Latest administrative and platform events
            </p>
          </div>

          <button className="text-sm font-medium text-[#2563EB] hover:underline">
            View activity
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {activities.map((activity, index) => {
            const Icon = activity.icon;

            const iconColors = {
              blue: "bg-blue-50 text-blue-600",
              green: "bg-green-50 text-green-600",
              purple: "bg-purple-50 text-purple-600",
              orange: "bg-orange-50 text-orange-600",
            };

            return (
              <div
                key={index}
                className="flex items-start gap-4 px-5 py-4"
              >
                <div
                  className={`mt-0.5 rounded-lg p-2.5 ${iconColors[activity.color]}`}
                >
                  <Icon size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-800">
                    {activity.title}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {activity.description}
                  </p>
                </div>

                <span className="shrink-0 text-xs text-gray-400">
                  {activity.time}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ShieldCheckIcon() {
  return (
    <div className="rounded-lg bg-blue-50 p-2.5 text-[#2563EB]">
      <CheckCircle2 size={20} />
    </div>
  );
}

export default AdminOverview;
