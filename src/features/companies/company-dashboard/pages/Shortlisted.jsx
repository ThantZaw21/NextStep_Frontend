import { useEffect, useMemo, useRef, useState } from "react";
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

  return new Date(date).toLocaleDateString("en-US", {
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
  const [candidates, setCandidates] = useState([]);
  const [search, setSearch] = useState("");
  const [positionFilter, setPositionFilter] = useState("All");
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const profilePhotoUrls = useRef([]);

  // Fetch shortlisted applicants from Laravel.

  // Fetch shortlisted applicants from Laravel.
  const fetchShortlistedApplicants = async () => {
    try {
      profilePhotoUrls.current.forEach(URL.revokeObjectURL);
      profilePhotoUrls.current = [];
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

      console.log("Shortlisted API payload:", payload);
      console.log("Applications:", applications);

      const mappedCandidates = applications.map(mapApplicant);

      const candidatesWithPhotos = await Promise.all(
        mappedCandidates.map(async (candidate) => {
          try {
            const photoResponse =
              await applicationService.getCompanyApplicantPhoto(candidate.id);
            const photoBlob =
              photoResponse instanceof Blob ? photoResponse : photoResponse?.data;

            if (!photoBlob?.type?.startsWith("image/")) {
              return candidate;
            }

            const profilePhoto = URL.createObjectURL(photoBlob);
            profilePhotoUrls.current.push(profilePhoto);

            return { ...candidate, profilePhoto };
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
  };

  // Fetch applicants when the page loads.
  useEffect(() => {
    fetchShortlistedApplicants();

    return () => {
      profilePhotoUrls.current.forEach(URL.revokeObjectURL);
      profilePhotoUrls.current = [];
    };
  }, []);

  // Generate position filters from actual API data.
  const positions = useMemo(() => {
    return [
      "All",
      ...new Set(candidates.map((candidate) => candidate.position)),
    ];
  }, [candidates]);

  // Search and filter candidates.
  const filteredCandidates = useMemo(() => {
    return candidates.filter((candidate) => {
      const keyword = search.toLowerCase().trim();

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

  // Remove action will be connected to the backend later.
  const removeCandidate = (id) => {
    alert("Remove from shortlist will be connected to the backend next.");
  };

  // Interview action will be connected to the interview workflow later.
  const moveToInterview = (candidate) => {
    alert(`${candidate.name} will be moved to the interview workflow.`);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div className="max-w-[1500px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
              <span>Company</span>
              <span>/</span>
              <span className="text-zinc-600">Shortlisted</span>
            </div>

            <h1 className="text-2xl font-bold text-[#18181B]">
              Shortlisted Candidates
            </h1>

            <p className="text-sm text-zinc-500 mt-1">
              Manage candidates selected for further consideration.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <BookmarkCheck size={18} className="text-[#2563EB]" />
            Your selected candidates
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-zinc-500 font-medium">
                Total Shortlisted
              </p>
              <BookmarkCheck size={19} className="text-[#2563EB]" />
            </div>
            <h2 className="text-2xl font-bold text-[#18181B]">
              {candidates.length}
            </h2>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-zinc-500 font-medium">Job Positions</p>
              <BriefcaseBusiness size={19} className="text-zinc-500" />
            </div>
            <h2 className="text-2xl font-bold text-[#18181B]">
              {totalPositions}
            </h2>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <div className="flex justify-between items-center mb-4">
              <p className="text-sm text-zinc-500 font-medium">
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
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          {/* Toolbar */}
          <div className="p-5 md:p-6 border-b border-zinc-100">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#18181B]">
                  Candidate List
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  Review and manage your shortlisted candidates.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search candidates..."
                    className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="relative">
                  <SlidersHorizontal
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />

                  <select
                    value={positionFilter}
                    onChange={(e) => setPositionFilter(e.target.value)}
                    className="appearance-none w-full sm:w-52 pl-9 pr-8 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-600 outline-none cursor-pointer"
                  >
                    {positions.map((position) => (
                      <option key={position} value={position}>
                        {position === "All" ? "All Positions" : position}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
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
                className="mx-auto text-[#2563EB] animate-spin mb-3"
              />
              <p className="text-sm text-zinc-500">
                Loading shortlisted candidates...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="py-16 text-center">
              <AlertCircle size={30} className="mx-auto text-red-400 mb-3" />
              <h3 className="font-semibold text-[#18181B]">
                Unable to load candidates
              </h3>
              <p className="text-sm text-zinc-500 mt-1">{error}</p>
              <button
                type="button"
                onClick={fetchShortlistedApplicants}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#18181B] text-white rounded-lg text-sm font-semibold"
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
                    className="p-5 md:p-6 hover:bg-zinc-50/70 transition"
                  >
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
                      {/* Profile */}
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-12 h-12 shrink-0 overflow-hidden rounded-full bg-zinc-100 text-[#18181B] flex items-center justify-center font-bold text-sm">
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

                          <p className="text-sm text-zinc-500 mt-1">
                            {candidate.position}
                          </p>

                          <div className="flex flex-wrap gap-3 mt-2 text-xs text-zinc-400">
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
                        <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wide mb-2">
                          Key Skills
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {candidate.skills.slice(0, 4).map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-md text-xs"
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
                        <div className="w-9 h-9 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-500">
                          <CalendarDays size={16} />
                        </div>

                        <div>
                          <p className="text-[11px] text-zinc-400">
                            Applied on
                          </p>
                          <p className="text-sm font-medium text-[#18181B] mt-0.5">
                            {formatDate(candidate.shortlistedAt)}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedCandidate(candidate)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-200 text-zinc-600 text-xs font-semibold hover:bg-zinc-100 transition"
                        >
                          <Eye size={15} />
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() => moveToInterview(candidate)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#18181B] text-white text-xs font-semibold hover:bg-zinc-800 transition"
                        >
                          <CalendarPlus size={15} />
                          Interview
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-16 text-center">
                  <BookmarkCheck
                    size={30}
                    className="mx-auto text-zinc-300 mb-3"
                  />

                  <h3 className="font-semibold text-[#18181B]">
                    No shortlisted candidates found
                  </h3>

                  <p className="text-sm text-zinc-500 mt-1">
                    Try changing your search or position filter.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setPositionFilter("All");
                    }}
                    className="mt-3 text-sm text-[#2563EB] font-semibold"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          {!loading && !error && (
            <div className="px-5 md:px-6 py-4 border-t border-zinc-100">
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
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedCandidate(null)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg text-[#18181B]">
                  Candidate Profile
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  Shortlisted candidate information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 overflow-hidden rounded-full bg-zinc-100 text-[#18181B] flex items-center justify-center font-bold">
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

              <div className="mt-6">
                <p className="text-xs font-semibold text-zinc-500 mb-2">
                  PROFESSIONAL SUMMARY
                </p>

                <p className="text-sm text-zinc-600 leading-6 bg-zinc-50 p-4 rounded-xl">
                  {selectedCandidate.summary}
                </p>
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold text-zinc-500 mb-3">
                  SKILLS
                </p>

                <div className="flex flex-wrap gap-2">
                  {selectedCandidate.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 bg-zinc-100 text-zinc-600 rounded-lg text-xs"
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
                  <p className="text-xs font-semibold text-zinc-500 mb-3">
                    EDUCATION
                  </p>

                  <div className="space-y-3">
                    {selectedCandidate.educations.map((item, index) => (
                      <div key={index} className="p-3 bg-zinc-50 rounded-lg">
                        <p className="font-medium text-sm text-[#18181B]">
                          {item.degree || "Degree not specified"}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                          {[item.major, item.institution]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                        <p className="text-xs text-zinc-400 mt-1">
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
                  <p className="text-xs font-semibold text-zinc-500 mb-3">
                    WORK EXPERIENCE
                  </p>

                  <div className="space-y-3">
                    {selectedCandidate.experiences.map((item, index) => (
                      <div key={index} className="p-3 bg-zinc-50 rounded-lg">
                        <p className="font-medium text-sm text-[#18181B]">
                          {item.job_title}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                          {item.company_name}
                        </p>
                        {item.description && (
                          <p className="text-xs text-zinc-500 mt-2 leading-5">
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
                <div className="mt-6 p-4 bg-zinc-50 rounded-xl">
                  <p className="text-xs font-semibold text-zinc-500 mb-2">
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
                  <p className="text-xs font-semibold text-zinc-500 mb-2">
                    COVER LETTER
                  </p>
                  <p className="text-sm text-zinc-600 leading-6 bg-zinc-50 p-4 rounded-xl whitespace-pre-wrap">
                    {selectedCandidate.coverLetter}
                  </p>
                </div>
              )}

              <div className="mt-6 p-4 bg-blue-50/70 rounded-xl">
                <p className="text-xs text-blue-600 font-medium">Applied on</p>
                <p className="text-sm font-semibold text-[#18181B] mt-1">
                  {formatDate(selectedCandidate.shortlistedAt)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => removeCandidate(selectedCandidate.id)}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition"
                >
                  <Trash2 size={15} />
                  Remove
                </button>

                <button
                  type="button"
                  onClick={() => moveToInterview(selectedCandidate)}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#18181B] text-white text-sm font-semibold hover:bg-zinc-800 transition"
                >
                  <CalendarPlus size={15} />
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
