import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  BookmarkCheck,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Mail,
  Eye,
  X,
  Trash2,
  CalendarPlus,
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  GraduationCap,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import applicationService from "../../../../services/api/applicationService";

// Format a date for display.
const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Generate initials from the applicant's name.
const getInitials = (name) => {
  if (!name) return "NA";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

// Map Laravel API data into the format used by this page.
const mapApplicant = (application) => {
  const user = application.user || {};
  const profile = user.profile || {};
  const job = application.job || {};

  const educations = user.educations || [];
  const experiences = user.experiences || [];
  const skills = user.skills || [];

  const education = educations
    .map((item) =>
      [item.degree, item.major, item.institution].filter(Boolean).join(", "),
    )
    .filter(Boolean)
    .join(" • ");

  const totalExperience = experiences.length;

  const experience =
    totalExperience === 0
      ? "Fresh Graduate"
      : `${totalExperience} Experience${totalExperience > 1 ? "s" : ""}`;

  return {
    id: application.id,
    name: user.name || "Unknown Applicant",
    email: user.email || "No email available",
    position: job.title || "Position not specified",
    experience,
    location: profile.location || job.location || "Location not specified",
    skills: skills.map((skill) => skill.name).filter(Boolean),
    shortlistedAt: application.applied_at,
    initials: getInitials(user.name),
    education: education || "Education not provided",
    summary:
      profile.bio || profile.headline || "No professional summary available.",
    phone: profile.phone || "Not provided",
    applicationReference: application.application_reference,
    status: application.status?.value || "shortlisted",
    experiences,
    educations,
    certifications: user.certifications || [],
    resume: application.resume || null,
    coverLetter: application.cover_letter || "",
  };
};

export default function Shortlisted() {
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState([]);
  const [search, setSearch] = useState("");
  const [positionFilter, setPositionFilter] = useState("All");
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const profilePhotoUrls = useRef([]);

  // Revoke previously generated profile photo URLs.
  const clearProfilePhotoUrls = () => {
    profilePhotoUrls.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });

    profilePhotoUrls.current = [];
  };

  // Fetch shortlisted applicants from Laravel.
  const fetchShortlistedApplicants = useCallback(async () => {
    try {
      clearProfilePhotoUrls();

      setLoading(true);
      setError("");

      const response = await applicationService.getShortlistedApplicants();

      const payload = response?.data ?? response;

      const applications = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

      const mappedCandidates = applications.map(mapApplicant);

      const candidatesWithPhotos = await Promise.all(
        mappedCandidates.map(async (candidate) => {
          try {
            if (!candidate.id) return candidate;

            const photoResponse =
              await applicationService.getCompanyApplicantPhoto(candidate.id);

            const photoBlob =
              photoResponse instanceof Blob
                ? photoResponse
                : photoResponse?.data;

            if (!photoBlob?.type?.startsWith("image/")) {
              return candidate;
            }

            const profilePhoto = URL.createObjectURL(photoBlob);

            profilePhotoUrls.current.push(profilePhoto);

            return {
              ...candidate,
              profilePhoto,
            };
          } catch {
            return candidate;
          }
        }),
      );

      setCandidates(candidatesWithPhotos);
    } catch (error) {
      console.error("Failed to fetch shortlisted applicants:", error);

      setError(
        error.response?.data?.message ||
          "Failed to load shortlisted applicants.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch applicants when the page loads.
  useEffect(() => {
    fetchShortlistedApplicants();

    return () => {
      clearProfilePhotoUrls();
    };
  }, [fetchShortlistedApplicants]);

  // Navigate to the applicant details page.
  const handleViewApplicant = (candidate) => {
    if (!candidate?.id) {
      setActionError("Applicant application ID is unavailable.");
      return;
    }

    navigate(`/company/applicants/${candidate.id}`);
  };

  // Generate position filters from actual API data.
  const positions = useMemo(() => {
    return [
      "All",
      ...new Set(candidates.map((candidate) => candidate.position)),
    ];
  }, [candidates]);

  // Search and filter candidates.
  const filteredCandidates = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return candidates.filter((candidate) => {
      const matchesSearch =
        candidate.name.toLowerCase().includes(keyword) ||
        candidate.position.toLowerCase().includes(keyword) ||
        candidate.skills.some((skill) => skill.toLowerCase().includes(keyword));

      const matchesPosition =
        positionFilter === "All" || candidate.position === positionFilter;

      return matchesSearch && matchesPosition;
    });
  }, [candidates, search, positionFilter]);

  // Calculate statistics.
  const totalPositions = new Set(
    candidates.map((candidate) => candidate.position),
  ).size;

  const freshGraduates = candidates.filter(
    (candidate) => candidate.experience === "Fresh Graduate",
  ).length;

  // Update application status through Laravel.
  const updateCandidateStatus = async (candidate, status) => {
    if (actionLoading || !candidate?.id) return;

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await applicationService.updateApplicantStatus(candidate.id, status);

      setSelectedCandidate(null);

      setSuccessMessage(
        status === "submitted"
          ? `${candidate.name} was returned to Pending applicants.`
          : `${candidate.name} was moved to Interview.`,
      );

      await fetchShortlistedApplicants();
    } catch (error) {
      console.error("Failed to update applicant status:", error);

      setActionError(
        error.response?.data?.message ||
          "Failed to update applicant status. Please try again.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Return candidate to Pending applicants.
  const removeCandidate = (candidate) => {
    return updateCandidateStatus(candidate, "submitted");
  };

  // Move candidate to Interview status.
  const moveToInterview = (candidate) => {
    return updateCandidateStatus(candidate, "interview");
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-zinc-400">
            <span>Workspace</span>
            <ChevronRight size={13} className="text-zinc-300" />
            <span className="text-zinc-600">Shortlists</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-[27px]">
              Shortlisted Applicants
            </h1>

            <p className="text-sm text-zinc-500">
              Track and manage shortlisted candidates.{" "}
            </p>
          </div>
        </div>
      </div>

      {/* Action Feedback */}
      {successMessage && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{successMessage}</span>

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss success message"
            className="shrink-0 transition hover:text-green-900"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {actionError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{actionError}</span>

          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="Dismiss error message"
            className="shrink-0 transition hover:text-red-900"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Shortlist Overview */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
        <div className="flex flex-col gap-5 px-5 py-5 sm:px-6 sm:py-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold text-[#18181B]">
                Shortlist overview
              </h2>

              <p className="mt-1 text-xs text-[#71717A]">
                Summary of your selected candidates.
              </p>
            </div>

            <BookmarkCheck size={19} className="text-[#A1A1AA]" />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-0">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#27272A]">
                <BookmarkCheck size={18} strokeWidth={1.8} />
              </div>

              <div>
                <p className="text-[11px] font-medium text-[#71717A]">
                  Total shortlisted
                </p>
                <p className="mt-0.5 text-xl font-bold tracking-tight text-[#18181B]">
                  {candidates.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:border-l sm:border-[#E4E4E7] sm:pl-6">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#52525B]">
                <BriefcaseBusiness size={18} strokeWidth={1.8} />
              </div>

              <div>
                <p className="text-[11px] font-medium text-[#71717A]">
                  Job positions
                </p>
                <p className="mt-0.5 text-xl font-bold tracking-tight text-[#18181B]">
                  {totalPositions}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:border-l sm:border-[#E4E4E7] sm:pl-6">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#52525B]">
                <GraduationCap size={19} strokeWidth={1.8} />
              </div>

              <div>
                <p className="text-[11px] font-medium text-[#71717A]">
                  Fresh graduates
                </p>
                <p className="mt-0.5 text-xl font-bold tracking-tight text-[#18181B]">
                  {freshGraduates}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
        {/* Search and Filters */}
        <div className="flex flex-col gap-5 border-b border-[#E4E4E7] px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-[15px] font-bold text-[#18181B]">
              Candidate list
            </h2>

            <p className="mt-1 text-xs text-[#71717A]">
              Review and manage your shortlisted candidates.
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
                placeholder="Search candidates..."
                className="h-10 w-full rounded-xl border border-[#E4E4E7] bg-white pl-9 pr-4 text-[13px] text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/5"
              />
            </div>

            {/* Position Filter */}
            <div className="relative w-full sm:w-auto">
              <SlidersHorizontal
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
              />

              <select
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value)}
                className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-[#E4E4E7] bg-white pl-9 pr-9 text-[13px] font-medium text-[#3F3F46] outline-none transition hover:border-[#D4D4D8] focus:border-[#18181B] sm:w-60"
              >
                {positions.map((position) => (
                  <option key={position} value={position}>
                    {position === "All" ? "All Positions" : position}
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

        {/* Result Count */}
        {!loading && !error && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3 sm:px-6">
            <p className="text-xs text-[#71717A]">
              Showing{" "}
              <strong className="font-semibold text-[#18181B]">
                {filteredCandidates.length}
              </strong>{" "}
              of{" "}
              <strong className="font-semibold text-[#18181B]">
                {candidates.length}
              </strong>{" "}
              candidates
            </p>

            {(search || positionFilter !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPositionFilter("All");
                }}
                className="text-xs font-semibold text-[#52525B] transition hover:text-[#18181B]"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="divide-y divide-[#F4F4F5]">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex animate-pulse gap-4 px-5 py-6 sm:px-6"
              >
                <div className="h-12 w-12 shrink-0 rounded-full bg-[#F4F4F5]" />

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="h-4 w-36 rounded-md bg-[#F4F4F5]" />
                  <div className="h-3 w-48 rounded-md bg-[#F4F4F5]" />
                  <div className="h-3 w-56 max-w-full rounded-md bg-[#F4F4F5]" />

                  <div className="flex gap-2">
                    <div className="h-7 w-20 rounded-md bg-[#F4F4F5]" />
                    <div className="h-7 w-24 rounded-md bg-[#F4F4F5]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertCircle size={24} />
            </div>

            <h3 className="text-sm font-bold text-[#18181B]">
              Unable to load candidates
            </h3>

            <p className="mt-1.5 text-xs text-[#71717A]">{error}</p>

            <button
              type="button"
              onClick={fetchShortlistedApplicants}
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-xl bg-[#18181B] px-4 text-xs font-semibold text-white transition hover:bg-[#27272A]"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        )}

        {/* Candidate List */}
        {!loading && !error && (
          <>
            <div className="divide-y divide-[#E4E4E7]">
              {filteredCandidates.length > 0 ? (
                filteredCandidates.map((candidate) => (
                  <article
                    key={candidate.id}
                    className="group px-5 py-6 transition-colors hover:bg-[#FAFAFA] sm:px-6"
                  >
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                      {/* Candidate Profile */}
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E4E4E7] bg-[#F4F4F5] text-sm font-bold text-[#52525B]">
                          {candidate.profilePhoto ? (
                            <img
                              src={candidate.profilePhoto}
                              alt={`${candidate.name}'s profile`}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            candidate.initials
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-[#18181B] sm:text-[15px]">
                            {candidate.name}
                          </h3>

                          <p className="mt-1 text-xs font-medium text-[#52525B]">
                            {candidate.position}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#71717A]">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin size={13} className="text-[#A1A1AA]" />
                              {candidate.location}
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                              <BriefcaseBusiness
                                size={13}
                                className="text-[#A1A1AA]"
                              />
                              {candidate.experience}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Skills */}
                      <div className="flex-1 xl:max-w-md">
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[#A1A1AA]">
                          Key skills
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {candidate.skills.slice(0, 4).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[10px] font-medium text-[#52525B]"
                            >
                              {skill}
                            </span>
                          ))}

                          {candidate.skills.length === 0 && (
                            <span className="text-xs text-[#A1A1AA]">
                              No skills added
                            </span>
                          )}

                          {candidate.skills.length > 4 && (
                            <span className="rounded-md border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-1 text-[10px] font-medium text-[#71717A]">
                              +{candidate.skills.length - 4} more
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Applied Date */}
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
                          <CalendarDays size={16} />
                        </div>

                        <div>
                          <p className="text-[10px] font-medium text-[#A1A1AA]">
                            Applied on
                          </p>

                          <p className="mt-0.5 text-xs font-semibold text-[#27272A]">
                            {formatDate(candidate.shortlistedAt)}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-end border-t border-[#E4E4E7] pt-4 xl:border-0 xl:pt-0">
                        <button
                          type="button"
                          onClick={() => handleViewApplicant(candidate)}
                          disabled={!candidate.id}
                          className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-xs font-semibold text-[#3F3F46] transition hover:border-[#18181B] hover:bg-[#18181B] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="px-5 py-16 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#71717A]">
                    <BookmarkCheck size={23} strokeWidth={1.7} />
                  </div>

                  <h3 className="text-sm font-bold text-[#18181B]">
                    No shortlisted candidates found
                  </h3>

                  <p className="mt-1.5 text-xs text-[#71717A]">
                    Try changing your search or position filter.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setPositionFilter("All");
                    }}
                    className="mt-4 text-xs font-semibold text-[#52525B] transition hover:text-[#18181B]"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E4E7] px-5 py-4 sm:px-6">
              <p className="text-[11px] text-[#71717A]">
                {filteredCandidates.length} of {candidates.length} candidates
                displayed
              </p>

              <p className="text-[11px] text-[#A1A1AA]">
                Recruitment workspace
              </p>
            </div>
          </>
        )}
      </section>

      {/* Candidate Details Modal */}
      {selectedCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[3px]"
          onClick={() => {
            if (!actionLoading) setSelectedCandidate(null);
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E4E4E7] bg-white px-5 py-5 sm:px-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                  Shortlisted profile
                </p>

                <h2 className="mt-1 text-lg font-bold text-[#18181B]">
                  Candidate details
                </h2>

                <p className="mt-1 text-xs text-[#71717A]">
                  Review candidate information and qualifications.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                disabled={actionLoading}
                aria-label="Close candidate details"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#71717A] transition hover:bg-[#F4F4F5] hover:text-[#18181B] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-7 px-5 py-6 sm:px-7">
              {/* Candidate Profile Header */}
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E4E4E7] bg-[#F4F4F5] text-lg font-bold text-[#52525B]">
                  {selectedCandidate.profilePhoto ? (
                    <img
                      src={selectedCandidate.profilePhoto}
                      alt={`${selectedCandidate.name}'s profile`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    selectedCandidate.initials
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-[#18181B]">
                    {selectedCandidate.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#52525B]">
                    {selectedCandidate.position}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#71717A]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} />
                      {selectedCandidate.location}
                    </span>

                    <span className="text-[#D4D4D8]">•</span>

                    <span>{selectedCandidate.experience}</span>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <section>
                <h3 className="mb-4 text-sm font-bold text-[#18181B]">
                  Contact information
                </h3>

                <div className="grid gap-5 border-t border-[#E4E4E7] pt-5 sm:grid-cols-2">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#52525B]">
                      <Mail size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] text-[#A1A1AA]">
                        Email address
                      </p>

                      <p className="mt-1 break-all text-[13px] font-semibold text-[#27272A]">
                        {selectedCandidate.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#52525B]">
                      <MapPin size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] text-[#A1A1AA]">Location</p>

                      <p className="mt-1 text-[13px] font-semibold text-[#27272A]">
                        {selectedCandidate.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#52525B]">
                      <BriefcaseBusiness size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] text-[#A1A1AA]">Experience</p>

                      <p className="mt-1 text-[13px] font-semibold text-[#27272A]">
                        {selectedCandidate.experience}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#52525B]">
                      <GraduationCap size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[11px] text-[#A1A1AA]">Education</p>

                      <p className="mt-1 text-[13px] font-semibold text-[#27272A]">
                        {selectedCandidate.education}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Professional Summary */}
              <section>
                <h3 className="mb-3 text-sm font-bold text-[#18181B]">
                  Professional summary
                </h3>

                <div className="rounded-xl bg-[#FAFAFA] px-4 py-4">
                  <p className="whitespace-pre-wrap text-[13px] leading-6 text-[#52525B]">
                    {selectedCandidate.summary}
                  </p>
                </div>
              </section>

              {/* Skills */}
              <section>
                <h3 className="mb-3 text-sm font-bold text-[#18181B]">
                  Skills
                </h3>

                <div className="flex flex-wrap gap-2">
                  {selectedCandidate.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-1.5 text-xs font-medium text-[#52525B]"
                    >
                      {skill}
                    </span>
                  ))}

                  {selectedCandidate.skills.length === 0 && (
                    <span className="text-xs text-[#A1A1AA]">
                      No skills provided.
                    </span>
                  )}
                </div>
              </section>

              {/* Education */}
              {selectedCandidate.educations.length > 0 && (
                <section>
                  <h3 className="mb-4 text-sm font-bold text-[#18181B]">
                    Education
                  </h3>

                  <div className="space-y-4 border-t border-[#E4E4E7] pt-4">
                    {selectedCandidate.educations.map((item, index) => (
                      <div key={index} className="flex gap-3">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#52525B]">
                          <GraduationCap size={17} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#27272A]">
                            {item.degree || "Degree not specified"}
                          </p>

                          <p className="mt-1 text-xs text-[#71717A]">
                            {[item.major, item.institution]
                              .filter(Boolean)
                              .join(" • ")}
                          </p>

                          <p className="mt-1 text-[11px] text-[#A1A1AA]">
                            {item.start_year || ""} -{" "}
                            {item.graduation_year || ""}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Work Experience */}
              {selectedCandidate.experiences.length > 0 && (
                <section>
                  <h3 className="mb-4 text-sm font-bold text-[#18181B]">
                    Work experience
                  </h3>

                  <div className="space-y-4 border-t border-[#E4E4E7] pt-4">
                    {selectedCandidate.experiences.map((item, index) => (
                      <div key={index} className="flex gap-3">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#52525B]">
                          <BriefcaseBusiness size={16} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#27272A]">
                            {item.job_title}
                          </p>

                          <p className="mt-1 text-xs text-[#71717A]">
                            {item.company_name}
                          </p>

                          {item.description && (
                            <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-[#71717A]">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Resume */}
              {selectedCandidate.resume && (
                <section>
                  <h3 className="mb-3 text-sm font-bold text-[#18181B]">
                    Selected resume
                  </h3>

                  <div className="flex items-center gap-3 rounded-xl border border-[#E4E4E7] px-4 py-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
                      <BriefcaseBusiness size={16} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#27272A]">
                        {selectedCandidate.resume.file_name}
                      </p>

                      <p className="mt-1 text-[10px] text-[#A1A1AA]">
                        Candidate's submitted resume
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Cover Letter */}
              {selectedCandidate.coverLetter && (
                <section>
                  <h3 className="mb-3 text-sm font-bold text-[#18181B]">
                    Cover letter
                  </h3>

                  <div className="rounded-xl bg-[#FAFAFA] px-4 py-4">
                    <p className="whitespace-pre-wrap text-[13px] leading-6 text-[#52525B]">
                      {selectedCandidate.coverLetter}
                    </p>
                  </div>
                </section>
              )}

              {/* Applied Date */}
              <section className="flex items-center justify-between gap-3 border-t border-[#E4E4E7] pt-5">
                <div>
                  <p className="text-[11px] font-medium text-[#A1A1AA]">
                    Application date
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[#27272A]">
                    {formatDate(selectedCandidate.shortlistedAt)}
                  </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#52525B]">
                  <CalendarDays size={17} />
                </div>
              </section>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 grid grid-cols-2 gap-3 border-t border-[#E4E4E7] bg-white px-5 py-4 sm:px-7">
              <button
                type="button"
                onClick={() => removeCandidate(selectedCandidate)}
                disabled={actionLoading}
                className="flex h-10 items-center justify-center gap-2 rounded-lg border border-red-200 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionLoading ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}
                Remove
              </button>

              <button
                type="button"
                onClick={() => moveToInterview(selectedCandidate)}
                disabled={actionLoading}
                className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#18181B] text-xs font-semibold text-white transition hover:bg-[#3F3F46] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {actionLoading ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <CalendarPlus size={15} />
                )}
                Interview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
