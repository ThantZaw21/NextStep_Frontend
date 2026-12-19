import { useEffect, useRef, useState } from "react";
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
  Download,
  GraduationCap,
  Building2,
  UserRound,
  Send,
  X,
  MessageSquare,
  ExternalLink,
} from "lucide-react";

import api from "../../../../services/axios";

/* -------------------------------------------------------
   STATUS CONFIGURATION
------------------------------------------------------- */

const statusStyles = {
  Submitted: "bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7]",
  "Under Review": "bg-amber-50 text-amber-700 border-amber-200",
  Shortlisted: "bg-[#EEF2FF] text-[#1936B8] border-[#C7D2FE]",
  Interview: "bg-[#EEF2FF] text-[#1936B8] border-[#C7D2FE]",
  "Awaiting Candidate Acceptance":
    "bg-amber-50 text-amber-700 border-amber-200",
  Hired: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
  Withdrawn: "bg-[#F4F4F5] text-[#71717A] border-[#E4E4E7]",
};

const stages = [
  "Submitted",
  "Under Review",
  "Shortlisted",
  "Interview",
  "Awaiting Candidate Acceptance",
  "Hired",
];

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

  const dateString = String(value);
  const hasTimezone = /Z$|[+-]\d{2}:\d{2}$/.test(dateString);

  const date = new Date(
    hasTimezone ? dateString : `${dateString.replace(" ", "T")}+00:00`,
  );

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
};

/* -------------------------------------------------------
   REUSABLE COMPONENTS
------------------------------------------------------- */

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
        statusStyles[status] || statusStyles.Submitted
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function Section({ title, subtitle, icon: Icon, action, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.025)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0F0F1] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] text-[#1936B8]">
              <Icon size={17} strokeWidth={1.9} />
            </div>
          )}

          <div>
            <h2 className="text-sm font-bold text-[#18181B]">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#71717A]">{subtitle}</p>
            )}
          </div>
        </div>

        {action}
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] text-[#1936B8]">
        <Icon size={17} strokeWidth={1.8} />
      </div>

      <div className="min-w-0 pt-0.5">
        <p className="text-xs font-medium text-[#71717A]">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-[#27272A]">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-xl border border-dashed border-[#E4E4E7] bg-[#FAFAFA] px-4 py-8 text-center">
      <p className="text-sm text-[#71717A]">{message}</p>
    </div>
  );
}

function ActionButton({
  children,
  onClick,
  variant = "primary",
  disabled = false,
  loading = false,
  type = "button",
}) {
  const variants = {
    primary:
      "bg-[#1936B8] text-white hover:bg-[#142D99] shadow-sm shadow-[#1936B8]/10",
    secondary:
      "border border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#1936B8]/40 hover:bg-[#F8F9FF] hover:text-[#1936B8]",
    danger:
      "border border-red-200 bg-white text-red-600 hover:border-red-300 hover:bg-red-50",
    success:
      "border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50",
    warning:
      "border border-amber-200 bg-white text-amber-700 hover:bg-amber-50",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]}`}
    >
      {loading ? <LoaderCircle size={16} className="animate-spin" /> : children}
    </button>
  );
}

function FormField({ label, children, required = false }) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold text-[#52525B]">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

const fieldClass =
  "w-full rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-3 text-sm text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10";

/* -------------------------------------------------------
   MAIN PAGE
------------------------------------------------------- */

export default function ApplicantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const profilePhotoRef = useRef(null);

  const [applicant, setApplicant] = useState(null);
  const [resumePreviewUrl, setResumePreviewUrl] = useState("");
  const [loadingResumePreview, setLoadingResumePreview] = useState(false);
  const [downloadingCertificationId, setDownloadingCertificationId] =
    useState(null);
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reviewing, setReviewing] = useState(false);
  const [shortlisting, setShortlisting] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [cancellingInterview, setCancellingInterview] = useState(false);

  const [showOfferModal, setShowOfferModal] = useState(false);
  const [sendingOffer, setSendingOffer] = useState(false);

  const [offerForm, setOfferForm] = useState({
    salary_min: "",
    salary_max: "",
    currency: "MMK",
    salary_period_id: "",
    location: "",
    response_deadline: "",
    expected_start_date: "",
    employer_message: "",
  });

  useEffect(
    () => () => {
      if (resumePreviewUrl) URL.revokeObjectURL(resumePreviewUrl);
    },
    [resumePreviewUrl],
  );

  const handleOfferChange = (e) => {
    const { name, value } = e.target;

    setOfferForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* -------------------------------------------------------
     LOAD APPLICANT AND INTERVIEW DATA
  ------------------------------------------------------- */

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

      // Load applicant profile photo.
      const photoResponse = await api
        .get(`/v1/company/applicants/${id}/photo`, {
          responseType: "blob",
        })
        .catch(() => null);

      const photoBlob = photoResponse
        ? (photoResponse.data ?? photoResponse)
        : null;

      let profilePhoto = null;

      if (photoBlob instanceof Blob && photoBlob.size > 0) {
        profilePhoto = URL.createObjectURL(photoBlob);
      }

      // Revoke the previous image URL before replacing it.
      if (profilePhotoRef.current) {
        URL.revokeObjectURL(profilePhotoRef.current);
      }

      profilePhotoRef.current = profilePhoto;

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
        job: application.job || {},
        applied: application.applied_at
          ? formatDate(application.applied_at)
          : "",
        skills: Array.isArray(user.skills) ? user.skills : [],
        education: Array.isArray(user.educations) ? user.educations : [],
        experiences: Array.isArray(user.experiences) ? user.experiences : [],
        certifications: Array.isArray(user.certifications)
          ? user.certifications
          : [],
        resumes: Array.isArray(user.resumes) ? user.resumes : [],
        resume: application.resume || null,
        coverLetter: application.cover_letter || "",
        profilePhoto,
      });

      // Support both direct and nested interview arrays.
      const interviews = Array.isArray(interviewData)
        ? interviewData
        : Array.isArray(interviewData?.data)
          ? interviewData.data
          : [];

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
          date: scheduledDate ? formatDate(scheduledDate) : "",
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
    refreshData();

    return () => {
      if (profilePhotoRef.current) {
        URL.revokeObjectURL(profilePhotoRef.current);
        profilePhotoRef.current = null;
      }
    };
  }, [id]);

  /* -------------------------------------------------------
     RESUME DOWNLOAD
  ------------------------------------------------------- */

  const downloadResume = async () => {
    if (!applicant?.resume) return;

    try {
      const response = await api.get(`/v1/company/applicants/${id}/resume`, {
        responseType: "blob",
      });

      const blob =
        response instanceof Blob
          ? response
          : response?.data instanceof Blob
            ? response.data
            : new Blob([response?.data ?? response]);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = applicant.resume.file_name || "applicant-resume";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to download the applicant's resume.",
      );
    }
  };

  const previewResume = async () => {
    if (!applicant?.resume) return;

    try {
      setLoadingResumePreview(true);
      setError("");

      const response = await api.get(`/v1/company/applicants/${id}/resume`, {
        responseType: "blob",
      });
      const blob =
        response instanceof Blob
          ? response
          : response?.data instanceof Blob
            ? response.data
            : new Blob([response?.data ?? response]);
      const nextPreviewUrl = URL.createObjectURL(blob);

      setResumePreviewUrl(nextPreviewUrl);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to preview the applicant's resume.",
      );
    } finally {
      setLoadingResumePreview(false);
    }
  };

  const downloadCertification = async (certification) => {
    if (!certification?.id) return;

    try {
      setDownloadingCertificationId(certification.id);
      setError("");

      const response = await api.get(
        `/v1/company/applicants/${id}/certifications/${certification.id}/download`,
        { responseType: "blob" },
      );
      const blob =
        response instanceof Blob
          ? response
          : response?.data instanceof Blob
            ? response.data
            : new Blob([response?.data ?? response]);
      const extension = blob.type.split("/")[1]?.split(";")[0] || "file";
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `certification-${certification.id}.${extension}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to download the applicant's certification.",
      );
    } finally {
      setDownloadingCertificationId(null);
    }
  };

  const scheduleInterview = () => {
    navigate(`/company/applicants/${applicant.id}/schedule-interview`);
  };

  /* -------------------------------------------------------
     RECRUITMENT ACTIONS
  ------------------------------------------------------- */

  const markUnderReview = async () => {
    if (reviewing) return;

    setReviewing(true);
    setError("");

    try {
      await api.patch(`/v1/company/applicants/${id}/status`, {
        status: "under_review",
      });
      await refreshData(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to mark this applicant under review. Please try again.",
      );
    } finally {
      setReviewing(false);
    }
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

  /* -------------------------------------------------------
     JOB OFFER
  ------------------------------------------------------- */

  const openOfferModal = () => {
    setError("");
    setOfferForm((previous) => ({
      ...previous,
      salary_min: applicant?.job?.payment_min ?? "",
      salary_max: applicant?.job?.payment_max ?? "",
      location: applicant?.job?.location || "",
    }));
    setShowOfferModal(true);
  };

  const submitOffer = async (e) => {
    e.preventDefault();

    if (sendingOffer) return;

    setSendingOffer(true);
    setError("");

    try {
      const payload = {
        ...offerForm,
        salary_min: offerForm.salary_min || null,
        salary_max: offerForm.salary_max || null,
        salary_period_id: offerForm.salary_period_id || null,
        location: offerForm.location || null,
        expected_start_date: offerForm.expected_start_date || null,
        employer_message: offerForm.employer_message || null,
      };

      await api.post(`/v1/company/applicants/${id}/offer`, payload);

      setShowOfferModal(false);

      setOfferForm({
        salary_min: "",
        salary_max: "",
        currency: "MMK",
        salary_period_id: "",
        location: "",
        response_deadline: "",
        expected_start_date: "",
        employer_message: "",
      });

      await refreshData(false);
    } catch (err) {
      const validationErrors = err.response?.data?.errors;

      setError(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : err.response?.data?.message ||
              "Unable to send the job offer. Please try again.",
      );
    } finally {
      setSendingOffer(false);
    }
  };

  /* -------------------------------------------------------
     LOADING STATE
  ------------------------------------------------------- */

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1400px] animate-pulse space-y-6">
        <div className="h-5 w-36 rounded-lg bg-[#E4E4E7]" />

        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-[#E4E4E7]" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-48 rounded bg-[#E4E4E7]" />
              <div className="h-3 w-64 max-w-full rounded bg-[#E4E4E7]" />
              <div className="h-3 w-40 rounded bg-[#E4E4E7]" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6">
          <div className="mb-7 h-4 w-40 rounded bg-[#E4E4E7]" />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="space-y-3">
                <div className="h-9 w-9 rounded-full bg-[#E4E4E7]" />
                <div className="h-3 w-24 rounded bg-[#E4E4E7]" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-[#E4E4E7] bg-white p-6"
              >
                <div className="mb-6 h-4 w-40 rounded bg-[#E4E4E7]" />
                <div className="grid gap-6 sm:grid-cols-2">
                  {[1, 2, 3, 4].map((inner) => (
                    <div key={inner} className="flex gap-3">
                      <div className="h-10 w-10 rounded-xl bg-[#E4E4E7]" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-20 rounded bg-[#E4E4E7]" />
                        <div className="h-3 w-32 rounded bg-[#E4E4E7]" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="h-80 rounded-2xl border border-[#E4E4E7] bg-white p-6" />
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------
     NOT FOUND STATE
  ------------------------------------------------------- */

  if (!applicant) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-[1400px] items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-[#E4E4E7] bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(0,0,0,0.025)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] text-[#1936B8]">
            <UserRound size={25} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-[#18181B]">
            {error ? "Unable to load applicant" : "Applicant not found"}
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#71717A]">
            {error ||
              "This application may have been removed or the link is incorrect."}
          </p>

          <button
            type="button"
            onClick={() => navigate("/company/applicants")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1936B8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142D99]"
          >
            <ArrowLeft size={16} />
            Back to Applicants
          </button>
        </div>
      </div>
    );
  }

  /* -------------------------------------------------------
     DERIVED STATUS VALUES
  ------------------------------------------------------- */

  const currentStage = stages.indexOf(applicant.status);

  const isFinal = [
    "Awaiting Candidate Acceptance",
    "Hired",
    "Rejected",
    "Withdrawn",
  ].includes(applicant.status);

  const isScheduled = interview?.status === "Scheduled";

  const today = new Date();

  const minimumDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const initials = applicant.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  /* -------------------------------------------------------
     PAGE
  ------------------------------------------------------- */

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6 pb-10">
      {/* JOB OFFER MODAL */}
      {showOfferModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/55 p-4 backdrop-blur-[3px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !sendingOffer) {
              setShowOfferModal(false);
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E4E4E7] bg-white px-6 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] text-[#1936B8]">
                    <Send size={17} />
                  </div>
                  <h2 className="text-lg font-bold text-[#18181B]">
                    Send Job Offer
                  </h2>
                </div>

                <p className="mt-2 text-xs text-[#71717A]">
                  Prepare a formal offer for {applicant.name}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowOfferModal(false)}
                disabled={sendingOffer}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#71717A] transition hover:bg-[#F4F4F5] hover:text-[#18181B] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={submitOffer} className="space-y-6 p-6">
              {/* Salary */}
              <div>
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-[#18181B]">
                    Salary Information
                  </h3>
                  <p className="mt-1 text-xs text-[#71717A]">
                    Specify the compensation included in this offer.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <FormField label="Minimum Salary">
                    <input
                      type="number"
                      name="salary_min"
                      min="0"
                      step="0.01"
                      value={offerForm.salary_min}
                      onChange={handleOfferChange}
                      placeholder="e.g. 500000"
                      className={fieldClass}
                    />
                  </FormField>

                  <FormField label="Maximum Salary">
                    <input
                      type="number"
                      name="salary_max"
                      min="0"
                      step="0.01"
                      value={offerForm.salary_max}
                      onChange={handleOfferChange}
                      placeholder="e.g. 800000"
                      className={fieldClass}
                    />
                  </FormField>

                  <FormField label="Currency" required>
                    <select
                      name="currency"
                      value={offerForm.currency}
                      onChange={handleOfferChange}
                      required
                      className={fieldClass}
                    >
                      <option value="MMK">MMK</option>
                      <option value="USD">USD</option>
                    </select>
                  </FormField>
                </div>
              </div>

              <div className="border-t border-[#F0F0F1]" />

              {/* Offer details */}
              <div>
                <h3 className="mb-4 text-sm font-bold text-[#18181B]">
                  Offer Details
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Work Location">
                    <input
                      type="text"
                      name="location"
                      value={offerForm.location}
                      onChange={handleOfferChange}
                      placeholder="e.g. Yangon / Remote"
                      className={fieldClass}
                    />
                  </FormField>

                  <FormField label="Response Deadline" required>
                    <input
                      type="date"
                      name="response_deadline"
                      value={offerForm.response_deadline}
                      onChange={handleOfferChange}
                      min={minimumDate}
                      required
                      className={fieldClass}
                    />
                  </FormField>

                  <FormField label="Expected Start Date">
                    <input
                      type="date"
                      name="expected_start_date"
                      value={offerForm.expected_start_date}
                      onChange={handleOfferChange}
                      min={minimumDate}
                      className={fieldClass}
                    />
                  </FormField>
                </div>
              </div>

              <div className="border-t border-[#F0F0F1]" />

              {/* Employer message */}
              <FormField label="Message to Candidate">
                <textarea
                  name="employer_message"
                  value={offerForm.employer_message}
                  onChange={handleOfferChange}
                  rows={4}
                  maxLength={5000}
                  placeholder="Write a message about this job offer..."
                  className={`${fieldClass} resize-y`}
                />
              </FormField>

              <div className="flex flex-col-reverse gap-3 border-t border-[#F0F0F1] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowOfferModal(false)}
                  disabled={sendingOffer}
                  className="rounded-xl border border-[#E4E4E7] px-5 py-3 text-sm font-semibold text-[#52525B] transition hover:bg-[#F4F4F5] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={sendingOffer}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142D99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sendingOffer ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Sending Offer...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send Job Offer
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TOP NAVIGATION */}
      <div>
        <button
          type="button"
          onClick={() => navigate("/company/applicants")}
          className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-[#71717A] transition hover:text-[#1936B8]"
        >
          <ArrowLeft size={17} />
          Back to Applicants
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <XCircle size={18} className="mt-0.5 shrink-0" />
          <p className="flex-1">{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            className="text-red-500 transition hover:text-red-700"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* APPLICANT HEADER */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.025)]">
        <div className="p-5 sm:p-7">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] text-xl font-bold text-[#1936B8]">
                {applicant.profilePhoto ? (
                  <img
                    src={applicant.profilePhoto}
                    alt={`${applicant.name}'s profile`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-xl font-bold tracking-tight text-[#18181B] sm:text-2xl">
                    {applicant.name}
                  </h1>

                  <StatusBadge status={applicant.status} />
                </div>

                <p className="mt-1.5 text-sm font-medium text-[#52525B]">
                  {applicant.headline || applicant.position}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#71717A]">
                  <span className="inline-flex items-center gap-1.5">
                    <BriefcaseBusiness size={13} />
                    {applicant.position || "Position not specified"}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={13} />
                    Applied {applicant.applied || "date unavailable"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {applicant.email && (
                <a
                  href={`mailto:${applicant.email}`}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] px-4 py-2 text-xs font-semibold text-[#52525B] transition hover:border-[#1936B8]/40 hover:bg-[#F8F9FF] hover:text-[#1936B8]"
                >
                  <Mail size={15} />
                  Contact Candidate
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* APPLICATION PROGRESS */}
      <Section
        title="Application Progress"
        subtitle="Track the candidate's recruitment journey."
        icon={CheckCircle2}
      >
        {["Rejected", "Withdrawn"].includes(applicant.status) ? (
          <div
            className={`flex items-start gap-3 rounded-xl border p-4 ${
              applicant.status === "Rejected"
                ? "border-red-200 bg-red-50"
                : "border-[#E4E4E7] bg-[#FAFAFA]"
            }`}
          >
            {applicant.status === "Rejected" ? (
              <XCircle size={20} className="mt-0.5 text-red-600" />
            ) : (
              <Ban size={20} className="mt-0.5 text-[#71717A]" />
            )}

            <div>
              <p
                className={`text-sm font-semibold ${
                  applicant.status === "Rejected"
                    ? "text-red-700"
                    : "text-[#52525B]"
                }`}
              >
                {applicant.status === "Rejected"
                  ? "Application rejected"
                  : "Application withdrawn"}
              </p>

              <p className="mt-1 text-xs text-[#71717A]">
                This application has reached its final status.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
            {stages.map((stage, index) => {
              const completed =
                applicant.status === "Hired" || index <= currentStage;

              const isCurrent = index === currentStage;
              const isLast = index === stages.length - 1;

              return (
                <div key={stage} className="relative min-w-0">
                  {/* Step circle and connecting line */}
                  <div className="relative flex items-center">
                    <div
                      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                        completed
                          ? "border-[#1936B8] bg-[#1936B8] text-white shadow-sm shadow-[#1936B8]/15"
                          : "border-[#D4D4D8] bg-white text-[#A1A1AA]"
                      } ${isCurrent ? "ring-4 ring-[#1936B8]/10" : ""}`}
                    >
                      {completed ? (
                        <Check size={17} strokeWidth={2.5} />
                      ) : (
                        <span className="text-xs font-semibold">
                          {index + 1}
                        </span>
                      )}
                    </div>

                    {/* Connecting line */}
                    {!isLast && (
                      <div className="absolute left-10 top-1/2 hidden h-[3px] w-[calc(100%+1.25rem)] -translate-y-1/2 rounded-full lg:block">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            index < currentStage
                              ? "bg-[#1936B8]"
                              : "bg-[#E4E4E7]"
                          }`}
                        />
                      </div>
                    )}
                  </div>

                  {/* Step label */}
                  <p
                    className={`mt-3 max-w-[150px] text-xs font-semibold leading-5 ${
                      completed ? "text-[#1936B8]" : "text-[#A1A1AA]"
                    }`}
                  >
                    {stage}
                  </p>

                  {/* Current stage indicator */}
                  {/* {isCurrent && (
                    <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      Current stage
                    </span>
                  )} */}
                </div>
              );
            })}
          </div>
        )}
      </Section>

      {/* MAIN CONTENT */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* LEFT COLUMN */}
        <div className="min-w-0 space-y-6">
          {/* CANDIDATE INFORMATION */}
          <Section
            title="Candidate Information"
            subtitle="Personal and contact details provided by the candidate."
            icon={UserRound}
          >
            <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
              <InfoItem
                icon={Mail}
                label="Email Address"
                value={applicant.email}
              />

              <InfoItem
                icon={Phone}
                label="Phone Number"
                value={applicant.phone}
              />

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
                label="Application Date"
                value={applicant.applied}
              />

              <InfoItem
                icon={Building2}
                label="Applied Position"
                value={applicant.position}
              />
            </div>
          </Section>

          {/* PROFESSIONAL SUMMARY */}
          <Section
            title="Professional Summary"
            subtitle="The candidate's introduction and career background."
            icon={FileText}
          >
            {applicant.about ? (
              <p className="whitespace-pre-wrap text-sm leading-7 text-[#52525B]">
                {applicant.about}
              </p>
            ) : (
              <EmptyState message="No professional summary provided." />
            )}
          </Section>

          {/* SKILLS */}
          <Section
            title="Skills & Expertise"
            subtitle="Skills listed in the candidate's profile."
            icon={Award}
          >
            {applicant.skills.length ? (
              <div className="flex flex-wrap gap-2">
                {applicant.skills.map((skill) => (
                  <span
                    key={skill.id || skill.name}
                    className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs font-semibold text-[#52525B]"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            ) : (
              <EmptyState message="No skills provided." />
            )}
          </Section>

          {/* EDUCATION */}
          <Section
            title="Education"
            subtitle="Academic background and qualifications."
            icon={GraduationCap}
          >
            {applicant.education.length ? (
              <div className="space-y-5">
                {applicant.education.map((item, index) => (
                  <div
                    key={item.id || `${item.institution}-${index}`}
                    className="relative border-l-2 border-[#E4E4E7] pl-5"
                  >
                    <div className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[#1936B8]" />

                    <p className="text-sm font-bold text-[#27272A]">
                      {item.degree || "Education"}
                      {item.major ? ` · ${item.major}` : ""}
                    </p>

                    <p className="mt-1 text-sm text-[#71717A]">
                      {item.institution || "Institution not provided"}
                    </p>

                    <p className="mt-2 text-xs text-[#A1A1AA]">
                      {item.start_year || item.academic_year || ""}
                      {item.graduation_year ? ` – ${item.graduation_year}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState message="No education details provided." />
            )}
          </Section>

          {/* WORK EXPERIENCE */}
          <Section
            title="Work Experience"
            subtitle="Previous employment and professional experience."
            icon={BriefcaseBusiness}
          >
            {applicant.experiences.length ? (
              <div className="space-y-6">
                {applicant.experiences.map((item, index) => (
                  <div
                    key={item.id || `${item.company_name}-${index}`}
                    className="relative border-l-2 border-[#E4E4E7] pl-5"
                  >
                    <div className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[#1936B8]" />

                    <p className="text-sm font-bold text-[#27272A]">
                      {item.job_title || "Position not provided"}
                    </p>

                    <p className="mt-1 text-sm text-[#71717A]">
                      {item.company_name || "Company not provided"}
                      {item.location ? ` · ${item.location}` : ""}
                    </p>

                    <p className="mt-2 text-xs text-[#A1A1AA]">
                      {formatDate(item.start_date)}
                      {item.is_current
                        ? " – Present"
                        : item.end_date
                          ? ` – ${formatDate(item.end_date)}`
                          : ""}
                    </p>

                    {item.description && (
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#52525B]">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState message="No work experience provided." />
            )}
          </Section>

          {/* CERTIFICATIONS */}
          <Section
            title="Certifications"
            subtitle="Professional certificates and achievements."
            icon={Award}
          >
            {applicant.certifications.length ? (
              <div className="space-y-3">
                {applicant.certifications.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="flex items-center gap-3 rounded-xl border border-[#E4E4E7] p-3 transition-colors hover:bg-[#FAFAFA]"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] text-[#1936B8]">
                      <Award size={17} />
                    </div>

                    <p className="min-w-0 flex-1 text-sm font-semibold text-[#3F3F46]">
                      {item.title || "Certification"}
                    </p>

                    <button
                      type="button"
                      onClick={() => downloadCertification(item)}
                      disabled={downloadingCertificationId === item.id}
                      className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-semibold text-[#52525B] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Download size={14} />
                      {downloadingCertificationId === item.id
                        ? "Downloading..."
                        : "Download"}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState message="No certifications provided." />
            )}
          </Section>

          {/* APPLICATION DOCUMENTS */}
          <Section
            title="Application Documents"
            subtitle="Documents submitted with this application."
            icon={FileText}
            action={
              applicant.resume && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={previewResume}
                    disabled={loadingResumePreview}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#52525B] transition hover:border-[#1936B8]/40 hover:bg-[#F8F9FF] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loadingResumePreview ? (
                      <LoaderCircle size={14} className="animate-spin" />
                    ) : (
                      <ExternalLink size={14} />
                    )}
                    {loadingResumePreview ? "Loading..." : "View Resume"}
                  </button>
                  <button
                    type="button"
                    onClick={downloadResume}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1936B8] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#142D99]"
                  >
                    <Download size={14} />
                    Download Resume
                  </button>
                </div>
              )
            }
          >
            {applicant.resume ? (
              <>
                <div className="flex flex-col gap-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-[#1936B8]">
                      <FileText size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#27272A]">
                        {applicant.resume.file_name || "Submitted resume"}
                      </p>
                      <p className="mt-1 text-xs text-[#71717A]">
                        Application resume
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={downloadResume}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-semibold text-[#52525B] transition hover:border-[#1936B8]/40 hover:text-[#1936B8]"
                  >
                    <Download size={14} />
                    Download
                  </button>
                </div>
                {resumePreviewUrl && (
                  <iframe
                    src={resumePreviewUrl}
                    title={`${applicant.resume.file_name || "Applicant resume"} preview`}
                    className="mt-4 h-[700px] w-full rounded-xl border border-[#E4E4E7] bg-white"
                  />
                )}
              </>
            ) : (
              <EmptyState message="No resume was attached to this application." />
            )}

            {applicant.coverLetter && (
              <div className="mt-5">
                <div className="mb-3 flex items-center gap-2">
                  <MessageSquare size={15} className="text-[#1936B8]" />
                  <h3 className="text-xs font-bold text-[#3F3F46]">
                    Cover Letter
                  </h3>
                </div>

                <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-[#52525B]">
                    {applicant.coverLetter}
                  </p>
                </div>
              </div>
            )}

            {applicant.resumes.length > 0 && (
              <p className="mt-4 text-xs text-[#A1A1AA]">
                {applicant.resumes.length} resume(s) available in the candidate
                profile.
              </p>
            )}
          </Section>

          {/* INTERVIEW INFORMATION */}
          {/* {interview && (
            <Section
              title="Interview Information"
              subtitle="Details of the candidate's latest interview."
              icon={CalendarDays}
              action={
                <span
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    interview.status === "Scheduled"
                      ? "border-[#C7D2FE] bg-[#EEF2FF] text-[#1936B8]"
                      : interview.status === "Completed"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {interview.status}
                </span>
              }
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <InfoItem
                  icon={CalendarDays}
                  label="Interview Date"
                  value={interview.date}
                />

                <InfoItem
                  icon={Clock3}
                  label="Interview Time"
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

              {interview.location?.startsWith("http") && (
                <a
                  href={interview.location}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#1936B8] hover:underline"
                >
                  Open Meeting Link
                  <ExternalLink size={13} />
                </a>
              )}

              {interview.notes && (
                <div className="mt-5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                  <p className="mb-2 text-xs font-bold text-[#52525B]">
                    Interview Notes
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#71717A]">
                    {interview.notes}
                  </p>
                </div>
              )}
            </Section>
          )} */}
        </div>

        {/* RIGHT COLUMN: RECRUITMENT ACTIONS */}
        <aside className="h-fit space-y-5 xl:sticky xl:top-24">
          <section className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.025)]">
            <div className="border-b border-[#F0F0F1] px-5 py-4">
              <h2 className="text-sm font-bold text-[#18181B]">
                Recruitment Actions
              </h2>
              <p className="mt-1 text-xs leading-5 text-[#71717A]">
                Choose the next step for this application.
              </p>
            </div>

            <div className="space-y-3 p-5">
              {/* SUBMITTED / UNDER REVIEW */}
              {["Submitted", "Under Review"].includes(applicant.status) && (
                <>
                  <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                      <Clock3 size={15} />
                      {applicant.status === "Under Review"
                        ? "Under Review"
                        : "Awaiting Review"}
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-amber-700">
                      {applicant.status === "Under Review"
                        ? "This application is being reviewed."
                        : "Review the candidate's profile before making a decision."}
                    </p>
                  </div>

                  {applicant.status === "Submitted" && (
                    <ActionButton
                      variant="secondary"
                      onClick={markUnderReview}
                      loading={reviewing}
                    >
                      <Clock3 size={16} />
                      {reviewing
                        ? "Updating status..."
                        : "Mark as Under Review"}
                    </ActionButton>
                  )}

                  <ActionButton
                    onClick={shortlistApplicant}
                    loading={shortlisting}
                  >
                    <UserCheck size={16} />
                    {shortlisting ? "Shortlisting..." : "Shortlist Candidate"}
                  </ActionButton>

                  <ActionButton
                    variant="danger"
                    onClick={rejectApplicant}
                    loading={rejecting}
                  >
                    <XCircle size={16} />
                    {rejecting ? "Rejecting..." : "Reject Applicant"}
                  </ActionButton>
                </>
              )}

              {/* SHORTLISTED */}
              {applicant.status === "Shortlisted" && (
                <>
                  <div className="mb-4 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1936B8]">
                      <UserCheck size={15} />
                      Candidate Shortlisted
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-[#3F51A5]">
                      The candidate has been shortlisted and is ready for the
                      interview stage.
                    </p>
                  </div>

                  <ActionButton onClick={scheduleInterview}>
                    <CalendarPlus size={16} />
                    Accept & Schedule Interview
                  </ActionButton>

                  <ActionButton
                    variant="danger"
                    onClick={rejectApplicant}
                    loading={rejecting}
                  >
                    <XCircle size={16} />
                    {rejecting ? "Rejecting..." : "Reject Applicant"}
                  </ActionButton>
                </>
              )}

              {/* INTERVIEW */}
              {applicant.status === "Interview" && (
                <>
                  <div className="mb-4 rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] p-3.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1936B8]">
                      <CalendarDays size={15} />
                      Interview Stage
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-[#3F51A5]">
                      Manage the candidate's interview or prepare a job offer.
                    </p>
                  </div>

                  {isScheduled && (
                    <>
                      <ActionButton
                        onClick={scheduleInterview}
                        variant="secondary"
                      >
                        <RefreshCw size={16} />
                        Reschedule Interview
                      </ActionButton>

                      <ActionButton
                        variant="warning"
                        onClick={cancelInterview}
                        loading={cancellingInterview}
                      >
                        <Ban size={16} />
                        {cancellingInterview
                          ? "Cancelling..."
                          : "Cancel Interview"}
                      </ActionButton>
                    </>
                  )}

                  <ActionButton variant="success" onClick={openOfferModal}>
                    <CheckCircle2 size={16} />
                    Send Job Offer
                  </ActionButton>

                  <ActionButton
                    variant="danger"
                    onClick={rejectApplicant}
                    loading={rejecting}
                  >
                    <XCircle size={16} />
                    {rejecting ? "Rejecting..." : "Reject Applicant"}
                  </ActionButton>
                </>
              )}

              {/* FINAL STATUSES */}
              {isFinal && (
                <div
                  className={`rounded-xl border p-4 ${
                    applicant.status === "Hired"
                      ? "border-emerald-200 bg-emerald-50"
                      : applicant.status === "Awaiting Candidate Acceptance"
                        ? "border-amber-200 bg-amber-50"
                        : applicant.status === "Rejected"
                          ? "border-red-200 bg-red-50"
                          : "border-[#E4E4E7] bg-[#FAFAFA]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {applicant.status === "Hired" ? (
                      <CheckCircle2
                        size={19}
                        className="shrink-0 text-emerald-600"
                      />
                    ) : applicant.status === "Awaiting Candidate Acceptance" ? (
                      <Clock3 size={19} className="shrink-0 text-amber-600" />
                    ) : applicant.status === "Rejected" ? (
                      <XCircle size={19} className="shrink-0 text-red-600" />
                    ) : (
                      <Ban size={19} className="shrink-0 text-[#71717A]" />
                    )}

                    <p
                      className={`text-sm font-bold ${
                        applicant.status === "Hired"
                          ? "text-emerald-800"
                          : applicant.status === "Awaiting Candidate Acceptance"
                            ? "text-amber-800"
                            : applicant.status === "Rejected"
                              ? "text-red-800"
                              : "text-[#52525B]"
                      }`}
                    >
                      {applicant.status === "Awaiting Candidate Acceptance"
                        ? "Offer awaiting acceptance"
                        : applicant.status === "Hired"
                          ? "Candidate hired"
                          : applicant.status === "Withdrawn"
                            ? "Application withdrawn"
                            : "Application rejected"}
                    </p>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-[#71717A]">
                    {applicant.status === "Awaiting Candidate Acceptance"
                      ? "The candidate can accept or reject this offer from their Offers page."
                      : "This application has reached its final status. No further actions are available."}
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-[#F0F0F1] bg-[#FAFAFA] px-5 py-4">
              <p className="text-[11px] leading-5 text-[#71717A]">
                All recruitment decisions should be reviewed before
                confirmation. Status changes are saved securely to the server.
              </p>
            </div>
          </section>

          {/* QUICK CANDIDATE CONTACT */}
          <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.025)]">
            <h3 className="text-sm font-bold text-[#18181B]">
              Candidate Contact
            </h3>

            <p className="mt-1 text-xs text-[#71717A]">
              Contact the applicant directly.
            </p>

            <div className="mt-4 space-y-3">
              {applicant.email && (
                <a
                  href={`mailto:${applicant.email}`}
                  className="flex items-center gap-3 rounded-xl border border-[#E4E4E7] p-3 transition hover:border-[#1936B8]/30 hover:bg-[#F8F9FF]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] text-[#1936B8]">
                    <Mail size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#52525B]">
                      Email
                    </p>
                    <p className="truncate text-xs text-[#71717A]">
                      {applicant.email}
                    </p>
                  </div>
                </a>
              )}

              {applicant.phone && (
                <a
                  href={`tel:${applicant.phone}`}
                  className="flex items-center gap-3 rounded-xl border border-[#E4E4E7] p-3 transition hover:border-[#1936B8]/30 hover:bg-[#F8F9FF]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] text-[#1936B8]">
                    <Phone size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#52525B]">
                      Phone
                    </p>
                    <p className="truncate text-xs text-[#71717A]">
                      {applicant.phone}
                    </p>
                  </div>
                </a>
              )}

              {!applicant.email && !applicant.phone && (
                <p className="text-xs text-[#71717A]">
                  No contact information available.
                </p>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
