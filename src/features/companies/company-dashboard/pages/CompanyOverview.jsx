import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Users,
  CalendarDays,
  UserRoundCheck,
  Plus,
  ArrowUpRight,
  ChevronRight,
  MapPin,
  RefreshCw,
  Activity,
  Clock3,
  CheckCircle2,
  TrendingUp,
  MoreHorizontal,
  ArrowUpRight as ExternalArrow,
  CalendarCheck,
  CircleDot,
  Search,
} from "lucide-react";

import axiosClient from "../../../../services/axios";

// API endpoints
const OVERVIEW_ENDPOINT = "/v1/company/overview";
const APPLICANTS_ENDPOINT = "/v1/company/applicants";
const JOBS_ENDPOINT = "/v1/company/jobs";

// Theme
const THEME = {
  blue: "#3155D9",
  cyan: "#0891B2",
  violet: "#8B5CF6",
  green: "#059669",
  amber: "#D97706",
  red: "#DC5252",
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getResponseData = (response) => {
  let result = response?.data ?? response;

  if (result?.success !== undefined && result?.data !== undefined) {
    result = result.data;
  } else if (result?.data !== undefined) {
    result = result.data;
  }

  return result;
};

const getList = (response) => {
  const result = getResponseData(response);

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.items)) return result.items;

  return [];
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getInitials = (name) => {
  if (!name) return "NA";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const getStatusValue = (status) => {
  if (typeof status === "object" && status !== null) {
    return status.value ?? status.label ?? "pending";
  }

  return status || "pending";
};

const getStatusLabel = (status) => {
  return String(status || "pending")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getStatusColor = (status) => {
  const value = String(status).toLowerCase();

  if (["hired", "accepted"].includes(value)) return THEME.green;
  if (value === "shortlisted") return THEME.blue;

  if (["interview", "interview_scheduled"].includes(value)) {
    return THEME.violet;
  }

  if (value === "reviewed") return THEME.cyan;

  if (["rejected", "withdrawn", "cancelled"].includes(value)) {
    return THEME.red;
  }

  return THEME.amber;
};

const getStatusStyle = (status) => {
  const value = String(status).toLowerCase();

  if (["hired", "shortlisted", "accepted"].includes(value)) {
    return "bg-emerald-50 text-emerald-700 border-emerald-100";
  }

  if (["rejected", "withdrawn", "cancelled"].includes(value)) {
    return "bg-red-50 text-red-700 border-red-100";
  }

  if (["interview", "interview_scheduled"].includes(value)) {
    return "bg-violet-50 text-violet-700 border-violet-100";
  }

  if (value === "reviewed") {
    return "bg-sky-50 text-sky-700 border-sky-100";
  }

  return "bg-amber-50 text-amber-700 border-amber-100";
};

const getDateKey = (date) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return null;

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0"),
  ].join("-");
};

// --------------------------------------------------
// CHART DATA
// --------------------------------------------------

const buildWeeklyActivity = (applications) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));

    return {
      date,
      key: getDateKey(date),
      label: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      fullDate: date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      count: 0,
    };
  });

  const dayMap = new Map(days.map((day) => [day.key, day]));

  applications.forEach((application) => {
    const key = getDateKey(application.applied_at ?? application.created_at);

    if (key && dayMap.has(key)) {
      dayMap.get(key).count += 1;
    }
  });

  return days;
};

const buildStatusData = (applications) => {
  const map = new Map();

  applications.forEach((application) => {
    const status = String(getStatusValue(application.status)).toLowerCase();

    map.set(status, (map.get(status) || 0) + 1);
  });

  return Array.from(map.entries())
    .map(([status, count]) => ({
      status,
      label: getStatusLabel(status),
      count,
      color: getStatusColor(status),
    }))
    .sort((a, b) => b.count - a.count);
};

// --------------------------------------------------
// SMALL COMPONENTS
// --------------------------------------------------

function BlackButton({ children, onClick, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#18181B] px-4 text-[12px] font-semibold text-white transition-all duration-200 hover:bg-[#333338] hover:shadow-lg hover:shadow-black/10 active:scale-[0.98] ${className}`}
    >
      {children}
    </button>
  );
}

function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-[#9A9DA8]">
            {eyebrow}
          </p>
        )}

        <h2 className="text-[16px] font-bold tracking-tight text-[#20212A]">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-[11px] text-[#92949E]">{description}</p>
        )}
      </div>

      {action}
    </div>
  );
}

function LoadingRows({ count = 4 }) {
  return (
    <div className="divide-y divide-[#F0F0F2]">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex animate-pulse items-center gap-3 px-5 py-5"
        >
          <div className="h-10 w-10 shrink-0 rounded-xl bg-[#ECEEF3]" />

          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3 w-36 max-w-full rounded bg-[#ECEEF3]" />
            <div className="h-2.5 w-48 max-w-full rounded bg-[#F2F3F6]" />
          </div>

          <div className="h-6 w-16 rounded-full bg-[#ECEEF3]" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex min-h-[230px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F4F7] text-[#777B89]">
        <Icon size={21} strokeWidth={1.6} />
      </div>

      <h3 className="mt-4 text-[13px] font-bold text-[#30313B]">{title}</h3>

      <p className="mt-1 max-w-[260px] text-[11px] leading-5 text-[#999BA5]">
        {description}
      </p>
    </div>
  );
}

// --------------------------------------------------
// STATISTICS CARD
// --------------------------------------------------

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  background,
  description,
  index,
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-[#E9E9EC] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#D6D8DF] hover:shadow-[0_12px_30px_rgba(0,0,0,0.055)]">
      {/* Colored top edge */}
      <div
        className="absolute left-0 right-0 top-0 h-[3px]"
        style={{ background: color }}
      />

      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#858793]">{title}</p>

          <h3 className="mt-4 text-[32px] font-bold leading-none tracking-tight text-[#20212A] tabular-nums">
            {value ?? 0}
          </h3>

          <p className="mt-3 text-[10px] text-[#A0A1AA]">{description}</p>
        </div>

        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110"
          style={{
            color,
            background,
          }}
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#F1F1F3] pt-3">
        <span className="text-[10px] font-medium text-[#A0A1AA]">
          Recruitment metric
        </span>

        <span
          className="flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-bold"
          style={{
            color,
            background,
          }}
        >
          0{index + 1}
        </span>
      </div>
    </div>
  );
}

// --------------------------------------------------
// ACTIVITY BAR CHART
// --------------------------------------------------

function ActivityChart({ data, loading }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const maximum = Math.max(...data.map((item) => item.count), 0);
  const scale = Math.max(maximum, 4);

  const peak = data.reduce(
    (best, item) => (item.count > best.count ? item : best),
    data[0] || { count: 0, label: "—" },
  );

  return (
    <section className="h-full overflow-hidden rounded-xl border border-[#E8E8EC] bg-white">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F0F0F2] px-5 py-5 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#3155D9]">
              <Activity size={16} />
            </div>

            <span className="text-[13px] font-bold text-[#292A33]">
              Application activity
            </span>
          </div>

          <p className="mt-2 text-[11px] text-[#92949E]">
            Daily application volume across the last seven days
          </p>
        </div>

        <div className="rounded-lg border border-[#EAEAF0] px-3 py-2">
          <p className="text-[9px] font-medium text-[#999BA5]">PERIOD</p>
          <p className="mt-0.5 text-[11px] font-bold text-[#353640]">
            Last 7 days
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex h-[310px] items-center justify-center text-xs text-[#999BA5]">
          <RefreshCw size={15} className="mr-2 animate-spin" />
          Loading analytics...
        </div>
      ) : (
        <div className="px-5 pb-5 pt-5 sm:px-6">
          {/* Chart summary */}
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium text-[#999BA5]">
                Total applications
              </p>

              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[34px] font-bold leading-none tracking-tight text-[#20212A] tabular-nums">
                  {total}
                </span>

                <span className="text-[10px] font-medium text-[#999BA5]">
                  this week
                </span>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[10px] text-[#999BA5]">Busiest day</p>

              <p className="mt-1 text-[12px] font-bold text-[#3155D9]">
                {maximum > 0 ? peak.label : "No activity"}
              </p>
            </div>
          </div>

          {/* Bar chart */}
          <div className="relative">
            <div className="absolute inset-0 flex flex-col justify-between pb-8">
              {[0, 1, 2, 3].map((line) => (
                <div
                  key={line}
                  className="w-full border-t border-dashed border-[#EDEEF2]"
                />
              ))}
            </div>

            <div className="relative grid h-[190px] grid-cols-7 gap-2 sm:gap-4">
              {data.map((item, index) => {
                const height =
                  item.count > 0 ? Math.max((item.count / scale) * 100, 5) : 2;

                const isPeak = maximum > 0 && item.count === maximum;

                return (
                  <div
                    key={item.key}
                    className="group relative flex h-full flex-col items-center justify-end"
                  >
                    {/* Hover tooltip */}
                    <div className="pointer-events-none absolute bottom-[calc(100%+5px)] z-20 mb-1 whitespace-nowrap rounded-lg bg-[#18181B] px-3 py-2 text-white opacity-0 shadow-xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                      <p className="text-[10px] font-medium text-white/60">
                        {item.fullDate}
                      </p>
                      <p className="mt-1 text-[12px] font-bold">
                        {item.count}{" "}
                        {item.count === 1 ? "application" : "applications"}
                      </p>
                      <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#18181B]" />
                    </div>

                    {/* Bar */}
                    <div className="relative flex h-full w-full items-end justify-center pb-8">
                      <div
                        className={`relative w-full max-w-[35px] overflow-hidden rounded-t-md transition-all duration-300 group-hover:brightness-110 ${
                          isPeak
                            ? "bg-gradient-to-t from-[#2442B9] to-[#7592FF]"
                            : "bg-gradient-to-t from-[#C9D5FF] to-[#E5EBFF] group-hover:from-[#3155D9] group-hover:to-[#89A2FF]"
                        }`}
                        style={{
                          height: `${height}%`,
                          minHeight: item.count > 0 ? "9px" : "3px",
                        }}
                      />
                    </div>

                    {/* Date label */}
                    <div className="absolute bottom-0 flex w-full justify-center">
                      <span
                        className={`text-[10px] ${
                          index === 6
                            ? "font-bold text-[#3155D9]"
                            : "font-medium text-[#999BA5]"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-4 flex items-center justify-between border-t border-[#F0F0F2] pt-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#3155D9]" />
              <span className="text-[10px] text-[#92949E]">
                Applications received
              </span>
            </div>

            <span className="text-[10px] font-medium text-[#A1A2AB]">
              Hover over bars for details
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

// --------------------------------------------------
// INTERACTIVE STATUS CHART
// --------------------------------------------------

function StatusChart({ data, loading }) {
  const [selectedStatus, setSelectedStatus] = useState(null);

  const total = data.reduce((sum, item) => sum + item.count, 0);

  const activeStatus = data.find((item) => item.status === selectedStatus);

  const segments = [];
  let offset = 0;

  data.forEach((item) => {
    const percentage = total ? (item.count / total) * 100 : 0;

    segments.push({
      ...item,
      percentage,
      start: offset,
      end: offset + percentage,
    });

    offset += percentage;
  });

  const gradient = segments.length
    ? `conic-gradient(${segments
        .map((item) => `${item.color} ${item.start}% ${item.end}%`)
        .join(", ")})`
    : "#EDEEF2";

  return (
    <section className="h-full overflow-hidden rounded-xl border border-[#E8E8EC] bg-white">
      <div className="border-b border-[#F0F0F2] px-5 py-5 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3EEFF] text-[#8B5CF6]">
            <CircleDot size={16} />
          </div>

          <span className="text-[13px] font-bold text-[#292A33]">
            Application status
          </span>
        </div>

        <p className="mt-2 text-[11px] text-[#92949E]">
          Distribution of candidate applications
        </p>
      </div>

      {loading ? (
        <div className="flex h-[310px] items-center justify-center text-xs text-[#999BA5]">
          <RefreshCw size={15} className="mr-2 animate-spin" />
          Loading status...
        </div>
      ) : (
        <div className="px-5 py-6 sm:px-6">
          {/* Donut */}
          <div className="relative mx-auto flex h-[175px] w-[175px] items-center justify-center">
            <div
              className="h-full w-full rounded-full transition-all duration-300"
              style={{
                background: gradient,
                transform: selectedStatus ? "scale(1.035)" : "scale(1)",
              }}
            />

            <div className="absolute inset-[19px] flex flex-col items-center justify-center rounded-full bg-white">
              <span className="text-[31px] font-bold tracking-tight text-[#20212A] tabular-nums">
                {activeStatus ? activeStatus.count : total}
              </span>

              <span className="mt-0.5 text-[10px] font-medium text-[#92949E]">
                {activeStatus ? activeStatus.label : "Total applications"}
              </span>

              {activeStatus && (
                <span className="mt-1 text-[10px] font-semibold text-[#3155D9]">
                  {Math.round((activeStatus.count / total) * 100)}%
                </span>
              )}
            </div>
          </div>

          {/* Legend */}
          <div className="mt-7 space-y-1">
            {segments.length === 0 ? (
              <p className="py-4 text-center text-[11px] text-[#92949E]">
                No application status data available.
              </p>
            ) : (
              segments.slice(0, 6).map((item) => {
                const active = selectedStatus === item.status;

                return (
                  <button
                    key={item.status}
                    type="button"
                    onMouseEnter={() => setSelectedStatus(item.status)}
                    onMouseLeave={() => setSelectedStatus(null)}
                    onFocus={() => setSelectedStatus(item.status)}
                    onBlur={() => setSelectedStatus(null)}
                    onClick={() =>
                      setSelectedStatus((current) =>
                        current === item.status ? null : item.status,
                      )
                    }
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-all ${
                      active ? "bg-[#F4F5F8]" : "hover:bg-[#FAFAFB]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: item.color }}
                      />

                      <span className="truncate text-[11px] font-medium text-[#666977]">
                        {item.label}
                      </span>
                    </span>

                    <span className="flex shrink-0 items-center gap-3">
                      <span className="text-[11px] font-bold text-[#30313B] tabular-nums">
                        {item.count}
                      </span>

                      <span className="w-8 text-right text-[10px] text-[#A0A1AA] tabular-nums">
                        {Math.round(item.percentage)}%
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <p className="mt-4 border-t border-[#F0F0F2] pt-3 text-center text-[10px] text-[#A1A2AB]">
            Hover or select a status to inspect its share
          </p>
        </div>
      )}
    </section>
  );
}

// --------------------------------------------------
// RECENT APPLICATIONS
// --------------------------------------------------

function RecentApplications({ applications, loading, navigate }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#E8E8EC] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEEF1] px-5 py-5 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#3155D9]">
              <Users size={16} />
            </div>

            <h2 className="text-[14px] font-bold text-[#292A33]">
              Recent applications
            </h2>
          </div>

          <p className="mt-2 text-[11px] text-[#92949E]">
            The latest candidates applying to your jobs
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/company/applicants")}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E7E7EA] px-3 text-[10px] font-semibold text-[#555660] transition hover:border-[#18181B] hover:bg-[#18181B] hover:text-white"
        >
          View all
          <ExternalArrow size={13} />
        </button>
      </div>

      {loading ? (
        <LoadingRows />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applications yet"
          description="New candidate applications will appear here when someone applies to your jobs."
        />
      ) : (
        <>
          {/* Table header */}
          <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_auto_auto] items-center gap-4 bg-[#FAFAFB] px-6 py-3 md:grid">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#A1A2AB]">
              Candidate
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#A1A2AB]">
              Position
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#A1A2AB]">
              Status
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#A1A2AB]">
              Applied
            </span>
          </div>

          <div className="divide-y divide-[#F0F0F2]">
            {applications.map((application, index) => {
              const name =
                application?.user?.name ??
                application?.applicant?.name ??
                "Unknown applicant";

              const email =
                application?.user?.email ?? application?.applicant?.email ?? "";

              const jobTitle =
                application?.job?.title ??
                application?.job_title ??
                "Job title unavailable";

              const status = getStatusValue(application.status);

              return (
                <div
                  key={application.id ?? index}
                  className="grid grid-cols-1 items-center gap-3 px-5 py-4 transition-colors hover:bg-[#FAFAFB] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_auto_auto] md:gap-4 md:px-6"
                >
                  {/* Candidate */}
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DDE4FF] bg-[#F0F3FF] text-[11px] font-bold text-[#3155D9]">
                      {getInitials(name)}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-bold text-[#30313B]">
                        {name}
                      </p>

                      <p className="mt-1 truncate text-[10px] text-[#A0A1AA]">
                        {email || "Candidate"}
                      </p>
                    </div>
                  </div>

                  {/* Position */}
                  <div className="min-w-0 md:block">
                    <p className="text-[9px] font-semibold uppercase tracking-wide text-[#A1A2AB] md:hidden">
                      Applied for
                    </p>

                    <p className="mt-1 truncate text-[11px] font-medium text-[#686A75] md:mt-0">
                      {jobTitle}
                    </p>
                  </div>

                  {/* Status */}
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[9px] font-bold ${getStatusStyle(status)}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          background: getStatusColor(status),
                        }}
                      />
                      {getStatusLabel(status)}
                    </span>
                  </div>

                  {/* Date */}
                  <div className="text-left md:text-right">
                    <p className="text-[9px] font-medium text-[#A1A2AB] md:hidden">
                      Applied
                    </p>

                    <p className="mt-1 text-[10px] font-medium text-[#858793] md:mt-0">
                      {formatDate(
                        application.applied_at ?? application.created_at,
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="flex items-center justify-between border-t border-[#EEEEF1] bg-[#FAFAFB] px-5 py-3.5 sm:px-6">
        <span className="text-[10px] text-[#999BA5]">
          Showing {applications.length} recent applications
        </span>

        <button
          type="button"
          onClick={() => navigate("/company/applicants")}
          className="inline-flex items-center gap-1 text-[10px] font-bold text-[#30313B] transition hover:text-[#3155D9]"
        >
          Manage applicants
          <ChevronRight size={13} />
        </button>
      </div>
    </section>
  );
}

// --------------------------------------------------
// ACTIVE JOBS
// --------------------------------------------------

function ActiveJobs({ jobs, loading, navigate }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#E8E8EC] bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-[#EEEEF1] px-5 py-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF7F1] text-[#059669]">
              <BriefcaseBusiness size={16} />
            </div>

            <h2 className="text-[14px] font-bold text-[#292A33]">
              Active jobs
            </h2>
          </div>

          <p className="mt-2 text-[11px] text-[#92949E]">
            Currently published positions
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/company/jobs")}
          title="Manage jobs"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#858793] transition hover:bg-[#F1F2F5] hover:text-[#18181B]"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>

      {loading ? (
        <LoadingRows count={4} />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title="No published jobs"
          description="Your published job postings will appear here."
        />
      ) : (
        <div className="divide-y divide-[#F0F0F2]">
          {jobs.map((job, index) => {
            const applicantCount =
              job.applications_count ??
              job.applicants_count ??
              job.applications?.length ??
              0;

            return (
              <div
                key={job.id ?? index}
                className="group px-5 py-5 transition-colors hover:bg-[#FAFAFB]"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F3FF] text-[#3155D9] transition group-hover:bg-[#3155D9] group-hover:text-white">
                    <BriefcaseBusiness size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="min-w-0 text-[12px] font-bold leading-5 text-[#30313B]">
                        {job.title ?? "Untitled job"}
                      </h3>

                      <span className="flex shrink-0 items-center gap-1 rounded-md bg-[#EAF7F1] px-2 py-1 text-[9px] font-bold text-[#059669]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                        Live
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {job.location && (
                        <span className="flex items-center gap-1 text-[10px] text-[#92949E]">
                          <MapPin size={11} />
                          {job.location}
                        </span>
                      )}

                      {job.job_type?.name && (
                        <span className="rounded-md bg-[#F2F3F6] px-2 py-1 text-[9px] font-medium text-[#737580]">
                          {job.job_type.name}
                        </span>
                      )}

                      {job.type && (
                        <span className="rounded-md bg-[#F2F3F6] px-2 py-1 text-[9px] font-medium text-[#737580]">
                          {job.type}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Job footer */}
                <div className="mt-4 flex items-center justify-between border-t border-[#F0F0F2] pt-3">
                  <span className="flex items-center gap-1.5 text-[10px] text-[#92949E]">
                    <Users size={13} />
                    Applicants
                  </span>

                  <span className="text-[12px] font-bold text-[#30313B] tabular-nums">
                    {applicantCount}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => navigate("/company/jobs")}
        className="flex w-full items-center justify-center gap-2 border-t border-[#EEEEF1] bg-[#FAFAFB] px-5 py-4 text-[10px] font-bold text-[#555660] transition hover:bg-[#18181B] hover:text-white"
      >
        View all job postings
        <ArrowUpRight size={13} />
      </button>
    </section>
  );
}

// --------------------------------------------------
// MAIN DASHBOARD
// --------------------------------------------------

export default function CompanyOverview() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    active_jobs: 0,
    total_applicants: 0,
    scheduled_interviews: 0,
    shortlisted_applicants: 0,
  });

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard information.
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        axiosClient.get(OVERVIEW_ENDPOINT),
        axiosClient.get(APPLICANTS_ENDPOINT),
        axiosClient.get(JOBS_ENDPOINT),
      ]);

      // 1. Statistics
      if (results[0].status === "fulfilled") {
        const overview = getResponseData(results[0].value);

        setStats((previous) => ({
          ...previous,
          ...(overview?.stats ?? {}),
        }));
      } else {
        console.error("Failed to load company overview:", results[0].reason);
      }

      // 2. Applications
      if (results[1].status === "fulfilled") {
        setApplications(getList(results[1].value));
      } else {
        console.error(
          "Failed to load company applications:",
          results[1].reason,
        );

        setApplications([]);
      }

      // 3. Jobs
      if (results[2].status === "fulfilled") {
        const jobList = getList(results[2].value);

        const activeJobs = jobList.filter((job) => {
          const status =
            job?.status?.value ?? job?.status ?? job?.job_status?.value;

          return !status || String(status).toLowerCase() === "published";
        });

        setJobs(activeJobs);
      } else {
        console.error("Failed to load company jobs:", results[2].reason);

        setJobs([]);
      }

      if (results.every((result) => result.status === "rejected")) {
        setError("Unable to load dashboard data. Please try again.");
      }
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError("Unable to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Derived chart data
  const weeklyActivity = useMemo(
    () => buildWeeklyActivity(applications),
    [applications],
  );

  const statusData = useMemo(
    () => buildStatusData(applications),
    [applications],
  );

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-8">
      {/* ------------------------------------------ */}
      {/* PAGE HEADER */}
      {/* ------------------------------------------ */}

      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold text-[#A0A1AA]">
            <span>Company workspace</span>
            <ChevronRight size={12} />
            <span className="text-[#30313B]">Overview</span>
          </div>

          <h1 className="text-[27px] font-bold tracking-tight text-[#18181B] sm:text-[30px]">
            Dashboard overview
          </h1>

          <p className="mt-2 text-[12px] text-[#898B95]">
            Your recruitment activity, candidates and job performance in one
            place.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
            title="Refresh dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E5E8] bg-white text-[#666873] transition hover:border-[#18181B] hover:bg-[#18181B] hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>

          <BlackButton onClick={() => navigate("/company/jobs/create")}>
            <Plus size={15} />
            Post a Job
          </BlackButton>
        </div>
      </header>

      {/* ERROR */}
      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12px] text-red-700 sm:flex-row sm:items-center">
          <span>{error}</span>

          <button
            type="button"
            onClick={fetchDashboardData}
            className="flex items-center gap-2 font-bold hover:text-red-900"
          >
            <RefreshCw size={13} />
            Try again
          </button>
        </div>
      )}

      {/* ------------------------------------------ */}
      {/* STATISTICS GRID */}
      {/* ------------------------------------------ */}

      <section>
        <SectionTitle
          eyebrow="At a glance"
          title="Recruitment performance"
          description="Key metrics from your company workspace"
        />

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            index={0}
            title="Active Jobs"
            value={stats.active_jobs}
            icon={BriefcaseBusiness}
            color="#3155D9"
            background="#EEF2FF"
            description="Currently published positions"
          />

          <StatCard
            index={1}
            title="Total Applicants"
            value={stats.total_applicants}
            icon={Users}
            color="#0891B2"
            background="#EAF9FC"
            description="Candidates who have applied"
          />

          <StatCard
            index={2}
            title="Scheduled Interviews"
            value={stats.scheduled_interviews}
            icon={CalendarDays}
            color="#8B5CF6"
            background="#F3EEFF"
            description="Upcoming candidate interviews"
          />

          <StatCard
            index={3}
            title="Shortlisted"
            value={stats.shortlisted_applicants}
            icon={UserRoundCheck}
            color="#059669"
            background="#EAF7F1"
            description="Candidates selected for review"
          />
        </div>
      </section>

      {/* ------------------------------------------ */}
      {/* ANALYTICS GRID */}
      {/* ------------------------------------------ */}

      <section>
        <div className="mb-4">
          <SectionTitle
            eyebrow="Data & insights"
            title="Recruitment analytics"
            description="Understand candidate activity and application progress"
          />
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-7">
            <ActivityChart data={weeklyActivity} loading={loading} />
          </div>

          <div className="min-w-0 xl:col-span-5">
            <StatusChart data={statusData} loading={loading} />
          </div>
        </div>
      </section>

      {/* ------------------------------------------ */}
      {/* MANAGEMENT GRID */}
      {/* ------------------------------------------ */}

      <section>
        <div className="mb-4">
          <SectionTitle
            eyebrow="Workspace management"
            title="Candidates & job postings"
            description="Stay up to date with your latest recruitment activities"
          />
        </div>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-7">
            <RecentApplications
              applications={applications.slice(0, 5)}
              loading={loading}
              navigate={navigate}
            />
          </div>

          <div className="min-w-0 xl:col-span-5">
            <ActiveJobs
              jobs={jobs.slice(0, 5)}
              loading={loading}
              navigate={navigate}
            />
          </div>
        </div>
      </section>

      {/* ------------------------------------------ */}
      {/* BOTTOM FOOTER */}
      {/* ------------------------------------------ */}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E9E9EC] py-4">
        <p className="text-[10px] text-[#A1A2AB]">NextStep Company Workspace</p>

        <div className="flex items-center gap-2 text-[10px] text-[#92949E]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
          Dashboard data loaded from your workspace
        </div>
      </footer>
    </div>
  );
}
