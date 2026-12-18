import { useEffect, useState } from "react";
import axiosClient from "../../../../services/axios";
import {
  Users,
  Building2,
  BriefcaseBusiness,
  FileText,
  CalendarDays,
  Activity,
} from "lucide-react";

function AdminOverview() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await axiosClient.get("/v1/admin/dashboard");
        setDashboardData(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const statistics = dashboardData?.statistics;

  const stats = [
    {
      title: "Total Users",
      value: statistics?.total_users ?? 0,
      icon: Users,
      color: "#1936B8",
      bg: "#EEF1FF",
    },
    {
      title: "Companies",
      value: statistics?.total_companies ?? 0,
      icon: Building2,
      color: "#0F766E",
      bg: "#E8F5F2",
    },
    {
      title: "Published Jobs",
      value: statistics?.total_jobs ?? 0,
      icon: BriefcaseBusiness,
      color: "#B7791F",
      bg: "#FBF3E5",
    },
    {
      title: "Reports",
      value: statistics?.total_reports ?? 0,
      icon: FileText,
      color: "#7C3AED",
      bg: "#F2ECFF",
    },
  ];

  const recentCompanies = dashboardData?.recent_companies ?? [];

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  if (loading) {
    return (
      <div className="mx-auto max-w-[1600px] animate-pulse space-y-7 pb-10">
        <div className="h-16 w-72 rounded-xl bg-zinc-200" />

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 rounded-xl border border-zinc-100 bg-white p-5"
            >
              <div className="h-10 w-10 rounded-xl bg-zinc-200" />
              <div className="mt-5 h-3 w-24 rounded bg-zinc-200" />
              <div className="mt-2 h-7 w-16 rounded bg-zinc-200" />
            </div>
          ))}
        </div>

        <div className="h-[350px] rounded-xl border border-zinc-100 bg-white" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[250px] items-center justify-center rounded-xl border border-red-100 bg-red-50 p-8">
        <div className="text-center">
          <Activity size={24} className="mx-auto text-red-500" />
          <h3 className="mt-4 text-sm font-bold text-red-700">
            Unable to load dashboard
          </h3>
          <p className="mt-2 text-xs text-red-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-8 pb-10 text-[#18181B]">
      {/* PAGE HEADER */}
      <section className="flex flex-col justify-between gap-3 border-b border-[#EEEEF1] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-[#1936B8]">
            Administration
          </p>

          <h1 className="mt-2 text-[26px] font-bold tracking-[-1px] text-[#18181B]">
            Dashboard Overview
          </h1>

          <p className="mt-1.5 text-[13px] text-[#85858F]">
            Monitor your platform activity and manage company registrations.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-medium text-[#777782]">
          <CalendarDays size={15} className="text-[#1936B8]" />
          {today}
        </div>
      </section>

      {/* PLATFORM PERFORMANCE */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-[16px] font-bold tracking-[-0.4px] text-[#18181B]">
              Platform Performance
            </h2>
            <p className="mt-1 text-[11px] text-[#92929B]">
              Overview of your platform statistics
            </p>
          </div>

          <span className="text-[10px] font-medium text-[#A1A1AA]">
            All-time statistics
          </span>
        </div>

        {/* All four statistics stay in one row on desktop */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="flex min-w-0 items-center gap-4 rounded-xl border border-[#EAEAF0] bg-white px-5 py-5 transition-all duration-200 hover:border-[#D9DDF0] hover:shadow-[0_6px_20px_rgba(24,24,27,0.04)]"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: stat.bg,
                    color: stat.color,
                  }}
                >
                  <Icon size={20} strokeWidth={1.9} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium text-[#85858F]">
                    {stat.title}
                  </p>

                  <h3 className="mt-1 text-[25px] font-bold leading-none tracking-[-1px] text-[#18181B]">
                    {stat.value.toLocaleString()}
                  </h3>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* RECENT COMPANY REGISTRATIONS */}
      <section className="overflow-hidden rounded-xl border border-[#EAEAF0] bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-[#EEEEF1] px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-[15px] font-bold tracking-[-0.3px] text-[#18181B]">
              Recent Company Registrations
            </h2>
            <p className="mt-1 text-[11px] text-[#92929B]">
              The latest companies registered on NextStep.
            </p>
          </div>

          <span className="w-fit rounded-lg bg-[#F4F5F8] px-3 py-2 text-[10px] font-semibold text-[#71717A]">
            {recentCompanies.length} registrations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="bg-[#FAFAFC]">
                <th className="px-6 py-4 text-[10px] font-semibold uppercase tracking-[1px] text-[#92929B]">
                  Company
                </th>
                <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[1px] text-[#92929B]">
                  Email Address
                </th>
                <th className="px-5 py-4 text-[10px] font-semibold uppercase tracking-[1px] text-[#92929B]">
                  Registration Date
                </th>
                <th className="px-6 py-4 text-right text-[10px] font-semibold uppercase tracking-[1px] text-[#92929B]">
                  Account
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0F0F3]">
              {recentCompanies.length > 0 ? (
                recentCompanies.map((company) => (
                  <tr
                    key={company.id}
                    className="transition-colors hover:bg-[#FAFAFD]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF1FF] text-[13px] font-bold text-[#1936B8]">
                          {company.name?.charAt(0)?.toUpperCase() ?? "C"}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-[#27272A]">
                            {company.name}
                          </p>
                          <p className="mt-1 text-[10px] text-[#A1A1AA]">
                            Company account
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[11px] text-[#71717A]">
                      {company.email}
                    </td>

                    <td className="px-5 py-4 text-[11px] text-[#71717A]">
                      {formatDate(company.created_at)}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0F2F7] px-2.5 py-1 text-[9px] font-semibold text-[#626A7A]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1936B8]" />
                        Registered
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-16 text-center">
                    <Building2 size={24} className="mx-auto text-[#B4B4BE]" />

                    <h3 className="mt-3 text-[13px] font-semibold text-[#3F3F46]">
                      No company registrations yet
                    </h3>

                    <p className="mt-1.5 text-[11px] text-[#A1A1AA]">
                      New company registrations will appear here.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#EEEEF1] px-6 py-4">
          <p className="text-[10px] text-[#A1A1AA]">
            Showing {recentCompanies.length} recent registrations
          </p>
        </div>
      </section>
    </div>
  );
}

export default AdminOverview;
