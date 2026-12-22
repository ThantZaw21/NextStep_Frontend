import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Users,
  UserCheck,
  Clock3,
  UserX,
  MapPin,
  ChevronRight,
  Eye,
  ChevronDown,
  SlidersHorizontal,
  ArrowUpRight,
  X,
  RefreshCw,
} from "lucide-react";
import api from "../../../../services/axios";

const ACCENT = "#1936B8";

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
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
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
    <div className="group rounded-xl border border-[#E4E4E7] bg-white p-5 transition-all duration-200 hover:border-[#D4D4D8] hover:shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#71717A]">{label}</p>
          <h3 className="mt-2 text-[27px] font-bold tracking-tight text-[#18181B]">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-3 text-[11px] text-[#A1A1AA]">{description}</p>
    </div>
  );
}

const formatApplicant = (application) => {
  const user = application?.user || {};
  const profile = user.profile || {};

  return {
    id: application?.id,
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

    skills: (user.skills || []).map((skill) => skill.name),
    education: user.educations || [],
    experiences: user.experiences || [],
    certifications: user.certifications || [],
    resumes: user.resumes || [],

    resume: application?.resume?.file_name || null,
  };
};

function FilterSelect({ value, onChange, icon, children, className = "" }) {
  const Icon = icon;

  return (
    <div className={`relative ${className}`}>
      {Icon && (
        <Icon
          size={14}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
        />
      )}

      <select
        value={value}
        onChange={onChange}
        className={`h-10 w-full appearance-none rounded-lg border border-[#E4E4E7] bg-white ${
          Icon ? "pl-9" : "pl-3"
        } pr-9 text-[12px] font-medium text-[#3F3F46] outline-none transition hover:border-[#D4D4D8] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/5`}
      >
        {children}
      </select>

      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
      />
    </div>
  );
}

function ApplicantSkeleton() {
  return (
    <div className="flex animate-pulse gap-4 px-5 py-6 sm:px-6">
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

      <div className="hidden h-9 w-28 shrink-0 rounded-lg bg-[#F4F4F5] xl:block" />
    </div>
  );
}

export default function Applicants() {
  const navigate = useNavigate();

  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [jobFilter, setJobFilter] = useState("All");

  const profilePhotoUrls = useRef([]);

  const fetchApplicants = async () => {
    try {
      profilePhotoUrls.current.forEach((url) => URL.revokeObjectURL(url));
      profilePhotoUrls.current = [];

      setLoading(true);
      setError("");

      const response = await api.get("/v1/company/applicants");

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
            const photoResponse = await api.get(
              `/v1/company/applicants/${applicant.id}/photo`,
              { responseType: "blob" },
            );
            const photoBlob =
              photoResponse instanceof Blob
                ? photoResponse
                : photoResponse?.data;

            if (
              !photoBlob ||
              photoBlob.size === 0 ||
              !photoBlob.type?.startsWith("image/")
            ) {
              return applicant;
            }

            const photoUrl = URL.createObjectURL(photoBlob);
            profilePhotoUrls.current.push(photoUrl);

            return { ...applicant, profilePhoto: photoUrl };
          } catch {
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
      profilePhotoUrls.current.forEach((url) => URL.revokeObjectURL(url));
      profilePhotoUrls.current = [];
    };
  }, []);

  const jobTitles = useMemo(
    () => [...new Set(applicants.map((item) => item.jobTitle))],
    [applicants],
  );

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
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-8">
      {/* Page header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-[#A1A1AA]">
            <span>Workspace</span>
            <ChevronRight size={13} className="text-[#D4D4D8]" />
            <span className="text-[#52525B]">Applicants</span>
          </div>

          <h1 className="text-[25px] font-bold tracking-tight text-[#18181B] sm:text-[28px]">
            Manage Applicants
          </h1>
        </div>

        <button
          type="button"
          onClick={fetchApplicants}
          disabled={loading}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-xs font-semibold text-[#3F3F46] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      {/* Applicants section */}
      <section className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
        {/* Section heading and filters */}
        <div className="border-b border-[#E4E4E7] px-5 py-5 sm:px-6">
          <div className="mb-5">
            <h2 className="text-[14px] font-bold text-[#18181B]">
              Candidate Applications
            </h2>
            <p className="mt-1 text-[12px] text-[#71717A]">
              Search, review, and manage candidates who applied to your jobs.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-[380px]">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidates, skills, or headline..."
                className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-9 text-[12px] text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/5"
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
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <FilterSelect
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                icon={SlidersHorizontal}
                className="min-w-0 sm:min-w-[175px]"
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
              </FilterSelect>

              <FilterSelect
                value={jobFilter}
                onChange={(e) => setJobFilter(e.target.value)}
                className="min-w-0 sm:min-w-[180px]"
              >
                <option value="All">All Jobs</option>
                {jobTitles.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </FilterSelect>
            </div>
          </div>
        </div>

        {/* Result count */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3 sm:px-6">
          <p className="text-[11px] text-[#71717A]">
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
              className="text-[11px] font-semibold text-[#1936B8] transition hover:text-[#142A8F]"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="divide-y divide-[#F4F4F5]">
            {[1, 2, 3].map((item) => (
              <ApplicantSkeleton key={item} />
            ))}
          </div>
        ) : error ? (
          /* Error state */
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <X size={21} />
            </div>

            <h3 className="text-[13px] font-bold text-[#18181B]">
              Unable to load applicants
            </h3>

            <p className="mt-1.5 text-xs text-[#71717A]">{error}</p>

            <button
              type="button"
              onClick={fetchApplicants}
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-[#1936B8] px-4 text-xs font-semibold text-white transition hover:bg-[#142A8F]"
            >
              <RefreshCw size={13} />
              Try again
            </button>
          </div>
        ) : (
          /* Applicant results */

          <div className="overflow-x-auto">
            {filteredApplicants.length > 0 ? (
              <table className="w-full min-w-[780px] table-fixed text-left">
                <thead className="bg-[#FAFAFA] text-[11px] font-semibold uppercase tracking-wide text-[#71717A]">
                  <tr>
                    <th className="w-[28%] px-2.5 py-2.5">Applicant</th>
                    <th className="w-[20%] px-2 py-2.5">Applied for</th>
                    <th className="w-[15%] px-2 py-2.5">Location</th>
                    <th className="w-[13%] px-2 py-2.5">Applied</th>
                    <th className="w-[14%] px-2 py-2.5">Status</th>
                    <th className="w-[10%] px-2 py-2.5">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0F0F1]">
                  {filteredApplicants.map((applicant) => (
                    <tr
                      key={applicant.id}
                      className="group transition-colors hover:bg-[#FAFAFA]"
                    >
                      <td className="px-3 py-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E4E4E7] bg-[#F4F4F5] text-xs font-bold text-[#52525B]">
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

                          <div className="min-w-0">
                            <p
                              className="truncate text-[14px] font-semibold text-[#18181B]"
                              title={applicant.name}
                            >
                              {applicant.name}
                            </p>

                            <p
                              className="mt-0.5 truncate text-[12px] text-[#71717A]"
                              title={applicant.email}
                            >
                              {applicant.email || "No email provided"}
                            </p>

                            <p
                              className="mt-1 truncate text-[11px] text-[#A1A1AA]"
                              title={applicant.headline}
                            >
                              {applicant.headline}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-2 py-3">
                        <p
                          className="truncate text-[13px] font-medium text-[#3F3F46]"
                          title={applicant.jobTitle}
                        >
                          {applicant.jobTitle}
                        </p>
                      </td>

                      <td className="px-2 py-3">
                        <span
                          className="inline-flex max-w-full items-center gap-1 truncate text-[12px] text-[#52525B]"
                          title={applicant.location}
                        >
                          <MapPin
                            size={13}
                            className="shrink-0 text-[#A1A1AA]"
                          />
                          <span className="truncate">{applicant.location}</span>
                        </span>
                      </td>

                      <td className="px-2 py-3 text-[12px] text-[#52525B]">
                        {applicant.appliedAt
                          ? new Date(applicant.appliedAt).toLocaleDateString()
                          : "Unavailable"}
                      </td>

                      <td className="px-2 py-3">
                        <StatusBadge status={applicant.status} />
                      </td>

                      <td className="px-2 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/company/applicants/${applicant.id}`)
                          }
                          aria-label={`View ${applicant.name}'s details`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-2 text-[11px] font-semibold text-[#3F3F46] transition hover:border-[#1936B8] hover:bg-[#1936B8] hover:text-white"
                        >
                          <Eye size={13} />
                          View
                          <ArrowUpRight size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              /* Empty state */
              <div className="px-5 py-16 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#71717A]">
                  <Users size={21} />
                </div>

                <h3 className="text-[13px] font-bold text-[#18181B]">
                  {applicants.length === 0
                    ? "No applicants yet"
                    : "No applicants found"}
                </h3>

                <p className="mx-auto mt-1.5 max-w-sm text-[11px] leading-5 text-[#71717A]">
                  {applicants.length === 0
                    ? "Applications submitted to your company jobs will appear here."
                    : "Try another search term or adjust your filters."}
                </p>

                {(hasFilters || applicants.length > 0) && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 text-[11px] font-semibold text-[#1936B8] transition hover:text-[#142A8F]"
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
            <p className="text-[10px] text-[#71717A]">
              {filteredApplicants.length} applications displayed
            </p>
            <p className="text-[10px] font-medium text-[#A1A1AA]">
              Recruitment workspace
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
