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
    // Job application ID.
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

      // Support both normal Axios responses and unwrapped responses.
      const payload = response?.data ?? response;

      // Extract the application array safely.
      const applications = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

      const mappedCandidates = applications.map(mapApplicant);

      // Load candidate profile photos.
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

      // Refresh the shortlist after a successful update.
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
    <div className="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div className="mx-auto max-w-[1500px]">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-zinc-400">
              <span>Company</span>
              <span>/</span>
              <span className="text-zinc-600">Shortlisted</span>
            </div>

            <h1 className="text-2xl font-bold text-[#18181B]">
              Shortlisted Candidates
            </h1>

            <p className="mt-1 text-sm text-zinc-500">
              Manage candidates selected for further consideration.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <BookmarkCheck size={18} className="text-[#2563EB]" />
            Your selected candidates
          </div>
        </div>

        {/* Action Feedback */}
        {successMessage && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <span>{successMessage}</span>

            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              aria-label="Dismiss success message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {actionError && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{actionError}</span>

            <button
              type="button"
              onClick={() => setActionError("")}
              aria-label="Dismiss error message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-500">
                Total Shortlisted
              </p>
              <BookmarkCheck size={19} className="text-[#2563EB]" />
            </div>

            <h2 className="text-2xl font-bold text-[#18181B]">
              {candidates.length}
            </h2>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-500">Job Positions</p>
              <BriefcaseBusiness size={19} className="text-zinc-500" />
            </div>

            <h2 className="text-2xl font-bold text-[#18181B]">
              {totalPositions}
            </h2>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-500">
                Fresh Graduates
              </p>
              <GraduationCap size={20} className="text-zinc-500" />
            </div>

            <h2 className="text-2xl font-bold text-[#18181B]">
              {freshGraduates}
            </h2>
          </div>
        </div>

        {/* Main Content */}
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          {/* Toolbar */}
          <div className="border-b border-zinc-100 p-5 md:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#18181B]">
                  Candidate List
                </h2>

                <p className="mt-1 text-xs text-zinc-500">
                  Review and manage your shortlisted candidates.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search candidates..."
                    className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 sm:w-64"
                  />
                </div>

                <div className="relative">
                  <SlidersHorizontal
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />

                  <select
                    value={positionFilter}
                    onChange={(e) => setPositionFilter(e.target.value)}
                    className="w-full cursor-pointer appearance-none rounded-lg border border-zinc-200 bg-white py-2.5 pl-9 pr-8 text-sm text-zinc-600 outline-none sm:w-52"
                  >
                    {positions.map((position) => (
                      <option key={position} value={position}>
                        {position === "All" ? "All Positions" : position}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="py-20 text-center">
              <LoaderCircle
                size={30}
                className="mx-auto mb-3 animate-spin text-[#2563EB]"
              />

              <p className="text-sm text-zinc-500">
                Loading shortlisted candidates...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="py-16 text-center">
              <AlertCircle size={30} className="mx-auto mb-3 text-red-400" />

              <h3 className="font-semibold text-[#18181B]">
                Unable to load candidates
              </h3>

              <p className="mt-1 text-sm text-zinc-500">{error}</p>

              <button
                type="button"
                onClick={fetchShortlistedApplicants}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#18181B] px-4 py-2 text-sm font-semibold text-white"
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          )}

          {/* Candidate Cards */}
          {!loading && !error && (
            <div className="divide-y divide-zinc-100">
              {filteredCandidates.length > 0 ? (
                filteredCandidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    className="p-5 transition hover:bg-zinc-50/70 md:p-6"
                  >
                    <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                      {/* Profile */}
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-100 text-sm font-bold text-[#18181B]">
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

                        <div className="min-w-0">
                          <h3 className="font-semibold text-[#18181B]">
                            {candidate.name}
                          </h3>

                          <p className="mt-1 text-sm text-zinc-500">
                            {candidate.position}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-3 text-xs text-zinc-400">
                            <span className="flex items-center gap-1">
                              <MapPin size={13} />
                              {candidate.location}
                            </span>

                            <span className="flex items-center gap-1">
                              <BriefcaseBusiness size={13} />
                              {candidate.experience}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Skills */}
                      <div className="flex-1 xl:max-w-md">
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                          Key Skills
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {candidate.skills.slice(0, 4).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600"
                            >
                              {skill}
                            </span>
                          ))}

                          {candidate.skills.length === 0 && (
                            <span className="text-xs text-zinc-400">
                              No skills added
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Shortlisted Date */}
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">
                          <CalendarDays size={16} />
                        </div>

                        <div>
                          <p className="text-[11px] text-zinc-400">
                            Applied on
                          </p>

                          <p className="mt-0.5 text-sm font-medium text-[#18181B]">
                            {formatDate(candidate.shortlistedAt)}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">

                        <button
                          type="button"
                          onClick={() => handleViewApplicant(candidate)}
                          disabled={!candidate.id}
                          className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Eye size={15} /> View
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-16 text-center">
                  <BookmarkCheck
                    size={30}
                    className="mx-auto mb-3 text-zinc-300"
                  />

                  <h3 className="font-semibold text-[#18181B]">
                    No shortlisted candidates found
                  </h3>

                  <p className="mt-1 text-sm text-zinc-500">
                    Try changing your search or position filter.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setPositionFilter("All");
                    }}
                    className="mt-3 text-sm font-semibold text-[#2563EB]"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          {!loading && !error && (
            <div className="border-t border-zinc-100 px-5 py-4 md:px-6">
              <p className="text-xs text-zinc-400">
                Showing {filteredCandidates.length} of {candidates.length}{" "}
                candidates
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Candidate Details Modal */}
      {selectedCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => {
            if (!actionLoading) setSelectedCandidate(null);
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-100 p-6">
              <div>
                <h2 className="text-lg font-bold text-[#18181B]">
                  Candidate Profile
                </h2>

                <p className="mt-1 text-xs text-zinc-500">
                  Shortlisted candidate information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                disabled={actionLoading}
                className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-zinc-100 font-bold text-[#18181B]">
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

                <div>
                  <h3 className="font-bold text-[#18181B]">
                    {selectedCandidate.name}
                  </h3>

                  <p className="text-sm text-zinc-500">
                    {selectedCandidate.position}
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm text-zinc-600">
                <div className="flex items-center gap-3">
                  <Mail size={17} className="text-zinc-400" />
                  {selectedCandidate.email}
                </div>

                <div className="flex items-center gap-3">
                  <MapPin size={17} className="text-zinc-400" />
                  {selectedCandidate.location}
                </div>

                <div className="flex items-center gap-3">
                  <BriefcaseBusiness size={17} className="text-zinc-400" />
                  {selectedCandidate.experience}
                </div>

                <div className="flex items-center gap-3">
                  <GraduationCap size={17} className="text-zinc-400" />
                  {selectedCandidate.education}
                </div>
              </div>

              {/* Professional Summary */}
              <div className="mt-6">
                <p className="mb-2 text-xs font-semibold text-zinc-500">
                  PROFESSIONAL SUMMARY
                </p>

                <p className="rounded-xl bg-zinc-50 p-4 text-sm leading-6 text-zinc-600">
                  {selectedCandidate.summary}
                </p>
              </div>

              {/* Skills */}
              <div className="mt-6">
                <p className="mb-3 text-xs font-semibold text-zinc-500">
                  SKILLS
                </p>

                <div className="flex flex-wrap gap-2">
                  {selectedCandidate.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs text-zinc-600"
                    >
                      {skill}
                    </span>
                  ))}

                  {selectedCandidate.skills.length === 0 && (
                    <span className="text-sm text-zinc-400">
                      No skills provided.
                    </span>
                  )}
                </div>
              </div>

              {/* Education */}
              {selectedCandidate.educations.length > 0 && (
                <div className="mt-6">
                  <p className="mb-3 text-xs font-semibold text-zinc-500">
                    EDUCATION
                  </p>

                  <div className="space-y-3">
                    {selectedCandidate.educations.map((item, index) => (
                      <div key={index} className="rounded-lg bg-zinc-50 p-3">
                        <p className="text-sm font-medium text-[#18181B]">
                          {item.degree || "Degree not specified"}
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                          {[item.major, item.institution]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>

                        <p className="mt-1 text-xs text-zinc-400">
                          {item.start_year || ""} - {item.graduation_year || ""}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Work Experience */}
              {selectedCandidate.experiences.length > 0 && (
                <div className="mt-6">
                  <p className="mb-3 text-xs font-semibold text-zinc-500">
                    WORK EXPERIENCE
                  </p>

                  <div className="space-y-3">
                    {selectedCandidate.experiences.map((item, index) => (
                      <div key={index} className="rounded-lg bg-zinc-50 p-3">
                        <p className="text-sm font-medium text-[#18181B]">
                          {item.job_title}
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                          {item.company_name}
                        </p>

                        {item.description && (
                          <p className="mt-2 text-xs leading-5 text-zinc-500">
                            {item.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Resume */}
              {selectedCandidate.resume && (
                <div className="mt-6 rounded-xl bg-zinc-50 p-4">
                  <p className="mb-2 text-xs font-semibold text-zinc-500">
                    SELECTED RESUME
                  </p>

                  <p className="text-sm text-[#18181B]">
                    {selectedCandidate.resume.file_name}
                  </p>
                </div>
              )}

              {/* Cover Letter */}
              {selectedCandidate.coverLetter && (
                <div className="mt-6">
                  <p className="mb-2 text-xs font-semibold text-zinc-500">
                    COVER LETTER
                  </p>

                  <p className="whitespace-pre-wrap rounded-xl bg-zinc-50 p-4 text-sm leading-6 text-zinc-600">
                    {selectedCandidate.coverLetter}
                  </p>
                </div>
              )}

              {/* Applied Date */}
              <div className="mt-6 rounded-xl bg-blue-50/70 p-4">
                <p className="text-xs font-medium text-blue-600">Applied on</p>

                <p className="mt-1 text-sm font-semibold text-[#18181B]">
                  {formatDate(selectedCandidate.shortlistedAt)}
                </p>
              </div>

              {/* Actions */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => removeCandidate(selectedCandidate)}
                  disabled={actionLoading}
                  className="flex items-center justify-center gap-2 rounded-lg border border-red-200 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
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
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#18181B] py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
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
        </div>
      )}
    </div>
  );
}
