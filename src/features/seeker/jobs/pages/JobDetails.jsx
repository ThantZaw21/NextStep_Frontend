import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { createPortal } from "react-dom";
import api from "../../../../services/axios";
import { clearAuth } from "../../../../services/api/authStorage";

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
  primary: "#6D5EF8",
  hover: "#5B4BE0",
  background: "#F5F4FF",
  white: "#FFFFFF",
  text: "#0F0B2E",
  muted: "#77738F",
  border: "#E4E1FA",
  pale: "#EEEBFF",
  light: "#F8F7FF",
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
    <div className="flex items-center gap-3">
      {Icon && (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEEBFF] text-[#6D5EF8]">
          <Icon size={19} strokeWidth={1.9} />
        </div>
      )}

      <h2 className="text-lg font-bold tracking-tight text-[#0F0B2E] sm:text-xl">
        {children}
      </h2>
    </div>
  );
}

function SectionCard({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-[#E4E1FA] bg-white p-5 shadow-[0_2px_10px_rgba(15,11,46,0.025)] sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

function ListItems({ items }) {
  return (
    <ul className="mt-5 space-y-3.5">
      {items.map((item, index) => (
        <li
          key={`${index}-${item}`}
          className="flex items-start gap-3 text-sm leading-7 text-[#55516F]"
        >
          <CircleCheck
            size={18}
            className="mt-1 shrink-0 text-[#6D5EF8]"
            strokeWidth={1.9}
          />

          <span className="min-w-0 break-words">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function CompanyLogo({ logo, name, size = "h-16 w-16" }) {
  return (
    <div
      className={`flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E4E1FA] bg-[#F8F7FF] text-[#6D5EF8]`}
    >
      {logo ? (
        <img
          src={logo}
          alt={`${name} logo`}
          className="h-full w-full object-contain p-2"
        />
      ) : (
        <Building2 size={25} strokeWidth={1.7} />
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
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F7FF] text-[#6D5EF8]">
        <Icon size={18} strokeWidth={1.8} />
      </div>

      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-xs font-medium text-[#9691AA]">{label}</p>

        <p className="mt-1 break-words text-sm font-semibold leading-5 text-[#272343]">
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
      className={`animate-pulse rounded-lg bg-[#EEECF6] ${className}`}
      aria-hidden="true"
    />
  );
}

function JobDetailsSkeleton({ embedded = false }) {
  const content = (
    <div className="min-w-0 space-y-5">
      {/* Job header skeleton */}

      <section className="overflow-hidden rounded-2xl border border-[#E4E1FA] bg-white p-5 shadow-[0_2px_10px_rgba(15,11,46,0.025)] sm:p-7">
        <div className="flex items-center gap-4">
          <SkeletonBlock className="h-16 w-16 shrink-0 rounded-2xl" />

          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBlock className="h-4 w-36" />
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-3 w-40" />
          </div>
        </div>

        <div className="mt-7 space-y-3">
          <SkeletonBlock className="h-8 w-4/5 max-w-lg" />
          <SkeletonBlock className="h-4 w-3/5 max-w-md" />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <SkeletonBlock className="h-7 w-24 rounded-lg" />
          <SkeletonBlock className="h-7 w-28 rounded-lg" />
          <SkeletonBlock className="h-7 w-20 rounded-lg" />
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#E4E1FA] bg-[#F8F7FF] p-4">
          <SkeletonBlock className="h-11 w-11 shrink-0 rounded-xl" />

          <div className="flex-1 space-y-2">
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-6 w-40 max-w-full" />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <SkeletonBlock className="h-12 flex-1 rounded-xl" />
          <SkeletonBlock className="h-12 w-full rounded-xl sm:w-36" />
        </div>

        <div className="mt-6 border-t border-[#F0EEF8] pt-5">
          <SkeletonBlock className="h-3 w-32" />
        </div>
      </section>

      {/* Description skeleton */}

      <SectionCard>
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-10 w-10 rounded-xl" />
          <SkeletonBlock className="h-5 w-44" />
        </div>

        <div className="mt-6 space-y-3">
          <SkeletonBlock className="h-3 w-full" />
          <SkeletonBlock className="h-3 w-full" />
          <SkeletonBlock className="h-3 w-11/12" />
          <SkeletonBlock className="h-3 w-4/5" />
        </div>
      </SectionCard>

      {/* Responsibilities skeleton */}

      <SectionCard>
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-10 w-10 rounded-xl" />
          <SkeletonBlock className="h-5 w-40" />
        </div>

        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <SkeletonBlock className="h-5 w-5 rounded-full" />
              <SkeletonBlock className="h-3 flex-1" />
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Requirements skeleton */}

      <SectionCard>
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-10 w-10 rounded-xl" />
          <SkeletonBlock className="h-5 w-36" />
        </div>

        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-3">
              <SkeletonBlock className="h-5 w-5 rounded-full" />
              <SkeletonBlock className="h-3 flex-1" />
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Company skeleton */}

      <SectionCard>
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-10 w-10 rounded-xl" />
          <SkeletonBlock className="h-5 w-40" />
        </div>

        <div className="mt-6 flex items-center gap-4">
          <SkeletonBlock className="h-14 w-14 rounded-xl" />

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
    <div className="min-h-screen bg-[#F5F4FF] px-4 pb-16 pt-6 text-[#0F0B2E] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SkeletonBlock className="mb-6 h-5 w-28" />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
          {content}

          <aside className="hidden space-y-5 lg:block">
            <SectionCard>
              <SkeletonBlock className="h-5 w-32" />

              <div className="mt-6 space-y-6">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div key={item} className="flex gap-3">
                    <SkeletonBlock className="h-10 w-10 shrink-0 rounded-xl" />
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
              <SkeletonBlock className="h-10 w-10 rounded-xl" />
              <SkeletonBlock className="mt-5 h-5 w-40" />
              <SkeletonBlock className="mt-3 h-3 w-full" />
              <SkeletonBlock className="mt-2 h-3 w-4/5" />
              <SkeletonBlock className="mt-5 h-11 w-full rounded-xl" />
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

      alert(
        requestError.response?.data?.message ||
          "Unable to update saved job. Please try again.",
      );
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
            ? "flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-[#E4E1FA] bg-white px-5 text-center"
            : "flex min-h-screen flex-col items-center justify-center bg-[#F5F4FF] px-5 text-center"
        }
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <AlertCircle size={27} />
        </div>

        <h2 className="mt-5 text-xl font-bold tracking-tight text-[#0F0B2E]">
          Unable to load this listing
        </h2>

        <p className="mt-2 max-w-md text-sm leading-7 text-[#77738F]">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-6 rounded-xl bg-[#6D5EF8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5B4BE0]"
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
            ? "flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-[#E4E1FA] bg-white px-5 text-center"
            : "flex min-h-screen flex-col items-center justify-center bg-[#F5F4FF] px-5 text-center"
        }
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEEBFF] text-[#6D5EF8]">
          <Building2 size={29} />
        </div>

        <h2 className="mt-5 text-xl font-bold text-[#0F0B2E]">Job not found</h2>

        <p className="mt-2 max-w-sm text-sm leading-7 text-[#77738F]">
          This listing may no longer be available. Browse other opportunities.
        </p>

        {!embedded && (
          <button
            onClick={() => navigate("/jobs")}
            className="mt-6 rounded-xl bg-[#6D5EF8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5B4BE0]"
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
    <div className="min-w-0 space-y-5">
      {/* JOB HEADER */}

      <section className="overflow-hidden rounded-2xl sm:mt-5 border border-[#E4E1FA] bg-white shadow-[0_2px_12px_rgba(15,11,46,0.035)]">
        <div className="p-5 sm:p-7">
          {/* COMPANY */}

          <div className="flex flex-wrap items-center gap-4">
            {renderCompanyLogo("h-16 w-16")}

            <div className="min-w-0 flex-1">
              <p className="break-words text-sm font-bold text-[#0F0B2E]">
                {companyName}
              </p>

              {category && (
                <p className="mt-1 text-sm text-[#77738F]">{category}</p>
              )}

              {company.location && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#9691AA]">
                  <MapPin size={13} />
                  {company.location}
                </p>
              )}
            </div>

            {isInternship && (
              <span className="rounded-lg border border-[#DCD6FF] bg-[#EEEBFF] px-3 py-1.5 text-xs font-bold text-[#5B4BE0]">
                Internship
              </span>
            )}
          </div>

          {/* JOB TITLE */}

          <h1 className="mt-7 break-words text-2xl font-bold leading-tight tracking-tight text-[#0F0B2E] sm:text-3xl">
            {job.title || "Untitled Position"}
          </h1>

          {/* JOB META */}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-[#77738F]">
            <span className="flex items-center gap-2">
              <MapPin size={15} className="shrink-0 text-[#6D5EF8]" />
              {getClassificationLabel(job.location) || "Location not specified"}
            </span>

            {workType && (
              <span className="flex items-center gap-2">
                <Globe size={15} className="shrink-0 text-[#6D5EF8]" />
                {workType}
              </span>
            )}

            {employmentType && (
              <span className="flex items-center gap-2">
                <BriefcaseBusiness
                  size={15}
                  className="shrink-0 text-[#6D5EF8]"
                />
                {employmentType}
              </span>
            )}
          </div>

          {/* JOB TAGS */}

          <div className="mt-5 flex flex-wrap gap-2">
            {[jobType, experienceLevel, workType, category]
              .filter(Boolean)
              .map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    index === 0
                      ? "bg-[#EEEBFF] text-[#5B4BE0]"
                      : "border border-[#EAE7F5] bg-[#FAF9FD] text-[#625D7D]"
                  }`}
                >
                  {item}
                </span>
              ))}
          </div>

          {/* SALARY */}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4E1FA] bg-[#F8F7FF] p-4 sm:p-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#6D5EF8] shadow-sm">
                <Wallet size={21} strokeWidth={1.8} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#9691AA]">
                  Compensation
                </p>

                <p className="mt-1 break-words text-lg font-bold tracking-tight text-[#0F0B2E] sm:text-xl">
                  {salary}
                </p>

                {paymentType && (
                  <p className="mt-1 text-xs text-[#77738F]">{paymentType}</p>
                )}
              </div>
            </div>

            {paymentPeriod && (
              <span className="rounded-lg border border-[#E4E1FA] bg-white px-3 py-2 text-xs font-semibold text-[#5B4BE0]">
                {paymentPeriod}
              </span>
            )}
          </div>

          {/* ACTION BUTTONS */}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={openApplicationModal}
              disabled={applicationButtonDisabled}
              className={`flex h-12 sm:flex-none sm:w-fit  items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-white transition ${
                applicationButtonDisabled
                  ? "cursor-not-allowed bg-[#AAA5C4]"
                  : "bg-[#1936B8] shadow-[0_4px_12px_rgba(109,94,248,0.18)] hover:bg-[#5B4BE0] active:scale-[0.99]"
              }`}
            >
              {applicationButtonText}

              {!applicationButtonDisabled && <ArrowUpRight size={17} />}
            </button>

            <button
              onClick={toggleSavedJob}
              disabled={isSaving}
              className={`flex h-12 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isSaved
                  ? "border-[#CFC8FF] bg-[#EEEBFF] text-[#1936B8]"
                  : "border-[#E4E1FA] bg-white text-[#625D7D] hover:border-[#BDB3FF] hover:bg-[#F8F7FF] hover:text-[#5B4BE0]"
              }`}
            >
              <Bookmark size={17} fill={isSaved ? "currentColor" : "none"} />

              {isSaving ? "Saving..." : isSaved ? "Saved" : "Save Job"}
            </button>
          </div>

          {/* APPLICATION FEEDBACK */}

          {applicationMessage && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              <Check size={18} className="mt-0.5 shrink-0" />
              <p>{applicationMessage}</p>
            </div>
          )}

          {applicationError && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p>{applicationError}</p>
            </div>
          )}

          {/* POSTED DATE */}

          {postedDate && (
            <div className="mt-6 flex items-center gap-2 border-t border-[#F0EEF8] pt-5 text-xs font-medium text-[#9691AA]">
              <Clock3 size={14} />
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

        <div className="mt-5 whitespace-pre-line text-sm leading-8 text-[#55516F]">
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
          <p className="mt-5 text-sm leading-7 text-[#77738F]">
            No specific requirements have been listed for this position.
          </p>
        )}
      </SectionCard>

      {/* REQUIRED SKILLS */}

      {skills.length > 0 && (
        <SectionCard>
          <SectionHeading icon={Target}>Required Skills</SectionHeading>

          <p className="mt-3 text-sm text-[#77738F]">
            Skills associated with this opportunity.
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            {skills.map((skill, index) => {
              const skillName = typeof skill === "string" ? skill : skill.name;

              return (
                <span
                  key={skill.id || skillName || index}
                  className="rounded-lg border border-[#E4E1FA] bg-[#F8F7FF] px-3.5 py-2 text-sm font-semibold text-[#625D7D] transition hover:border-[#BDB3FF] hover:bg-[#EEEBFF] hover:text-[#5B4BE0]"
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

            <div className="mt-6 space-y-6">
              {job.internship_duration && (
                <div>
                  <h3 className="text-sm font-bold text-[#0F0B2E]">
                    Internship Duration
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-[#55516F]">
                    {job.internship_duration}
                  </p>
                </div>
              )}

              {internshipPaymentStatus && (
                <div>
                  <h3 className="text-sm font-bold text-[#0F0B2E]">
                    Internship Payment Status
                  </h3>

                  <p className="mt-2 text-sm text-[#55516F]">
                    {internshipPaymentStatus}
                  </p>
                </div>
              )}

              {job.student_eligibility && (
                <div>
                  <h3 className="text-sm font-bold text-[#0F0B2E]">
                    Student Eligibility
                  </h3>

                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#55516F]">
                    {job.student_eligibility}
                  </p>
                </div>
              )}

              {job.learning_objectives && (
                <div>
                  <h3 className="text-sm font-bold text-[#0F0B2E]">
                    Learning Objectives
                  </h3>

                  <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#55516F]">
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

        <div className="mt-6 flex flex-wrap items-center gap-4">
          {renderCompanyLogo("h-14 w-14")}

          <div className="min-w-0">
            <h3 className="break-words text-sm font-bold text-[#0F0B2E]">
              {companyName}
            </h3>

            {company.industry && (
              <p className="mt-1 text-sm text-[#77738F]">
                {getClassificationLabel(company.industry)}
              </p>
            )}

            {company.location && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#77738F]">
                <MapPin size={14} />
                {company.location}
              </p>
            )}
          </div>
        </div>

        {company.description && (
          <p className="mt-5 whitespace-pre-line text-sm leading-8 text-[#55516F]">
            {company.description}
          </p>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {company.company_size && (
            <div className="rounded-xl border border-[#E4E1FA] bg-[#F8F7FF] p-4">
              <p className="text-xs font-medium text-[#9691AA]">Company Size</p>

              <p className="mt-1.5 text-sm font-bold text-[#0F0B2E]">
                {getClassificationLabel(company.company_size)}
              </p>
            </div>
          )}

          {company.website && (
            <div className="rounded-xl border border-[#E4E1FA] bg-[#F8F7FF] p-4">
              <p className="text-xs font-medium text-[#9691AA]">
                Company Website
              </p>

              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 flex items-center gap-1.5 break-all text-sm font-bold text-[#5B4BE0] hover:underline"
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
            <p className="mt-5 text-sm text-[#77738F]">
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

  const applicationModal = showApplicationModal &&
    createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F0B2E]/55 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setShowApplicationModal(false);
        }
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/50 bg-white shadow-[0_24px_80px_rgba(15,11,46,0.25)]">
        {/* MODAL HEADER */}

        <div className="flex items-center justify-between border-b border-[#E4E1FA] px-6 py-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.13em] text-[#6D5EF8]">
              {isInternship ? "Internship Application" : "Job Application"}
            </p>

            <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#0F0B2E]">
              {applicationStep === "details"
                ? "Submit your application"
                : "Review your application"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowApplicationModal(false)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#9691AA] transition hover:bg-[#F5F4FF] hover:text-[#0F0B2E]"
            aria-label="Close application modal"
          >
            <X size={19} />
          </button>
        </div>

        {/* MODAL BODY */}

        <div className="max-h-[70vh] overflow-y-auto px-6 py-6">
          {applicationError && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <p>{applicationError}</p>
            </div>
          )}

          {applicationStep === "details" ? (
            <div className="space-y-6">
              {/* RESUME SELECTION */}

              <section>
                <div className="mb-3">
                  <h3 className="text-sm font-bold text-[#0F0B2E]">
                    Select your resume
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-[#9691AA]">
                    Choose the resume you want to send to this employer.
                  </p>
                </div>

                {loadingResumes ? (
                  <div className="space-y-3">
                    {[1, 2].map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-3 rounded-xl border border-[#E4E1FA] p-4"
                      >
                        <SkeletonBlock className="h-4 w-4 rounded-full" />
                        <SkeletonBlock className="h-10 w-10 rounded-xl" />

                        <div className="flex-1 space-y-2">
                          <SkeletonBlock className="h-3 w-32" />
                          <SkeletonBlock className="h-3 w-24" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : resumes.length > 0 ? (
                  <div className="space-y-3">
                    {resumes.map((resume) => (
                      <label
                        key={resume.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                          String(selectedResumeId) === String(resume.id)
                            ? "border-[#BDB3FF] bg-[#F8F7FF]"
                            : "border-[#E4E1FA] hover:border-[#BDB3FF] hover:bg-[#FAF9FF]"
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
                          className="h-4 w-4 accent-[#6D5EF8]"
                        />

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEEBFF] text-[#6D5EF8]">
                          <FileText size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#272343]">
                            {resume.file_name ?? resume.filename ?? "Resume"}
                          </p>

                          <p className="mt-1 text-xs text-[#9691AA]">
                            Uploaded resume
                          </p>
                        </div>

                        {String(selectedResumeId) === String(resume.id) && (
                          <Check size={18} className="text-[#6D5EF8]" />
                        )}
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#BDB3FF] bg-[#F8F7FF] px-5 py-8 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEEBFF] text-[#6D5EF8]">
                      <FileText size={24} />
                    </div>

                    <p className="mt-3 text-sm font-bold text-[#272343]">
                      No resumes uploaded yet
                    </p>

                    <p className="mt-1 text-xs text-[#9691AA]">
                      Upload a PDF resume to continue.
                    </p>
                  </div>
                )}

                {/* UPLOAD RESUME */}

                <div className="mt-4">
                  <label
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#BDB3FF] bg-[#F8F7FF] px-4 py-3.5 text-sm font-bold text-[#5B4BE0] transition hover:border-[#6D5EF8] hover:bg-[#EEEBFF] ${
                      uploadingResume ? "cursor-not-allowed opacity-60" : ""
                    }`}
                  >
                    <FileText size={17} />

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

                  <p className="mt-2 text-center text-xs text-[#9691AA]">
                    PDF format · Maximum file size: 10 MB
                  </p>
                </div>
              </section>

              {/* COVER LETTER */}

              <section>
                <label
                  htmlFor="application-cover-letter"
                  className="text-sm font-bold text-[#0F0B2E]"
                >
                  Cover Letter{" "}
                  <span className="font-normal text-[#9691AA]">(Optional)</span>
                </label>

                <textarea
                  id="application-cover-letter"
                  value={coverLetter}
                  onChange={(event) => setCoverLetter(event.target.value)}
                  maxLength={5000}
                  rows={5}
                  placeholder="Introduce yourself and explain why you're interested in this opportunity..."
                  className="mt-3 w-full resize-y rounded-xl border border-[#E4E1FA] bg-white px-4 py-3 text-sm leading-6 text-[#55516F] outline-none transition placeholder:text-[#A6A1BB] focus:border-[#6D5EF8] focus:ring-4 focus:ring-[#6D5EF8]/10"
                />

                <p className="mt-1.5 text-right text-xs text-[#9691AA]">
                  {coverLetter.length}/5000 characters
                </p>
              </section>
            </div>
          ) : (
            /* REVIEW SCREEN */

            <div className="space-y-4">
              <div className="rounded-xl border border-[#E4E1FA] bg-[#F8F7FF] p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-[#9691AA]">
                  {isInternship ? "Internship" : "Position"}
                </p>

                <p className="mt-2 text-sm font-bold text-[#0F0B2E]">
                  {job.title}
                </p>

                <p className="mt-1 text-sm text-[#77738F]">{companyName}</p>
              </div>

              <div className="rounded-xl border border-[#E4E1FA] p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-[#9691AA]">
                  Selected Resume
                </p>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEEBFF] text-[#6D5EF8]">
                    <FileText size={19} />
                  </div>

                  <p className="break-all text-sm font-semibold text-[#272343]">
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

              <div className="rounded-xl border border-[#E4E1FA] p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-[#9691AA]">
                  Cover Letter
                </p>

                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#55516F]">
                  {coverLetter.trim() || "No cover letter provided."}
                </p>
              </div>

              <p className="text-xs leading-6 text-[#77738F]">
                Please check your selected resume and cover letter before
                submitting. Your application will be sent to the employer.
              </p>
            </div>
          )}
        </div>

        {/* MODAL FOOTER */}

        <div className="flex items-center justify-between gap-3 border-t border-[#E4E1FA] bg-[#FAF9FF] px-6 py-4">
          {applicationStep === "details" ? (
            <>
              <button
                type="button"
                onClick={() => setShowApplicationModal(false)}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-[#77738F] transition hover:bg-[#F0EEFA] hover:text-[#0F0B2E]"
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
                className="flex items-center gap-2 rounded-xl bg-[#6D5EF8] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5B4BE0] disabled:cursor-not-allowed disabled:bg-[#AAA5C4]"
              >
                Review Application
                <ArrowUpRight size={16} />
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
                className="rounded-xl px-4 py-3 text-sm font-semibold text-[#77738F] transition hover:bg-[#F0EEFA] hover:text-[#0F0B2E] disabled:opacity-50"
              >
                Back
              </button>

              <button
                type="button"
                onClick={handleApply}
                disabled={applying}
                className="flex items-center gap-2 rounded-xl bg-[#6D5EF8] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5B4BE0] disabled:cursor-not-allowed disabled:bg-[#AAA5C4]"
              >
                {applying ? "Submitting..." : "Submit Application"}

                {!applying && <Check size={16} />}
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
        <div className="min-w-0 space-y-5">{jobContent}</div>
        {applicationModal}
      </>
    );
  }

  // --------------------------------------------------
  // STANDALONE LAYOUT
  // --------------------------------------------------

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F5F4FF] text-[#0F0B2E]">
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate(-1)}
          className="group mb-5 flex items-center gap-2 py-2 text-sm font-semibold text-[#77738F] transition hover:text-[#6D5EF8]"
        >
          <ArrowLeft
            size={17}
            className="transition-transform group-hover:-translate-x-1"
          />
          Back to jobs
        </button>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
          {/* LEFT CONTENT */}

          <div className="min-w-0">{jobContent}</div>

          {/* RIGHT SIDEBAR */}

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <OverviewSection
              isInternship={isInternship}
              overviewItems={overviewItems}
              job={job}
              deadlinePassed={deadlinePassed}
            />

            <DeadlineSection job={job} deadlinePassed={deadlinePassed} />

            <section className="overflow-hidden rounded-2xl border border-[#E4E1FA] bg-[#EEEBFF] p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#6D5EF8] shadow-sm">
                <GraduationCap size={21} />
              </div>

              <h3 className="mt-5 text-base font-bold tracking-tight text-[#0F0B2E]">
                Make your next step count.
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#625D7D]">
                Review the description and requirements carefully. Make sure
                your profile and skills reflect your qualifications before
                applying.
              </p>

              <button
                onClick={openApplicationModal}
                disabled={applicationButtonDisabled}
                className={`mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white transition ${
                  applicationButtonDisabled
                    ? "cursor-not-allowed bg-[#AAA5C4]"
                    : "bg-[#1936B8] hover:bg-[#5B4BE0]"
                }`}
              >
                {hasApplied
                  ? "Already Applied"
                  : deadlinePassed
                    ? "Applications Closed"
                    : "Apply Now"}

                {!applicationButtonDisabled && <ArrowUpRight size={17} />}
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
    <section className="rounded-2xl border border-[#E4E1FA] bg-white p-5 shadow-[0_2px_10px_rgba(15,11,46,0.025)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#0F0B2E]">
            {isInternship ? "Internship Overview" : "Job Overview"}
          </h2>

          <p className="mt-1 text-xs text-[#9691AA]">
            Key information about this listing
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEEBFF] text-[#6D5EF8]">
          <BriefcaseBusiness size={17} />
        </div>
      </div>

      <div className="mt-6 space-y-5">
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
        <div className="mt-6 border-t border-[#F0EEF8] pt-4">
          <p className="text-xs font-medium text-[#9691AA]">
            Application Deadline
          </p>

          <p
            className={`mt-1.5 text-sm font-bold ${
              deadlinePassed ? "text-red-600" : "text-[#272343]"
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
      className={`rounded-2xl border p-5 ${
        deadlinePassed
          ? "border-red-200 bg-red-50"
          : "border-[#E4E1FA] bg-white shadow-[0_2px_10px_rgba(15,11,46,0.025)]"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            deadlinePassed
              ? "bg-red-100 text-red-600"
              : "bg-[#EEEBFF] text-[#6D5EF8]"
          }`}
        >
          {deadlinePassed ? (
            <AlertCircle size={19} />
          ) : (
            <CalendarDays size={19} />
          )}
        </div>

        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#9691AA]">
            Application Deadline
          </p>

          <p
            className={`mt-2 text-sm font-bold ${
              deadlinePassed ? "text-red-700" : "text-[#0F0B2E]"
            }`}
          >
            {job.application_deadline
              ? formatDate(job.application_deadline)
              : "No deadline specified"}
          </p>

          {deadlinePassed && (
            <p className="mt-2 text-xs leading-5 text-red-600">
              This listing's application deadline has passed.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
