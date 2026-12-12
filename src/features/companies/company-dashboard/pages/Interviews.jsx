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
  FileText,
  Mail,
  UserRound,
  CheckCircle2,
} from "lucide-react";
import api from "../../../../services/axios";
import applicationService from "../../../../services/api/applicationService";

const statusStyles = {
  Scheduled: "bg-blue-50 text-blue-700 ring-blue-100",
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
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#71717A]">
        <Icon size={15} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-medium text-[#A1A1AA]">{label}</p>

        <div className="mt-1 break-words text-sm font-medium text-[#27272A]">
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
    applicantId: item.job_application_id,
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
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedInterview, setSelectedInterview] = useState(null);
  const [loadingInterviewId, setLoadingInterviewId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const profilePhotoUrls = useRef([]);

  // Fetch company interviews.
  const refreshInterviews = useCallback(async (showLoading = false) => {
    profilePhotoUrls.current.forEach(URL.revokeObjectURL);
    profilePhotoUrls.current = [];

    if (showLoading) {
      setLoading(true);
    }

    try {
      setError("");

      const response = await api.get("/v1/company/interviews");

      const data = Array.isArray(response.data) ? response.data : [];

      const mappedInterviews = data.map(mapInterview);
      const interviewsWithPhotos = await Promise.all(
        mappedInterviews.map(async (interview) => {
          try {
            const photoResponse =
              await applicationService.getCompanyApplicantPhoto(
                interview.applicantId,
              );
            const photoBlob =
              photoResponse instanceof Blob ? photoResponse : photoResponse?.data;

            if (!photoBlob?.type?.startsWith("image/")) {
              return interview;
            }

            const profilePhoto = URL.createObjectURL(photoBlob);
            profilePhotoUrls.current.push(profilePhoto);

            return { ...interview, profilePhoto };
          } catch {
            return interview;
          }
        }),
      );

      setInterviews(interviewsWithPhotos);

      // Keep the selected modal data synchronized after refreshing.
      setSelectedInterview((current) => {
        if (!current) return null;

        return interviewsWithPhotos.find((item) => item.id === current.id) ?? null;
      });
    } catch (err) {
      console.error("Failed to fetch company interviews:", err);
      setError(err.message || "Failed to load interviews.");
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
      profilePhotoUrls.current.forEach(URL.revokeObjectURL);
      profilePhotoUrls.current = [];
    };
  }, [refreshInterviews]);

  // Interview statistics.
  const stats = useMemo(
    () => [
      {
        label: "Total Interviews",
        value: interviews.length,
        icon: Users,
        color: "bg-indigo-50 text-indigo-600",
      },
      {
        label: "Scheduled",
        value: interviews.filter((item) => item.status === "Scheduled").length,
        icon: CalendarDays,
        color: "bg-blue-50 text-blue-600",
      },
      {
        label: "Hired",
        value: interviews.filter((item) => item.status === "Hired").length,
        icon: CheckCircle2,
        color: "bg-emerald-50 text-emerald-600",
      },
      {
        label: "Cancelled",
        value: interviews.filter((item) => item.status === "Cancelled").length,
        icon: XCircle,
        color: "bg-red-50 text-red-600",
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

        return first - second;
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
      setError(err.message || "Failed to cancel interview.");
    } finally {
      setLoadingInterviewId(null);
    }
  };

  const openInterviewDetails = (interview) => {
    setSelectedInterview(interview);
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7">
      {/* Page heading */}
      <section>
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#A1A1AA]">
          <span>Company</span>
          <span>/</span>
          <span className="text-indigo-600">Interviews</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#202033] sm:text-[28px]">
              Interviews
            </h1>

            <p className="mt-1.5 text-sm text-[#71717A]">
              Manage candidate interviews and track their progress.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refreshInterviews(true)}
            disabled={loading}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#EAEAF2] bg-white px-3.5 text-xs font-semibold text-[#52525B] hover:bg-[#FAFAFC] disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </section>

      {/* Error message */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="shrink-0"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#EAEAF2] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-medium text-[#71717A]">
                    {stat.label}
                  </p>

                  <p className="mt-2 text-[28px] font-bold text-[#202033]">
                    {stat.value}
                  </p>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Interview schedule */}
      <section className="overflow-hidden rounded-2xl border border-[#EAEAF2] bg-white">
        <div className="flex flex-col gap-4 border-b border-[#F0F0F5] px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-[15px] font-bold text-[#202033]">
              Interview Schedule
            </h2>

            <p className="mt-1 text-xs text-[#A1A1AA]">
              Review and manage all candidate interviews.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative sm:w-[300px]">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidate or position..."
                className="h-10 w-full rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] pl-9 pr-3 text-[13px] outline-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 w-full appearance-none rounded-xl border border-[#EAEAF2] bg-white pl-3 pr-9 text-[13px] outline-none focus:border-indigo-400 sm:w-auto"
              >
                <option value="All">All Status</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Hired">Hired</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-[#F3F3F7] bg-[#FCFCFE] px-5 py-3 sm:px-6">
          <p className="text-xs text-[#71717A]">
            Showing{" "}
            <strong className="text-[#27272A]">
              {filteredInterviews.length}
            </strong>{" "}
            interviews
          </p>
        </div>

        <div className="divide-y divide-[#F1F1F5]">
          {loading ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <LoaderCircle
                size={25}
                className="animate-spin text-indigo-600"
              />

              <p className="mt-3 text-sm text-[#71717A]">
                Loading interviews...
              </p>
            </div>
          ) : filteredInterviews.length > 0 ? (
            filteredInterviews.map((interview) => (
              <article
                key={interview.id}
                className="px-5 py-5 transition-colors hover:bg-[#FCFCFE] sm:px-6"
              >
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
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
                        <h3 className="text-sm font-bold text-[#27272A]">
                          {interview.candidateName}
                        </h3>

                        <StatusBadge status={interview.status} />
                      </div>

                      <p className="mt-1 text-xs text-[#A1A1AA]">
                        {interview.candidateEmail}
                      </p>

                      <p className="mt-2 text-xs font-medium text-[#52525B]">
                        {interview.position}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#71717A]">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={13} />
                          {interview.date}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 size={13} />
                          {interview.time} · {interview.duration}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          {interview.interviewType
                            .toLowerCase()
                            .includes("online") ? (
                            <Video size={13} />
                          ) : (
                            <Building2 size={13} />
                          )}

                          {interview.interviewType}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} />
                          {interview.location}
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-[#A1A1AA]">
                        Interviewer: {interview.interviewer}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#F1F1F5] pt-4 xl:justify-end xl:border-0 xl:pt-0">
                    <button
                      type="button"
                      onClick={() => openInterviewDetails(interview)}
                      className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#EAEAF2] px-3.5 text-xs font-semibold text-[#52525B] hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Eye size={14} />
                      Details
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/company/applicants/${interview.applicantId}`)
                      }
                      className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#EAEAF2] px-3.5 text-xs font-semibold text-[#52525B] hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <UserRound size={14} />
                      Applicant
                    </button>

                    {interview.status === "Scheduled" && (
                      <button
                        type="button"
                        onClick={() => cancelInterview(interview)}
                        disabled={loadingInterviewId === interview.id}
                        className="inline-flex h-9 items-center gap-2 rounded-xl border border-red-200 px-3.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {loadingInterviewId === interview.id ? (
                          <LoaderCircle size={14} className="animate-spin" />
                        ) : (
                          <XCircle size={14} />
                        )}
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <CalendarDays size={23} />
              </div>

              <h3 className="text-sm font-bold text-[#27272A]">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedInterview(null);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#F0F0F5] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-sm font-bold text-indigo-700">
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

                <div>
                  <p className="text-xs font-medium text-indigo-600">
                    Interview details
                  </p>

                  <h2 className="mt-1 text-lg font-bold text-[#202033]">
                    {selectedInterview.candidateName}
                  </h2>

                  <p className="mt-1 text-xs text-[#A1A1AA]">
                    {selectedInterview.position}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedInterview(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#71717A] hover:bg-[#F4F4F5]"
                aria-label="Close details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 px-6 py-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#71717A]">
                  Interview status
                </span>

                <StatusBadge status={selectedInterview.status} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <DetailRow icon={UserRound} label="Candidate">
                  {selectedInterview.candidateName}
                </DetailRow>

                <DetailRow icon={Mail} label="Email">
                  {selectedInterview.candidateEmail}
                </DetailRow>

                <DetailRow icon={CalendarDays} label="Date">
                  {selectedInterview.date}
                </DetailRow>

                <DetailRow icon={Clock3} label="Time and duration">
                  {selectedInterview.time} · {selectedInterview.duration}
                </DetailRow>

                <DetailRow icon={Users} label="Interviewer">
                  {selectedInterview.interviewer}
                </DetailRow>

                <DetailRow icon={Building2} label="Interview type">
                  {selectedInterview.interviewType}
                </DetailRow>

                <DetailRow icon={MapPin} label="Location">
                  {selectedInterview.location}
                </DetailRow>

                <DetailRow icon={UserRound} label="Scheduled by">
                  {selectedInterview.scheduler}
                </DetailRow>
              </div>

              {selectedInterview.meetingLink && (
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="text-xs font-semibold text-blue-800">
                    Online meeting link
                  </p>

                  <a
                    href={selectedInterview.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-2 break-all text-sm font-medium text-blue-700 hover:underline"
                  >
                    Join meeting
                    <ExternalLink size={14} />
                  </a>
                </div>
              )}

              <div className="rounded-xl border border-[#EAEAF2] p-4">
                <div className="flex items-center gap-2">
                  <FileText size={15} className="text-[#71717A]" />

                  <p className="text-xs font-semibold text-[#52525B]">
                    Interview notes
                  </p>
                </div>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#71717A]">
                  {selectedInterview.notes || "No interview notes provided."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-[#F0F0F5] px-6 py-4">
              {selectedInterview.status === "Scheduled" && (
                <button
                  type="button"
                  onClick={() => cancelInterview(selectedInterview)}
                  disabled={loadingInterviewId === selectedInterview.id}
                  className="inline-flex h-9 items-center gap-2 rounded-xl border border-red-200 px-4 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle size={14} />
                  Cancel interview
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  const applicantId = selectedInterview.applicantId;

                  setSelectedInterview(null);

                  navigate(`/company/applicants/${applicantId}`);
                }}
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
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
