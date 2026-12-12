import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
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
  DollarSign,
  MapPin,
  Share2,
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
  Award,
  ExternalLink,
  Wallet,
} from "lucide-react";

export default function JobDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  // Application states
  const [applying, setApplying] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");
  const [hasApplied, setHasApplied] = useState(false);

  // Application modal states
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  const [loadingResumes, setLoadingResumes] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [applicationStep, setApplicationStep] = useState("details");

  // Redirect expired sessions to login.
  const redirectToLoginIfUnauthorized = (requestError) => {
    const status = requestError?.status ?? requestError?.response?.status;

    if (status !== 401) return false;

    clearAuth();
    setShowApplicationModal(false);

    navigate("/login", {
      state: {
        from: `${location.pathname}${location.search}`,
        message:
          "Your session expired. Please log in again to continue applying.",
      },
    });

    return true;
  };

  // Fetch job or internship details and saved status.
  useEffect(() => {
    let isMounted = true;

    // Check whether the current job is saved by the authenticated user.
    const checkSavedStatus = async () => {
      if (!localStorage.getItem("auth_token")) {
        if (isMounted) {
          setIsSaved(false);
        }
        return;
      }

      try {
        const response = await api.get(`/v1/saved-jobs/${id}/check`);

        // Laravel returns is_saved directly inside response.data.
        if (isMounted) {
          setIsSaved(Boolean(response?.is_saved));
        }
      } catch (error) {
        console.error("Failed to check saved job:", error);

        if (error.response?.status === 401) {
          clearAuth();
        }

        if (isMounted) {
          setIsSaved(false);
        }
      }
    };

    // Fetch job or internship details.
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await api.get(`/v1/jobs/${id}`);

        if (isMounted) {
          setJob(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch job details:", error);

        if (isMounted) {
          setError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load job details. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Check whether the authenticated user has already applied.
    const checkApplicationStatus = async () => {
      if (!localStorage.getItem("auth_token")) {
        return;
      }

      try {
        const response = await api.get("/v1/applications/my-applications");

        const payload = response?.data?.data ?? response?.data ?? response;

        const applications = Array.isArray(payload)
          ? payload
          : (payload?.data ?? payload?.applications ?? []);

        if (isMounted) {
          setHasApplied(
            applications.some(
              (application) =>
                String(application?.job?.id ?? application?.job_id) ===
                String(id),
            ),
          );
        }
      } catch (error) {
        // Keep job details usable if application history cannot be loaded.
        console.error("Failed to check application status:", error);
      }
    };

    // Execute all three requests.
    checkSavedStatus();
    fetchJobDetails();
    checkApplicationStatus();

    // Prevent outdated requests from updating state after navigation.
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-zinc-200 border-t-blue-600" />
          <p className="mt-4 text-sm text-zinc-500">Loading job details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-red-500">{error}</p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-zinc-900 px-5 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Job not found
  if (!job) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-5 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50">
          <Building2 size={30} className="text-[#F97316]" />
        </div>

        <h2 className="mt-5 text-xl font-bold text-[#18181B]">Job not found</h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-[#71717A]">
          This listing may no longer be available. Browse other opportunities to
          find your next career step.
        </p>

        <button
          onClick={() => navigate("/jobs")}
          className="mt-6 rounded-xl bg-[#F97316] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
        >
          Browse Jobs
        </button>
      </div>
    );
  }

  // --------------------------------------------------
  // JOB / INTERNSHIP INFORMATION
  // --------------------------------------------------

  const company = job.company || {};
  const companyName = company.name || "Company";
  const companyLogo = company.logo;

  // Support string values and relationship objects.
  const getClassificationLabel = (value) => {
    if (typeof value === "string") return value;

    return value?.name || value?.label || value?.value || "";
  };

  const jobType = getClassificationLabel(job.job_type);
  const employmentType = getClassificationLabel(job.employment_type);
  const workType = getClassificationLabel(job.work_type);
  const experienceLevel = getClassificationLabel(job.experience_level);
  const category = getClassificationLabel(job.category);

  // Determine whether this post is an internship.
  const isInternship = jobType.trim().toLowerCase() === "internship";

  const salaryInfo = job.salary || {};
  const paymentType = salaryInfo.type || "";
  const paymentPeriod = salaryInfo.period || "";

  const internshipPaymentStatus = getClassificationLabel(
    job.internship_payment_status,
  );

  const recruiter =
    typeof job.assigned_recruiter === "object"
      ? job.assigned_recruiter?.name
      : job.assigned_recruiter;

  const skills = Array.isArray(job.skills) ? job.skills : [];

  // Convert text or arrays into displayable lists.
  const formatList = (value) => {
    if (Array.isArray(value)) {
      return value
        .map((item) =>
          typeof item === "string"
            ? item
            : item?.requirement || item?.name || item?.description || "",
        )
        .filter(Boolean);
    }

    if (typeof value === "string") {
      return value
        .split(/\r?\n/)
        .map((item) => item.replace(/^[\s\-•*]+/, "").trim())
        .filter(Boolean);
    }

    return [];
  };

  const requirements = formatList(
    job.job_requirements ?? job.requirements ?? [],
  );

  const responsibilities = formatList(job.responsibilities);
  const qualifications = formatList(job.qualifications);

  // Format dates.
  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Calculate application deadline.
  const deadlineDate = job.application_deadline
    ? String(job.application_deadline).slice(0, 10)
    : null;

  const deadline = deadlineDate ? new Date(`${deadlineDate}T23:59:59`) : null;

  const deadlinePassed =
    deadline && !Number.isNaN(deadline.getTime())
      ? deadline < new Date()
      : false;

  // Format compensation.
  const formatSalary = () => {
    if (paymentType === "Unpaid") return "Unpaid";
    if (paymentType === "Negotiable") return "Negotiable";

    const min = salaryInfo.minimum;
    const max = salaryInfo.maximum;

    if (min == null && max == null) {
      return "Salary not disclosed";
    }

    const currency = salaryInfo.currency || "MMK";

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

  const salary = formatSalary();

  // Share listing link.
  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Unable to copy listing link.");
    }
  };

  // Save or remove a job using the backend.
  const toggleSavedJob = async () => {
    if (isSaving) return;

    // Require authentication.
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
    } catch (error) {
      console.error("Failed to update saved job:", error);

      if (error.response?.status === 401) {
        clearAuth();

        navigate("/login", {
          state: {
            from: `${location.pathname}${location.search}`,
            message: "Your session expired. Please log in again.",
          },
        });

        return;
      }

      alert(
        error.response?.data?.message ||
          "Unable to update saved job. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  // --------------------------------------------------
  // APPLICATION FUNCTIONS
  // --------------------------------------------------

  // Open application modal and load resumes.
  const openApplicationModal = async () => {
    if (!localStorage.getItem("auth_token")) {
      navigate("/login");
      return;
    }

    setShowApplicationModal(true);
    setLoadingResumes(true);
    setApplicationStep("details");
    setApplicationError("");
    setApplicationMessage("");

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

      // Automatically select the latest resume.
      if (resumeList.length > 0) {
        setSelectedResumeId(String(resumeList[0].id));
      } else {
        setSelectedResumeId("");
      }
    } catch (error) {
      console.error("Failed to load resumes:", error);

      if (redirectToLoginIfUnauthorized(error)) return;

      setResumes([]);
      setSelectedResumeId("");

      setApplicationError(
        error.response?.data?.message ||
          "Unable to load your resumes. Please try again.",
      );
    } finally {
      setLoadingResumes(false);
    }
  };

  // Upload a new PDF resume.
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
        id: uploadedResume.id,
        file_name:
          uploadedResume.file_name || uploadedResume.filename || file.name,
      };

      setResumes((previousResumes) => [
        newResume,
        ...previousResumes.filter(
          (resume) => String(resume.id) !== String(newResume.id),
        ),
      ]);

      setSelectedResumeId(String(newResume.id));
    } catch (error) {
      console.error("Resume upload error:", error);

      if (redirectToLoginIfUnauthorized(error)) return;

      setApplicationError(
        error.response?.data?.message ||
          error.message ||
          "Unable to upload your resume. Please try again.",
      );
    } finally {
      setUploadingResume(false);
      event.target.value = "";
    }
  };

  // Submit application.
  const handleApply = async () => {
    if (applying || hasApplied || deadlinePassed) return;

    if (!selectedResumeId) {
      setApplicationError("Please select a resume before applying.");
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

      setHasApplied(true);

      const responseData = response?.data ?? response;

      setApplicationMessage(
        responseData?.message ||
          "Your application has been submitted successfully.",
      );

      setShowApplicationModal(false);
    } catch (error) {
      if (redirectToLoginIfUnauthorized(error)) return;

      const responseData = error.response?.data;

      const validationErrors = responseData?.errors
        ? Object.values(responseData.errors).flat().join(" ")
        : null;

      setApplicationError(
        validationErrors ||
          responseData?.message ||
          error.message ||
          "Unable to submit your application. Please try again.",
      );
    } finally {
      setApplying(false);
    }
  };

  const postedDate = job.created_at ? formatDate(job.created_at) : null;

  const applicationButtonDisabled = deadlinePassed || applying || hasApplied;

  const applicationButtonText = deadlinePassed
    ? "Applications Closed"
    : hasApplied
      ? "Already Applied"
      : applying
        ? "Submitting..."
        : "Apply Now";

  // --------------------------------------------------
  // JOB OVERVIEW
  // --------------------------------------------------

  const overviewItems = [
    { icon: BriefcaseBusiness, label: "Job Type", value: jobType },
    { icon: Building2, label: "Employment Type", value: employmentType },
    { icon: Globe, label: "Work Arrangement", value: workType },
    { icon: GraduationCap, label: "Experience Level", value: experienceLevel },
    { icon: Users, label: "Available Positions", value: job.vacancies },

    // Only internships display internship duration.
    ...(isInternship
      ? [
          {
            icon: Timer,
            label: "Internship Duration",
            value: job.internship_duration,
          },
        ]
      : []),

    { icon: UserRound, label: "Assigned Recruiter", value: recruiter },
    { icon: Wallet, label: "Payment Type", value: paymentType },
  ];

  // Reusable section heading.
  const SectionHeading = ({ icon: Icon, children }) => (
    <div className="flex items-center gap-3">
      {Icon && (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
          <Icon size={19} />
        </div>
      )}

      <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
        {children}
      </h2>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B]">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <button
            onClick={() => navigate(-1)}
            className="group flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-[#F97316]"
          >
            <ArrowLeft
              size={17}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to jobs
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="flex h-9 items-center gap-2 rounded-lg border border-zinc-200 px-3 text-sm font-medium text-zinc-600 transition hover:border-orange-200 hover:text-[#EA580C]"
            >
              {copied ? <Check size={15} /> : <Share2 size={15} />}
              <span className="hidden sm:inline">
                {copied ? "Copied" : "Share"}
              </span>
            </button>

            <button
              onClick={toggleSavedJob}
              disabled={isSaving}
              className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isSaved
                  ? "border-orange-200 bg-orange-50 text-[#EA580C]"
                  : "border-zinc-200 text-zinc-600 hover:border-orange-200 hover:text-[#EA580C]"
              }`}
            >
              <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} />
              <span className="hidden sm:inline">
                {isSaving ? "Saving..." : isSaved ? "Saved" : "Save"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-5 pb-16 pt-7 sm:px-8 sm:pt-9 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
          {/* LEFT CONTENT */}
          <div className="min-w-0">
            {/* Listing Header */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-orange-50 text-lg font-bold text-[#F97316]">
                  {companyLogo ? (
                    <img
                      src={companyLogo}
                      alt={companyName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    companyName.slice(0, 2).toUpperCase()
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-zinc-800">
                    {companyName}
                  </p>

                  {category && (
                    <p className="mt-1 text-sm text-zinc-500">{category}</p>
                  )}

                  {company.location && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-zinc-400">
                      <MapPin size={13} />
                      {company.location}
                    </p>
                  )}
                </div>
              </div>

              <h1 className="mt-7 text-2xl font-semibold leading-tight tracking-tight text-zinc-900 sm:text-3xl lg:text-[34px]">
                {job.title || "Untitled Position"}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-zinc-500">
                <span className="flex items-center gap-2">
                  <MapPin size={16} className="text-zinc-400" />
                  {job.location || "Location not specified"}
                </span>

                {workType && (
                  <span className="flex items-center gap-2">
                    <Globe size={16} className="text-zinc-400" />
                    {workType}
                  </span>
                )}

                {employmentType && (
                  <span className="flex items-center gap-2">
                    <BriefcaseBusiness size={16} className="text-zinc-400" />
                    {employmentType}
                  </span>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {[jobType, experienceLevel, workType, category]
                  .filter(Boolean)
                  .map((item, index) => (
                    <span
                      key={`${item}-${index}`}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                        index === 0
                          ? "bg-orange-50 text-orange-700"
                          : "bg-zinc-100 text-zinc-700"
                      }`}
                    >
                      {item}
                    </span>
                  ))}
              </div>

              {/* Compensation */}
              <div className="mt-7 border-t border-zinc-100 pt-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F97316]">
                    <DollarSign size={20} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Compensation
                    </p>

                    <p className="mt-1 text-xl font-semibold tracking-tight text-zinc-900">
                      {salary}
                    </p>

                    {paymentType && (
                      <p className="mt-1 text-xs text-zinc-500">
                        {paymentType}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={openApplicationModal}
                  disabled={applicationButtonDisabled}
                  className={`flex h-12 items-center justify-center gap-2 rounded-xl px-7 text-sm font-semibold text-white transition ${
                    applicationButtonDisabled
                      ? "cursor-not-allowed bg-zinc-400"
                      : "bg-[#F97316] hover:bg-[#EA580C] active:scale-[0.98]"
                  }`}
                >
                  {applicationButtonText}
                  {!applicationButtonDisabled && <ArrowUpRight size={17} />}
                </button>

                <button
                  onClick={toggleSavedJob}
                  disabled={isSaving}
                  className={`flex h-12 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSaved
                      ? "border-orange-200 bg-orange-50 text-[#EA580C]"
                      : "border-zinc-200 text-zinc-700 hover:border-orange-300 hover:text-[#EA580C]"
                  }`}
                >
                  <Bookmark
                    size={17}
                    fill={isSaved ? "currentColor" : "none"}
                  />
                  {isSaving ? "Saving..." : isSaved ? "Saved" : "Save Job"}
                </button>
              </div>

              {/* Application feedback */}
              {applicationMessage && (
                <div className="mt-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                  <Check size={17} className="mt-0.5 shrink-0" />
                  <p>{applicationMessage}</p>
                </div>
              )}

              {applicationError && (
                <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{applicationError}</p>
                </div>
              )}

              {postedDate && (
                <div className="mt-6 flex items-center gap-2 text-xs text-zinc-400">
                  <Clock3 size={14} />
                  Posted on {postedDate}
                </div>
              )}
            </section>

            {/* DESCRIPTION */}
            <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
              <SectionHeading icon={FileText}>
                {isInternship ? "Internship Description" : "Job Description"}
              </SectionHeading>

              <div className="mt-6 whitespace-pre-line text-sm leading-7 text-zinc-600">
                {job.description || "No description provided."}
              </div>
            </section>

            {/* RESPONSIBILITIES */}
            {responsibilities.length > 0 && (
              <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
                <SectionHeading icon={ClipboardList}>
                  Responsibilities
                </SectionHeading>

                <ul className="mt-6 space-y-4">
                  {responsibilities.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm leading-6 text-zinc-600"
                    >
                      <CircleCheck
                        size={17}
                        className="mt-1 shrink-0 text-[#F97316]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* REQUIREMENTS */}
            <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
              <SectionHeading icon={ClipboardList}>Requirements</SectionHeading>

              {requirements.length > 0 ? (
                <ul className="mt-6 space-y-4">
                  {requirements.map((requirement, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm leading-6 text-zinc-600"
                    >
                      <CircleCheck
                        size={17}
                        className="mt-1 shrink-0 text-[#F97316]"
                      />
                      <span>{requirement}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-sm leading-7 text-zinc-500">
                  No specific requirements have been listed for this position.
                </p>
              )}
            </section>

            {/* QUALIFICATIONS */}
            {qualifications.length > 0 && (
              <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
                <SectionHeading icon={Award}>Qualifications</SectionHeading>

                <ul className="mt-6 space-y-4">
                  {qualifications.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm leading-6 text-zinc-600"
                    >
                      <CircleCheck
                        size={17}
                        className="mt-1 shrink-0 text-[#F97316]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* SKILLS */}
            {skills.length > 0 && (
              <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
                <SectionHeading icon={Target}>Required Skills</SectionHeading>

                <p className="mt-2 text-sm text-zinc-500">
                  Skills associated with this opportunity.
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {skills.map((skill, index) => {
                    const skillName =
                      typeof skill === "string" ? skill : skill.name;

                    return (
                      <span
                        key={skill.id || skillName || index}
                        className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700"
                      >
                        {skillName}
                      </span>
                    );
                  })}
                </div>
              </section>
            )}

            {/* INTERNSHIP INFORMATION - INTERNSHIPS ONLY */}
            {isInternship &&
              (job.internship_duration ||
                internshipPaymentStatus ||
                job.student_eligibility ||
                job.learning_objectives) && (
                <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
                  <SectionHeading icon={GraduationCap}>
                    Internship Information
                  </SectionHeading>

                  <div className="mt-6 space-y-6">
                    {job.internship_duration && (
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-800">
                          Internship Duration
                        </h3>
                        <p className="mt-2 text-sm text-zinc-600">
                          {job.internship_duration}
                        </p>
                      </div>
                    )}

                    {internshipPaymentStatus && (
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-800">
                          Internship Payment Status
                        </h3>
                        <p className="mt-2 text-sm text-zinc-600">
                          {internshipPaymentStatus}
                        </p>
                      </div>
                    )}

                    {job.student_eligibility && (
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-800">
                          Student Eligibility
                        </h3>
                        <p className="mt-2 whitespace-pre-line text-sm leading-7 text-zinc-600">
                          {job.student_eligibility}
                        </p>
                      </div>
                    )}

                    {job.learning_objectives && (
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-800">
                          Learning Objectives
                        </h3>
                        <p className="mt-2 whitespace-pre-line text-sm leading-7 text-zinc-600">
                          {job.learning_objectives}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

            {/* COMPANY INFORMATION */}
            <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
              <SectionHeading icon={Building2}>
                About the Company
              </SectionHeading>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-orange-50 text-lg font-bold text-[#F97316]">
                  {companyLogo ? (
                    <img
                      src={companyLogo}
                      alt={companyName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    companyName.slice(0, 2).toUpperCase()
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">
                    {companyName}
                  </h3>

                  {company.industry && (
                    <p className="mt-1 text-sm text-zinc-500">
                      {getClassificationLabel(company.industry)}
                    </p>
                  )}

                  {company.location && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-500">
                      <MapPin size={14} />
                      {company.location}
                    </p>
                  )}
                </div>
              </div>

              {company.description && (
                <p className="mt-5 whitespace-pre-line text-sm leading-7 text-zinc-600">
                  {company.description}
                </p>
              )}

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {company.company_size && (
                  <div className="rounded-xl bg-zinc-50 p-4">
                    <p className="text-xs text-zinc-400">Company Size</p>
                    <p className="mt-1 text-sm font-medium text-zinc-800">
                      {getClassificationLabel(company.company_size)}
                    </p>
                  </div>
                )}

                {company.website && (
                  <div className="rounded-xl bg-zinc-50 p-4">
                    <p className="text-xs text-zinc-400">Company Website</p>
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 flex items-center gap-1 break-all text-sm font-medium text-[#EA580C] hover:underline"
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
                  <p className="mt-5 text-sm text-zinc-500">
                    Additional company information is not currently available.
                  </p>
                )}
            </section>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="space-y-5 lg:sticky lg:top-[84px] lg:self-start">
            {/* Job / Internship Overview */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6">
              <h2 className="text-base font-semibold tracking-tight text-zinc-900">
                {isInternship ? "Internship Overview" : "Job Overview"}
              </h2>

              <div className="mt-6 space-y-5">
                {overviewItems.map((item) => {
                  if (
                    item.value == null ||
                    item.value === "" ||
                    typeof item.value === "object"
                  ) {
                    return null;
                  }

                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-50 text-zinc-500">
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-zinc-400">{item.label}</p>
                        <p className="mt-1 break-words text-sm font-medium leading-5 text-zinc-800">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Application Deadline */}
            <section
              className={`rounded-2xl border p-6 ${
                deadlinePassed
                  ? "border-red-200 bg-red-50"
                  : "border-zinc-200 bg-white"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    deadlinePassed
                      ? "bg-red-100 text-red-600"
                      : "bg-orange-50 text-[#F97316]"
                  }`}
                >
                  {deadlinePassed ? (
                    <AlertCircle size={19} />
                  ) : (
                    <CalendarDays size={19} />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-zinc-400">
                    Application Deadline
                  </p>

                  <p
                    className={`mt-2 text-sm font-semibold ${
                      deadlinePassed ? "text-red-700" : "text-zinc-900"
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

            {/* Application Reminder */}
            <section className="rounded-2xl bg-[#FFF7ED] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#F97316]">
                <GraduationCap size={19} />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-[#9A3412]">
                Make your next step count.
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#9A3412]">
                Review the description and requirements carefully. Make sure
                your profile and skills reflect your qualifications before
                applying.
              </p>

              <button
                onClick={openApplicationModal}
                disabled={applicationButtonDisabled}
                className={`mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition ${
                  applicationButtonDisabled
                    ? "cursor-not-allowed bg-zinc-400"
                    : "bg-[#F97316] hover:bg-[#EA580C]"
                }`}
              >
                {hasApplied
                  ? "Already Applied"
                  : applying
                    ? "Submitting..."
                    : deadlinePassed
                      ? "Applications Closed"
                      : isInternship
                        ? "Apply for this Internship"
                        : "Apply for this Job"}

                {!applicationButtonDisabled && <ArrowUpRight size={17} />}
              </button>
            </section>
          </aside>
        </div>
      </main>

      {/* APPLICATION MODAL */}
      {showApplicationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#F97316]">
                  {isInternship ? "Internship Application" : "Job Application"}
                </p>

                <h2 className="mt-1 text-xl font-semibold text-zinc-900">
                  {applicationStep === "details"
                    ? "Submit your application"
                    : "Review your application"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowApplicationModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                aria-label="Close application modal"
              >
                <span className="text-2xl leading-none">&times;</span>
              </button>
            </div>

            {/* Modal Content */}
            <div className="max-h-[70vh] overflow-y-auto px-6 py-6">
              {applicationError && (
                <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{applicationError}</p>
                </div>
              )}

              {applicationStep === "details" ? (
                <div className="space-y-6">
                  {/* Resume Selection */}
                  <section>
                    <div className="mb-3">
                      <h3 className="text-sm font-semibold text-zinc-900">
                        Select your resume
                      </h3>

                      <p className="mt-1 text-xs text-zinc-500">
                        Choose the resume you want to send to this employer.
                      </p>
                    </div>

                    {loadingResumes ? (
                      <div className="flex items-center justify-center rounded-xl border border-zinc-200 py-8">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-200 border-t-[#F97316]" />

                        <span className="ml-3 text-sm text-zinc-500">
                          Loading your resumes...
                        </span>
                      </div>
                    ) : resumes.length > 0 ? (
                      <div className="space-y-3">
                        {resumes.map((resume) => (
                          <label
                            key={resume.id}
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                              String(selectedResumeId) === String(resume.id)
                                ? "border-orange-400 bg-orange-50/50"
                                : "border-zinc-200 hover:border-zinc-300"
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
                              className="h-4 w-4 accent-[#F97316]"
                            />

                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#F97316]">
                              <FileText size={19} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-zinc-800">
                                {resume.file_name}
                              </p>

                              <p className="mt-1 text-xs text-zinc-400">
                                Uploaded resume
                              </p>
                            </div>

                            {String(selectedResumeId) === String(resume.id) && (
                              <Check size={18} className="text-[#F97316]" />
                            )}
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-zinc-300 px-5 py-8 text-center">
                        <FileText size={30} className="mx-auto text-zinc-300" />

                        <p className="mt-3 text-sm font-medium text-zinc-800">
                          No resumes uploaded yet
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                          Upload a PDF resume to continue.
                        </p>
                      </div>
                    )}

                    {/* Upload Resume */}
                    <div className="mt-4">
                      <label
                        className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-orange-300 px-4 py-3 text-sm font-semibold text-[#EA580C] transition hover:bg-orange-50 ${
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

                      <p className="mt-2 text-center text-xs text-zinc-400">
                        PDF format · Maximum file size: 10 MB
                      </p>
                    </div>
                  </section>

                  {/* Cover Letter */}
                  <section>
                    <label
                      htmlFor="application-cover-letter"
                      className="text-sm font-semibold text-zinc-900"
                    >
                      Cover Letter{" "}
                      <span className="font-normal text-zinc-400">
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
                      className="mt-3 w-full resize-y rounded-xl border border-zinc-200 px-4 py-3 text-sm leading-6 text-zinc-700 outline-none transition placeholder:text-zinc-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                    />

                    <p className="mt-1 text-right text-xs text-zinc-400">
                      {coverLetter.length}/5000 characters
                    </p>
                  </section>
                </div>
              ) : (
                /* Review Screen */
                <div className="space-y-5">
                  <div className="rounded-xl border border-zinc-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                      {isInternship ? "Internship" : "Position"}
                    </p>

                    <p className="mt-2 text-sm font-semibold text-zinc-900">
                      {job.title}
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">{companyName}</p>
                  </div>

                  <div className="rounded-xl border border-zinc-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                      Selected Resume
                    </p>

                    <div className="mt-3 flex items-center gap-3">
                      <FileText size={20} className="text-[#F97316]" />

                      <p className="text-sm font-medium text-zinc-800">
                        {resumes.find(
                          (resume) =>
                            String(resume.id) === String(selectedResumeId),
                        )?.file_name || "No resume selected"}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
                      Cover Letter
                    </p>

                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-zinc-600">
                      {coverLetter.trim() || "No cover letter provided."}
                    </p>
                  </div>

                  <p className="text-xs leading-5 text-zinc-500">
                    Please check your selected resume and cover letter before
                    submitting. Your application will be sent to the employer.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-zinc-100 bg-zinc-50/70 px-6 py-4">
              {applicationStep === "details" ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowApplicationModal(false)}
                    className="rounded-xl px-4 py-3 text-sm font-medium text-zinc-500 transition hover:bg-zinc-100"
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
                    className="flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:bg-zinc-300"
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
                    className="rounded-xl px-4 py-3 text-sm font-medium text-zinc-500 transition hover:bg-zinc-100 disabled:opacity-50"
                  >
                    Back
                  </button>

                  <button
                    type="button"
                    onClick={handleApply}
                    disabled={applying}
                    className="flex items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:bg-zinc-400"
                  >
                    {applying ? "Submitting..." : "Submit Application"}
                    {!applying && <Check size={16} />}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
