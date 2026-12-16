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
  MoreHorizontal,
  X,
  Download,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Building2,
  Award,
  FileText,
  UserRound,
} from "lucide-react";
import axiosClient from "../../../../services/axios";

const statusStyles = {
  submitted: "bg-amber-50 text-amber-700 ring-amber-200",
  under_review: "bg-blue-50 text-blue-700 ring-blue-200",
  shortlisted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  interview: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  hired: "bg-violet-50 text-violet-700 ring-violet-200",
};

const normalizeStatus = (status) => {
  const value =
    typeof status === "object" ? status?.value || status?.label : status;

  return String(value || "submitted").toLowerCase();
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

  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  // Full-page applicant details state.
  const [viewingApplicantId, setViewingApplicantId] = useState(null);
  const [applicantDetails, setApplicantDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [downloadingResume, setDownloadingResume] = useState(false);

  // Fetch applicant details.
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

  // Open the full-page applicant details view.
  const openApplicantDetails = async (applicationId) => {
    setViewingApplicantId(applicationId);
    await fetchApplicantDetails(applicationId);
  };

  // Return to the applicants list.
  const closeApplicantDetails = () => {
    setViewingApplicantId(null);
    setApplicantDetails(null);
    setDetailsError("");
    setDownloadingResume(false);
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
      alert(
        err.response?.data?.message ||
          "Unable to download the applicant's resume.",
      );
    } finally {
      setDownloadingResume(false);
    }
  };

  // Fetch applicants and job postings.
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

  // Update application status through Laravel.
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

      setSelectedApplicant(null);

      // Refresh the applicants table.
      await fetchApplicants(currentPage);

      // Refresh details without leaving the details page.
      if (viewingApplicantId) {
        await fetchApplicantDetails(viewingApplicantId);
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to update application status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and filters.
  const filteredApplicants = useMemo(() => {
    return applicants.filter((applicant) => {
      const user = applicant.user || applicant.applicant || {};

      const name = user.name || applicant.name || "";
      const email = user.email || applicant.email || "";

      const jobTitle =
        applicant.job?.title || applicant.job_posting?.title || "";

      const searchValue = search.toLowerCase();

      const matchesSearch =
        name.toLowerCase().includes(searchValue) ||
        email.toLowerCase().includes(searchValue) ||
        jobTitle.toLowerCase().includes(searchValue);

      const status = normalizeStatus(applicant.status);

      const matchesStatus = statusFilter === "all" || status === statusFilter;

      const jobId =
        applicant.job_id || applicant.job?.id || applicant.job_posting?.id;

      const matchesJob =
        jobFilter === "all" || String(jobId) === String(jobFilter);

      return matchesSearch && matchesStatus && matchesJob;
    });
  }, [applicants, search, statusFilter, jobFilter]);

  // Current-page statistics.
  const statistics = useMemo(() => {
    return [
      {
        label: "Total Applicants",
        value: pagination?.total ?? applicants.length,
        icon: Users,
        iconStyle: "bg-blue-50 text-blue-600",
      },
      {
        label: "Submitted",
        value: applicants.filter(
          (item) => normalizeStatus(item.status) === "submitted",
        ).length,
        icon: Clock3,
        iconStyle: "bg-amber-50 text-amber-600",
      },
      {
        label: "Shortlisted",
        value: applicants.filter(
          (item) => normalizeStatus(item.status) === "shortlisted",
        ).length,
        icon: CheckCircle2,
        iconStyle: "bg-emerald-50 text-emerald-600",
      },
      {
        label: "Rejected",
        value: applicants.filter(
          (item) => normalizeStatus(item.status) === "rejected",
        ).length,
        icon: XCircle,
        iconStyle: "bg-red-50 text-red-600",
      },
    ];
  }, [applicants, pagination]);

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

  const getInitials = (name = "") => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  const totalPages = pagination?.last_page || 1;

  // Full-page applicant details view.
  if (viewingApplicantId !== null) {
    const currentStatus = normalizeStatus(applicantDetails?.status);

    const isUpdating = updatingId === viewingApplicantId;

    return (
      <div className="min-h-screen bg-[#F8F9FB] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Back button */}
          <button
            onClick={closeApplicantDetails}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-[#2563EB]"
          >
            <ChevronLeft size={18} />
            Back to Applicants
          </button>

          {/* Loading */}
          {detailsLoading ? (
            <div className="flex min-h-96 flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white">
              <LoaderCircle size={30} className="animate-spin text-[#2563EB]" />
              <p className="text-sm text-gray-500">
                Loading applicant profile...
              </p>
            </div>
          ) : detailsError ? (
            /* Error */
            <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
              <p className="text-sm font-medium text-red-600">{detailsError}</p>

              <button
                onClick={() => fetchApplicantDetails(viewingApplicantId)}
                className="mt-4 rounded-lg bg-[#18181B] px-4 py-2 text-sm font-medium text-white transition hover:bg-black"
              >
                Try Again
              </button>
            </div>
          ) : applicantDetails ? (
            <>
              {/* Page heading */}
              <div>
                <p className="text-sm font-medium text-[#2563EB]">
                  Recruitment Management
                </p>

                <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#18181B]">
                  Applicant Details
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                  Review the candidate's profile and manage their application.
                </p>
              </div>

              {/* Applicant profile and actions */}
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
                {/* Profile information */}
                <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 sm:p-7">
                  <ApplicantProfile
                    applicantDetails={applicantDetails}
                    getInitials={getInitials}
                    handleDownloadResume={handleDownloadResume}
                    downloadingResume={downloadingResume}
                  />
                </div>

                {/* Application actions */}
                <aside className="rounded-xl border border-gray-200 bg-white p-5 lg:sticky lg:top-6">
                  <h2 className="text-base font-bold text-[#18181B]">
                    Application Actions
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Manage this candidate's application status.
                  </p>

                  {/* Current status */}
                  <div className="mt-5 rounded-lg bg-gray-50 p-4">
                    <p className="text-xs font-semibold tracking-wide text-gray-500">
                      CURRENT STATUS
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
                        statusStyles[currentStatus] ||
                        "bg-gray-100 text-gray-600 ring-gray-200"
                      }`}
                    >
                      {currentStatus.replaceAll("_", " ")}
                    </span>
                  </div>

                  {/* Status action buttons */}
                  <div className="mt-5 space-y-3">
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
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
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
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {isUpdating ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : null}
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
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {isUpdating ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : null}
                      Reject Applicant
                    </button>
                  </div>

                  {isUpdating && (
                    <p className="mt-4 text-center text-xs text-gray-500">
                      Updating application status...
                    </p>
                  )}

                  <div className="mt-5 border-t border-gray-100 pt-4">
                    <p className="text-xs leading-5 text-gray-400">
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

  // Applicants list view.
  return (
    <div className="min-h-screen bg-[#F8F9FB] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Page heading */}
        <div>
          <p className="text-sm font-medium text-[#2563EB]">
            Recruitment Management
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#18181B]">
            Manage Applicants
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Review applications and manage your recruitment process.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-gray-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {item.label}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-[#18181B]">
                      {item.value}
                    </p>
                  </div>

                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.iconStyle}`}
                  >
                    <Icon size={21} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Applicants section */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          {/* Search and filters */}
          <div className="border-b border-gray-100 p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-base font-semibold text-[#18181B]">
                  Applications
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Review and manage candidate applications.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative min-w-0 sm:w-64">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search applicants..."
                    className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <select
                  value={jobFilter}
                  onChange={(e) => setJobFilter(e.target.value)}
                  className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-600 outline-none focus:border-[#2563EB]"
                >
                  <option value="all">All Job Posts</option>

                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-600 outline-none focus:border-[#2563EB]"
                >
                  <option value="all">All Statuses</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="interview">Interview</option>
                  <option value="rejected">Rejected</option>
                  <option value="hired">Hired</option>
                </select>
              </div>
            </div>
          </div>

          {/* Loading and error states */}
          {loading ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3">
              <LoaderCircle size={28} className="animate-spin text-[#2563EB]" />
              <p className="text-sm text-gray-500">Loading applicants...</p>
            </div>
          ) : error ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <p className="text-sm font-medium text-red-600">{error}</p>

              <button
                onClick={() => fetchApplicants(currentPage)}
                className="mt-4 rounded-lg bg-[#18181B] px-4 py-2 text-sm font-medium text-white transition hover:bg-black"
              >
                Try Again
              </button>
            </div>
          ) : filteredApplicants.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <Users size={25} />
              </div>

              <h3 className="mt-4 text-base font-semibold text-[#18181B]">
                No applicants found
              </h3>

              <p className="mt-1 max-w-sm text-sm text-gray-500">
                There are no applications matching your current search or
                filters.
              </p>
            </div>
          ) : (
            <>
              {/* Applicants table */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-gray-50">
                    <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      <th className="px-6 py-4">Applicant</th>
                      <th className="px-6 py-4">Applied For</th>
                      <th className="px-6 py-4">Applied Date</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredApplicants.map((applicant) => {
                      const name = getApplicantName(applicant);
                      const email = getApplicantEmail(applicant);
                      const status = normalizeStatus(applicant.status);

                      return (
                        <tr
                          key={applicant.id}
                          className="transition hover:bg-gray-50/70"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-[#2563EB]">
                                {getInitials(name)}
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#18181B]">
                                  {name}
                                </p>

                                <p className="mt-0.5 truncate text-xs text-gray-500">
                                  {email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <BriefcaseBusiness
                                size={15}
                                className="shrink-0 text-gray-400"
                              />

                              <span className="text-sm font-medium text-gray-700">
                                {getJobTitle(applicant)}
                              </span>
                            </div>
                            <p className="mt-1 pl-6 text-xs text-gray-500">
                              {getJobCompany(applicant)}
                            </p>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <CalendarDays size={15} />
                              {formatDate(
                                applicant.applied_at || applicant.created_at,
                              )}
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
                                statusStyles[status] ||
                                "bg-gray-100 text-gray-600 ring-gray-200"
                              }`}
                            >
                              {status.replaceAll("_", " ")}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() =>
                                  openApplicantDetails(applicant.id)
                                }
                                disabled={detailsLoading}
                                className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700 transition hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-50"
                              >
                                <Eye size={15} />
                                View
                              </button>

                              {/* <button
                                onClick={() => setSelectedApplicant(applicant)}
                                title="Manage application status"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100 hover:text-[#18181B]"
                              >
                                <MoreHorizontal size={18} />
                              </button> */}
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
                <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-gray-500">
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
                      disabled={currentPage <= 1}
                      onClick={() => fetchApplicants(currentPage - 1)}
                      className="flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={16} />
                      Previous
                    </button>

                    <button
                      disabled={currentPage >= totalPages}
                      onClick={() => fetchApplicants(currentPage + 1)}
                      className="flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Application status modal */}
      {selectedApplicant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedApplicant(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[#18181B]">
                  Manage Application
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Update the applicant's review status.
                </p>
              </div>

              <button
                onClick={() => setSelectedApplicant(null)}
                className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-gray-50 p-4">
              <p className="font-semibold text-[#18181B]">
                {getApplicantName(selectedApplicant)}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {getApplicantEmail(selectedApplicant)}
              </p>

              <p className="mt-3 text-sm text-gray-600">
                Applied for:{" "}
                <span className="font-medium text-[#18181B]">
                  {getJobTitle(selectedApplicant)}
                </span>
              </p>
            </div>

            <div className="mt-5">
              <p className="mb-3 text-sm font-semibold text-[#18181B]">
                Change application status
              </p>

              <div className="space-y-2">
                {[
                  {
                    value: "under_review",
                    label: "Mark as Under Review",
                    style: "border-blue-200 text-blue-700 hover:bg-blue-50",
                  },
                  {
                    value: "shortlisted",
                    label: "Shortlist Applicant",
                    style:
                      "border-emerald-200 text-emerald-700 hover:bg-emerald-50",
                  },
                  {
                    value: "rejected",
                    label: "Reject Applicant",
                    style: "border-red-200 text-red-700 hover:bg-red-50",
                  },
                ].map((action) => (
                  <button
                    key={action.value}
                    disabled={
                      updatingId === selectedApplicant.id ||
                      normalizeStatus(selectedApplicant.status) === action.value
                    }
                    onClick={() =>
                      handleStatusChange(selectedApplicant.id, action.value)
                    }
                    className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${action.style}`}
                  >
                    {updatingId === selectedApplicant.id ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      action.label
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setSelectedApplicant(null)}
              className="mt-5 w-full rounded-lg bg-[#18181B] py-2.5 text-sm font-semibold text-white transition hover:bg-black"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Applicant profile content.
const ApplicantProfile = ({
  applicantDetails,
  getInitials,
  handleDownloadResume,
  downloadingResume,
}) => {
  const user = applicantDetails.user || {};
  const profile = user.profile || {};
  const educations = user.educations || [];
  const experiences = user.experiences || [];
  const skills = user.skills || [];
  const certifications = user.certifications || [];

  const resume =
    applicantDetails.resume ||
    (Array.isArray(user.resumes) ? user.resumes[0] : null);

  return (
    <div className="space-y-7">
      {/* Applicant identity */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-xl font-bold text-[#2563EB]">
          {getInitials(user.name)}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-bold text-[#18181B]">
            {user.name || "Unknown Applicant"}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            {profile.headline || "No professional headline provided"}
          </p>

          <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-2">
              <Mail size={15} />
              {user.email || "No email provided"}
            </span>

            {profile.phone && (
              <span className="flex items-center gap-2">
                <Phone size={15} />
                {profile.phone}
              </span>
            )}

            {profile.location && (
              <span className="flex items-center gap-2">
                <MapPin size={15} />
                {profile.location}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Application information */}
      <section className="rounded-xl border border-gray-200 p-5">
        <h4 className="mb-4 flex items-center gap-2 font-semibold text-[#18181B]">
          <BriefcaseBusiness size={17} className="text-[#2563EB]" />
          Application Information
        </h4>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-gray-500">Applied Position</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {applicantDetails.job?.title || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Company</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {applicantDetails.job?.company?.name || "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Applied Date</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {formatDate(applicantDetails.applied_at)}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Application Status</p>
            <p className="mt-1 text-sm font-semibold capitalize text-gray-800">
              {normalizeStatus(applicantDetails.status).replaceAll("_", " ")}
            </p>
          </div>
        </div>
      </section>

      {/* About */}
      <section>
        <h4 className="mb-3 flex items-center gap-2 font-semibold text-[#18181B]">
          <UserRound size={17} className="text-[#2563EB]" />
          About Applicant
        </h4>

        <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
          {profile.bio || "No professional summary provided."}
        </p>
      </section>

      {/* Education */}
      <section>
        <h4 className="mb-4 flex items-center gap-2 font-semibold text-[#18181B]">
          <GraduationCap size={18} className="text-[#2563EB]" />
          Education
        </h4>

        {educations.length > 0 ? (
          <div className="space-y-4">
            {educations.map((education, index) => (
              <div
                key={education.id || index}
                className="border-l-2 border-blue-100 pl-4"
              >
                <p className="font-semibold text-gray-800">
                  {education.degree || "Degree not specified"}
                  {education.major ? ` in ${education.major}` : ""}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  {education.institution}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {education.start_year || "—"} –{" "}
                  {education.graduation_year || "Present"}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            No education information provided.
          </p>
        )}
      </section>

      {/* Experience */}
      <section>
        <h4 className="mb-4 flex items-center gap-2 font-semibold text-[#18181B]">
          <Building2 size={17} className="text-[#2563EB]" />
          Work Experience
        </h4>

        {experiences.length > 0 ? (
          <div className="space-y-4">
            {experiences.map((experience, index) => (
              <div
                key={experience.id || index}
                className="border-l-2 border-blue-100 pl-4"
              >
                <p className="font-semibold text-gray-800">
                  {experience.job_title}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  {experience.company_name}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {formatDate(experience.start_date)} –{" "}
                  {experience.is_current
                    ? "Present"
                    : formatDate(experience.end_date)}
                </p>

                {experience.description && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-500">
                    {experience.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">No work experience provided.</p>
        )}
      </section>

      {/* Skills */}
      <section>
        <h4 className="mb-3 font-semibold text-[#18181B]">Skills</h4>

        {skills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span
                key={skill.id || index}
                className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700"
              >
                {skill.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">No skills provided.</p>
        )}
      </section>

      {/* Certifications */}
      <section>
        <h4 className="mb-3 flex items-center gap-2 font-semibold text-[#18181B]">
          <Award size={17} className="text-[#2563EB]" />
          Certifications
        </h4>

        {certifications.length > 0 ? (
          <div className="space-y-2">
            {certifications.map((certification, index) => (
              <div
                key={certification.id || index}
                className="flex items-center gap-3 rounded-lg border border-gray-100 p-3"
              >
                <Award size={17} className="text-gray-400" />
                <span className="text-sm font-medium text-gray-700">
                  {certification.title}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">No certifications provided.</p>
        )}
      </section>

      {/* Resume */}
      <section className="rounded-xl border border-gray-200 p-5">
        <h4 className="mb-3 flex items-center gap-2 font-semibold text-[#18181B]">
          <FileText size={18} className="text-[#2563EB]" />
          Submitted Resume
        </h4>

        {resume ? (
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                <FileText size={20} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-800">
                  {resume.file_name || "Applicant Resume"}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Resume attached to this application
                </p>
              </div>
            </div>

            <button
              onClick={() => handleDownloadResume(applicantDetails.id)}
              disabled={downloadingResume}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#18181B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-50"
            >
              {downloadingResume ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Download size={16} />
              )}
              Download
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            No resume was attached to this application.
          </p>
        )}
      </section>
    </div>
  );
};

export default ManageApplicants;
