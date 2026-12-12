import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../../../services/axios";
import {
  Search,
  Users,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  ArrowUpRight,
  Mail,
  X,
  UserCheck,
  LoaderCircle,
  Download,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const formatCandidate = (user) => {
  const profile = user.user_profile ?? user.userProfile ?? {};
  const skills = user.skills ?? [];
  const educations = user.educations ?? [];
  const experiences = user.experiences ?? [];
  const name = user.name || "Unnamed Candidate";

  return {
    id: user.id,
    name,
    title: profile.headline || "No professional headline",
    email: user.email || "",
    phone: profile.phone || "",
    location: profile.location || "Location not provided",
    experience: experiences.length
      ? `${experiences.length} role${experiences.length === 1 ? "" : "s"}`
      : "No experience added",
    education: educations[0]
      ? `${educations[0].degree || ""} ${educations[0].major || ""}`.trim() ||
        educations[0].institution
      : "Not provided",
    profilePhoto:
      user.profile_photo_url ||
      user.profile_image_url ||
      user.profile_photo ||
      user.photo_url ||
      user.avatar_url ||
      profile.profile_photo_url ||
      profile.profile_image_url ||
      profile.profile_photo ||
      profile.photo_url ||
      null,
    initials: name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    skills: skills.map((skill) => skill.name),
    skillRecords: skills,
    about: profile.bio || "No profile description provided.",
    educationRecords: educations,
    experienceRecords: experiences,
    certifications: user.certifications ?? [],
    resumes: user.resumes ?? [],
    joinedAt: user.created_at
      ? new Date(user.created_at).toLocaleDateString()
      : "Not provided",
  };
};

export default function Candidates({ companyId, companyName }) {
  const [search, setSearch] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [contactingCandidateId, setContactingCandidateId] = useState(null);
  const [contactFeedback, setContactFeedback] = useState(null);

  const [downloadingResumeId, setDownloadingResumeId] = useState(null);
  const [resumeDownloadError, setResumeDownloadError] = useState("");

  const profilePhotoUrls = useRef([]);

  // Load candidate profiles.
  useEffect(() => {
    let active = true;

    const fetchCandidates = async () => {
      try {
        const response = await api.get("/v1/company/candidates");
        const payload = response?.data?.data ?? response?.data ?? {};
        const candidateResults =
          payload?.candidateservice ??
          payload?.candidate_service ??
          payload?.candidates ??
          payload;

        const users = Array.isArray(candidateResults?.data)
          ? candidateResults.data
          : Array.isArray(candidateResults)
            ? candidateResults
            : [];

        const formattedCandidates = users.map(formatCandidate);
        const photoUrls = [];

        const candidatesWithPhotos = await Promise.all(
          formattedCandidates.map(async (candidate) => {
            try {
              const response = await api.get(
                `/v1/company/candidates/${candidate.id}/photo`,
                { responseType: "blob" },
              );

              // The shared Axios response interceptor returns the body itself,
              // so blob requests resolve to a Blob rather than an Axios response.
              const photoBlob = response instanceof Blob ? response : response?.data;

              if (
                !active ||
                !photoBlob ||
                !photoBlob.type?.startsWith("image/")
              ) {
                return candidate;
              }

              const photoUrl = URL.createObjectURL(photoBlob);
              photoUrls.push(photoUrl);

              return { ...candidate, profilePhoto: photoUrl };
            } catch {
              return candidate;
            }
          }),
        );

        if (active) {
          profilePhotoUrls.current = photoUrls;
          setCandidates(candidatesWithPhotos);
        } else {
          photoUrls.forEach(URL.revokeObjectURL);
        }
      } catch (error) {
        console.error(
          "Candidate API error:",
          error.response?.data || error.message,
        );

        if (active) {
          setLoadError(
            error.response?.data?.message ||
              "Unable to load candidate profiles.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchCandidates();

    return () => {
      active = false;
      profilePhotoUrls.current.forEach(URL.revokeObjectURL);
      profilePhotoUrls.current = [];
    };
  }, []);

  // Send the predefined recruitment email.
  const contactCandidate = async (candidate) => {
    if (!companyId) {
      setContactFeedback({
        type: "error",
        message: "The active company could not be identified.",
      });
      return;
    }

    if (contactingCandidateId !== null) {
      return;
    }

    setContactingCandidateId(candidate.id);
    setContactFeedback(null);

    try {
      const response = await api.post(
        `/v1/company/candidates/${candidate.id}/contact`,
        {
          company_id: Number(companyId),
        },
      );

      setContactFeedback({
        type: "success",
        message:
          response?.data?.message ||
          `Recruitment email queued for ${candidate.name}.`,
      });
    } catch (error) {
      console.error(
        "Contact candidate error:",
        error.response?.data || error.message,
      );

      setContactFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to send the recruitment email. Please try again.",
      });
    } finally {
      setContactingCandidateId(null);
    }
  };

  const filteredCandidates = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return candidates.filter((candidate) => {
      return (
        candidate.name.toLowerCase().includes(keyword) ||
        candidate.email.toLowerCase().includes(keyword) ||
        candidate.title.toLowerCase().includes(keyword) ||
        candidate.skills.some((skill) => skill.toLowerCase().includes(keyword))
      );
    });
  }, [candidates, search]);

  const clearFilters = () => {
    setSearch("");
  };

  // Download a candidate's resume.
  const downloadCandidateResume = async (candidate, resume) => {
    setDownloadingResumeId(resume.id);
    setResumeDownloadError("");

    try {
      const response = await api.get(
        `/v1/company/candidates/${candidate.id}/resumes/${resume.id}/download`,
        { responseType: "blob" },
      );

      const fileUrl = URL.createObjectURL(response.data);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = resume.file_name || "candidate-resume";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(fileUrl);
    } catch (error) {
      setResumeDownloadError(
        error.response?.data?.message ||
          "Unable to download this resume. Please try again.",
      );
    } finally {
      setDownloadingResumeId(null);
    }
  };

  const candidatesWithExperience = candidates.filter(
    (candidate) => candidate.experienceRecords.length > 0,
  ).length;

  const candidatesWithProfileDetails = candidates.filter(
    (candidate) =>
      candidate.educationRecords.length ||
      candidate.experienceRecords.length ||
      candidate.about !== "No profile description provided.",
  ).length;

  return (
    <div className="w-full max-w-[1600px] mx-auto space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-[#A1A1AA] mb-2">
          <span>Company</span>
          <span>/</span>
          <span className="text-[#71717A]">Candidates</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#202033]">
          Find Candidates
        </h1>

        <p className="text-sm text-[#71717A] mt-1">
          Discover and connect with professionals who match your hiring needs.
        </p>
      </div>

      {/* Contact Feedback */}
      {contactFeedback && (
        <div
          className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${
            contactFeedback.type === "success"
              ? "border-emerald-100 bg-emerald-50 text-emerald-700"
              : "border-red-100 bg-red-50 text-red-600"
          }`}
        >
          {contactFeedback.type === "success" ? (
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
          )}

          <p className="text-sm font-medium">{contactFeedback.message}</p>

          <button
            type="button"
            onClick={() => setContactFeedback(null)}
            className="ml-auto shrink-0 opacity-70 hover:opacity-100"
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Candidates"
          value={candidates.length}
          icon={Users}
          iconStyle="bg-indigo-50 text-[#4F46E5]"
          description="Active, verified job-seeker accounts"
        />

        <StatCard
          title="With Work Experience"
          value={candidatesWithExperience}
          icon={GraduationCap}
          iconStyle="bg-emerald-50 text-emerald-600"
          description="Profiles with work history"
        />

        <StatCard
          title="With Profile Details"
          value={candidatesWithProfileDetails}
          icon={UserCheck}
          iconStyle="bg-blue-50 text-blue-600"
          description="Education, experience, or summary provided"
        />
      </div>

      {/* Search */}
      <section className="bg-white border border-[#EAEAF2] rounded-2xl p-5">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
          <div>
            <h2 className="text-base font-semibold text-[#202033]">
              Candidate Directory
            </h2>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Search professionals by their qualifications.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidates..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#FAFAFC] border border-[#EAEAF2] rounded-xl text-sm text-[#202033] placeholder:text-[#A1A1AA] outline-none transition focus:bg-white focus:border-[#4F46E5] focus:ring-4 focus:ring-indigo-50"
            />
          </div>
        </div>
      </section>

      {/* Results Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#202033]">
            Candidate Profiles
          </h2>

          <p className="text-xs text-[#A1A1AA] mt-1">
            Showing{" "}
            <span className="font-semibold text-[#52525B]">
              {filteredCandidates.length}
            </span>{" "}
            of {candidates.length} candidates
          </p>
        </div>

        {search && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] transition"
          >
            <X size={14} />
            Clear filters
          </button>
        )}
      </div>

      {/* Candidate Cards */}
      {loading ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-[#EAEAF2] bg-white px-5 py-16 text-sm text-[#71717A]">
          <LoaderCircle size={20} className="animate-spin text-indigo-500" />
          Loading candidate profiles...
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-red-100 bg-white px-5 py-12 text-center">
          <p className="text-sm font-semibold text-red-600">
            Unable to load candidates
          </p>
          <p className="mt-2 text-sm text-[#71717A]">{loadError}</p>
        </div>
      ) : filteredCandidates.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredCandidates.map((candidate) => (
            <article
              key={candidate.id}
              className="group bg-white border border-[#EAEAF2] rounded-2xl p-5 transition-all duration-200 hover:border-indigo-200 hover:shadow-[0_8px_30px_rgba(79,70,229,0.06)]"
            >
              {/* Candidate Identity */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 shrink-0 overflow-hidden rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center font-bold text-sm">
                    {candidate.initials}

                    {candidate.profilePhoto && (
                      <img
                        src={candidate.profilePhoto}
                        alt={`${candidate.name}'s profile`}
                        onError={(event) => event.currentTarget.remove()}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#202033] truncate">
                      {candidate.name}
                    </h3>

                    <p className="text-sm text-[#71717A] mt-1 truncate">
                      {candidate.title}
                    </p>

                    <p className="text-xs text-[#A1A1AA] mt-1 truncate">
                      {candidate.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => contactCandidate(candidate)}
                  disabled={!companyId || contactingCandidateId !== null}
                  aria-label={`Contact ${candidate.name}`}
                  title="Contact candidate"
                  className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-[#EAEAF2] bg-white px-3 text-xs font-semibold text-[#52525B] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {contactingCandidateId === candidate.id ? (
                    <LoaderCircle size={15} className="animate-spin" />
                  ) : (
                    <Mail size={15} />
                  )}

                  {contactingCandidateId === candidate.id
                    ? "Sending..."
                    : "Contact"}
                </button>
              </div>

              {/* Candidate Details */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 text-xs text-[#71717A]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#A1A1AA]" />
                  {candidate.location}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <BriefcaseBusiness size={14} className="text-[#A1A1AA]" />
                  {candidate.experience}
                </span>
              </div>

              {/* Skills */}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {candidate.skills.slice(0, 5).map((skill, index) => (
                  <span
                    key={`${skill}-${index}`}
                    className="px-2.5 py-1.5 bg-[#F7F7FB] border border-[#EEEEF4] text-[#71717A] rounded-lg text-[11px] font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between gap-3 border-t border-[#F0F0F5] mt-5 pt-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#52525B]">
                    {candidate.education || "Education not provided"}
                  </p>
                  <p className="mt-1 text-[11px] text-[#A1A1AA]">Education</p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCandidate(candidate)}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-xs font-semibold hover:bg-[#4338CA] transition shrink-0"
                >
                  View Profile
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#EAEAF2] rounded-2xl py-16 px-5 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center mb-4">
            <Users size={25} />
          </div>

          <h3 className="text-base font-semibold text-[#202033]">
            No candidates found
          </h3>

          <p className="text-sm text-[#71717A] mt-1">
            Try adjusting your search criteria.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 px-4 py-2 rounded-lg bg-indigo-50 text-[#4F46E5] text-sm font-semibold hover:bg-indigo-100 transition"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Candidate Profile Modal */}
      {selectedCandidate && (
        <div
          className="fixed inset-0 z-50 bg-[#18181B]/40 backdrop-blur-[3px] flex items-center justify-center p-4"
          onClick={() => setSelectedCandidate(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="candidate-profile-title"
            className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#EEEEF4]">
              <div>
                <h2
                  id="candidate-profile-title"
                  className="text-lg font-bold text-[#202033]"
                >
                  Candidate Profile
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Professional background and qualifications
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                aria-label="Close profile"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#71717A] hover:bg-[#F4F4F8] transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto">
              {/* Profile Identity */}
              <div className="flex items-center gap-4 pb-6 border-b border-[#F0F0F5]">
                <div className="relative w-16 h-16 shrink-0 overflow-hidden rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center font-bold text-lg">
                  {selectedCandidate.initials}

                  {selectedCandidate.profilePhoto && (
                    <img
                      src={selectedCandidate.profilePhoto}
                      alt={`${selectedCandidate.name}'s profile`}
                      onError={(event) => event.currentTarget.remove()}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-[#202033]">
                    {selectedCandidate.name}
                  </h3>
                  <p className="text-sm text-[#71717A] mt-0.5">
                    {selectedCandidate.title}
                  </p>
                </div>
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <DetailItem
                  icon={Mail}
                  label="Email Address"
                  value={selectedCandidate.email}
                />

                <DetailItem
                  icon={Mail}
                  label="Phone"
                  value={selectedCandidate.phone || "Not provided"}
                />

                <DetailItem
                  icon={MapPin}
                  label="Location"
                  value={selectedCandidate.location}
                />

                <DetailItem
                  icon={BriefcaseBusiness}
                  label="Professional Headline"
                  value={selectedCandidate.title}
                />

                <DetailItem
                  icon={GraduationCap}
                  label="Member Since"
                  value={selectedCandidate.joinedAt}
                />
              </div>

              {/* About */}
              <div className="mt-7">
                <h4 className="text-xs font-bold tracking-wide text-[#52525B] mb-2">
                  ABOUT
                </h4>
                <p className="text-sm text-[#71717A] leading-6">
                  {selectedCandidate.about}
                </p>
              </div>

              {/* Skills */}
              <div className="mt-7">
                <h4 className="text-xs font-bold tracking-wide text-[#52525B] mb-3">
                  PROFESSIONAL SKILLS
                </h4>

                <div className="flex flex-wrap gap-2">
                  {selectedCandidate.skillRecords.length ? (
                    selectedCandidate.skillRecords.map((skill, index) => (
                      <span
                        key={skill.id || `${skill.name}-${index}`}
                        className="flex flex-col gap-1 rounded-lg border border-[#EEEEF4] bg-[#F7F7FB] px-3 py-2 text-xs font-medium text-[#52525B]"
                      >
                        <span>{skill.name}</span>

                        {(skill.category ||
                          skill.pivot?.proficiency_level_id) && (
                          <span className="text-[10px] font-normal text-[#92929D]">
                            {[
                              skill.category,
                              skill.pivot?.proficiency_level_id
                                ? `Proficiency level ${skill.pivot.proficiency_level_id}`
                                : "",
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        )}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-[#A1A1AA]">
                      No skills provided.
                    </p>
                  )}
                </div>
              </div>

              {/* Education */}
              <div className="mt-7">
                <h4 className="mb-3 text-xs font-bold tracking-wide text-[#52525B]">
                  EDUCATION
                </h4>

                {selectedCandidate.educationRecords.length ? (
                  <div className="space-y-3">
                    {selectedCandidate.educationRecords.map((item, index) => (
                      <div
                        key={item.id || `${item.institution}-${index}`}
                        className="rounded-xl border border-[#EEEEF4] bg-[#FAFAFC] p-4"
                      >
                        <p className="text-sm font-semibold text-[#27272A]">
                          {item.degree || "Education"}
                          {item.major ? ` · ${item.major}` : ""}
                        </p>

                        <p className="mt-1 text-sm text-[#71717A]">
                          {item.institution || "Institution not provided"}
                        </p>

                        <p className="mt-1 text-xs text-[#A1A1AA]">
                          {item.academic_year || item.start_year || ""}
                          {item.start_year && item.academic_year
                            ? ` · ${item.start_year}`
                            : ""}
                          {item.graduation_year
                            ? ` – ${item.graduation_year}`
                            : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#A1A1AA]">
                    No education details provided.
                  </p>
                )}
              </div>

              {/* Work Experience */}
              <div className="mt-7">
                <h4 className="mb-3 text-xs font-bold tracking-wide text-[#52525B]">
                  WORK EXPERIENCE
                </h4>

                {selectedCandidate.experienceRecords.length ? (
                  <div className="space-y-3">
                    {selectedCandidate.experienceRecords.map((item, index) => (
                      <div
                        key={item.id || `${item.company_name}-${index}`}
                        className="rounded-xl border border-[#EEEEF4] bg-[#FAFAFC] p-4"
                      >
                        <p className="text-sm font-semibold text-[#27272A]">
                          {item.job_title || "Position not provided"}
                        </p>

                        <p className="mt-1 text-sm text-[#71717A]">
                          {item.company_name || "Company not provided"}
                          {item.location ? ` · ${item.location}` : ""}
                        </p>

                        <p className="mt-1 text-xs text-[#A1A1AA]">
                          {item.start_date || ""}
                          {item.is_current
                            ? " – Present"
                            : item.end_date
                              ? ` – ${item.end_date}`
                              : ""}
                          {item.employment_type_id
                            ? ` · Employment type ${item.employment_type_id}`
                            : ""}
                        </p>

                        {item.description && (
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#71717A]">
                            {item.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#A1A1AA]">
                    No work experience provided.
                  </p>
                )}
              </div>

              {/* Resumes */}
              <div className="mt-7">
                <h4 className="mb-3 text-xs font-bold tracking-wide text-[#52525B]">
                  RESUMES
                </h4>

                {selectedCandidate.resumes.length ? (
                  <div className="space-y-2">
                    {selectedCandidate.resumes.map((resume) => (
                      <div
                        key={resume.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EEEEF4] bg-[#FAFAFC] p-4"
                      >
                        <span className="min-w-0 break-all text-sm font-medium text-[#52525B]">
                          {resume.file_name || "Resume"}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            downloadCandidateResume(selectedCandidate, resume)
                          }
                          disabled={downloadingResumeId === resume.id}
                          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
                        >
                          {downloadingResumeId === resume.id ? (
                            <LoaderCircle size={14} className="animate-spin" />
                          ) : (
                            <Download size={14} />
                          )}

                          {downloadingResumeId === resume.id
                            ? "Downloading..."
                            : "Download"}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-[#DCDCE5] bg-[#FAFAFC] px-4 py-5 text-sm text-[#858592]">
                    No resume has been uploaded to this profile.
                  </p>
                )}

                {resumeDownloadError && (
                  <p className="mt-2 text-xs text-red-600">
                    {resumeDownloadError}
                  </p>
                )}
              </div>

              {/* Certifications */}
              {selectedCandidate.certifications.length > 0 && (
                <div className="mt-7">
                  <h4 className="mb-3 text-xs font-bold tracking-wide text-[#52525B]">
                    CERTIFICATIONS
                  </h4>

                  <ul className="space-y-2 text-sm text-[#52525B]">
                    {selectedCandidate.certifications.map((item, index) => (
                      <li
                        key={item.id || index}
                        className="rounded-lg border border-[#EEEEF4] bg-[#FAFAFC] px-3 py-2"
                      >
                        {item.title || item.name || "Certification"}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Contact Candidate */}
              <button
                type="button"
                onClick={() => contactCandidate(selectedCandidate)}
                disabled={!companyId || contactingCandidateId !== null}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4F46E5] py-3 text-sm font-semibold text-white transition hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {contactingCandidateId === selectedCandidate.id ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Mail size={16} />
                )}

                {contactingCandidateId === selectedCandidate.id
                  ? "Sending recruitment email..."
                  : "Contact candidate"}
              </button>

              {companyName && (
                <p className="mt-2 text-center text-xs text-[#A1A1AA]">
                  Contacting on behalf of {companyName}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable statistic card
function StatCard({ title, value, icon: Icon, iconStyle, description }) {
  return (
    <div className="bg-white border border-[#EAEAF2] rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#71717A]">{title}</p>
          <h3 className="text-2xl font-bold tracking-tight text-[#202033] mt-3">
            {value}
          </h3>
        </div>

        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconStyle}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <p className="text-xs text-[#A1A1AA] mt-3">{description}</p>
    </div>
  );
}

// Reusable profile detail
function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 min-w-0">
      <div className="w-9 h-9 shrink-0 rounded-lg bg-[#F7F7FB] text-[#71717A] flex items-center justify-center">
        <Icon size={16} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] text-[#A1A1AA]">{label}</p>
        <p className="text-sm font-medium text-[#202033] mt-1 break-words">
          {value}
        </p>
      </div>
    </div>
  );
}
