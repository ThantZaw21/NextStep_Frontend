import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  XCircle,
  UserCheck,
  Clock3,
  FileText,
  Award,
  CalendarPlus,
  RefreshCw,
  Ban,
  Check,
  Phone,
  LoaderCircle,
} from "lucide-react";

import api from "../../../../services/axios";

const statusStyles = {
  Submitted: "bg-amber-50 text-amber-700 ring-amber-100",
  "Under Review": "bg-amber-50 text-amber-700 ring-amber-100",
  Shortlisted: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Interview: "bg-blue-50 text-blue-700 ring-blue-100",
  "Awaiting Candidate Acceptance": "bg-violet-50 text-violet-700 ring-violet-100",
  Rejected: "bg-red-50 text-red-600 ring-red-100",
  Hired: "bg-violet-50 text-violet-700 ring-violet-100",
  Withdrawn: "bg-gray-100 text-gray-600 ring-gray-200",
};

const stages = [
  "Submitted",
  "Under Review",
  "Shortlisted",
  "Interview",
  "Awaiting Candidate Acceptance",
  "Hired",
];

// Normalize values such as "Under Review", "under_review", and "under-review".
const normalizeStatus = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replaceAll(" ", "_")
    .replaceAll("-", "_");

const getResponseData = (response) =>
  response?.data?.data ?? response?.data ?? response;

const getInterviewDate = (value) => {
  if (!value) return null;

  // Treat timestamps without timezone information as UTC.
  const dateString = String(value);
  const hasTimezone = /Z$|[+-]\d{2}:\d{2}$/.test(dateString);

  const date = new Date(
    hasTimezone ? dateString : `${dateString.replace(" ", "T")}+00:00`,
  );

  return Number.isNaN(date.getTime()) ? null : date;
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
        statusStyles[status] || statusStyles.Submitted
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F5FA] text-[#71717A]">
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-[#A1A1AA]">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-[#27272A]">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function Section({ title, children, action }) {
  return (
    <section className="rounded-2xl border border-[#EAEAF2] bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-[#202033]">{title}</h2>
        {action}
      </div>

      {children}
    </section>
  );
}

export default function ApplicantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [applicant, setApplicant] = useState(null);
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [shortlisting, setShortlisting] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [cancellingInterview, setCancellingInterview] = useState(false);

  // Load applicant details and interview records.
  const refreshData = async (showLoading = true) => {
    if (showLoading) setLoading(true);

    setError("");

    try {
      const [applicantResponse, interviewResponse] = await Promise.all([
        api.get(`/v1/company/applicants/${id}`),
        api.get(`/v1/company/applicants/${id}/interviews`),
      ]);

      const application = getResponseData(applicantResponse);
      const interviewData = getResponseData(interviewResponse);

      const user = application?.user || {};
      const profile = user.profile || {};

      // Map backend application status to readable labels.
      const statusValue =
        application?.status?.value ||
        application?.status?.label ||
        application?.status ||
        "submitted";

      const statusMap = {
        submitted: "Submitted",
        under_review: "Under Review",
        shortlisted: "Shortlisted",
        interview: "Interview",
        offered: "Awaiting Candidate Acceptance",
        hired: "Hired",
        rejected: "Rejected",
        withdrawn: "Withdrawn",
      };

      const statusKey = normalizeStatus(statusValue);

      // Load profile photo separately because it is a blob response.
      const photoResponse = await api
        .get(`/v1/company/applicants/${id}/photo`, {
          responseType: "blob",
        })
        .catch(() => null);

      const photoBlob = photoResponse
        ? (photoResponse.data ?? photoResponse)
        : null;

      const profilePhoto =
        photoBlob instanceof Blob && photoBlob.size > 0
          ? URL.createObjectURL(photoBlob)
          : null;

      setApplicant({
        id: application.id,
        name: user.name || "Unknown Applicant",
        email: user.email || "",
        phone: profile.phone || "",
        location: profile.location || application.job?.location || "",
        headline: profile.headline || "",
        about: profile.bio || "",
        status: statusMap[statusKey] || statusValue,
        position: application.job?.title || "",
        applied: application.applied_at
          ? new Date(application.applied_at).toLocaleDateString()
          : "",
        skills: user.skills || [],
        education: user.educations || [],
        experiences: user.experiences || [],
        certifications: user.certifications || [],
        resumes: user.resumes || [],
        resume: application.resume || null,
        coverLetter: application.cover_letter || "",
        profilePhoto,
      });

      // Support both a direct array and a nested data array.
      const interviews = Array.isArray(interviewData)
        ? interviewData
        : Array.isArray(interviewData?.data)
          ? interviewData.data
          : [];

      // Backend returns interviews ordered by scheduled date, newest first.
      const latestInterview = interviews[0] || null;

      if (!latestInterview) {
        setInterview(null);
      } else {
        const scheduledDate = getInterviewDate(latestInterview.scheduled_at);

        const rawInterviewStatus =
          latestInterview.status?.value ||
          latestInterview.status?.label ||
          latestInterview.status ||
          "scheduled";

        const interviewStatusMap = {
          scheduled: "Scheduled",
          completed: "Completed",
          cancelled: "Cancelled",
        };

        const normalizedInterviewStatus = normalizeStatus(rawInterviewStatus);

        setInterview({
          id: latestInterview.id,
          status:
            interviewStatusMap[normalizedInterviewStatus] ||
            String(rawInterviewStatus),
          date: scheduledDate ? scheduledDate.toLocaleDateString() : "",
          time: scheduledDate
            ? scheduledDate.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "",
          duration: "",
          location:
            latestInterview.meeting_link ||
            latestInterview.location ||
            "Not provided",
          interviewer:
            latestInterview.interviewer?.name ||
            latestInterview.scheduler?.name ||
            "Not assigned",
          notes: latestInterview.notes || "",
        });
      }
    } catch (err) {
      setApplicant(null);
      setInterview(null);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load applicant details. Please try again.",
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      await refreshData();
    };

    load();

    return () => {
      active = false;
    };
  }, [id]);

  // Release the previous profile image URL when it is replaced or unmounted.
  useEffect(() => {
    return () => {
      if (applicant?.profilePhoto) {
        URL.revokeObjectURL(applicant.profilePhoto);
      }
    };
  }, [applicant?.profilePhoto]);

  const downloadResume = async () => {
    if (!applicant?.resume) return;

    try {
      const response = await api.get(`/v1/company/applicants/${id}/resume`, {
        responseType: "blob",
      });

      const blob = response.data ?? response;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = applicant.resume.file_name || "applicant-resume";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to download the applicant's resume.",
      );
    }
  };

  // Update application status through Laravel.
  const changeStatus = async (status) => {
    setError("");

    try {
      await api.patch(`/v1/company/applicants/${id}/status`, {
        status,
      });

      await refreshData(false);
      return true;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update application status.",
      );

      return false;
    }
  };

  const scheduleInterview = () => {
    navigate(`/company/applicants/${applicant.id}/schedule-interview`);
  };

  const shortlistApplicant = async () => {
    if (shortlisting) return;

    setShortlisting(true);
    setError("");

    try {
      await api.post(`/v1/company/applicants/${id}/shortlist`);
      await refreshData(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to shortlist this applicant. Please try again.",
      );
    } finally {
      setShortlisting(false);
    }
  };

  const rejectApplicant = async () => {
    if (rejecting) return;

    const confirmed = window.confirm(
      "Are you sure you want to reject this applicant?",
    );

    if (!confirmed) return;

    setRejecting(true);
    setError("");

    try {
      await api.post(`/v1/company/applicants/${id}/reject`);
      await refreshData(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reject this applicant. Please try again.",
      );
    } finally {
      setRejecting(false);
    }
  };

  // Cancel a scheduled interview through the backend.
  const cancelInterview = async () => {
    if (!interview || interview.status !== "Scheduled") return;
    if (cancellingInterview) return;

    const confirmed = window.confirm("Cancel this scheduled interview?");

    if (!confirmed) return;

    setCancellingInterview(true);
    setError("");

    try {
      await api.patch(
        `/v1/company/applicants/${id}/interviews/${interview.id}/cancel`,
      );

      // Reload the latest interview so its status changes to Cancelled.
      await refreshData(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to cancel this interview. Please try again.",
      );
    } finally {
      setCancellingInterview(false);
    }
  };

  const markAsHired = async () => {
    const confirmed = window.confirm(
      "Send this candidate an offer and wait for their response?",
    );

    if (!confirmed) return;

    await changeStatus("offered");
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1400px] animate-pulse space-y-6">
        <div className="h-4 w-36 rounded-md bg-[#F0F0F5]" />

        <section className="rounded-2xl border border-[#EAEAF2] bg-white p-5 sm:p-7">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 rounded-2xl bg-[#F0F0F5]" />

            <div className="flex-1 space-y-3">
              <div className="h-5 w-48 max-w-full rounded-md bg-[#F0F0F5]" />
              <div className="h-3 w-64 max-w-full rounded-md bg-[#F0F0F5]" />
              <div className="h-3 w-40 rounded-md bg-[#F0F0F5]" />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EAEAF2] bg-white p-5 sm:p-6">
          <div className="mb-6 h-4 w-40 rounded-md bg-[#F0F0F5]" />

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-[#F0F0F5]" />
                <div className="h-3 w-20 rounded-md bg-[#F0F0F5]" />
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_350px]">
          <div className="space-y-6">
            {[1, 2, 3, 4].map((section) => (
              <section
                key={section}
                className="rounded-2xl border border-[#EAEAF2] bg-white p-5 sm:p-6"
              >
                <div className="mb-6 h-4 w-40 rounded-md bg-[#F0F0F5]" />

                <div className="grid gap-5 sm:grid-cols-2">
                  {[1, 2, 3, 4].map((item) => (
                    <div key={item} className="flex gap-3">
                      <div className="h-10 w-10 shrink-0 rounded-xl bg-[#F0F0F5]" />

                      <div className="flex-1 space-y-2 pt-1">
                        <div className="h-3 w-20 rounded-md bg-[#F0F0F5]" />
                        <div className="h-3 w-32 max-w-full rounded-md bg-[#F0F0F5]" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="h-fit rounded-2xl border border-[#EAEAF2] bg-white p-5 sm:p-6">
            <div className="mb-5 h-4 w-36 rounded-md bg-[#F0F0F5]" />
            <div className="mb-5 h-3 w-52 max-w-full rounded-md bg-[#F0F0F5]" />

            <div className="space-y-3">
              <div className="h-11 w-full rounded-xl bg-[#F0F0F5]" />
              <div className="h-11 w-full rounded-xl bg-[#F0F0F5]" />
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (!applicant) {
    return (
      <div className="rounded-2xl border border-[#EAEAF2] bg-white px-6 py-16 text-center">
        <h2 className="text-lg font-bold text-[#202033]">
          {error ? "Unable to load applicant" : "Applicant not found"}
        </h2>

        <p className="mt-2 text-sm text-[#71717A]">
          {error ||
            "This application may have been removed or the link is incorrect."}
        </p>

        <button
          onClick={() => navigate("/company/applicants")}
          className="mt-5 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA]"
        >
          Back to Applicants
        </button>
      </div>
    );
  }

  const currentStage = stages.indexOf(applicant.status);

  const isFinal = ["Awaiting Candidate Acceptance", "Hired", "Rejected", "Withdrawn"].includes(applicant.status);

  const isScheduled = interview?.status === "Scheduled";

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6">
      <button
        type="button"
        onClick={() => navigate("/company/applicants")}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#71717A] transition hover:text-indigo-600"
      >
        <ArrowLeft size={16} />
        Back to Applicants
      </button>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-[#EAEAF2] bg-white p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-indigo-100 bg-indigo-50 text-xl font-bold text-indigo-700">
              {applicant.profilePhoto ? (
                <img
                  src={applicant.profilePhoto}
                  alt={`${applicant.name}'s profile`}
                  className="h-full w-full object-cover"
                />
              ) : (
                applicant.name
                  .split(/\s+/)
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-xl font-bold tracking-tight text-[#202033] sm:text-2xl">
                  {applicant.name}
                </h1>

                <StatusBadge status={applicant.status} />
              </div>

              <p className="mt-1 text-sm text-[#71717A]">
                {applicant.headline || applicant.position}
              </p>

              <p className="mt-2 text-xs text-[#A1A1AA]">
                Application submitted {applicant.applied}
              </p>
            </div>
          </div>
        </div>
      </section>

      <Section title="Application Progress">
        {["Rejected", "Withdrawn"].includes(applicant.status) ? (
          <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700">
            <XCircle size={20} />

            <div>
              <p className="text-sm font-semibold">
                {applicant.status === "Rejected"
                  ? "Application rejected"
                  : "Application withdrawn"}
              </p>

              <p className="mt-1 text-xs text-red-600">
                This application has reached its final status.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {stages.map((stage, index) => {
              const completed =
                applicant.status === "Hired" || index <= currentStage;

              return (
                <div key={stage} className="relative">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        completed
                          ? "bg-indigo-600 text-white"
                          : "bg-[#F0F0F5] text-[#A1A1AA]"
                      }`}
                    >
                      {completed ? <Check size={15} /> : index + 1}
                    </div>

                    <span
                      className={`text-xs font-semibold ${
                        completed ? "text-indigo-700" : "text-[#A1A1AA]"
                      }`}
                    >
                      {stage}
                    </span>
                  </div>

                  {index < stages.length - 1 && (
                    <div
                      className={`ml-4 mt-2 h-1 rounded-full ${
                        index < currentStage ? "bg-indigo-500" : "bg-[#F0F0F5]"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Section>

      <div className="grid gap-6 xl:grid-cols-[1fr_350px]">
        <div className="space-y-6">
          <Section title="Candidate Information">
            <div className="grid gap-6 sm:grid-cols-2">
              <InfoItem
                icon={Mail}
                label="Email Address"
                value={applicant.email}
              />

              <InfoItem icon={Phone} label="Phone" value={applicant.phone} />

              <InfoItem
                icon={MapPin}
                label="Location"
                value={applicant.location}
              />

              <InfoItem
                icon={BriefcaseBusiness}
                label="Professional Headline"
                value={applicant.headline}
              />

              <InfoItem
                icon={CalendarDays}
                label="Applied"
                value={applicant.applied}
              />

              <InfoItem
                icon={BriefcaseBusiness}
                label="Applied Job"
                value={applicant.position}
              />
            </div>
          </Section>

          <Section title="Professional Summary">
            <p className="text-sm leading-7 text-[#52525B]">
              {applicant.about || "No professional summary provided."}
            </p>
          </Section>

          <Section title="Skills & Expertise">
            <div className="flex flex-wrap gap-2">
              {applicant.skills.length ? (
                applicant.skills.map((skill) => (
                  <span
                    key={skill.id || skill.name}
                    className="rounded-lg border border-[#EAEAF2] bg-[#F8F8FB] px-3 py-2 text-xs font-medium text-[#52525B]"
                  >
                    {skill.name}
                  </span>
                ))
              ) : (
                <p className="text-sm text-[#A1A1AA]">No skills provided.</p>
              )}
            </div>
          </Section>

          <Section title="Education">
            {applicant.education.length ? (
              <div className="space-y-4">
                {applicant.education.map((item, index) => (
                  <div
                    key={item.id || `${item.institution}-${index}`}
                    className="border-l-2 border-indigo-100 pl-4"
                  >
                    <p className="text-sm font-semibold text-[#27272A]">
                      {item.degree || "Education"}
                      {item.major ? ` · ${item.major}` : ""}
                    </p>

                    <p className="mt-1 text-sm text-[#71717A]">
                      {item.institution || "Institution not provided"}
                    </p>

                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      {item.start_year || item.academic_year || ""}
                      {item.graduation_year ? ` – ${item.graduation_year}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#A1A1AA]">
                No education details provided.
              </p>
            )}
          </Section>

          <Section title="Work Experience">
            {applicant.experiences.length ? (
              <div className="space-y-5">
                {applicant.experiences.map((item, index) => (
                  <div
                    key={item.id || `${item.company_name}-${index}`}
                    className="border-l-2 border-indigo-100 pl-4"
                  >
                    <p className="text-sm font-semibold text-[#27272A]">
                      {item.job_title || "Position not provided"}
                    </p>

                    <p className="mt-1 text-sm text-[#71717A]">
                      {item.company_name || "Company not provided"}
                      {item.location ? ` · ${item.location}` : ""}
                    </p>

                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      {item.start_date || ""}
                      {item.is_current
                        ? " – Present"
                        : item.end_date
                          ? ` – ${item.end_date}`
                          : ""}
                    </p>

                    {item.description && (
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#52525B]">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#A1A1AA]">
                No work experience provided.
              </p>
            )}
          </Section>

          <Section title="Certifications">
            {applicant.certifications.length ? (
              <ul className="space-y-2">
                {applicant.certifications.map((item, index) => (
                  <li
                    key={item.id || index}
                    className="flex items-center gap-2 text-sm text-[#52525B]"
                  >
                    <Award size={16} className="text-indigo-500" />
                    {item.title}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#A1A1AA]">
                No certifications provided.
              </p>
            )}
          </Section>

          <Section
            title="Application Documents"
            action={
              applicant.resume && (
                <button
                  type="button"
                  onClick={downloadResume}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <FileText size={14} />
                  Download submitted resume
                </button>
              )
            }
          >
            <p className="text-sm text-[#52525B]">
              {applicant.resume?.file_name ||
                "No resume was attached to this application."}
            </p>

            {applicant.coverLetter && (
              <div className="mt-5">
                <h3 className="text-xs font-semibold text-[#52525B]">
                  Cover Letter
                </h3>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#71717A]">
                  {applicant.coverLetter}
                </p>
              </div>
            )}

            {applicant.resumes.length > 0 && (
              <p className="mt-4 text-xs text-[#A1A1AA]">
                {applicant.resumes.length} resume(s) in the seeker profile.
              </p>
            )}
          </Section>

          {interview && (
            <Section
              title="Interview Information"
              action={
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    interview.status === "Scheduled"
                      ? "bg-blue-50 text-blue-700"
                      : interview.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                  }`}
                >
                  {interview.status}
                </span>
              }
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <InfoItem
                  icon={CalendarDays}
                  label="Date"
                  value={interview.date}
                />

                <InfoItem
                  icon={Clock3}
                  label="Time"
                  value={`${interview.time}${interview.duration ? ` · ${interview.duration}` : ""}`}
                />

                <InfoItem
                  icon={MapPin}
                  label="Location / Meeting Link"
                  value={interview.location}
                />

                <InfoItem
                  icon={UserCheck}
                  label="Interviewer"
                  value={interview.interviewer}
                />
              </div>

              {interview.notes && (
                <p className="mt-5 rounded-xl bg-[#FAFAFC] p-4 text-sm leading-6 text-[#52525B]">
                  {interview.notes}
                </p>
              )}
            </Section>
          )}
        </div>

        <aside className="h-fit rounded-2xl border border-[#EAEAF2] bg-white p-5 sm:p-6 xl:sticky xl:top-24">
          <h2 className="text-sm font-bold text-[#202033]">
            Recruitment Actions
          </h2>

          <p className="mt-1 text-xs leading-5 text-[#A1A1AA]">
            Choose the next step for this application.
          </p>

          <div className="mt-5 space-y-2.5">
            {["Submitted", "Under Review"].includes(applicant.status) && (
              <>
                <button
                  type="button"
                  onClick={shortlistApplicant}
                  disabled={shortlisting}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4F46E5] text-sm font-semibold text-white transition hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {shortlisting ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Shortlisting...
                    </>
                  ) : (
                    <>
                      <UserCheck size={16} />
                      Shortlist Candidate
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={rejectApplicant}
                  disabled={rejecting}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {rejecting ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Rejecting...
                    </>
                  ) : (
                    <>
                      <XCircle size={16} />
                      Reject Applicant
                    </>
                  )}
                </button>
              </>
            )}

            {applicant.status === "Shortlisted" && (
              <>
                <button
                  type="button"
                  onClick={scheduleInterview}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4F46E5] text-sm font-semibold text-white hover:bg-[#4338CA]"
                >
                  <CalendarPlus size={16} />
                  Accept & Schedule Interview
                </button>

                <button
                  type="button"
                  onClick={rejectApplicant}
                  disabled={rejecting}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {rejecting ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Rejecting...
                    </>
                  ) : (
                    <>
                      <XCircle size={16} />
                      Reject Applicant
                    </>
                  )}
                </button>
              </>
            )}

            {applicant.status === "Interview" && (
              <>
                {isScheduled && (
                  <>
                    <button
                      type="button"
                      onClick={scheduleInterview}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4F46E5] text-sm font-semibold text-white hover:bg-[#4338CA]"
                    >
                      <RefreshCw size={16} />
                      Reschedule Interview
                    </button>

                    <button
                      type="button"
                      onClick={cancelInterview}
                      disabled={cancellingInterview}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-amber-200 text-sm font-semibold text-amber-700 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {cancellingInterview ? (
                        <>
                          <LoaderCircle size={16} className="animate-spin" />
                          Cancelling...
                        </>
                      ) : (
                        <>
                          <Ban size={16} />
                          Cancel Interview
                        </>
                      )}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={markAsHired}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  <CheckCircle2 size={16} />
                  Mark as Hired
                </button>

                <button
                  type="button"
                  onClick={rejectApplicant}
                  disabled={rejecting}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {rejecting ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Rejecting...
                    </>
                  ) : (
                    <>
                      <XCircle size={16} />
                      Reject Applicant
                    </>
                  )}
                </button>
              </>
            )}

            {isFinal && (
              <div className="rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#52525B]">
                  {applicant.status === "Awaiting Candidate Acceptance" ? (
                    <Clock3 size={17} className="text-violet-600" />
                  ) : applicant.status === "Hired" ? (
                    <CheckCircle2 size={17} className="text-emerald-600" />
                  ) : (
                    <XCircle size={17} className="text-red-500" />
                  )}

                  {applicant.status === "Awaiting Candidate Acceptance"
                    ? "Offer awaiting candidate acceptance"
                    : applicant.status === "Hired"
                    ? "Candidate hired"
                    : applicant.status === "Withdrawn"
                      ? "Application withdrawn"
                      : "Application rejected"}
                </div>

                <p className="mt-1 text-xs leading-5 text-[#A1A1AA]">
                  {applicant.status === "Awaiting Candidate Acceptance"
                    ? "The candidate can accept or reject this offer from their Offers page."
                    : "This application has reached its final status. No further actions are available."}
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 border-t border-[#F0F0F5] pt-4">
            <p className="text-[11px] leading-5 text-[#A1A1AA]">
              All recruitment decisions should be reviewed before confirming.
              Status changes are saved securely to the server.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
