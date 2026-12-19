import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Search,
  Video,
  Building2,
  Eye,
  XCircle,
  Users,
  ChevronDown,
  X,
  ExternalLink,
  LoaderCircle,
  RefreshCw,
  ChevronRight,
  FileText,
  Mail,
  UserRound,
  CheckCircle2,
} from "lucide-react";

import api from "../../../../services/axios";
import applicationService from "../../../../services/api/applicationService";

const statusStyles = {
  Scheduled: "bg-blue-50 text-[#1936B8] ring-blue-100",
  Hired: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Cancelled: "bg-red-50 text-red-600 ring-red-100",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${
        statusStyles[status] || statusStyles.Scheduled
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
        <Icon size={16} strokeWidth={1.8} />
      </div>

      <div className="min-w-0 pt-0.5">
        <p className="text-[11px] font-medium text-[#A1A1AA]">{label}</p>
        <div className="mt-1 break-words text-[13px] font-semibold leading-5 text-[#27272A]">
          {children || "Not specified"}
        </div>
      </div>
    </div>
  );
}

// Convert backend interview data into frontend data.
function mapInterview(item) {
  const scheduledAt = item.scheduled_at ? new Date(item.scheduled_at) : null;

  const applicationStatus = item.application?.status?.value;
  const interviewStatus = item.status?.value;

  // Application status takes priority over interview status.
  let status = "Cancelled";

  if (applicationStatus === "hired") {
    status = "Hired";
  } else if (
    applicationStatus === "rejected" ||
    applicationStatus === "withdrawn"
  ) {
    status = "Cancelled";
  } else if (interviewStatus === "scheduled") {
    status = "Scheduled";
  }

  return {
    id: item.id,

    // Application ID, not candidate user ID.
    applicantId: item.application?.id ?? item.job_application_id ?? null,

    profilePhoto: null,

    candidateName: item.application?.user?.name ?? "Unknown candidate",

    candidateEmail: item.application?.user?.email ?? "",

    position: item.application?.job?.title ?? "Position unavailable",

    interviewer: item.interviewer?.name ?? "Not assigned",

    scheduler: item.scheduler?.name ?? "Not specified",

    date:
      scheduledAt && !isNaN(scheduledAt)
        ? scheduledAt.toLocaleDateString()
        : "Not specified",

    time:
      scheduledAt && !isNaN(scheduledAt)
        ? scheduledAt.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Not specified",

    duration: item.duration ? `${item.duration} min` : "Not specified",

    interviewType: item.interview_type?.label ?? "Interview",

    location: item.location ?? "Not specified",

    meetingLink: item.meeting_link ?? "",

    notes: item.notes ?? "",

    status,

    scheduledAt: item.scheduled_at,
  };
}

export default function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedInterview, setSelectedInterview] = useState(null);
  const [loadingInterviewId, setLoadingInterviewId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const profilePhotoUrls = useRef([]);
  const navigate = useNavigate();

  // Revoke generated profile photo URLs.
  const clearProfilePhotoUrls = () => {
    profilePhotoUrls.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    profilePhotoUrls.current = [];
  };

  // Fetch company interviews.
  const refreshInterviews = useCallback(async (showLoading = false) => {
    clearProfilePhotoUrls();

    if (showLoading) {
      setLoading(true);
    }

    try {
      setError("");

      const response = await api.get("/v1/company/interviews");

      const data = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.data)
          ? response.data.data
          : [];

      const mappedInterviews = data.map(mapInterview);

      const interviewsWithPhotos = await Promise.all(
        mappedInterviews.map(async (interview) => {
          if (!interview.applicantId) {
            return interview;
          }

          try {
            const photoResponse =
              await applicationService.getCompanyApplicantPhoto(
                interview.applicantId,
              );

            const photoBlob =
              photoResponse instanceof Blob
                ? photoResponse
                : photoResponse?.data;

            if (!photoBlob?.type?.startsWith("image/")) {
              return interview;
            }

            const profilePhoto = URL.createObjectURL(photoBlob);

            profilePhotoUrls.current.push(profilePhoto);

            return {
              ...interview,
              profilePhoto,
            };
          } catch {
            return interview;
          }
        }),
      );

      setInterviews(interviewsWithPhotos);

      // Keep selected modal data synchronized after refreshing.
      setSelectedInterview((current) => {
        if (!current) return null;

        return (
          interviewsWithPhotos.find((item) => item.id === current.id) ?? null
        );
      });
    } catch (err) {
      console.error("Failed to fetch company interviews:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load interviews.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshInterviews(true);

    const handleFocus = () => {
      refreshInterviews();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
      clearProfilePhotoUrls();
    };
  }, [refreshInterviews]);

  // Navigate to applicant details.
  const goToApplicant = (interview) => {
    if (!interview.applicantId) {
      setError("Applicant application ID is unavailable.");
      return;
    }

    setSelectedInterview(null);

    navigate(`/company/applicants/${interview.applicantId}`);
  };

  // Interview statistics.
  const stats = useMemo(
    () => [
      {
        label: "Total Interviews",
        value: interviews.length,
        icon: Users,
        color: "text-[#18181B]",
        iconBg: "bg-[#F4F4F5]",
      },
      {
        label: "Scheduled",
        value: interviews.filter((item) => item.status === "Scheduled").length,
        icon: CalendarDays,
        color: "text-[#1936B8]",
        iconBg: "bg-blue-50",
      },
      {
        label: "Hired",
        value: interviews.filter((item) => item.status === "Hired").length,
        icon: CheckCircle2,
        color: "text-emerald-600",
        iconBg: "bg-emerald-50",
      },
      {
        label: "Cancelled",
        value: interviews.filter((item) => item.status === "Cancelled").length,
        icon: XCircle,
        color: "text-red-500",
        iconBg: "bg-red-50",
      },
    ],
    [interviews],
  );

  // Search and status filtering.
  const filteredInterviews = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return interviews
      .filter((item) => {
        const matchesSearch =
          (item.candidateName || "").toLowerCase().includes(keyword) ||
          (item.candidateEmail || "").toLowerCase().includes(keyword) ||
          (item.position || "").toLowerCase().includes(keyword) ||
          (item.interviewer || "").toLowerCase().includes(keyword);

        const matchesStatus =
          statusFilter === "All" || item.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const first = a.scheduledAt ? new Date(a.scheduledAt).getTime() : 0;

        const second = b.scheduledAt ? new Date(b.scheduledAt).getTime() : 0;

        return second - first;
      });
  }, [interviews, search, statusFilter]);

  // Cancel interview through Laravel API.
  const cancelInterview = async (interview) => {
    if (interview.status !== "Scheduled") return;

    if (
      !window.confirm(
        `Are you sure you want to cancel the interview with ${interview.candidateName}?`,
      )
    ) {
      return;
    }

    try {
      setLoadingInterviewId(interview.id);
      setError("");

      await api.patch(
        `/v1/company/applicants/${interview.applicantId}/interviews/${interview.id}/cancel`,
      );

      await refreshInterviews();

      setSelectedInterview(null);
    } catch (err) {
      console.error("Failed to cancel interview:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to cancel interview.",
      );
    } finally {
      setLoadingInterviewId(null);
    }
  };

  const openInterviewDetails = (interview) => {
    setSelectedInterview(interview);
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-8">
      {/* Page heading */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[#A1A1AA]">
          <span>Workspace</span>
          <ChevronRight size={13} />
          <span className="text-[#52525B]">Interviews</span>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-[26px] font-semibold tracking-tight text-[#18181B] sm:text-[28px]">
              Interviews
            </h1>
            <p className="mt-1.5 text-sm text-[#71717A]">
              Schedule and manage candidate interviews.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refreshInterviews(true)}
            disabled={loading}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-4 text-xs font-semibold text-[#3F3F46] transition hover:border-[#D4D4D8] hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="shrink-0 rounded-md p-1 transition hover:bg-red-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Interview overview */}
      <section className="rounded-xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
        <div className="mb-5">
          <h2 className="text-sm font-semibold text-[#18181B]">
            Interview overview
          </h2>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            A summary of your company's interview activity
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 sm:gap-y-0">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className={`flex items-center gap-3 ${
                  index > 0 ? "sm:border-l sm:border-[#E4E4E7] sm:pl-6" : ""
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.iconBg}`}
                >
                  <Icon size={18} className={stat.color} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#71717A]">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xl font-semibold tracking-tight text-[#18181B]">
                    {stat.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interview schedule */}
      <section className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
        {/* Section heading and filters */}
        <div className="flex flex-col gap-4 border-b border-[#E4E4E7] px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#18181B]">
              Interview schedule
            </h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Review and manage all candidate interviews.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-[280px]">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidate or position..."
                className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-3 text-xs text-[#27272A] outline-none transition placeholder:text-[#A1A1AA] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10"
              />
            </div>

            <div className="relative sm:w-[155px]">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 w-full appearance-none rounded-lg border border-[#E4E4E7] bg-white pl-3 pr-9 text-xs font-medium text-[#3F3F46] outline-none transition focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10"
              >
                <option value="All">All statuses</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Hired">Hired</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A]"
              />
            </div>
          </div>
        </div>

        {/* Result count */}
        <div className="flex min-h-11 items-center justify-between border-b border-[#F0F0F1] bg-[#FAFAFA] px-5 py-2.5 sm:px-6">
          <p className="text-xs text-[#71717A]">
            Showing{" "}
            <strong className="font-semibold text-[#27272A]">
              {filteredInterviews.length}
            </strong>{" "}
            interviews
          </p>

          {(search || statusFilter !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
              }}
              className="text-xs font-semibold text-[#1936B8] transition hover:text-blue-800"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Interview list */}
        <div className="divide-y divide-[#F0F0F1]">
          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-xl border border-[#E4E4E7] bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="h-4 w-40 max-w-full rounded bg-zinc-200" />
                      <div className="h-3 w-28 rounded bg-zinc-100" />
                    </div>
                    <div className="h-6 w-20 shrink-0 rounded-full bg-zinc-100" />
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="space-y-2">
                      <div className="h-3 w-14 rounded bg-zinc-100" />
                      <div className="h-4 w-24 rounded bg-zinc-200" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 w-14 rounded bg-zinc-100" />
                      <div className="h-4 w-28 rounded bg-zinc-200" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 w-16 rounded bg-zinc-100" />
                      <div className="h-4 w-20 rounded bg-zinc-200" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 w-14 rounded bg-zinc-100" />
                      <div className="h-4 w-24 rounded bg-zinc-200" />
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end gap-2 border-t border-zinc-100 pt-4">
                    <div className="h-9 w-24 rounded-lg bg-zinc-100" />
                    <div className="h-9 w-24 rounded-lg bg-zinc-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredInterviews.length > 0 ? (
            filteredInterviews.map((interview) => (
              <article
                key={interview.id}
                className="px-5 py-5 transition-colors hover:bg-[#FAFAFA] sm:px-6"
              >
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                  {/* Candidate details */}
                  <div className="flex min-w-0 items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F4F4F5] text-xs font-semibold text-[#52525B] ring-1 ring-inset ring-[#E4E4E7]">
                      {interview.profilePhoto ? (
                        <img
                          src={interview.profilePhoto}
                          alt={`${interview.candidateName}'s profile`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        (interview.candidateName || "NA")
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-sm font-semibold text-[#18181B]">
                          {interview.candidateName}
                        </h3>
                        <StatusBadge status={interview.status} />
                      </div>

                      <p className="mt-1 text-xs text-[#A1A1AA]">
                        {interview.candidateEmail}
                      </p>

                      <p className="mt-2 text-xs font-semibold text-[#3F3F46]">
                        {interview.position}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#71717A]">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={13} className="text-[#A1A1AA]" />
                          {interview.date}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 size={13} className="text-[#A1A1AA]" />
                          {interview.time} · {interview.duration}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          {interview.interviewType
                            .toLowerCase()
                            .includes("online") ? (
                            <Video size={13} className="text-[#A1A1AA]" />
                          ) : (
                            <Building2 size={13} className="text-[#A1A1AA]" />
                          )}
                          {interview.interviewType}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} className="text-[#A1A1AA]" />
                          {interview.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#F0F0F1] pt-4 xl:justify-end xl:border-0 xl:pt-0">
                    <button
                      type="button"
                      onClick={() => openInterviewDetails(interview)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-xs font-semibold text-[#3F3F46] transition hover:border-[#A1A1AA] hover:bg-[#F4F4F5]"
                    >
                      <Eye size={14} />
                      Details
                    </button>

                    <button
                      type="button"
                      onClick={() => goToApplicant(interview)}
                      disabled={!interview.applicantId}
                      className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#1936B8] px-3.5 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#142A8F]"
                    >
                      <UserRound size={14} />
                      Applicant
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#71717A]">
                <CalendarDays size={23} strokeWidth={1.7} />
              </div>

              <h3 className="text-sm font-semibold text-[#27272A]">
                No interviews found
              </h3>

              <p className="mt-1.5 text-xs text-[#A1A1AA]">
                Interviews scheduled from applicant profiles will appear here.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Interview details modal */}
      {selectedInterview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/50 p-4 backdrop-blur-[3px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedInterview(null);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl">
            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E4E4E7] bg-white px-5 py-5 sm:px-7">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F4F4F5] text-sm font-semibold text-[#52525B] ring-1 ring-inset ring-[#E4E4E7]">
                  {selectedInterview.profilePhoto ? (
                    <img
                      src={selectedInterview.profilePhoto}
                      alt={`${selectedInterview.candidateName}'s profile`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (selectedInterview.candidateName || "NA")
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                    Interview details
                  </p>

                  <h2 className="mt-1 truncate text-lg font-semibold text-[#18181B]">
                    {selectedInterview.candidateName}
                  </h2>

                  <p className="mt-0.5 truncate text-xs text-[#71717A]">
                    {selectedInterview.position}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedInterview(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#71717A] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
                aria-label="Close details"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal content */}
            <div className="space-y-7 px-5 py-6 sm:px-7">
              {/* Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3.5">
                <div>
                  <p className="text-xs font-semibold text-[#27272A]">
                    Interview status
                  </p>
                  <p className="mt-1 text-[11px] text-[#A1A1AA]">
                    Current application interview outcome
                  </p>
                </div>

                <StatusBadge status={selectedInterview.status} />
              </div>

              {/* Interview information */}
              <section>
                <div className="mb-5 flex items-center gap-2">
                  <CalendarDays size={16} className="text-[#1936B8]" />
                  <h3 className="text-sm font-semibold text-[#18181B]">
                    Interview information
                  </h3>
                </div>

                <div className="grid gap-x-6 gap-y-6 border-t border-[#F0F0F1] pt-5 sm:grid-cols-2">
                  <DetailRow icon={CalendarDays} label="Interview date">
                    {selectedInterview.date}
                  </DetailRow>

                  <DetailRow icon={Clock3} label="Time and duration">
                    {selectedInterview.time} · {selectedInterview.duration}
                  </DetailRow>

                  <DetailRow icon={Building2} label="Interview type">
                    {selectedInterview.interviewType}
                  </DetailRow>

                  <DetailRow icon={MapPin} label="Location">
                    {selectedInterview.location}
                  </DetailRow>

                  <DetailRow icon={UserRound} label="Interviewer">
                    {selectedInterview.interviewer}
                  </DetailRow>

                  <DetailRow icon={UserRound} label="Scheduled by">
                    {selectedInterview.scheduler}
                  </DetailRow>
                </div>
              </section>

              {/* Candidate information */}
              <section>
                <div className="mb-5 flex items-center gap-2">
                  <Users size={16} className="text-[#1936B8]" />
                  <h3 className="text-sm font-semibold text-[#18181B]">
                    Candidate information
                  </h3>
                </div>

                <div className="grid gap-x-6 gap-y-6 border-t border-[#F0F0F1] pt-5 sm:grid-cols-2">
                  <DetailRow icon={UserRound} label="Full name">
                    {selectedInterview.candidateName}
                  </DetailRow>

                  <DetailRow icon={Mail} label="Email address">
                    {selectedInterview.candidateEmail}
                  </DetailRow>
                </div>
              </section>

              {/* Online meeting */}
              {selectedInterview.meetingLink && (
                <section className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#1936B8] ring-1 ring-inset ring-blue-100">
                      <Video size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#1936B8]">
                        Online meeting
                      </p>

                      <p className="mt-1 text-[11px] text-blue-700/80">
                        Use the link below to join the scheduled interview.
                      </p>

                      <a
                        href={selectedInterview.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#1936B8] hover:underline"
                      >
                        Join meeting
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>
                </section>
              )}

              {/* Interview notes */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-[#1936B8]" />
                  <h3 className="text-sm font-semibold text-[#18181B]">
                    Interview notes
                  </h3>
                </div>

                <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-4">
                  <p className="whitespace-pre-wrap text-[13px] leading-6 text-[#52525B]">
                    {selectedInterview.notes || "No interview notes provided."}
                  </p>
                </div>
              </section>
            </div>

            {/* Modal footer */}
            <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-[#E4E4E7] bg-white px-5 py-4 sm:px-7">
              {selectedInterview.status === "Scheduled" && (
                <button
                  type="button"
                  onClick={() => cancelInterview(selectedInterview)}
                  disabled={loadingInterviewId === selectedInterview.id}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 px-4 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  {loadingInterviewId === selectedInterview.id ? (
                    <LoaderCircle size={14} className="animate-spin" />
                  ) : (
                    <XCircle size={14} />
                  )}
                  Cancel interview
                </button>
              )}

              <button
                type="button"
                onClick={() => goToApplicant(selectedInterview)}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1936B8] px-5 text-xs font-semibold text-white transition hover:bg-[#142C94]"
              >
                View applicant
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
