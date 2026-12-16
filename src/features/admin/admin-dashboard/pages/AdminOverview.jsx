import { useEffect, useState } from "react";
import axiosClient from "../../../../services/axios";
import {
  Users,
  Building2,
  BriefcaseBusiness,
  FileText,
  ArrowUpRight,
  CalendarDays,
  Clock3,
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
      featured: true,
    },
    {
      title: "Registered Companies",
      value: statistics?.total_companies ?? 0,
      icon: Building2,
    },
    {
      title: "Total Jobs",
      value: statistics?.total_jobs ?? 0,
      icon: BriefcaseBusiness,
    },
    {
      title: "Total Reports",
      value: statistics?.total_reports ?? 0,
      icon: FileText,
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
      <div className="mx-auto max-w-[1600px] animate-pulse space-y-7 pb-8">
        {/* Header Skeleton */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="space-y-3">
            <div className="h-3 w-36 rounded bg-slate-200" />
            <div className="h-8 w-64 rounded-lg bg-slate-200" />
            <div className="h-3 w-80 max-w-full rounded bg-slate-100" />
          </div>

          <div className="h-12 w-44 rounded-xl bg-slate-200" />
        </div>

        {/* Statistics Skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="rounded-[22px] border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="h-11 w-11 rounded-[14px] bg-slate-200" />
                <div className="h-6 w-24 rounded-full bg-slate-100" />
              </div>

              <div className="mt-6 space-y-2">
                <div className="h-3 w-24 rounded bg-slate-200" />
                <div className="h-9 w-20 rounded bg-slate-200" />
              </div>

              <div className="mt-4 h-3 w-36 rounded bg-slate-100" />
            </div>
          ))}
        </div>

        {/* Recent Companies Skeleton */}
        <section className="overflow-hidden rounded-[22px] border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <div className="h-4 w-52 rounded bg-slate-200" />
            <div className="mt-2 h-3 w-64 rounded bg-slate-100" />
          </div>

          <div className="space-y-5 px-6 py-5">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="flex items-center gap-5">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-36 rounded bg-slate-200" />
                  <div className="h-3 w-48 max-w-full rounded bg-slate-100" />
                </div>
                <div className="hidden h-3 w-28 rounded bg-slate-100 sm:block" />
              </div>
            ))}
          </div>
        </section>

        {/* Dashboard Information Skeleton */}
        <section className="rounded-[22px] border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-[13px] bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-36 rounded bg-slate-200" />
              <div className="h-3 w-72 max-w-full rounded bg-slate-100" />
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-7 pb-8 text-[#20212B]">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-[12px] font-medium text-[#9999AB]">{today}</p>

          <h1 className="text-[27px] font-bold tracking-[-1px] text-[#20212B]">
            Dashboard Overview
          </h1>

          <p className="mt-1.5 text-[13px] text-[#88889A]">
            Here's what's happening across your NextStep platform.
          </p>
        </div>

        <div className="flex w-fit items-center gap-3 rounded-xl border border-[#E9EAF2] bg-white px-4 py-3 text-[12px] font-semibold text-[#555568] shadow-sm">
          <CalendarDays size={16} className="text-[#0B1F3A]" />
          Platform Overview
        </div>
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
                    ? "bg-[#4F46E5] text-white shadow-[0_12px_30px_rgba(11,31,58,0.16)]"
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
                        ? "bg-white text-[#0B1F3A]"
                        : "bg-[#EEF3F8] text-[#0B1F3A]"
                    }
                  `}
                >
                  <Icon size={20} strokeWidth={1.9} />
                </div>

                <span
                  className={`
                    rounded-full px-2.5 py-1 text-[10px] font-semibold
                    ${
                      stat.featured
                        ? "bg-lime-300 text-[#0B1F3A]"
                        : "bg-[#EEF3F8] text-[#163A63]"
                    }
                  `}
                >
                  Current total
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
                  {stat.value.toLocaleString()}
                </h2>
              </div>

              <p
                className={`mt-4 text-[11px] ${
                  stat.featured ? "text-white/65" : "text-[#A1A1B0]"
                }`}
              >
                Updated from platform data
              </p>

              {stat.featured && (
                <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border-[22px] border-white/[0.07]" />
              )}
            </div>
          );
        })}
      </div>

      {/* Recent Company Registrations */}
      <section className="overflow-hidden rounded-[22px] border border-[#EDEDF4] bg-white shadow-[0_3px_12px_rgba(30,30,60,0.025)]">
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
            className="flex items-center gap-1.5 text-[12px] font-semibold text-[#163A63] transition hover:text-[#0B1F3A]"
          >
            View all
            <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left">
            <thead>
              <tr className="bg-[#FAFAFD] text-[10px] font-semibold uppercase tracking-[1px] text-[#A0A0B0]">
                <th className="px-6 py-4">Company</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-6 py-4">Registered Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F1F1F5]">
              {recentCompanies.length > 0 ? (
                recentCompanies.map((company) => (
                  <tr
                    key={company.id}
                    className="transition-colors hover:bg-[#FAFAFE]"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#EEF3F8] text-[12px] font-bold text-[#163A63]">
                          {company.name?.charAt(0)?.toUpperCase() ?? "C"}
                        </div>

                        <p className="text-[12px] font-semibold text-[#343444]">
                          {company.name}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[11px] text-[#888899]">
                      {company.email}
                    </td>

                    <td className="px-6 py-4 text-[11px] text-[#888899]">
                      {formatDate(company.created_at)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="3"
                    className="px-6 py-10 text-center text-sm text-[#9999AA]"
                  >
                    No company registrations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#F0F0F5] px-6 py-3">
          <p className="text-[10px] text-[#A0A0AE]">
            Showing {recentCompanies.length} recent registrations
          </p>
        </div>
      </section>

      {/* Dashboard Information */}
      <section className="rounded-[22px] border border-[#EDEDF4] bg-white p-6 shadow-[0_3px_12px_rgba(30,30,60,0.025)]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#EEF3F8] text-[#163A63]">
            <Clock3 size={19} />
          </div>

          <div>
            <h3 className="text-[14px] font-bold text-[#242433]">
              Dashboard Data
            </h3>

            <p className="mt-1 text-[11px] text-[#9999AA]">
              Statistics and company registrations are retrieved from the
              NextStep backend.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminOverview;
