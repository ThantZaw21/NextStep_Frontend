
import {
  Users,
  Building2,
  BriefcaseBusiness,
  FileText,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  MoreHorizontal,
  CalendarDays,
  ChevronDown,
  ShieldCheck,
  Clock3,
  Activity,
} from "lucide-react";

const stats = [
  {
    title: "Total Users",
    value: "12,840",
    change: "+12.8%",
    positive: true,
    description: "vs. last month",
    icon: Users,
    featured: true,
  },
  {
    title: "Registered Companies",
    value: "486",
    change: "+8.4%",
    positive: true,
    description: "vs. last month",
    icon: Building2,
  },
  {
    title: "Active Posts",
    value: "1,245",
    change: "+6.2%",
    positive: true,
    description: "vs. last month",
    icon: BriefcaseBusiness,
  },
  {
    title: "Pending Verifications",
    value: "18",
    change: "-4.5%",
    positive: false,
    description: "vs. last month",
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
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    name: "Global Digital Co.",
    email: "contact@globaldigital.com",
    date: "Nov 29, 2026",
    status: "Approved",
    initials: "GD",
    color: "bg-blue-50 text-blue-600",
  },
  {
    name: "Creative Studio",
    email: "info@creativestudio.com",
    date: "Nov 28, 2026",
    status: "Pending",
    initials: "CS",
    color: "bg-violet-50 text-violet-600",
  },
  {
    name: "NextGen Technology",
    email: "admin@nextgen.com",
    date: "Nov 27, 2026",
    status: "Rejected",
    initials: "NG",
    color: "bg-rose-50 text-rose-600",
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

const verificationStats = [
  {
    label: "Approved",
    value: 342,
    percentage: 70.3,
    color: "bg-indigo-500",
    textColor: "text-indigo-600",
  },
  {
    label: "Pending",
    value: 18,
    percentage: 3.7,
    color: "bg-amber-400",
    textColor: "text-amber-600",
  },
  {
    label: "Rejected",
    value: 126,
    percentage: 26,
    color: "bg-rose-400",
    textColor: "text-rose-500",
  },
];

const activityColors = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  purple: "bg-violet-50 text-violet-600",
  orange: "bg-orange-50 text-orange-600",
};

function AdminOverview() {
  return (
    <div className="mx-auto max-w-[1600px] space-y-7 pb-8 text-[#20212B]">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-[12px] font-medium text-[#9999AB]">
            Monday, November 30, 2026
          </p>

          <h1 className="text-[27px] font-bold tracking-[-1px] text-[#20212B]">
            Dashboard Overview
          </h1>

          <p className="mt-1.5 text-[13px] text-[#88889A]">
            Here's what's happening across your NextStep platform.
          </p>
        </div>

        <button
          type="button"
          className="flex w-fit items-center gap-3 rounded-xl border border-[#E9EAF2] bg-white px-4 py-3 text-[12px] font-semibold text-[#555568] shadow-sm transition hover:border-indigo-200"
        >
          <CalendarDays size={16} className="text-[#5555D9]" />
          Last 30 days
          <ChevronDown size={15} className="text-[#9999AB]" />
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className={`
                group relative overflow-hidden rounded-[22px]
                p-5 transition-all duration-300
                ${
                  stat.featured
                    ? "bg-[#4B50E8] text-white shadow-[0_12px_30px_rgba(75,80,232,0.18)]"
                    : "border border-[#EDEDF4] bg-white text-[#20212B] shadow-[0_3px_12px_rgba(30,30,60,0.025)] hover:-translate-y-1 hover:shadow-lg"
                }
              `}
            >
              <div className="flex items-start justify-between">
                <div
                  className={`
                    flex h-11 w-11 items-center justify-center rounded-[14px]
                    ${
                      stat.featured
                        ? "bg-white text-[#4B50E8]"
                        : "bg-[#F1F2FF] text-[#4B50E8]"
                    }
                  `}
                >
                  <Icon size={20} strokeWidth={1.9} />
                </div>

                <span
                  className={`
                    flex items-center gap-1 rounded-full px-2.5 py-1
                    text-[10px] font-semibold
                    ${
                      stat.featured
                        ? "bg-emerald-300 text-emerald-950"
                        : stat.positive
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-rose-50 text-rose-600"
                    }
                  `}
                >
                  {stat.positive ? (
                    <TrendingUp size={12} />
                  ) : (
                    <TrendingDown size={12} />
                  )}
                  {stat.change}
                </span>
              </div>

              <div className="mt-6">
                <p
                  className={`text-[12px] font-medium ${
                    stat.featured ? "text-white/75" : "text-[#9292A3]"
                  }`}
                >
                  {stat.title}
                </p>

                <h2 className="mt-1.5 text-[30px] font-bold tracking-[-1.2px]">
                  {stat.value}
                </h2>
              </div>

              <p
                className={`mt-4 text-[11px] ${
                  stat.featured ? "text-white/65" : "text-[#A1A1B0]"
                }`}
              >
                {stat.description}
              </p>

              {stat.featured && (
                <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border-[22px] border-white/[0.07]" />
              )}
            </div>
          );
        })}
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-3">

        {/* Recent Company Registrations */}
        <section className="overflow-hidden rounded-[22px] border border-[#EDEDF4] bg-white shadow-[0_3px_12px_rgba(30,30,60,0.025)] 2xl:col-span-2">
          <div className="flex flex-col justify-between gap-3 border-b border-[#F0F0F5] px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-[15px] font-bold text-[#242433]">
                Recent Company Registrations
              </h3>
              <p className="mt-1 text-[11px] text-[#9999AA]">
                Latest companies registered on NextStep
              </p>
            </div>

            <button
              type="button"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-[#4B50E8] transition hover:text-indigo-700"
            >
              View all
              <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead>
                <tr className="bg-[#FAFAFD] text-[10px] font-semibold uppercase tracking-[1px] text-[#A0A0B0]">
                  <th className="px-6 py-4">Company</th>
                  <th className="px-5 py-4">Registered Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F1F1F5]">
                {recentCompanies.map((company) => (
                  <tr
                    key={company.name}
                    className="transition-colors hover:bg-[#FAFAFE]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-[11px] font-bold ${company.color}`}
                        >
                          {company.initials}
                        </div>

                        <div>
                          <p className="text-[12px] font-semibold text-[#343444]">
                            {company.name}
                          </p>
                          <p className="mt-1 text-[10px] text-[#A0A0AE]">
                            {company.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[11px] text-[#888899]">
                      {company.date}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`
                          inline-flex items-center gap-1.5 rounded-full
                          px-3 py-1.5 text-[10px] font-semibold
                          ${
                            company.status === "Approved"
                              ? "bg-emerald-50 text-emerald-600"
                              : company.status === "Pending"
                                ? "bg-amber-50 text-amber-600"
                                : "bg-rose-50 text-rose-600"
                          }
                        `}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {company.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        aria-label={`More actions for ${company.name}`}
                        className="rounded-lg p-2 text-[#A3A3B2] transition hover:bg-[#F0F0FA] hover:text-[#4B50E8]"
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-[#F0F0F5] px-6 py-3">
            <p className="text-[10px] text-[#A0A0AE]">
              Showing {recentCompanies.length} recent registrations
            </p>
          </div>
        </section>

        {/* Verification Overview */}
        <section className="rounded-[22px] border border-[#EDEDF4] bg-white p-6 shadow-[0_3px_12px_rgba(30,30,60,0.025)]">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[15px] font-bold text-[#242433]">
                Verification Overview
              </h3>
              <p className="mt-1 text-[11px] text-[#9999AA]">
                Company review status
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#F0F1FF] text-[#4B50E8]">
              <ShieldCheck size={20} />
            </div>
          </div>

          {/* Total */}
          <div className="mt-7 rounded-[16px] bg-[#F7F7FD] p-4">
            <p className="text-[11px] font-medium text-[#9999AA]">
              Total registrations
            </p>
            <div className="mt-1 flex items-end justify-between">
              <h2 className="text-[27px] font-bold tracking-tight text-[#242433]">
                486
              </h2>
              <span className="mb-1 text-[10px] font-semibold text-emerald-600">
                All companies
              </span>
            </div>
          </div>

          {/* Progress */}
          <div className="mt-6 flex h-2 overflow-hidden rounded-full bg-[#F0F0F5]">
            {verificationStats.map((item) => (
              <div
                key={item.label}
                className={`${item.color} h-full`}
                style={{ width: `${item.percentage}%` }}
              />
            ))}
          </div>

          {/* Status List */}
          <div className="mt-6 space-y-5">
            {verificationStats.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${item.color}`} />
                    <span className="text-[12px] font-medium text-[#777789]">
                      {item.label}
                    </span>
                  </div>

                  <span className="text-[12px] font-bold text-[#333343]">
                    {item.value}
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-[#F0F0F5]">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#4B50E8] px-4 py-3 text-[12px] font-semibold text-white shadow-[0_5px_14px_rgba(75,80,232,0.18)] transition hover:bg-[#393ED0]"
          >
            Review Companies
            <ArrowUpRight size={15} />
          </button>
        </section>
      </div>

      {/* Recent Activity */}
      <section className="rounded-[22px] border border-[#EDEDF4] bg-white shadow-[0_3px_12px_rgba(30,30,60,0.025)]">
        <div className="flex items-center justify-between border-b border-[#F0F0F5] px-6 py-5">
          <div>
            <h3 className="text-[15px] font-bold text-[#242433]">
              Recent Platform Activity
            </h3>
            <p className="mt-1 text-[11px] text-[#9999AA]">
              Latest administrative and platform events
            </p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#F0F1FF] text-[#4B50E8]">
            <Activity size={17} />
          </div>
        </div>

        <div className="divide-y divide-[#F1F1F5]">
          {activities.map((activity, index) => {
            const Icon = activity.icon;

            return (
              <div
                key={index}
                className="flex items-start gap-4 px-6 py-5 transition-colors hover:bg-[#FAFAFE]"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] ${activityColors[activity.color]}`}
                >
                  <Icon size={18} strokeWidth={1.8} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold text-[#343444]">
                    {activity.title}
                  </p>
                  <p className="mt-1.5 text-[11px] text-[#9292A2]">
                    {activity.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 pt-1 text-[10px] text-[#A0A0AE]">
                  <Clock3 size={12} />
                  <span>{activity.time}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default AdminOverview;
