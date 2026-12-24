import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  Clock3,
  CheckCircle2,
  XCircle,
  CalendarDays,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Eye,
  Download,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Building2,
  Award,
  FileText,
  UserRound,
  ArrowLeft,
  Filter,
  RefreshCw,
} from "lucide-react";
import axiosClient from "../../../../services/axios";
import Toast from "../../../../components/common/Toast";

const BRAND = "#1936B8";

const statusStyles = {
  submitted: "bg-blue-50 text-[#1936B8] ring-blue-200",
  under_review: "bg-amber-50 text-amber-700 ring-amber-200",
  shortlisted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  interview: "bg-violet-50 text-violet-700 ring-violet-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  hired: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  withdrawn: "bg-zinc-100 text-zinc-600 ring-zinc-200",
};

const statusLabels = {
  submitted: "Submitted",
  under_review: "Under Review",
  shortlisted: "Shortlisted",
  interview: "Interview",
  rejected: "Rejected",
  hired: "Hired",
  withdrawn: "Withdrawn",
};

const normalizeStatus = (status) => {
  const value =
    typeof status === "object" ? status?.value || status?.label : status;

  return String(value || "submitted")
    .trim()
    .toLowerCase()
    .replaceAll(" ", "_")
    .replaceAll("-", "_");
};

const getStatusLabel = (status) => {
  const normalized = normalizeStatus(status);

  return (
    statusLabels[normalized] ||
    (typeof status === "object" ? status?.label : null) ||
    normalized.replaceAll("_", " ")
  );
};

const getStatusStyle = (status) => {
  return (
    statusStyles[normalizeStatus(status)] ||
    "bg-zinc-100 text-zinc-600 ring-zinc-200"
  );
};

const unwrapData = (response) => {
  let data = response?.data ?? response;

  if (data?.data !== undefined) {
    data = data.data;
  }

  return data;
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const ManageApplicants = () => {
  const [applicants, setApplicants] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [jobFilter, setJobFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [viewingApplicantId, setViewingApplicantId] = useState(null);
  const [applicantDetails, setApplicantDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [updatingId, setUpdatingId] = useState(null);
  const [downloadingResume, setDownloadingResume] = useState(false);
  const [downloadingCertificationId, setDownloadingCertificationId] =
    useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Fetch full applicant details.
  const fetchApplicantDetails = async (applicationId) => {
    try {
      setDetailsLoading(true);
      setDetailsError("");
      setApplicantDetails(null);

      const response = await axiosClient.get(
        `/v1/company/applicants/${applicationId}`,
      );

      setApplicantDetails(unwrapData(response));
    } catch (err) {
      setDetailsError(
        err.response?.data?.message ||
          "Unable to load applicant details. Please try again.",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const openApplicantDetails = async (applicationId) => {
    setViewingApplicantId(applicationId);
    await fetchApplicantDetails(applicationId);
  };

  const closeApplicantDetails = () => {
    setViewingApplicantId(null);
    setApplicantDetails(null);
    setDetailsError("");
    setDownloadingResume(false);
    setDownloadingCertificationId(null);
  };

  // Download applicant resume.
  const handleDownloadResume = async (applicationId) => {
    try {
      setDownloadingResume(true);

      const response = await axiosClient.get(
        `/v1/company/applicants/${applicationId}/resume`,
        { responseType: "blob" },
      );

      const fileData =
        response instanceof Blob
          ? response
          : response?.data instanceof Blob
            ? response.data
            : new Blob([response?.data ?? response]);

      const fileUrl = window.URL.createObjectURL(fileData);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = applicantDetails?.resume?.file_name || "applicant-resume";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => window.URL.revokeObjectURL(fileUrl), 1000);
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Unable to download the applicant's resume.",
      });
    } finally {
      setDownloadingResume(false);
    }
  };

  const handleDownloadCertification = async (
    applicationId,
    certificationId,
  ) => {
    try {
      setDownloadingCertificationId(certificationId);

      const response = await axiosClient.get(
        `/v1/company/applicants/${applicationId}/certifications/${certificationId}/download`,
        { responseType: "blob" },
      );

      const fileData =
        response instanceof Blob
          ? response
          : response?.data instanceof Blob
            ? response.data
            : new Blob([response?.data ?? response]);
      const extension = fileData.type.split("/")[1]?.split(";")[0] || "file";
      const fileUrl = window.URL.createObjectURL(fileData);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = `certification-${certificationId}.${extension}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => window.URL.revokeObjectURL(fileUrl), 1000);
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Unable to download this certification.",
      });
    } finally {
      setDownloadingCertificationId(null);
    }
  };

  // Fetch applicants and company job postings.
  const fetchApplicants = async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const [applicantResponse, jobResponse] = await Promise.all([
        axiosClient.get("/v1/company/applicants", {
          params: { page },
        }),
        axiosClient.get("/v1/company/jobs"),
      ]);

      const applicantPayload = applicantResponse?.data ?? applicantResponse;

      const applicantPaginator = Array.isArray(applicantPayload?.data)
        ? applicantPayload
        : Array.isArray(applicantPayload?.data?.data)
          ? applicantPayload.data
          : Array.isArray(applicantPayload)
            ? { data: applicantPayload }
            : { data: [] };

      const jobPayload = unwrapData(jobResponse);

      const jobList = Array.isArray(jobPayload)
        ? jobPayload
        : Array.isArray(jobPayload?.data)
          ? jobPayload.data
          : [];

      setApplicants(applicantPaginator.data || []);

      setPagination({
        ...applicantPaginator,
        total:
          applicantPaginator.total ??
          applicantPaginator.meta?.total ??
          applicantPaginator.data?.length ??
          0,
        last_page:
          applicantPaginator.last_page ??
          applicantPaginator.meta?.last_page ??
          1,
        current_page:
          applicantPaginator.current_page ??
          applicantPaginator.meta?.current_page ??
          page,
      });

      setJobs(jobList);
      setCurrentPage(page);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load applicants. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants(1);
  }, []);

  // Update application status.
  const handleStatusChange = async (applicantId, newStatus) => {
    try {
      setUpdatingId(applicantId);

      if (newStatus === "shortlisted") {
        await axiosClient.post(
          `/v1/company/applicants/${applicantId}/shortlist`,
        );
      } else if (newStatus === "rejected") {
        await axiosClient.post(`/v1/company/applicants/${applicantId}/reject`);
      } else {
        await axiosClient.patch(
          `/v1/company/applicants/${applicantId}/status`,
          { status: newStatus },
        );
      }

      await fetchApplicants(currentPage);

      if (viewingApplicantId !== null) {
        await fetchApplicantDetails(viewingApplicantId);
      }
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to update application status.",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  // Applicant information helpers.
  const getApplicantName = (applicant) => {
    const user = applicant.user || applicant.applicant || {};
    return user.name || applicant.name || "Unknown Applicant";
  };

  const getApplicantEmail = (applicant) => {
    const user = applicant.user || applicant.applicant || {};
    return user.email || applicant.email || "No email provided";
  };

  const getJobTitle = (applicant) => {
    return (
      applicant.job?.title || applicant.job_posting?.title || "Job posting"
    );
  };

  const getJobCompany = (applicant) => {
    return (
      applicant.job?.company?.name ||
      applicant.job_posting?.company?.name ||
      "Company not specified"
    );
  };

  // Search and filter applicants.
  const filteredApplicants = useMemo(() => {
    return applicants.filter((applicant) => {
      const name = getApplicantName(applicant).toLowerCase();
      const email = getApplicantEmail(applicant).toLowerCase();
      const jobTitle = getJobTitle(applicant).toLowerCase();

      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        name.includes(searchValue) ||
        email.includes(searchValue) ||
        jobTitle.includes(searchValue);

      const status = normalizeStatus(applicant.status);

      const matchesStatus = statusFilter === "all" || status === statusFilter;

      const jobId =
        applicant.job_id || applicant.job?.id || applicant.job_posting?.id;

      const matchesJob =
        jobFilter === "all" || String(jobId) === String(jobFilter);

      return matchesSearch && matchesStatus && matchesJob;
    });
  }, [applicants, search, statusFilter, jobFilter]);

  // Statistics for the current page.
  const statistics = useMemo(() => {
    return [
      {
        label: "Total Applicants",
        value: pagination?.total ?? applicants.length,
        icon: Users,
        description: "Applications received",
        style: "bg-blue-50 text-[#1936B8]",
      },
      {
        label: "Submitted",
        value: applicants.filter(
          (item) => normalizeStatus(item.status) === "submitted",
        ).length,
        icon: Clock3,
        description: "Awaiting review",
        style: "bg-amber-50 text-amber-700",
      },
      {
        label: "Shortlisted",
        value: applicants.filter(
          (item) => normalizeStatus(item.status) === "shortlisted",
        ).length,
        icon: CheckCircle2,
        description: "Potential candidates",
        style: "bg-emerald-50 text-emerald-700",
      },
      {
        label: "Rejected",
        value: applicants.filter(
          (item) => normalizeStatus(item.status) === "rejected",
        ).length,
        icon: XCircle,
        description: "Not proceeding",
        style: "bg-red-50 text-red-700",
      },
    ];
  }, [applicants, pagination]);

  const totalPages = pagination?.last_page || 1;

  // Full applicant details page.
  if (viewingApplicantId !== null) {
    const currentStatus = normalizeStatus(applicantDetails?.status);
    const isUpdating = updatingId === viewingApplicantId;

    return (
      <div className="min-h-screen bg-[#FAFAFA] px-4 py-6 sm:px-6 lg:px-8">
        <Toast
          message={toast?.message}
          type={toast?.type}
          onClose={() => setToast(null)}
        />
        <div className="mx-auto max-w-7xl space-y-6">
          <button
            onClick={closeApplicantDetails}
            className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-[#71717A] transition hover:text-[#1936B8]"
          >
            <ArrowLeft size={17} />
            Back to Applicants
          </button>

          {detailsLoading ? (
            <div className="flex min-h-96 flex-col items-center justify-center gap-3 rounded-2xl border border-[#E4E4E7] bg-white">
              <LoaderCircle size={30} className="animate-spin text-[#1936B8]" />
              <p className="text-sm text-[#71717A]">
                Loading applicant profile...
              </p>
            </div>
          ) : detailsError ? (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <XCircle size={22} />
              </div>

              <p className="mt-3 text-sm font-medium text-red-600">
                {detailsError}
              </p>

              <button
                onClick={() => fetchApplicantDetails(viewingApplicantId)}
                className="mt-4 rounded-xl bg-[#1936B8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#142B91]"
              >
                Try Again
              </button>
            </div>
          ) : applicantDetails ? (
            <>
              <div className="flex flex-col gap-3 border-b border-[#E4E4E7] pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1936B8]">
                    Recruitment Management
                  </p>

                  <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#18181B]">
                    Applicant Details
                  </h1>

                  <p className="mt-1 text-sm text-[#71717A]">
                    Review the candidate's profile and manage their application.
                  </p>
                </div>

                <span
                  className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold capitalize ring-1 ring-inset ${getStatusStyle(
                    applicantDetails.status,
                  )}`}
                >
                  {getStatusLabel(applicantDetails.status)}
                </span>
              </div>

              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
                <div className="min-w-0 rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm sm:p-7">
                  <ApplicantProfile
                    applicantDetails={applicantDetails}
                    handleDownloadResume={handleDownloadResume}
                    downloadingResume={downloadingResume}
                    handleDownloadCertification={handleDownloadCertification}
                    downloadingCertificationId={downloadingCertificationId}
                  />
                </div>

                <aside className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm lg:sticky lg:top-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1936B8]">
                      <BriefcaseBusiness size={19} />
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold text-[#18181B]">
                        Application Actions
                      </h2>
                      <p className="text-xs text-[#71717A]">
                        Manage candidate status
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#71717A]">
                      Current Status
                    </p>

                    <span
                      className={`mt-2 inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold capitalize ring-1 ring-inset ${getStatusStyle(
                        currentStatus,
                      )}`}
                    >
                      {getStatusLabel(currentStatus)}
                    </span>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    <button
                      disabled={
                        isUpdating ||
                        currentStatus === "under_review" ||
                        currentStatus === "rejected" ||
                        currentStatus === "hired"
                      }
                      onClick={() =>
                        handleStatusChange(viewingApplicantId, "under_review")
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 px-4 py-3 text-sm font-semibold text-[#1936B8] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {isUpdating ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : null}
                      Mark as Under Review
                    </button>

                    <button
                      disabled={
                        isUpdating ||
                        currentStatus === "shortlisted" ||
                        currentStatus === "rejected" ||
                        currentStatus === "hired"
                      }
                      onClick={() =>
                        handleStatusChange(viewingApplicantId, "shortlisted")
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#142B91] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {isUpdating ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      Shortlist Applicant
                    </button>

                    <button
                      disabled={
                        isUpdating ||
                        currentStatus === "rejected" ||
                        currentStatus === "hired"
                      }
                      onClick={() =>
                        handleStatusChange(viewingApplicantId, "rejected")
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <XCircle size={16} />
                      Reject Applicant
                    </button>
                  </div>

                  {isUpdating && (
                    <p className="mt-3 text-center text-xs text-[#71717A]">
                      Updating application status...
                    </p>
                  )}

                  <div className="mt-5 border-t border-[#E4E4E7] pt-4">
                    <p className="text-xs leading-5 text-[#A1A1AA]">
                      Application status changes are recorded for this
                      application.
                    </p>
                  </div>
                </aside>
              </div>
            </>
          ) : null}
        </div>
      </div>
    );
  }

  // Applicants list page.
  return (
    <div className="min-h-screen bg-[#FAFAFA] px-4 py-6 sm:px-6 lg:px-8">
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1936B8]">
              Recruitment Management
            </p>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#18181B]">
              Manage Applicants
            </h1>

            <p className="mt-1.5 text-sm text-[#71717A]">
              Review applications and manage your recruitment process.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchApplicants(currentPage)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-medium text-[#52525B] shadow-sm transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#71717A]">
                      {item.label}
                    </p>

                    <p className="mt-3 text-3xl font-semibold tracking-tight text-[#18181B]">
                      {item.value}
                    </p>

                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      {item.description}
                    </p>
                  </div>

                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.style}`}
                  >
                    <Icon size={21} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main applicants container */}
        <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-sm">
          {/* Search and filters */}
          <div className="border-b border-[#E4E4E7] p-5 sm:p-6">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#18181B]">
                  Applications
                </h2>

                <p className="mt-1 text-sm text-[#71717A]">
                  Review and manage candidate applications.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:flex">
                <div className="relative sm:col-span-2 xl:w-64">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search applicants..."
                    className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white pl-10 pr-3 text-sm text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10"
                  />
                </div>

                <div className="relative">
                  <BriefcaseBusiness
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                  />

                  <select
                    value={jobFilter}
                    onChange={(event) => setJobFilter(event.target.value)}
                    className="h-10 w-full appearance-none rounded-xl border border-[#E4E4E7] bg-white pl-9 pr-8 text-sm text-[#52525B] outline-none transition hover:border-[#D4D4D8] focus:border-[#1936B8] sm:min-w-44"
                  >
                    <option value="all">All Job Posts</option>

                    {jobs.map((job) => (
                      <option key={job.id} value={job.id}>
                        {job.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative">
                  <Filter
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                  />

                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className="h-10 w-full appearance-none rounded-xl border border-[#E4E4E7] bg-white pl-9 pr-8 text-sm text-[#52525B] outline-none transition hover:border-[#D4D4D8] focus:border-[#1936B8] sm:min-w-40"
                  >
                    <option value="all">All Statuses</option>
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under Review</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interview">Interview</option>
                    <option value="rejected">Rejected</option>
                    <option value="hired">Hired</option>
                    <option value="withdrawn">Withdrawn</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active filter summary */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0F0F1] pt-4">
              <p className="text-xs text-[#71717A]">
                Showing{" "}
                <span className="font-semibold text-[#18181B]">
                  {filteredApplicants.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#18181B]">
                  {pagination?.total ?? applicants.length}
                </span>{" "}
                applicants on this page
              </p>

              {(search || statusFilter !== "all" || jobFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setJobFilter("all");
                  }}
                  className="text-xs font-semibold text-[#1936B8] transition hover:text-[#142B91]"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3">
              <LoaderCircle size={28} className="animate-spin text-[#1936B8]" />
              <p className="text-sm text-[#71717A]">Loading applicants...</p>
            </div>
          ) : error ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <XCircle size={22} />
              </div>

              <p className="mt-3 text-sm font-medium text-red-600">{error}</p>

              <button
                onClick={() => fetchApplicants(currentPage)}
                className="mt-4 rounded-xl bg-[#1936B8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#142B91]"
              >
                Try Again
              </button>
            </div>
          ) : filteredApplicants.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#71717A]">
                <Users size={25} />
              </div>

              <h3 className="mt-4 text-base font-semibold text-[#18181B]">
                No applicants found
              </h3>

              <p className="mt-1 max-w-sm text-sm leading-6 text-[#71717A]">
                There are no applications matching your current search or
                filters.
              </p>

              {(search || statusFilter !== "all" || jobFilter !== "all") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setJobFilter("all");
                  }}
                  className="mt-4 text-sm font-semibold text-[#1936B8] hover:text-[#142B91]"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Applicants table */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead>
                    <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#71717A]">
                      <th className="px-6 py-4">Applicant</th>
                      <th className="px-6 py-4">Applied For</th>
                      <th className="px-6 py-4">Applied Date</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#F0F0F1]">
                    {filteredApplicants.map((applicant) => {
                      const name = getApplicantName(applicant);
                      const email = getApplicantEmail(applicant);
                      const status = normalizeStatus(applicant.status);

                      return (
                        <tr
                          key={applicant.id}
                          className="transition-colors hover:bg-[#FAFAFA]"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <ApplicantAvatar
                                applicationId={applicant.id}
                                name={name}
                                className="h-10 w-10 rounded-xl text-sm"
                                imageClassName="rounded-xl"
                              />

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#18181B]">
                                  {name}
                                </p>

                                <p className="mt-1 truncate text-xs text-[#71717A]">
                                  {email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <BriefcaseBusiness
                                size={15}
                                className="shrink-0 text-[#A1A1AA]"
                              />

                              <span className="text-sm font-medium text-[#3F3F46]">
                                {getJobTitle(applicant)}
                              </span>
                            </div>

                            <p className="mt-1 pl-6 text-xs text-[#71717A]">
                              {getJobCompany(applicant)}
                            </p>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-sm text-[#71717A]">
                              <CalendarDays
                                size={15}
                                className="text-[#A1A1AA]"
                              />
                              {formatDate(
                                applicant.applied_at || applicant.created_at,
                              )}
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                                status,
                              )}`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {getStatusLabel(status)}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  openApplicantDetails(applicant.id)
                                }
                                disabled={detailsLoading}
                                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-semibold text-[#52525B] transition hover:border-[#1936B8] hover:bg-blue-50 hover:text-[#1936B8] disabled:opacity-50"
                              >
                                <Eye size={15} />
                                View Details
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-col gap-3 border-t border-[#E4E4E7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <p className="text-xs text-[#71717A]">
                    Showing page{" "}
                    <span className="font-semibold text-[#18181B]">
                      {pagination.current_page}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-[#18181B]">
                      {totalPages}
                    </span>
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      disabled={currentPage <= 1 || loading}
                      onClick={() => fetchApplicants(currentPage - 1)}
                      className="flex h-9 items-center gap-1.5 rounded-lg border border-[#E4E4E7] px-3 text-xs font-semibold text-[#52525B] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={15} />
                      Previous
                    </button>

                    <button
                      disabled={currentPage >= totalPages || loading}
                      onClick={() => fetchApplicants(currentPage + 1)}
                      className="flex h-9 items-center gap-1.5 rounded-lg border border-[#E4E4E7] px-3 text-xs font-semibold text-[#52525B] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-[#E4E4E7] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-[#A1A1AA]">Recruiter Workspace</p>

          <p className="text-[11px] text-[#A1A1AA]">Applicant Management</p>
        </div>
      </div>
    </div>
  );
};

// Applicant profile details.
const ApplicantProfile = ({
  applicantDetails,
  handleDownloadResume,
  downloadingResume,
  handleDownloadCertification,
  downloadingCertificationId,
}) => {
  const user = applicantDetails.user || {};
  const profile = user.profile || {};

  const educations = Array.isArray(user.educations) ? user.educations : [];

  const experiences = Array.isArray(user.experiences) ? user.experiences : [];

  const skills = Array.isArray(user.skills) ? user.skills : [];

  const certifications = Array.isArray(user.certifications)
    ? user.certifications
    : [];

  const resume =
    applicantDetails.resume ||
    (Array.isArray(user.resumes) ? user.resumes[0] : null);

  return (
    <div className="space-y-8">
      {/* Applicant identity */}
      <div className="flex flex-col gap-4 border-b border-[#E4E4E7] pb-6 sm:flex-row sm:items-center">
        <ApplicantAvatar
          applicationId={applicantDetails.id}
          name={user.name || "Unknown Applicant"}
          className="h-16 w-16 rounded-2xl text-xl font-bold"
          imageClassName="rounded-2xl"
        />

        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-semibold tracking-tight text-[#18181B]">
            {user.name || "Unknown Applicant"}
          </h3>

          <p className="mt-1 text-sm text-[#71717A]">
            {profile.headline || "No professional headline provided"}
          </p>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#71717A]">
            <span className="flex items-center gap-2">
              <Mail size={14} className="text-[#A1A1AA]" />
              {user.email || "No email provided"}
            </span>

            {profile.phone && (
              <span className="flex items-center gap-2">
                <Phone size={14} className="text-[#A1A1AA]" />
                {profile.phone}
              </span>
            )}

            {profile.location && (
              <span className="flex items-center gap-2">
                <MapPin size={14} className="text-[#A1A1AA]" />
                {profile.location}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Application information */}
      <section className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-5">
        <SectionHeading
          icon={BriefcaseBusiness}
          title="Application Information"
        />

        <div className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
          <DetailField
            label="Applied Position"
            value={applicantDetails.job?.title}
          />

          <DetailField
            label="Company"
            value={applicantDetails.job?.company?.name}
          />

          <DetailField
            label="Applied Date"
            value={formatDate(
              applicantDetails.applied_at || applicantDetails.created_at,
            )}
          />

          <div>
            <p className="text-xs text-[#71717A]">Application Status</p>
            <span
              className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                applicantDetails.status,
              )}`}
            >
              {getStatusLabel(applicantDetails.status)}
            </span>
          </div>
        </div>
      </section>

      {/* About */}
      <section>
        <SectionHeading icon={UserRound} title="About Applicant" />

        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#52525B]">
          {profile.bio || "No professional summary provided."}
        </p>
      </section>

      {/* Education */}
      <section>
        <SectionHeading icon={GraduationCap} title="Education" />

        {educations.length > 0 ? (
          <div className="mt-4 space-y-4">
            {educations.map((education, index) => (
              <div
                key={education.id || index}
                className="border-l-2 border-[#1936B8]/20 pl-4"
              >
                <p className="text-sm font-semibold text-[#18181B]">
                  {education.degree || "Degree not specified"}
                  {education.major ? ` in ${education.major}` : ""}
                </p>

                <p className="mt-1 text-sm text-[#52525B]">
                  {education.institution || "Institution not specified"}
                </p>

                <p className="mt-1 text-xs text-[#A1A1AA]">
                  {education.start_year || "—"} –{" "}
                  {education.graduation_year || "Present"}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptySection text="No education information provided." />
        )}
      </section>

      {/* Experience */}
      <section>
        <SectionHeading icon={Building2} title="Work Experience" />

        {experiences.length > 0 ? (
          <div className="mt-4 space-y-5">
            {experiences.map((experience, index) => (
              <div
                key={experience.id || index}
                className="border-l-2 border-[#1936B8]/20 pl-4"
              >
                <p className="text-sm font-semibold text-[#18181B]">
                  {experience.job_title || "Position not specified"}
                </p>

                <p className="mt-1 text-sm text-[#52525B]">
                  {experience.company_name || "Company not specified"}
                </p>

                <p className="mt-1 text-xs text-[#A1A1AA]">
                  {formatDate(experience.start_date)} –{" "}
                  {experience.is_current
                    ? "Present"
                    : formatDate(experience.end_date)}
                </p>

                {experience.description && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#71717A]">
                    {experience.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptySection text="No work experience provided." />
        )}
      </section>

      {/* Skills */}
      <section>
        <SectionHeading icon={Award} title="Skills" />

        {skills.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span
                key={skill.id || index}
                className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#3F3F46]"
              >
                {skill.name}
              </span>
            ))}
          </div>
        ) : (
          <EmptySection text="No skills provided." />
        )}
      </section>

      {/* Certifications */}
      <section>
        <SectionHeading icon={Award} title="Certifications" />

        {certifications.length > 0 ? (
          <div className="mt-4 space-y-2">
            {certifications.map((certification, index) => (
              <div
                key={certification.id || index}
                className="flex items-center gap-3 rounded-xl border border-[#E4E4E7] p-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1936B8]">
                  <Award size={17} />
                </div>

                <span className="min-w-0 flex-1 text-sm font-medium text-[#3F3F46]">
                  {certification.title || "Untitled certification"}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    handleDownloadCertification(
                      applicantDetails.id,
                      certification.id,
                    )
                  }
                  disabled={
                    downloadingCertificationId === certification.id
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E4E4E7] px-3 py-2 text-xs font-semibold text-[#52525B] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={`Download ${certification.title || "certification"}`}
                >
                  <Download size={14} />
                  {downloadingCertificationId === certification.id
                    ? "Downloading..."
                    : "Download"}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptySection text="No certifications provided." />
        )}
      </section>

      {/* Resume */}
      <section className="rounded-xl border border-[#E4E4E7] p-5">
        <SectionHeading icon={FileText} title="Submitted Resume" />

        {resume ? (
          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1936B8]">
                <FileText size={21} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#18181B]">
                  {resume.file_name || "Applicant Resume"}
                </p>

                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Resume attached to this application
                </p>
              </div>
            </div>

            <button
              onClick={() => handleDownloadResume(applicantDetails.id)}
              disabled={downloadingResume}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#142B91] disabled:opacity-50"
            >
              {downloadingResume ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Download size={16} />
              )}
              Download Resume
            </button>
          </div>
        ) : (
          <p className="mt-4 text-sm text-[#A1A1AA]">
            No resume was attached to this application.
          </p>
        )}
      </section>
    </div>
  );
};

// Reusable section heading.
const SectionHeading = ({ icon: Icon, title }) => (
  <h4 className="flex items-center gap-2.5 text-sm font-semibold text-[#18181B]">
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1936B8]">
      <Icon size={17} />
    </span>
    {title}
  </h4>
);

// Reusable detail field.
const DetailField = ({ label, value }) => (
  <div>
    <p className="text-xs text-[#71717A]">{label}</p>
    <p className="mt-1.5 text-sm font-semibold text-[#3F3F46]">
      {value || "—"}
    </p>
  </div>
);

// Empty section message.
const EmptySection = ({ text }) => (
  <p className="mt-3 text-sm text-[#A1A1AA]">{text}</p>
);

// Applicant avatar with authenticated photo loading.
function ApplicantAvatar({
  applicationId,
  name,
  className = "",
  imageClassName = "",
}) {
  const [photoUrl, setPhotoUrl] = useState(null);

  const initials = String(name || "Applicant")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    let active = true;
    let objectUrl;

    axiosClient
      .get(`/v1/company/applicants/${applicationId}/photo`, {
        responseType: "blob",
      })
      .then((response) => {
        const photo = response instanceof Blob ? response : response?.data;

        if (!active || !photo?.type?.startsWith("image/")) return;

        objectUrl = URL.createObjectURL(photo);
        setPhotoUrl(objectUrl);
      })
      .catch(() => {});

    return () => {
      active = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [applicationId]);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-blue-50 font-semibold text-[#1936B8] ${className}`}
    >
      {initials}

      {photoUrl && (
        <img
          src={photoUrl}
          alt={`${name} profile`}
          className={`absolute inset-0 h-full w-full object-cover ${imageClassName}`}
          onError={(event) => event.currentTarget.remove()}
        />
      )}
    </div>
  );
}

export default ManageApplicants;
