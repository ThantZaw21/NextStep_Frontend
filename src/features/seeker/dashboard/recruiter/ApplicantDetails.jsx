import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  Building2,
  Award,
  FileText,
  Download,
  LoaderCircle,
  UserRound,
  CheckCircle2,
  XCircle,
  Clock3,
} from "lucide-react";
import axiosClient from "../../../../services/axios";
import Toast from "../../../../components/common/Toast";

const unwrapData = (response) => {
  let data = response?.data ?? response;
  if (data?.data !== undefined) data = data.data;
  return data;
};

const normalizeStatus = (status) => {
  const value =
    typeof status === "object" ? status?.value || status?.label : status;

  return String(value || "submitted").toLowerCase();
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const ApplicantDetails = ({ applicationId, onBack, onStatusChange }) => {
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosClient.get(
        `/v1/company/applicants/${applicationId}`,
      );

      setApplication(unwrapData(response));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load applicant details.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [applicationId]);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const updateStatus = async (status) => {
    try {
      setUpdating(true);

      if (status === "shortlisted") {
        await axiosClient.post(
          `/v1/company/applicants/${applicationId}/shortlist`,
        );
      } else if (status === "rejected") {
        await axiosClient.post(
          `/v1/company/applicants/${applicationId}/reject`,
        );
      } else {
        await axiosClient.patch(
          `/v1/company/applicants/${applicationId}/status`,
          { status },
        );
      }

      await fetchDetails();
      onStatusChange?.();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Unable to update application status.",
      });
    } finally {
      setUpdating(false);
    }
  };

  const downloadResume = async () => {
    try {
      setDownloading(true);

      const response = await axiosClient.get(
        `/v1/company/applicants/${applicationId}/resume`,
        { responseType: "blob" },
      );

      const blob =
        response instanceof Blob
          ? response
          : response?.data instanceof Blob
            ? response.data
            : null;

      if (!blob) {
        throw new Error("Resume file could not be downloaded.");
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = application?.resume?.file_name || "applicant-resume";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setToast({
        type: "error",
        message: err.message || "Unable to download resume.",
      });
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3">
        <LoaderCircle className="animate-spin text-[#2563EB]" size={28} />
        <span className="text-sm text-gray-500">
          Loading applicant profile...
        </span>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <p className="text-sm text-red-600">
          {error || "Applicant not found."}
        </p>
        <button
          onClick={onBack}
          className="mt-5 rounded-lg bg-[#18181B] px-5 py-2.5 text-sm text-white"
        >
          Back to Applicants
        </button>
      </div>
    );
  }

  const user = application.user || {};
  const profile = user.profile || {};
  const educations = user.educations || [];
  const experiences = user.experiences || [];
  const skills = user.skills || [];
  const certifications = user.certifications || [];
  const resume =
    application.resume ||
    (Array.isArray(user.resumes) ? user.resumes[0] : null);

  const status = normalizeStatus(application.status);

  const initials = (user.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const sectionTitle =
    "mb-4 flex items-center gap-2 text-base font-semibold text-[#18181B]";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
      {/* Back navigation */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#2563EB]"
      >
        <ArrowLeft size={17} />
        Back to Applicants
      </button>

      {/* Page heading */}
      <div>
        <p className="text-sm font-medium text-[#2563EB]">
          Recruitment Management / Applicants
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#18181B]">
          Applicant Details
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Review the candidate's profile and application.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Profile header */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-2xl font-bold text-[#2563EB]">
                {initials}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold text-[#18181B]">
                  {user.name || "Unknown Applicant"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {profile.headline || "No professional headline provided"}
                </p>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                  <span className="flex items-center gap-2">
                    <Mail size={15} />
                    {user.email || "—"}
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
          </section>

          {/* Application information */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className={sectionTitle}>
              <BriefcaseBusiness size={18} className="text-[#2563EB]" />
              Application Information
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-400">Applied Position</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {application.job?.title || "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Company</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {application.job?.company?.name || "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Applied Date</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {formatDate(application.applied_at || application.created_at)}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Current Status</p>
                <p className="mt-1 text-sm font-semibold capitalize text-gray-800">
                  {status.replaceAll("_", " ")}
                </p>
              </div>
            </div>
          </section>

          {/* About */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className={sectionTitle}>
              <UserRound size={18} className="text-[#2563EB]" />
              About Applicant
            </h3>
            <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
              {profile.bio || "No professional summary provided."}
            </p>
          </section>

          {/* Education */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className={sectionTitle}>
              <GraduationCap size={19} className="text-[#2563EB]" />
              Education
            </h3>

            {educations.length ? (
              <div className="space-y-5">
                {educations.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="border-l-2 border-blue-100 pl-4"
                  >
                    <p className="text-sm font-semibold text-gray-800">
                      {item.degree || "Degree not specified"}
                      {item.major ? ` in ${item.major}` : ""}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {item.institution || "Institution not specified"}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {item.start_year || "—"} –{" "}
                      {item.graduation_year || "Present"}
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
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className={sectionTitle}>
              <Building2 size={18} className="text-[#2563EB]" />
              Work Experience
            </h3>

            {experiences.length ? (
              <div className="space-y-5">
                {experiences.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="border-l-2 border-blue-100 pl-4"
                  >
                    <p className="text-sm font-semibold text-gray-800">
                      {item.job_title || "Position not specified"}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {item.company_name || "Company not specified"}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {formatDate(item.start_date)} –{" "}
                      {item.is_current ? "Present" : formatDate(item.end_date)}
                    </p>
                    {item.description && (
                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-500">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                No work experience provided.
              </p>
            )}
          </section>

          {/* Skills */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className={sectionTitle}>Skills</h3>

            {skills.length ? (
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
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className={sectionTitle}>
              <Award size={18} className="text-[#2563EB]" />
              Certifications
            </h3>

            {certifications.length ? (
              <div className="space-y-3">
                {certifications.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="flex items-center gap-3 rounded-lg border border-gray-100 p-3"
                  >
                    <Award size={18} className="text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">
                      {item.title}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                No certifications provided.
              </p>
            )}
          </section>

          {/* Resume */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className={sectionTitle}>
              <FileText size={18} className="text-[#2563EB]" />
              Submitted Resume
            </h3>

            {resume ? (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                    <FileText size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {resume.file_name || "Applicant Resume"}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Resume attached to this application
                    </p>
                  </div>
                </div>

                <button
                  onClick={downloadResume}
                  disabled={downloading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#18181B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-black disabled:opacity-50"
                >
                  {downloading ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Download size={16} />
                  )}
                  Download Resume
                </button>
              </div>
            ) : (
              <p className="text-sm text-gray-400">No resume attached.</p>
            )}
          </section>
        </div>

        {/* Right action panel */}
        <aside className="space-y-6 lg:sticky lg:top-6">
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="text-base font-semibold text-[#18181B]">
              Application Actions
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Manage this applicant's recruitment progress.
            </p>

            <div className="mt-5 rounded-lg bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Current Status</p>
              <p className="mt-1 font-semibold capitalize text-[#18181B]">
                {status.replaceAll("_", " ")}
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <button
                disabled={updating || status === "under_review"}
                onClick={() => updateStatus("under_review")}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-40"
              >
                <Clock3 size={17} />
                Mark Under Review
              </button>

              <button
                disabled={
                  updating || status === "shortlisted" || status === "rejected"
                }
                onClick={() => updateStatus("shortlisted")}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-40"
              >
                <CheckCircle2 size={17} />
                Shortlist Applicant
              </button>

              <button
                disabled={updating || status === "rejected"}
                onClick={() => updateStatus("rejected")}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-40"
              >
                <XCircle size={17} />
                Reject Applicant
              </button>

              {updating && (
                <div className="flex items-center justify-center gap-2 pt-2 text-sm text-gray-500">
                  <LoaderCircle size={16} className="animate-spin" />
                  Updating application...
                </div>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-semibold text-[#18181B]">
              Recruitment Note
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Review the candidate's qualifications and experience before making
              a recruitment decision.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default ApplicantDetails;
