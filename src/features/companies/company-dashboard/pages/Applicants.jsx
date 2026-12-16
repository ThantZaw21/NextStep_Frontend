import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Users,
  UserCheck,
  Clock3,
  UserX,
  MapPin,
  CalendarDays,
  ChevronRight,
  Eye,
  ChevronDown,
  SlidersHorizontal,
  BriefcaseBusiness,
  ArrowUpRight,
  X,
  RefreshCw,
  GraduationCap,
  Award,
  FileText,
} from "lucide-react";
import api from "../../../../services/axios";

const statusStyles = {
  Submitted: "bg-amber-50 text-amber-700 ring-amber-200",
  "Under Review": "bg-amber-50 text-amber-700 ring-amber-200",
  Shortlisted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Interview: "bg-blue-50 text-blue-700 ring-blue-200",
  "Awaiting Candidate Acceptance": "bg-amber-50 text-amber-700 ring-amber-200",
  Rejected: "bg-red-50 text-red-700 ring-red-200",
  Hired: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Withdrawn: "bg-gray-100 text-gray-600 ring-gray-200",
};

function normalizeStatus(status) {
  const value = String(status || "submitted")
    .toLowerCase()
    .replaceAll("_", " ")
    .trim();

  const statusMap = {
    submitted: "Submitted",
    under_review: "Under Review",
    "under review": "Under Review",
    shortlisted: "Shortlisted",
    interview: "Interview",
    offered: "Awaiting Candidate Acceptance",
    rejected: "Rejected",
    hired: "Hired",
    withdrawn: "Withdrawn",
  };

  return (
    statusMap[value] || value.replace(/\b\w/g, (char) => char.toUpperCase())
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${
        statusStyles[status] || statusStyles.Submitted
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

function StatCard({ label, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-xl border border-[#E4E4E7] bg-white p-5 transition-colors hover:border-[#D4D4D8]">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[#71717A]">{label}</p>

          <h3 className="mt-2 text-[28px] font-bold tracking-tight text-[#18181B]">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-3 text-xs text-[#A1A1AA]">{description}</p>
    </div>
  );
}

// Convert Laravel application resource into the Applicants page structure.
const formatApplicant = (application) => {
  const user = application?.user || {};
  const profile = user.profile || {};

  return {
    id: application?.id,

    // Profile information
    profilePhoto: null,
    initials: (user.name || "U")
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2),

    name: user.name || "Unknown Applicant",
    email: user.email || "",
    phone: profile.phone || "",
    location:
      profile.location ||
      application?.job?.location ||
      "Location not specified",

    headline: profile.headline || "No professional headline",
    bio: profile.bio || "",

    // Application information
    jobTitle: application?.job?.title || "Unknown Job",
    appliedAt: application?.applied_at || null,
    statusValue: String(
      application?.status?.value || application?.status?.label || "submitted",
    )
      .toLowerCase()
      .replaceAll(" ", "_")
      .replaceAll("-", "_"),
    status: normalizeStatus(
      application?.status?.value || application?.status?.label,
    ),

    // Applicant information
    skills: (user.skills || []).map((skill) => skill.name),
    education: user.educations || [],
    experiences: user.experiences || [],
    certifications: user.certifications || [],
    resumes: user.resumes || [],

    // Application resume
    resume: application?.resume?.file_name || null,
  };
};

export default function Applicants() {
  const navigate = useNavigate();

  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [jobFilter, setJobFilter] = useState("All");

  const profilePhotoUrls = useRef([]);

  // Retrieve company applicants from Laravel.
  const fetchApplicants = async () => {
    try {
      profilePhotoUrls.current.forEach(URL.revokeObjectURL);
      profilePhotoUrls.current = [];

      setLoading(true);
      setError("");

      const response = await api.get("/v1/company/applicants");

      // Supports both direct pagination and wrapped API responses.
      const paginationData = response?.data;

      const applicationData = Array.isArray(paginationData?.data)
        ? paginationData.data
        : Array.isArray(paginationData)
          ? paginationData
          : [];

      const formattedApplicants = applicationData.map(formatApplicant);

      const withPhotos = await Promise.all(
        formattedApplicants.map(async (applicant) => {
          try {
            const photo = await api.get(
              `/v1/company/applicants/${applicant.id}/photo`,
              { responseType: "blob" },
            );

            const photoUrl = URL.createObjectURL(photo);
            profilePhotoUrls.current.push(photoUrl);

            return { ...applicant, profilePhoto: photoUrl };
          } catch {
            // Applicants without a profile photo use their initials.
            return applicant;
          }
        }),
      );

      setApplicants(withPhotos);
    } catch (err) {
      console.error("Failed to retrieve company applicants:", err);

      setApplicants([]);

      setError(
        err.response?.data?.message ||
          "Unable to load applicants. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();

    return () => {
      profilePhotoUrls.current.forEach(URL.revokeObjectURL);
    };
  }, []);

  // Get unique job titles.
  const jobTitles = useMemo(
    () => [...new Set(applicants.map((item) => item.jobTitle))],
    [applicants],
  );

  // Calculate applicant statistics.
  const stats = useMemo(
    () => [
      {
        label: "Total Applicants",
        value: applicants.length,
        icon: Users,
        color: "bg-[#F4F4F5] text-[#18181B]",
        description: "All submitted applications",
      },
      {
        label: "Awaiting Review",
        value: applicants.filter((a) =>
          ["Submitted", "Under Review"].includes(a.status),
        ).length,
        icon: Clock3,
        color: "bg-amber-50 text-amber-600",
        description: "Awaiting your review",
      },
      {
        label: "Shortlisted",
        value: applicants.filter((a) => a.status === "Shortlisted").length,
        icon: UserCheck,
        color: "bg-emerald-50 text-emerald-600",
        description: "Candidates selected",
      },
      {
        label: "Rejected",
        value: applicants.filter((a) => a.status === "Rejected").length,
        icon: UserX,
        color: "bg-red-50 text-red-600",
        description: "Applications declined",
      },
    ],
    [applicants],
  );

  // Apply search, status, and job filters.
  const filteredApplicants = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return applicants.filter((applicant) => {
      const searchableContent = [
        applicant.name,
        applicant.email,
        applicant.jobTitle,
        applicant.headline,
        applicant.location,
        ...applicant.skills,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableContent.includes(keyword);

      const matchesStatus =
        statusFilter === "all" || applicant.statusValue === statusFilter;

      const matchesJob =
        jobFilter === "All" || applicant.jobTitle === jobFilter;

      return matchesSearch && matchesStatus && matchesJob;
    });
  }, [applicants, search, statusFilter, jobFilter]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setJobFilter("All");
  };

  const hasFilters =
    search !== "" || statusFilter !== "all" || jobFilter !== "All";

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-zinc-400">
            <span>Workspace</span>
            <ChevronRight size={13} className="text-zinc-300" />
            <span className="text-zinc-600">Applicants</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-[27px]">
              Manage Applicants
            </h1>

            <p className="text-sm text-zinc-500">
              Review applicants and manage candidate applications.{" "}
            </p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      {/* Applicants list */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
        {/* Search and filters */}
        <div className="flex flex-col gap-5 border-b border-[#E4E4E7] px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-[15px] font-bold text-[#18181B]">
              Candidate Applications
            </h2>

            <p className="mt-1 text-xs text-[#71717A]">
              Search, review, and manage candidates who applied to your jobs.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-[340px]">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidates, skills, or headline..."
                className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white pl-9 pr-9 text-[13px] text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/5"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] transition hover:text-[#18181B]"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <SlidersHorizontal
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-xl border border-[#E4E4E7] bg-white pl-9 pr-9 text-[13px] text-[#3F3F46] outline-none transition hover:border-[#D4D4D8] focus:border-[#18181B] sm:w-auto"
                >
                  <option value="all">All Status</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="interview">Interview</option>
                  <option value="offered">Awaiting Candidate Acceptance</option>
                  <option value="rejected">Rejected</option>
                  <option value="hired">Hired</option>
                  <option value="withdrawn">Withdrawn</option>
                </select>

                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                />
              </div>

              <div className="relative">
                <select
                  value={jobFilter}
                  onChange={(e) => setJobFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-xl border border-[#E4E4E7] bg-white pl-3 pr-9 text-[13px] text-[#3F3F46] outline-none transition hover:border-[#D4D4D8] focus:border-[#18181B] sm:w-auto"
                >
                  <option value="All">All Jobs</option>

                  {jobTitles.map((title) => (
                    <option key={title} value={title}>
                      {title}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Result count */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3 sm:px-6">
          <p className="text-xs text-[#71717A]">
            Showing{" "}
            <strong className="font-semibold text-[#18181B]">
              {filteredApplicants.length}
            </strong>{" "}
            of{" "}
            <strong className="font-semibold text-[#18181B]">
              {applicants.length}
            </strong>{" "}
            applications
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[#52525B] transition hover:text-[#18181B]"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Loading state */}
        {loading ? (
          <div className="divide-y divide-[#F4F4F5]">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex animate-pulse gap-4 px-5 py-6 sm:px-6"
              >
                <div className="h-12 w-12 shrink-0 rounded-full bg-[#F4F4F5]" />

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-32 rounded-md bg-[#F4F4F5]" />
                    <div className="h-5 w-24 rounded-full bg-[#F4F4F5]" />
                  </div>

                  <div className="h-3 w-44 rounded-md bg-[#F4F4F5]" />
                  <div className="h-3 w-56 max-w-full rounded-md bg-[#F4F4F5]" />

                  <div className="flex flex-wrap gap-2">
                    <div className="h-7 w-28 rounded-lg bg-[#F4F4F5]" />
                    <div className="h-7 w-32 rounded-lg bg-[#F4F4F5]" />
                  </div>

                  <div className="h-12 w-full max-w-xl rounded-xl bg-[#F4F4F5]" />
                </div>

                <div className="hidden h-9 w-28 shrink-0 rounded-xl bg-[#F4F4F5] xl:block" />
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error state */
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <X size={23} />
            </div>

            <h3 className="text-sm font-bold text-[#18181B]">
              Unable to load applicants
            </h3>

            <p className="mt-1.5 text-xs text-[#71717A]">{error}</p>

            <button
              type="button"
              onClick={fetchApplicants}
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-xl bg-[#18181B] px-4 text-xs font-semibold text-white transition hover:bg-[#27272A]"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        ) : (
          /* Applicant results */
          <div className="divide-y divide-[#E4E4E7]">
            {filteredApplicants.length > 0 ? (
              filteredApplicants.map((applicant) => (
                <article
                  key={applicant.id}
                  className="group px-5 py-6 transition-colors hover:bg-[#FAFAFA] sm:px-6"
                >
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                      {/* Applicant avatar */}
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E4E4E7] bg-[#F4F4F5] text-sm font-bold text-[#52525B]">
                        {applicant.profilePhoto ? (
                          <img
                            src={applicant.profilePhoto}
                            alt={`${applicant.name}'s profile`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          applicant.initials
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        {/* Name and status */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-sm font-bold text-[#18181B] sm:text-[15px]">
                            {applicant.name}
                          </h3>

                          <StatusBadge status={applicant.status} />
                        </div>

                        <p className="mt-1 text-xs text-[#71717A]">
                          {applicant.email}
                        </p>

                        {/* Professional headline */}
                        <p className="mt-2 text-xs font-medium text-[#3F3F46]">
                          {applicant.headline}
                        </p>

                        {/* Education */}
                        {applicant.education.length > 0 && (
                          <div className="mt-3 flex items-start gap-2.5 text-xs text-[#71717A]">
                            <GraduationCap
                              size={15}
                              className="mt-0.5 shrink-0 text-[#A1A1AA]"
                            />

                            <div className="space-y-1">
                              {applicant.education.map((education) => (
                                <p
                                  key={
                                    education.id ||
                                    `${education.institution}-${education.degree}`
                                  }
                                >
                                  <span className="font-medium text-[#3F3F46]">
                                    {education.degree || "Education"}
                                  </span>
                                  {education.major && ` · ${education.major}`}
                                  {education.institution &&
                                    ` · ${education.institution}`}
                                  {education.graduation_year &&
                                    ` (${education.graduation_year})`}
                                </p>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Work experience */}
                        {applicant.experiences.length > 0 && (
                          <div className="mt-3 flex items-start gap-2.5 text-xs text-[#71717A]">
                            <BriefcaseBusiness
                              size={14}
                              className="mt-0.5 shrink-0 text-[#A1A1AA]"
                            />

                            <div className="space-y-1">
                              {applicant.experiences.map((experience) => (
                                <p
                                  key={
                                    experience.id ||
                                    `${experience.job_title}-${experience.company_name}`
                                  }
                                >
                                  <span className="font-medium text-[#3F3F46]">
                                    {experience.job_title}
                                  </span>
                                  {experience.company_name &&
                                    ` · ${experience.company_name}`}
                                </p>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Location and application date */}
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#71717A]">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-2.5 py-1.5">
                            <MapPin size={13} className="text-[#71717A]" />
                            {applicant.location}
                          </span>

                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-2.5 py-1.5">
                            <CalendarDays
                              size={13}
                              className="text-[#71717A]"
                            />
                            {applicant.appliedAt
                              ? new Date(
                                  applicant.appliedAt,
                                ).toLocaleDateString()
                              : "Date unavailable"}
                          </span>
                        </div>

                        {/* Applied job */}
                        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-3 sm:max-w-xl">
                          <BriefcaseBusiness
                            size={15}
                            className="mt-0.5 shrink-0 text-[#52525B]"
                          />

                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#71717A]">
                              Applied for
                            </p>

                            <p className="mt-0.5 break-words text-sm font-semibold text-[#18181B]">
                              {applicant.jobTitle}
                            </p>
                          </div>
                        </div>

                        {/* Skills */}
                        {applicant.skills.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {applicant.skills.map((skill, index) => (
                              <span
                                key={`${skill}-${index}`}
                                className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[10px] font-medium text-[#52525B]"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Certifications and resume availability */}
                        <div className="mt-3 flex flex-wrap gap-4">
                          {applicant.certifications.length > 0 && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#71717A]">
                              <Award size={13} className="text-[#A1A1AA]" />
                              {applicant.certifications.length} Certification
                              {applicant.certifications.length !== 1 && "s"}
                            </span>
                          )}

                          {applicant.resumes.length > 0 && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#71717A]">
                              <FileText size={13} className="text-[#A1A1AA]" />
                              {applicant.resumes.length} Resume
                              {applicant.resumes.length !== 1 && "s"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* View details */}
                    <div className="flex items-center justify-end border-t border-[#E4E4E7] pt-4 xl:border-0 xl:pt-0">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/company/applicants/${applicant.id}`)
                        }
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-xs font-semibold text-[#3F3F46] transition hover:border-[#18181B] hover:bg-[#18181B] hover:text-white"
                      >
                        <Eye size={15} />
                        View Details
                        <ArrowUpRight size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              /* Empty state */
              <div className="px-5 py-16 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#71717A]">
                  <Users size={23} />
                </div>

                <h3 className="text-sm font-bold text-[#18181B]">
                  {applicants.length === 0
                    ? "No applicants yet"
                    : "No applicants found"}
                </h3>

                <p className="mt-1.5 text-xs text-[#71717A]">
                  {applicants.length === 0
                    ? "Applications submitted to your company jobs will appear here."
                    : "Try another search term or adjust your filters."}
                </p>

                {(hasFilters || applicants.length > 0) && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-xs font-semibold text-[#52525B] transition hover:text-[#18181B]"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        {!loading && !error && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E4E7] px-5 py-4 sm:px-6">
            <p className="text-[11px] text-[#71717A]">
              {filteredApplicants.length} applications displayed
            </p>

            <p className="text-[11px] text-[#A1A1AA]">Recruitment workspace</p>
          </div>
        )}
      </section>
    </div>
  );
}
