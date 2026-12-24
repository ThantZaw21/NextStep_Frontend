import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { createPortal } from "react-dom";
import api from "../../../../services/axios";
import { clearAuth } from "../../../../services/api/authStorage";
import Toast from "../../../../components/common/Toast";

import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  BriefcaseBusiness,
  Users,
  Globe,
  GraduationCap,
  FileText,
  CircleCheck,
  AlertCircle,
  Timer,
  ClipboardList,
  UserRound,
  Target,
  ExternalLink,
  Wallet,
  X,
} from "lucide-react";

// --------------------------------------------------
// COLORS
// --------------------------------------------------

const COLORS = {
  primary: "#1936B8",
  hover: "#142D91",
  background: "#F8F9FC",
  white: "#FFFFFF",
  text: "#18181B",
  muted: "#71717A",
  border: "#E4E4E7",
  pale: "#EEF2FF",
  light: "#F8F9FC",
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getClassificationLabel = (value) => {
  if (typeof value === "string") return value;

  return value?.name ?? value?.label ?? value?.value ?? "";
};

const formatList = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.flatMap((item) => formatList(item)).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((item) => item.replace(/^[\s\-•*]+/, "").trim())
      .filter(Boolean);
  }

  if (typeof value === "object") {
    if (value.requirement) return formatList(value.requirement);
    if (value.name) return formatList(value.name);
    if (value.description) return formatList(value.description);
    if (value.title) return formatList(value.title);

    if (Array.isArray(value.data)) {
      return formatList(value.data);
    }
  }

  return [];
};

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return String(date);
  }

  return parsedDate.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatSalary = (salary = {}) => {
  const paymentType = salary.type || "";
  const paymentPeriod = salary.period || "";

  if (paymentType.toLowerCase() === "unpaid") return "Unpaid";
  if (paymentType.toLowerCase() === "negotiable") return "Negotiable";

  const min = salary.minimum;
  const max = salary.maximum;

  if (min == null && max == null) return "Salary not disclosed";

  const currency = salary.currency || "MMK";
  const formatAmount = (value) => Number(value).toLocaleString("en-US");

  let amount;

  if (min != null && max != null) {
    amount =
      Number(min) === Number(max)
        ? formatAmount(min)
        : `${formatAmount(min)} - ${formatAmount(max)}`;
  } else if (min != null) {
    amount = `From ${formatAmount(min)}`;
  } else {
    amount = `Up to ${formatAmount(max)}`;
  }

  return `${amount} ${currency}${paymentPeriod ? ` / ${paymentPeriod}` : ""}`;
};

const getErrorMessage = (error, fallback) => {
  const responseData = error?.response?.data;

  if (responseData?.errors) {
    return Object.values(responseData.errors).flat().join(" ");
  }

  return responseData?.message ?? error?.message ?? fallback;
};

// --------------------------------------------------
// REUSABLE UI COMPONENTS
// --------------------------------------------------

function SectionHeading({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2.5">
      {Icon && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4F5F7] text-[#1936B8]">
          <Icon size={16} strokeWidth={1.8} />
        </div>
      )}

      <h2 className="text-base font-semibold tracking-tight text-[#18181B]">
        {children}
      </h2>
    </div>
  );
}

function SectionCard({ children, className = "" }) {
  return (
    <section
      className={`rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.025)] sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

function ListItems({ items }) {
  return (
    <ul className="mt-5 space-y-3">
      {items.map((item, index) => (
        <li
          key={`${index}-${item}`}
          className="flex items-start gap-3 text-[13px] leading-6 text-[#52525B]"
        >
          <Check
            size={16}
            className="mt-1 shrink-0 text-[#1936B8]"
            strokeWidth={2}
          />

          <span className="min-w-0 break-words">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function CompanyLogo({ logo, name, size = "h-14 w-14" }) {
  return (
    <div
      className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#F8F9FC] text-[#1936B8]`}
    >
      {logo ? (
        <img
          src={logo}
          alt={`${name} logo`}
          className="h-full w-full object-contain p-2"
        />
      ) : (
        <Building2 size={23} strokeWidth={1.7} />
      )}
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  if (value == null || value === "" || typeof value === "object") {
    return null;
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F5F7] text-[#52525B]">
        <Icon size={16} strokeWidth={1.8} />
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-[11px] font-medium text-[#71717A]">{label}</p>

        <p className="mt-1 break-words text-[13px] font-semibold leading-5 text-[#27272A]">
          {value}
        </p>
      </div>
    </div>
  );
}

// --------------------------------------------------
// SKELETON COMPONENTS
// --------------------------------------------------

function SkeletonBlock({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-[#F0F1F4] ${className}`}
      aria-hidden="true"
    />
  );
}

function JobDetailsSkeleton({ embedded = false }) {
  const content = (
    <div className="min-w-0 space-y-4">
      <section className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.025)] sm:p-6">
        <div className="flex items-center gap-4">
          <SkeletonBlock className="h-14 w-14 shrink-0 rounded-xl" />

          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBlock className="h-4 w-36" />
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-3 w-40" />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <SkeletonBlock className="h-7 w-4/5 max-w-lg" />
          <SkeletonBlock className="h-4 w-3/5 max-w-md" />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <SkeletonBlock className="h-6 w-24 rounded-md" />
          <SkeletonBlock className="h-6 w-28 rounded-md" />
          <SkeletonBlock className="h-6 w-20 rounded-md" />
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-xl border border-[#E4E4E7] bg-[#F8F9FC] p-4">
          <SkeletonBlock className="h-10 w-10 shrink-0 rounded-lg" />

          <div className="flex-1 space-y-2">
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-5 w-40 max-w-full" />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <SkeletonBlock className="h-11 flex-1 rounded-lg" />
          <SkeletonBlock className="h-11 w-full rounded-lg sm:w-36" />
        </div>

        <div className="mt-6 border-t border-[#F0F0F2] pt-4">
          <SkeletonBlock className="h-3 w-32" />
        </div>
      </section>

      <SectionCard>
        <div className="flex items-center gap-2.5">
          <SkeletonBlock className="h-8 w-8 rounded-lg" />
          <SkeletonBlock className="h-4 w-44" />
        </div>

        <div className="mt-6 space-y-3">
          <SkeletonBlock className="h-3 w-full" />
          <SkeletonBlock className="h-3 w-full" />
          <SkeletonBlock className="h-3 w-11/12" />
          <SkeletonBlock className="h-3 w-4/5" />
        </div>
      </SectionCard>

      <SectionCard>
        <div className="flex items-center gap-2.5">
          <SkeletonBlock className="h-8 w-8 rounded-lg" />
          <SkeletonBlock className="h-4 w-40" />
        </div>

        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <SkeletonBlock className="h-4 w-4 rounded-full" />
              <SkeletonBlock className="h-3 flex-1" />
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard>
        <div className="flex items-center gap-2.5">
          <SkeletonBlock className="h-8 w-8 rounded-lg" />
          <SkeletonBlock className="h-4 w-36" />
        </div>

        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <SkeletonBlock className="h-4 w-4 rounded-full" />
              <SkeletonBlock className="h-3 flex-1" />
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard>
        <div className="flex items-center gap-2.5">
          <SkeletonBlock className="h-8 w-8 rounded-lg" />
          <SkeletonBlock className="h-4 w-40" />
        </div>

        <div className="mt-6 flex items-center gap-4">
          <SkeletonBlock className="h-12 w-12 rounded-xl" />

          <div className="flex-1 space-y-2">
            <SkeletonBlock className="h-4 w-36" />
            <SkeletonBlock className="h-3 w-28" />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <SkeletonBlock className="h-3 w-full" />
          <SkeletonBlock className="h-3 w-11/12" />
          <SkeletonBlock className="h-3 w-4/5" />
        </div>
      </SectionCard>
    </div>
  );

  if (embedded) {
    return <div className="min-w-0">{content}</div>;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] px-4 pb-16 pt-6 text-[#18181B] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SkeletonBlock className="mb-6 h-4 w-28" />

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
          {content}

          <aside className="hidden space-y-4 lg:block">
            <SectionCard>
              <SkeletonBlock className="h-4 w-32" />

              <div className="mt-6 space-y-6">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div key={item} className="flex gap-3">
                    <SkeletonBlock className="h-9 w-9 shrink-0 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <SkeletonBlock className="h-3 w-24" />
                      <SkeletonBlock className="h-4 w-32" />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard>
              <SkeletonBlock className="h-4 w-28" />
              <SkeletonBlock className="mt-3 h-5 w-36" />
            </SectionCard>

            <SectionCard>
              <SkeletonBlock className="h-9 w-9 rounded-lg" />
              <SkeletonBlock className="mt-5 h-4 w-40" />
              <SkeletonBlock className="mt-3 h-3 w-full" />
              <SkeletonBlock className="mt-2 h-3 w-4/5" />
              <SkeletonBlock className="mt-5 h-10 w-full rounded-lg" />
            </SectionCard>
          </aside>
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function JobDetails({ jobId, embedded = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const id = jobId ?? params.id;

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [applying, setApplying] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");
  const [hasApplied, setHasApplied] = useState(false);

  const [showApplicationModal, setShowApplicationModal] = useState(false);

  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  const [loadingResumes, setLoadingResumes] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [applicationStep, setApplicationStep] = useState("details");

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // --------------------------------------------------
  // AUTHENTICATION
  // --------------------------------------------------

  const redirectToLoginIfUnauthorized = (requestError) => {
    const status = requestError?.status ?? requestError?.response?.status;

    if (status !== 401) return false;

    clearAuth();
    setShowApplicationModal(false);

    navigate("/login", {
      state: {
        from: `${location.pathname}${location.search}`,
        message: "Your session expired. Please log in again to continue.",
      },
    });

    return true;
  };

  // --------------------------------------------------
  // FETCH JOB DETAILS AND USER STATUS
  // --------------------------------------------------

  useEffect(() => {
    let active = true;

    const fetchJobDetails = async () => {
      if (!id) {
        setJob(null);
        setLoading(false);
        setError("No job was selected.");
        return;
      }

      try {
        setLoading(true);
        setError("");
        setJob(null);

        const response = await api.get(`/v1/jobs/${id}`);
        const payload = response?.data?.data ?? response?.data ?? response;

        if (active) {
          setJob(payload);
        }
      } catch (requestError) {
        console.error("Failed to fetch job details:", requestError);

        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load job details. Please try again.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const checkSavedStatus = async () => {
      if (!localStorage.getItem("auth_token")) {
        if (active) setIsSaved(false);
        return;
      }

      try {
        const response = await api.get(`/v1/saved-jobs/${id}/check`);
        const payload = response?.data?.data ?? response?.data ?? response;

        if (active) {
          setIsSaved(Boolean(payload?.is_saved));
        }
      } catch (requestError) {
        console.error("Failed to check saved job:", requestError);

        if (active) setIsSaved(false);

        if (requestError.response?.status === 401) {
          clearAuth();
        }
      }
    };

    const checkApplicationStatus = async () => {
      if (!localStorage.getItem("auth_token")) {
        if (active) setHasApplied(false);
        return;
      }

      try {
        const response = await api.get("/v1/applications/my-applications");
        const payload = response?.data?.data ?? response?.data ?? response;

        const applications = Array.isArray(payload)
          ? payload
          : (payload?.data ?? payload?.applications ?? []);

        if (active) {
          setHasApplied(
            applications.some(
              (application) =>
                String(application?.job?.id ?? application?.job_id) ===
                String(id),
            ),
          );
        }
      } catch (requestError) {
        console.error("Failed to check application status:", requestError);
      }
    };

    setIsSaved(false);
    setHasApplied(false);
    setApplicationMessage("");
    setApplicationError("");

    fetchJobDetails();
    checkSavedStatus();
    checkApplicationStatus();

    return () => {
      active = false;
    };
  }, [id]);

  // --------------------------------------------------
  // JOB INFORMATION
  // --------------------------------------------------

  const company = job?.company || {};
  const companyName = company.name || "Company";
  const companyLogo = company.logo_url ?? company.logo ?? null;

  const jobType = getClassificationLabel(job?.job_type);
  const employmentType = getClassificationLabel(job?.employment_type);
  const workType = getClassificationLabel(job?.work_type);
  const experienceLevel = getClassificationLabel(job?.experience_level);
  const category = getClassificationLabel(job?.category);

  const isInternship = jobType.trim().toLowerCase() === "internship";

  const salaryInfo = job?.salary || {};
  const paymentType = salaryInfo.type || "";
  const paymentPeriod = salaryInfo.period || "";
  const internshipPaymentStatus = getClassificationLabel(
    job?.internship_payment_status,
  );
  const internshipPaymentStatusValue = internshipPaymentStatus.toLowerCase();
  const hasSalaryAmount =
    salaryInfo.minimum != null || salaryInfo.maximum != null;
  const salary =
    isInternship && internshipPaymentStatusValue === "unpaid"
      ? "Unpaid"
      : isInternship &&
          internshipPaymentStatusValue === "paid" &&
          !hasSalaryAmount
        ? "Paid"
        : formatSalary(salaryInfo);

  const recruiter =
    typeof job?.assigned_recruiter === "object"
      ? job?.assigned_recruiter?.name
      : job?.assigned_recruiter;

  const skills = Array.isArray(job?.skills) ? job.skills : [];

  const requirements = useMemo(
    () =>
      Array.from(
        new Set([
          ...formatList(job?.job_requirements),
          ...formatList(job?.requirements),
          ...formatList(job?.qualifications),
        ]),
      ),
    [job?.job_requirements, job?.requirements, job?.qualifications],
  );

  const responsibilities = useMemo(
    () => formatList(job?.responsibilities),
    [job?.responsibilities],
  );

  const deadlineDate = job?.application_deadline
    ? String(job.application_deadline).slice(0, 10)
    : null;

  const deadline = deadlineDate ? new Date(`${deadlineDate}T23:59:59`) : null;

  const deadlinePassed =
    deadline && !Number.isNaN(deadline.getTime())
      ? deadline < new Date()
      : false;

  const postedDate = job?.created_at ? formatDate(job.created_at) : null;

  // --------------------------------------------------
  // APPLICATION BUTTON STATE
  // --------------------------------------------------

  const applicationButtonDisabled = deadlinePassed || applying || hasApplied;

  const applicationButtonText = deadlinePassed
    ? "Applications Closed"
    : hasApplied
      ? "Already Applied"
      : applying
        ? "Submitting..."
        : "Apply Now";

  // --------------------------------------------------
  // OVERVIEW INFORMATION
  // --------------------------------------------------

  const overviewItems = [
    {
      icon: BriefcaseBusiness,
      label: "Job Type",
      value: jobType,
    },
    {
      icon: Building2,
      label: "Employment Type",
      value: employmentType,
    },
    {
      icon: Globe,
      label: "Work Arrangement",
      value: workType,
    },
    {
      icon: GraduationCap,
      label: "Experience Level",
      value: experienceLevel,
    },
    {
      icon: Users,
      label: "Available Positions",
      value: job?.vacancies,
    },
    ...(isInternship
      ? [
          {
            icon: Timer,
            label: "Internship Duration",
            value: job?.internship_duration,
          },
        ]
      : []),
    {
      icon: UserRound,
      label: "Assigned Recruiter",
      value: recruiter,
    },
    {
      icon: Wallet,
      label: "Payment Type",
      value: paymentType,
    },
  ];

  // --------------------------------------------------
  // SAVE JOB
  // --------------------------------------------------

  const toggleSavedJob = async () => {
    if (isSaving) return;

    if (!localStorage.getItem("auth_token")) {
      navigate("/login", {
        state: {
          from: `${location.pathname}${location.search}`,
          message: "Please log in to save jobs.",
        },
      });

      return;
    }

    try {
      setIsSaving(true);

      if (isSaved) {
        await api.delete(`/v1/saved-jobs/${id}`);
        setIsSaved(false);
      } else {
        await api.post(`/v1/saved-jobs/${id}`);
        setIsSaved(true);
      }
    } catch (requestError) {
      console.error("Failed to update saved job:", requestError);

      if (redirectToLoginIfUnauthorized(requestError)) return;

      setToast({
        type: "error",
        message:
          requestError.response?.data?.message ||
          "Unable to update saved job. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // --------------------------------------------------
  // OPEN APPLICATION MODAL
  // --------------------------------------------------

  const openApplicationModal = async () => {
    if (deadlinePassed || hasApplied || applying) return;

    if (!localStorage.getItem("auth_token")) {
      navigate("/login", {
        state: {
          from: `${location.pathname}${location.search}`,
          message: "Please log in to apply for this job.",
        },
      });

      return;
    }

    setShowApplicationModal(true);
    setLoadingResumes(true);
    setApplicationStep("details");
    setApplicationError("");
    setApplicationMessage("");
    setCoverLetter("");

    try {
      const response = await api.get("/v1/profile/resumes");
      const responseData = response?.data ?? response;

      const availableResumes =
        responseData?.data?.data ??
        responseData?.data ??
        responseData?.resumes ??
        responseData;

      const resumeList = Array.isArray(availableResumes)
        ? availableResumes
        : [];

      setResumes(resumeList);

      setSelectedResumeId(resumeList.length ? String(resumeList[0].id) : "");
    } catch (requestError) {
      console.error("Failed to load resumes:", requestError);

      if (redirectToLoginIfUnauthorized(requestError)) return;

      setResumes([]);
      setSelectedResumeId("");

      setApplicationError(
        getErrorMessage(
          requestError,
          "Unable to load your resumes. Please try again.",
        ),
      );
    } finally {
      setLoadingResumes(false);
    }
  };

  // --------------------------------------------------
  // UPLOAD RESUME
  // --------------------------------------------------

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setApplicationError("Please upload a PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setApplicationError("Resume size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
      setUploadingResume(true);
      setApplicationError("");

      const response = await api.post("/v1/profile/resumes", formData);
      const responseData = response?.data ?? response;

      const uploadedResume =
        responseData?.data?.data ??
        responseData?.data ??
        responseData?.resume ??
        responseData;

      if (!uploadedResume?.id) {
        throw new Error(
          "The server response did not contain the uploaded resume ID.",
        );
      }

      const newResume = {
        ...uploadedResume,
        id: uploadedResume.id,
        file_name:
          uploadedResume.file_name ?? uploadedResume.filename ?? file.name,
      };

      setResumes((previousResumes) => [
        newResume,
        ...previousResumes.filter(
          (resume) => String(resume.id) !== String(newResume.id),
        ),
      ]);

      setSelectedResumeId(String(newResume.id));
    } catch (requestError) {
      console.error("Resume upload error:", requestError);

      if (redirectToLoginIfUnauthorized(requestError)) return;

      setApplicationError(
        getErrorMessage(
          requestError,
          "Unable to upload your resume. Please try again.",
        ),
      );
    } finally {
      setUploadingResume(false);
      event.target.value = "";
    }
  };

  // --------------------------------------------------
  // SUBMIT APPLICATION
  // --------------------------------------------------

  const handleApply = async () => {
    if (applying || hasApplied || deadlinePassed) return;

    if (!selectedResumeId) {
      setApplicationError("Please select a resume before applying.");
      setApplicationStep("details");
      return;
    }

    try {
      setApplying(true);
      setApplicationError("");
      setApplicationMessage("");

      const response = await api.post(`/v1/applications/jobs/${id}`, {
        resume_id: Number(selectedResumeId),
        cover_letter: coverLetter.trim() || null,
      });

      const responseData = response?.data ?? response;

      setHasApplied(true);

      setApplicationMessage(
        responseData?.message ||
          "Your application has been submitted successfully.",
      );

      setShowApplicationModal(false);
    } catch (requestError) {
      if (redirectToLoginIfUnauthorized(requestError)) return;

      setApplicationError(
        getErrorMessage(
          requestError,
          "Unable to submit your application. Please try again.",
        ),
      );
    } finally {
      setApplying(false);
    }
  };

  // --------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------

  if (loading) {
    return <JobDetailsSkeleton embedded={embedded} />;
  }

  // --------------------------------------------------
  // ERROR STATE
  // --------------------------------------------------

  if (error) {
    return (
      <div
        className={
          embedded
            ? "flex min-h-[450px] flex-col items-center justify-center rounded-xl border border-[#E4E4E7] bg-white px-5 text-center"
            : "flex min-h-screen flex-col items-center justify-center bg-[#F8F9FC] px-5 text-center"
        }
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-500">
          <AlertCircle size={24} />
        </div>

        <h2 className="mt-5 text-lg font-semibold tracking-tight text-[#18181B]">
          Unable to load this listing
        </h2>

        <p className="mt-2 max-w-md text-[13px] leading-6 text-[#71717A]">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-6 rounded-lg bg-[#1936B8] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#142D91]"
        >
          Try Again
        </button>
      </div>
    );
  }

  // --------------------------------------------------
  // EMPTY STATE
  // --------------------------------------------------

  if (!job) {
    return (
      <div
        className={
          embedded
            ? "flex min-h-[450px] flex-col items-center justify-center rounded-xl border border-[#E4E4E7] bg-white px-5 text-center"
            : "flex min-h-screen flex-col items-center justify-center bg-[#F8F9FC] px-5 text-center"
        }
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#1936B8]">
          <Building2 size={25} />
        </div>

        <h2 className="mt-5 text-lg font-semibold text-[#18181B]">
          Job not found
        </h2>

        <p className="mt-2 max-w-sm text-[13px] leading-6 text-[#71717A]">
          This listing may no longer be available. Browse other opportunities.
        </p>

        {!embedded && (
          <button
            onClick={() => navigate("/jobs")}
            className="mt-6 rounded-lg bg-[#1936B8] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#142D91]"
          >
            Browse Jobs
          </button>
        )}
      </div>
    );
  }

  // --------------------------------------------------
  // COMPANY LOGO
  // --------------------------------------------------

  const renderCompanyLogo = (size) => (
    <CompanyLogo logo={companyLogo} name={companyName} size={size} />
  );

  // --------------------------------------------------
  // SHARED JOB CONTENT
  // --------------------------------------------------

  const jobContent = (
    <div className="min-w-0 space-y-4">
      {/* JOB HEADER */}

      <section className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.025)]">
        <div className="p-5 sm:p-6">
          {/* COMPANY */}

          <div className="flex flex-wrap items-center gap-3.5">
            {renderCompanyLogo("h-14 w-14")}

            <div className="min-w-0 flex-1">
              <p className="break-words text-[13px] font-semibold text-[#18181B]">
                {companyName}
              </p>

              {category && (
                <p className="mt-1 text-[12px] text-[#71717A]">{category}</p>
              )}

              {company.location && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#71717A]">
                  <MapPin size={12} />
                  {company.location}
                </p>
              )}
            </div>

            {isInternship && (
              <span className="rounded-md border border-[#DCE3FA] bg-[#EEF2FF] px-2.5 py-1 text-[11px] font-semibold text-[#1936B8]">
                Internship
              </span>
            )}
          </div>

          {/* JOB TITLE */}

          <h1 className="mt-6 break-words text-2xl font-semibold leading-tight tracking-tight text-[#18181B] sm:text-[28px]">
            {job.title || "Untitled Position"}
          </h1>

          {/* JOB META */}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[12px] text-[#71717A]">
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="shrink-0 text-[#1936B8]" />
              {getClassificationLabel(job.location) || "Location not specified"}
            </span>

            {workType && (
              <span className="flex items-center gap-1.5">
                <Globe size={14} className="shrink-0 text-[#1936B8]" />
                {workType}
              </span>
            )}

            {employmentType && (
              <span className="flex items-center gap-1.5">
                <BriefcaseBusiness
                  size={14}
                  className="shrink-0 text-[#1936B8]"
                />
                {employmentType}
              </span>
            )}
          </div>

          {/* JOB TAGS */}

          <div className="mt-4 flex flex-wrap gap-2">
            {[jobType, experienceLevel, workType, category]
              .filter(Boolean)
              .map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                    index === 0
                      ? "bg-[#EEF2FF] text-[#1936B8]"
                      : "border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B]"
                  }`}
                >
                  {item}
                </span>
              ))}
          </div>

          {/* SALARY */}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4E4E7] bg-[#F8F9FC] p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#1936B8]">
                <Wallet size={19} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                  Compensation
                </p>

                <p className="mt-1 break-words text-lg font-semibold tracking-tight text-[#18181B]">
                  {salary}
                </p>

                {paymentType && (
                  <p className="mt-1 text-[11px] text-[#71717A]">
                    {paymentType}
                  </p>
                )}
              </div>
            </div>

            {paymentPeriod && (
              <span className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#52525B]">
                {paymentPeriod}
              </span>
            )}
          </div>

          {/* ACTION BUTTONS */}

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              onClick={openApplicationModal}
              disabled={applicationButtonDisabled}
              className={`flex h-11 sm:flex-none sm:w-fit items-center justify-center gap-2 rounded-lg px-5 text-[13px] font-semibold text-white transition ${
                applicationButtonDisabled
                  ? "cursor-not-allowed bg-[#A1A1AA]"
                  : "bg-[#1936B8] hover:bg-[#142D91] active:scale-[0.99]"
              }`}
            >
              {applicationButtonText}

              {!applicationButtonDisabled && <ArrowUpRight size={16} />}
            </button>

            <button
              onClick={toggleSavedJob}
              disabled={isSaving}
              className={`flex h-11 items-center justify-center gap-2 rounded-lg border px-5 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isSaved
                  ? "border-[#C7D2FE] bg-[#EEF2FF] text-[#1936B8]"
                  : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#A5B4FC] hover:bg-[#F8F9FC] hover:text-[#1936B8]"
              }`}
            >
              <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />

              {isSaving ? "Saving..." : isSaved ? "Saved" : "Save Job"}
            </button>
          </div>

          {/* APPLICATION FEEDBACK */}

          {applicationMessage && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-[13px] text-emerald-700">
              <Check size={16} className="mt-0.5 shrink-0" />
              <p>{applicationMessage}</p>
            </div>
          )}

          {applicationError && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-[13px] text-red-700">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <p>{applicationError}</p>
            </div>
          )}

          {/* POSTED DATE */}

          {postedDate && (
            <div className="mt-5 flex items-center gap-2 border-t border-[#F0F0F2] pt-4 text-[11px] font-medium text-[#71717A]">
              <Clock3 size={13} />
              Posted on {postedDate}
            </div>
          )}
        </div>
      </section>

      {/* DESCRIPTION */}

      <SectionCard>
        <SectionHeading icon={FileText}>
          {isInternship ? "Internship Description" : "Job Description"}
        </SectionHeading>

        <div className="mt-4 whitespace-pre-line text-[13px] leading-7 text-[#52525B]">
          {job.description || "No description provided."}
        </div>
      </SectionCard>

      {/* RESPONSIBILITIES */}

      {responsibilities.length > 0 && (
        <SectionCard>
          <SectionHeading icon={ClipboardList}>Responsibilities</SectionHeading>

          <ListItems items={responsibilities} />
        </SectionCard>
      )}

      {/* REQUIREMENTS */}

      <SectionCard>
        <SectionHeading icon={ClipboardList}>Requirements</SectionHeading>

        {requirements.length > 0 ? (
          <ListItems items={requirements} />
        ) : (
          <p className="mt-4 text-[13px] leading-6 text-[#71717A]">
            No specific requirements have been listed for this position.
          </p>
        )}
      </SectionCard>

      {/* REQUIRED SKILLS */}

      {skills.length > 0 && (
        <SectionCard>
          <SectionHeading icon={Target}>Required Skills</SectionHeading>

          <p className="mt-2 text-[12px] text-[#71717A]">
            Skills associated with this opportunity.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {skills.map((skill, index) => {
              const skillName = typeof skill === "string" ? skill : skill.name;

              return (
                <span
                  key={skill.id || skillName || index}
                  className="rounded-md border border-[#E4E4E7] bg-[#F8F9FC] px-3 py-1.5 text-[12px] font-medium text-[#52525B] transition hover:border-[#A5B4FC] hover:bg-[#EEF2FF] hover:text-[#1936B8]"
                >
                  {skillName}
                </span>
              );
            })}
          </div>
        </SectionCard>
      )}

      {/* INTERNSHIP INFORMATION */}

      {isInternship &&
        (job.internship_duration ||
          internshipPaymentStatus ||
          job.student_eligibility ||
          job.learning_objectives) && (
          <SectionCard>
            <SectionHeading icon={GraduationCap}>
              Internship Information
            </SectionHeading>

            <div className="mt-5 space-y-5">
              {job.internship_duration && (
                <div>
                  <h3 className="text-[13px] font-semibold text-[#18181B]">
                    Internship Duration
                  </h3>

                  <p className="mt-1.5 text-[13px] leading-6 text-[#52525B]">
                    {job.internship_duration}
                  </p>
                </div>
              )}

              {internshipPaymentStatus && (
                <div>
                  <h3 className="text-[13px] font-semibold text-[#18181B]">
                    Internship Payment Status
                  </h3>

                  <p className="mt-1.5 text-[13px] text-[#52525B]">
                    {internshipPaymentStatus}
                  </p>
                </div>
              )}

              {job.student_eligibility && (
                <div>
                  <h3 className="text-[13px] font-semibold text-[#18181B]">
                    Student Eligibility
                  </h3>

                  <p className="mt-1.5 whitespace-pre-line text-[13px] leading-6 text-[#52525B]">
                    {job.student_eligibility}
                  </p>
                </div>
              )}

              {job.learning_objectives && (
                <div>
                  <h3 className="text-[13px] font-semibold text-[#18181B]">
                    Learning Objectives
                  </h3>

                  <p className="mt-1.5 whitespace-pre-line text-[13px] leading-6 text-[#52525B]">
                    {job.learning_objectives}
                  </p>
                </div>
              )}
            </div>
          </SectionCard>
        )}

      {/* COMPANY INFORMATION */}

      <SectionCard>
        <SectionHeading icon={Building2}>About the Company</SectionHeading>

        <div className="mt-5 flex flex-wrap items-center gap-3.5">
          {renderCompanyLogo("h-12 w-12")}

          <div className="min-w-0">
            <h3 className="break-words text-[13px] font-semibold text-[#18181B]">
              {companyName}
            </h3>

            {company.industry && (
              <p className="mt-1 text-[12px] text-[#71717A]">
                {getClassificationLabel(company.industry)}
              </p>
            )}

            {company.location && (
              <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#71717A]">
                <MapPin size={13} />
                {company.location}
              </p>
            )}
          </div>
        </div>

        {company.description && (
          <p className="mt-4 whitespace-pre-line text-[13px] leading-7 text-[#52525B]">
            {company.description}
          </p>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {company.company_size && (
            <div className="rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-3.5">
              <p className="text-[11px] font-medium text-[#71717A]">
                Company Size
              </p>

              <p className="mt-1.5 text-[13px] font-semibold text-[#18181B]">
                {getClassificationLabel(company.company_size)}
              </p>
            </div>
          )}

          {company.website && (
            <div className="rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-3.5">
              <p className="text-[11px] font-medium text-[#71717A]">
                Company Website
              </p>

              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 flex items-center gap-1.5 break-all text-[13px] font-semibold text-[#1936B8] hover:underline"
              >
                Visit Website
                <ExternalLink size={13} />
              </a>
            </div>
          )}
        </div>

        {!company.description &&
          !company.industry &&
          !company.company_size &&
          !company.website &&
          !company.location && (
            <p className="mt-4 text-[13px] text-[#71717A]">
              Additional company information is not currently available.
            </p>
          )}
      </SectionCard>

      {/* EMBEDDED MODE: OVERVIEW AND DEADLINE */}

      {embedded && (
        <>
          <OverviewSection
            isInternship={isInternship}
            overviewItems={overviewItems}
            job={job}
            deadlinePassed={deadlinePassed}
          />

          <DeadlineSection job={job} deadlinePassed={deadlinePassed} />
        </>
      )}
    </div>
  );

  // --------------------------------------------------
  // APPLICATION MODAL
  // --------------------------------------------------

  const applicationModal =
    showApplicationModal &&
    createPortal(
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#18181B]/50 px-4 py-6 backdrop-blur-[3px]"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            setShowApplicationModal(false);
          }
        }}
      >
        <div className="w-full max-w-xl overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
          {/* MODAL HEADER */}

          <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-4 sm:px-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#1936B8]">
                {isInternship ? "Internship Application" : "Job Application"}
              </p>

              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#18181B]">
                {applicationStep === "details"
                  ? "Submit your application"
                  : "Review your application"}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowApplicationModal(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#71717A] transition hover:bg-[#F4F5F7] hover:text-[#18181B]"
              aria-label="Close application modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* MODAL BODY */}

          <div className="max-h-[70vh] overflow-y-auto px-5 py-5 sm:px-6">
            {applicationError && (
              <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-[13px] text-red-700">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <p>{applicationError}</p>
              </div>
            )}

            {applicationStep === "details" ? (
              <div className="space-y-6">
                {/* RESUME SELECTION */}

                <section>
                  <div className="mb-3">
                    <h3 className="text-[13px] font-semibold text-[#18181B]">
                      Select your resume
                    </h3>

                    <p className="mt-1 text-[11px] leading-5 text-[#71717A]">
                      Choose the resume you want to send to this employer.
                    </p>
                  </div>

                  {loadingResumes ? (
                    <div className="space-y-3">
                      {[1, 2].map((item) => (
                        <div
                          key={item}
                          className="flex items-center gap-3 rounded-lg border border-[#E4E4E7] p-3.5"
                        >
                          <SkeletonBlock className="h-4 w-4 rounded-full" />
                          <SkeletonBlock className="h-9 w-9 rounded-lg" />

                          <div className="flex-1 space-y-2">
                            <SkeletonBlock className="h-3 w-32" />
                            <SkeletonBlock className="h-3 w-24" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : resumes.length > 0 ? (
                    <div className="space-y-2.5">
                      {resumes.map((resume) => (
                        <label
                          key={resume.id}
                          className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3.5 transition ${
                            String(selectedResumeId) === String(resume.id)
                              ? "border-[#A5B4FC] bg-[#F5F7FF]"
                              : "border-[#E4E4E7] hover:border-[#C7D2FE] hover:bg-[#FAFAFB]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="selectedResume"
                            value={resume.id}
                            checked={
                              String(selectedResumeId) === String(resume.id)
                            }
                            onChange={() =>
                              setSelectedResumeId(String(resume.id))
                            }
                            className="h-4 w-4 accent-[#1936B8]"
                          />

                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#1936B8]">
                            <FileText size={17} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-semibold text-[#27272A]">
                              {resume.file_name ?? resume.filename ?? "Resume"}
                            </p>

                            <p className="mt-1 text-[11px] text-[#71717A]">
                              Uploaded resume
                            </p>
                          </div>

                          {String(selectedResumeId) === String(resume.id) && (
                            <Check size={17} className="text-[#1936B8]" />
                          )}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-[#C7D2FE] bg-[#F8F9FC] px-5 py-7 text-center">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#1936B8]">
                        <FileText size={21} />
                      </div>

                      <p className="mt-3 text-[13px] font-semibold text-[#27272A]">
                        No resumes uploaded yet
                      </p>

                      <p className="mt-1 text-[11px] text-[#71717A]">
                        Upload a PDF resume to continue.
                      </p>
                    </div>
                  )}

                  {/* UPLOAD RESUME */}

                  <div className="mt-3">
                    <label
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#C7D2FE] bg-[#F8F9FC] px-4 py-3 text-[13px] font-semibold text-[#1936B8] transition hover:border-[#1936B8] hover:bg-[#EEF2FF] ${
                        uploadingResume ? "cursor-not-allowed opacity-60" : ""
                      }`}
                    >
                      <FileText size={16} />

                      {uploadingResume
                        ? "Uploading resume..."
                        : "Upload a new PDF resume"}

                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleResumeUpload}
                        disabled={uploadingResume}
                        className="hidden"
                      />
                    </label>

                    <p className="mt-2 text-center text-[10px] text-[#71717A]">
                      PDF format · Maximum file size: 10 MB
                    </p>
                  </div>
                </section>

                {/* COVER LETTER */}

                <section>
                  <label
                    htmlFor="application-cover-letter"
                    className="text-[13px] font-semibold text-[#18181B]"
                  >
                    Cover Letter{" "}
                    <span className="font-normal text-[#71717A]">
                      (Optional)
                    </span>
                  </label>

                  <textarea
                    id="application-cover-letter"
                    value={coverLetter}
                    onChange={(event) => setCoverLetter(event.target.value)}
                    maxLength={5000}
                    rows={5}
                    placeholder="Introduce yourself and explain why you're interested in this opportunity..."
                    className="mt-2.5 w-full resize-y rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-3 text-[13px] leading-6 text-[#52525B] outline-none transition placeholder:text-[#A1A1AA] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10"
                  />

                  <p className="mt-1.5 text-right text-[10px] text-[#71717A]">
                    {coverLetter.length}/5000 characters
                  </p>
                </section>
              </div>
            ) : (
              /* REVIEW SCREEN */

              <div className="space-y-3">
                <div className="rounded-lg border border-[#E4E4E7] bg-[#F8F9FC] p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#71717A]">
                    {isInternship ? "Internship" : "Position"}
                  </p>

                  <p className="mt-1.5 text-[13px] font-semibold text-[#18181B]">
                    {job.title}
                  </p>

                  <p className="mt-1 text-[12px] text-[#71717A]">
                    {companyName}
                  </p>
                </div>

                <div className="rounded-lg border border-[#E4E4E7] p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#71717A]">
                    Selected Resume
                  </p>

                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#1936B8]">
                      <FileText size={17} />
                    </div>

                    <p className="break-all text-[13px] font-medium text-[#27272A]">
                      {resumes.find(
                        (resume) =>
                          String(resume.id) === String(selectedResumeId),
                      )?.file_name ??
                        resumes.find(
                          (resume) =>
                            String(resume.id) === String(selectedResumeId),
                        )?.filename ??
                        "No resume selected"}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-[#E4E4E7] p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#71717A]">
                    Cover Letter
                  </p>

                  <p className="mt-2.5 whitespace-pre-line text-[13px] leading-6 text-[#52525B]">
                    {coverLetter.trim() || "No cover letter provided."}
                  </p>
                </div>

                <p className="text-[11px] leading-5 text-[#71717A]">
                  Please check your selected resume and cover letter before
                  submitting. Your application will be sent to the employer.
                </p>
              </div>
            )}
          </div>

          {/* MODAL FOOTER */}

          <div className="flex items-center justify-between gap-3 border-t border-[#E4E4E7] bg-[#FAFAFB] px-5 py-3.5 sm:px-6">
            {applicationStep === "details" ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowApplicationModal(false)}
                  className="rounded-lg px-4 py-2.5 text-[13px] font-medium text-[#71717A] transition hover:bg-[#F0F0F2] hover:text-[#18181B]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={
                    loadingResumes || uploadingResume || !selectedResumeId
                  }
                  onClick={() => {
                    setApplicationError("");
                    setApplicationStep("review");
                  }}
                  className="flex items-center gap-2 rounded-lg bg-[#1936B8] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#142D91] disabled:cursor-not-allowed disabled:bg-[#A1A1AA]"
                >
                  Review Application
                  <ArrowUpRight size={15} />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setApplicationError("");
                    setApplicationStep("details");
                  }}
                  disabled={applying}
                  className="rounded-lg px-4 py-2.5 text-[13px] font-medium text-[#71717A] transition hover:bg-[#F0F0F2] hover:text-[#18181B] disabled:opacity-50"
                >
                  Back
                </button>

                <button
                  type="button"
                  onClick={handleApply}
                  disabled={applying}
                  className="flex items-center gap-2 rounded-lg bg-[#1936B8] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#142D91] disabled:cursor-not-allowed disabled:bg-[#A1A1AA]"
                >
                  {applying ? "Submitting..." : "Submit Application"}

                  {!applying && <Check size={15} />}
                </button>
              </>
            )}
          </div>
        </div>
      </div>,
      document.body,
    );

  // --------------------------------------------------
  // EMBEDDED LAYOUT
  // --------------------------------------------------

  if (embedded) {
    return (
      <>
        <Toast
          message={toast?.message}
          type={toast?.type}
          onClose={() => setToast(null)}
        />
        <div className="min-w-0 space-y-4">{jobContent}</div>
        {applicationModal}
      </>
    );
  }

  // --------------------------------------------------
  // STANDALONE LAYOUT
  // --------------------------------------------------

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F8F9FC] text-[#18181B]">
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate(-1)}
          className="group mb-4 flex items-center gap-2 py-1.5 text-[13px] font-medium text-[#71717A] transition hover:text-[#1936B8]"
        >
          <ArrowLeft
            size={16}
            className="transition-transform group-hover:-translate-x-1"
          />
          Back to jobs
        </button>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]">
          {/* LEFT CONTENT */}

          <div className="min-w-0">{jobContent}</div>

          {/* RIGHT SIDEBAR */}

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <OverviewSection
              isInternship={isInternship}
              overviewItems={overviewItems}
              job={job}
              deadlinePassed={deadlinePassed}
            />

            <DeadlineSection job={job} deadlinePassed={deadlinePassed} />

            <section className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#1936B8]">
                <GraduationCap size={19} />
              </div>

              <h3 className="mt-4 text-[14px] font-semibold tracking-tight text-[#18181B]">
                Make your next step count.
              </h3>

              <p className="mt-2 text-[12px] leading-6 text-[#71717A]">
                Review the description and requirements carefully. Make sure
                your profile and skills reflect your qualifications before
                applying.
              </p>

              <button
                onClick={openApplicationModal}
                disabled={applicationButtonDisabled}
                className={`mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg px-4 text-[13px] font-semibold text-white transition ${
                  applicationButtonDisabled
                    ? "cursor-not-allowed bg-[#A1A1AA]"
                    : "bg-[#1936B8] hover:bg-[#142D91]"
                }`}
              >
                {hasApplied
                  ? "Already Applied"
                  : deadlinePassed
                    ? "Applications Closed"
                    : "Apply Now"}

                {!applicationButtonDisabled && <ArrowUpRight size={16} />}
              </button>
            </section>
          </aside>
        </div>
      </main>

      {applicationModal}
    </div>
  );
}

// --------------------------------------------------
// OVERVIEW SECTION
// --------------------------------------------------

function OverviewSection({ isInternship, overviewItems, job, deadlinePassed }) {
  return (
    <section className="rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.025)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-semibold tracking-tight text-[#18181B]">
            {isInternship ? "Internship Overview" : "Job Overview"}
          </h2>

          <p className="mt-1 text-[11px] text-[#71717A]">
            Key information about this listing
          </p>
        </div>

        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F5F7] text-[#1936B8]">
          <BriefcaseBusiness size={16} />
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {overviewItems.map((item) => (
          <InfoRow
            key={item.label}
            icon={item.icon}
            label={item.label}
            value={item.value}
          />
        ))}
      </div>

      {job.application_deadline && (
        <div className="mt-5 border-t border-[#F0F0F2] pt-4">
          <p className="text-[11px] font-medium text-[#71717A]">
            Application Deadline
          </p>

          <p
            className={`mt-1.5 text-[13px] font-semibold ${
              deadlinePassed ? "text-red-600" : "text-[#27272A]"
            }`}
          >
            {formatDate(job.application_deadline)}
          </p>
        </div>
      )}
    </section>
  );
}

// --------------------------------------------------
// DEADLINE SECTION
// --------------------------------------------------

function DeadlineSection({ job, deadlinePassed }) {
  return (
    <section
      className={`rounded-xl border p-4 ${
        deadlinePassed
          ? "border-red-200 bg-red-50"
          : "border-[#E4E4E7] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.025)]"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            deadlinePassed
              ? "bg-red-100 text-red-600"
              : "bg-[#EEF2FF] text-[#1936B8]"
          }`}
        >
          {deadlinePassed ? (
            <AlertCircle size={17} />
          ) : (
            <CalendarDays size={17} />
          )}
        </div>

        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#71717A]">
            Application Deadline
          </p>

          <p
            className={`mt-1.5 text-[13px] font-semibold ${
              deadlinePassed ? "text-red-700" : "text-[#18181B]"
            }`}
          >
            {job.application_deadline
              ? formatDate(job.application_deadline)
              : "No deadline specified"}
          </p>

          {deadlinePassed && (
            <p className="mt-2 text-[11px] leading-5 text-red-600">
              This listing's application deadline has passed.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
