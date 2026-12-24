import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../../../services/axios";
import Toast from "../../../../components/common/Toast";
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
  AlertCircle,
  Building2,
  CalendarDays,
  FileText,
  Award,
  UserRound,
  Sparkles,
  ChevronRight,
  Phone,
  RefreshCw,
} from "lucide-react";

const formatCandidate = (user) => {
  const profile = user.user_profile ?? user.userProfile ?? {};
  const skills = user.skills ?? [];
  const educations = user.educations ?? [];
  const experiences = user.experiences ?? [];
  const resumeData = user.resumes ?? user.profile?.resumes ?? [];
  const resumes = Array.isArray(resumeData)
    ? resumeData
    : Array.isArray(resumeData.data)
      ? resumeData.data
      : [];
  const certificationData = user.certifications ?? user.profile?.certifications ?? [];
  const certifications = Array.isArray(certificationData)
    ? certificationData
    : Array.isArray(certificationData.data)
      ? certificationData.data
      : [];
  const name = user.name || "Unnamed Candidate";

  return {
    id: user.id,
    name,
    title: profile.headline || "No professional headline",
    email: user.email || "",
    phone: profile.phone || "",
    location: profile.location || "Location not provided",
    careerStatus:
      profile.career_status?.label ||
      profile.career_status?.value ||
      profile.careerStatus?.label ||
      profile.careerStatus?.value ||
      "Not provided",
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
    certifications,
    resumes,
    joinedAt: user.created_at
      ? new Date(user.created_at).toLocaleDateString()
      : "Not provided",
  };
};

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-[#E4E4E7] bg-white p-5 transition-all duration-200 hover:border-[#D4D4D8] hover:shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-[#71717A]">{title}</p>
          <h3 className="mt-2 text-[27px] font-bold tracking-tight text-[#18181B]">
            {value}
          </h3>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#52525B]">
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <p className="mt-3 text-[11px] text-[#A1A1AA]">{description}</p>
    </div>
  );
}

function CandidateAvatar({ candidate, size = "normal" }) {
  const dimensions =
    size === "large"
      ? "h-[76px] w-[76px] rounded-2xl text-xl"
      : "h-12 w-12 rounded-xl text-sm";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-[#F4F4F5] font-bold text-[#52525B] ${dimensions}`}
    >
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
  );
}

function InfoChip({ icon: Icon, value }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-lg bg-[#FAFAFA] px-3 py-2.5">
      <Icon size={14} className="shrink-0 text-[#A1A1AA]" />
      <span className="truncate text-xs text-[#71717A]">{value}</span>
    </div>
  );
}

function CandidateCard({
  candidate,
  contacting,
  contactDisabled,
  onContact,
  onView,
}) {
  return (
    <article className="group flex min-w-0 flex-col rounded-xl border border-[#E4E4E7] bg-white p-5 transition duration-200 hover:border-[#D4D4D8] hover:shadow-sm sm:p-6">
      {/* Candidate identity */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <CandidateAvatar candidate={candidate} />

          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-bold text-[#18181B]">
              {candidate.name}
            </h3>

            <p className="mt-1 line-clamp-1 text-xs text-[#52525B]">
              {candidate.title}
            </p>

            <p className="mt-1 truncate text-[11px] text-[#A1A1AA]">
              {candidate.email || "Email not provided"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onContact}
          disabled={contactDisabled}
          aria-label={`Contact ${candidate.name}`}
          title="Contact candidate"
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3 text-[11px] font-semibold text-[#52525B] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {contacting ? (
            <LoaderCircle size={14} className="animate-spin" />
          ) : (
            <Mail size={14} />
          )}
          <span className="hidden sm:inline">
            {contacting ? "Sending..." : "Contact"}
          </span>
        </button>
      </div>

      {/* Candidate information */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <InfoChip icon={MapPin} value={candidate.location} />
        <InfoChip icon={BriefcaseBusiness} value={candidate.experience} />
      </div>

      {/* Skills */}
      <div className="mt-5">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[#A1A1AA]">
          Skills & Expertise
        </p>

        {candidate.skills.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {candidate.skills.slice(0, 5).map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[10px] font-medium text-[#52525B]"
              >
                {skill}
              </span>
            ))}

            {candidate.skills.length > 5 && (
              <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1.5 text-[10px] font-semibold text-[#71717A]">
                +{candidate.skills.length - 5} more
              </span>
            )}
          </div>
        ) : (
          <p className="text-xs text-[#A1A1AA]">No skills added</p>
        )}
      </div>

      {/* Education and profile action */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E4E4E7] pt-4">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[#71717A]">
            <GraduationCap size={14} />
            <span className="text-[10px] font-semibold uppercase tracking-wide">
              Education
            </span>
          </div>

          <p className="mt-1 truncate text-xs font-semibold text-[#27272A]">
            {candidate.education || "Education not provided"}
          </p>
        </div>

        <button
          type="button"
          onClick={onView}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#1936B8] px-3.5 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#142A8F]"
        >
          View Profile
          <ArrowUpRight size={13} />
        </button>
      </div>
    </article>
  );
}

function ProfileSection({ title, subtitle, icon: Icon, children }) {
  return (
    <section className="mt-7">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
          <Icon size={17} />
        </div>

        <div>
          <h4 className="text-sm font-bold text-[#18181B]">{title}</h4>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">{subtitle}</p>
        </div>
      </div>

      {children}
    </section>
  );
}

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-lg border border-[#E4E4E7] bg-white p-3.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#71717A]">
        <Icon size={16} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-medium text-[#A1A1AA]">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-[#27272A]">
          {value}
        </p>
      </div>
    </div>
  );
}

function EmptySection({ text }) {
  return (
    <div className="rounded-lg border border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-4 py-5 text-center">
      <p className="text-xs text-[#A1A1AA]">{text}</p>
    </div>
  );
}

function CandidateSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 shrink-0 rounded-xl bg-[#F4F4F5]" />

        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-4 w-32 rounded bg-[#F4F4F5]" />
          <div className="h-3 w-24 rounded bg-[#F4F4F5]" />
          <div className="h-3 w-40 rounded bg-[#F4F4F5]" />
        </div>

        <div className="h-8 w-20 rounded-lg bg-[#F4F4F5]" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <div className="h-9 rounded-lg bg-[#F4F4F5]" />
        <div className="h-9 rounded-lg bg-[#F4F4F5]" />
      </div>

      <div className="mt-5 flex gap-2">
        <div className="h-7 w-16 rounded-md bg-[#F4F4F5]" />
        <div className="h-7 w-20 rounded-md bg-[#F4F4F5]" />
        <div className="h-7 w-14 rounded-md bg-[#F4F4F5]" />
      </div>

      <div className="mt-5 border-t border-[#F4F4F5] pt-4">
        <div className="h-9 rounded-lg bg-[#F4F4F5]" />
      </div>
    </div>
  );
}

export default function Candidates({ companyId, companyName }) {
  const [search, setSearch] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [contactingCandidateId, setContactingCandidateId] = useState(null);
  const [toast, setToast] = useState(null);
  const [downloadingResumeId, setDownloadingResumeId] = useState(null);
  const [resumeDownloadError, setResumeDownloadError] = useState("");
  const [downloadingCertificationId, setDownloadingCertificationId] =
    useState(null);
  const [certificationDownloadError, setCertificationDownloadError] =
    useState("");

  const profilePhotoUrls = useRef([]);

  // Automatically dismiss toast after 3 seconds.
  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [toast]);

  // Load candidate profiles.
  useEffect(() => {
    let active = true;

    const fetchCandidates = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const response = await api.get("/v1/company/candidates", {
          headers: {
            "Cache-Control": "no-cache",
          },
        });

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
              const photoResponse = await api.get(
                `/v1/company/candidates/${candidate.id}/photo`,
                { responseType: "blob" },
              );

              const photoBlob =
                photoResponse instanceof Blob
                  ? photoResponse
                  : photoResponse?.data;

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
          profilePhotoUrls.current.forEach((url) => URL.revokeObjectURL(url));

          profilePhotoUrls.current = photoUrls;

          setCandidates(candidatesWithPhotos);

          // Update an already-open candidate profile.
          setSelectedCandidate((current) =>
            current
              ? (candidatesWithPhotos.find(
                  (candidate) => candidate.id === current.id,
                ) ?? null)
              : null,
          );
        } else {
          photoUrls.forEach((url) => URL.revokeObjectURL(url));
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

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchCandidates();
      }
    };

    fetchCandidates();

    window.addEventListener("focus", fetchCandidates);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      active = false;

      window.removeEventListener("focus", fetchCandidates);
      document.removeEventListener("visibilitychange", handleVisibilityChange);

      profilePhotoUrls.current.forEach((url) => URL.revokeObjectURL(url));
      profilePhotoUrls.current = [];
    };
  }, []);

  // Send the predefined recruitment email.
  const contactCandidate = async (candidate) => {
    if (!companyId) {
      setToast({
        type: "error",
        message: "The active company could not be identified.",
      });
      return;
    }

    if (contactingCandidateId !== null) return;

    setContactingCandidateId(candidate.id);
    setToast(null);

    try {
      const response = await api.post(
        `/v1/company/candidates/${candidate.id}/contact`,
        {
          company_id: Number(companyId),
        },
      );

      setToast({
        type: "success",
        message:
          response?.data?.message ||
          `Recruitment email sent to ${candidate.name}.`,
      });
    } catch (error) {
      console.error(
        "Contact candidate error:",
        error.response?.data || error.message,
      );

      setToast({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to send the recruitment email. Please try again.",
      });
    } finally {
      setContactingCandidateId(null);
    }
  };

  // Search candidate profiles.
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

  const clearSearch = () => setSearch("");

  // Download a candidate's resume.
  const downloadCandidateResume = async (candidate, resume) => {
    setDownloadingResumeId(resume.id);
    setResumeDownloadError("");

    try {
      const response = await api.get(
        `/v1/company/candidates/${candidate.id}/resumes/${resume.id}/download`,
        { responseType: "blob" },
      );

      const fileBlob = response instanceof Blob ? response : response?.data;

      if (!(fileBlob instanceof Blob)) {
        throw new Error("The resume file could not be retrieved.");
      }

      const fileUrl = URL.createObjectURL(fileBlob);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = resume.file_name || "candidate-resume";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
    } catch (error) {
      setResumeDownloadError(
        error.response?.data?.message ||
          error.message ||
          "Unable to download this resume. Please try again.",
      );
    } finally {
      setDownloadingResumeId(null);
    }
  };

  const downloadCandidateCertification = async (candidate, certification) => {
    setDownloadingCertificationId(certification.id);
    setCertificationDownloadError("");

    try {
      const response = await api.get(
        `/v1/company/candidates/${candidate.id}/certifications/${certification.id}/download`,
        { responseType: "blob" },
      );

      const fileBlob = response instanceof Blob ? response : response?.data;

      if (!(fileBlob instanceof Blob)) {
        throw new Error("The certificate file could not be retrieved.");
      }

      const fileUrl = URL.createObjectURL(fileBlob);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download =
        certification.file_name ||
        `${certification.title || "certificate"}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
    } catch (error) {
      setCertificationDownloadError(
        error.response?.data?.message ||
          error.message ||
          "Unable to download this certificate. Please try again.",
      );
    } finally {
      setDownloadingCertificationId(null);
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
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-8">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Page header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-[#A1A1AA]">
            <span>Workspace</span>
            <ChevronRight size={13} className="text-[#D4D4D8]" />
            <span className="text-[#52525B]">Candidates</span>
          </div>

          <h1 className="text-[25px] font-bold tracking-tight text-[#18181B] sm:text-[28px]">
            Explore Candidates
          </h1>
        </div>

        <button
          type="button"
          onClick={() => window.location.reload()}
          disabled={loading}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-xs font-semibold text-[#3F3F46] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </header>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Candidates"
          value={candidates.length}
          icon={Users}
          description="Available candidate profiles"
        />

        <StatCard
          title="With Work Experience"
          value={candidatesWithExperience}
          icon={BriefcaseBusiness}
          description="Profiles with work history"
        />

        <StatCard
          title="With Profile Details"
          value={candidatesWithProfileDetails}
          icon={UserCheck}
          description="Profiles with additional information"
        />
      </section>

      {/* Candidate directory */}
      <section className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
        <div className="border-b border-[#E4E4E7] px-5 py-5 sm:px-6">
          <div className="mb-5">
            <div className="flex items-center gap-2">
              <h2 className="text-[14px] font-bold text-[#18181B]">
                Candidate Directory
              </h2>

              <span className="rounded-md bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-semibold text-[#52525B]">
                {candidates.length}
              </span>
            </div>

            <p className="mt-1 text-[11px] text-[#71717A]">
              Browse professional profiles and discover suitable candidates.
            </p>
          </div>

          <div className="relative w-full sm:max-w-[420px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, headline, or skills..."
              className="h-10 w-full rounded-lg border border-[#E4E4E7] bg-white pl-9 pr-9 text-[12px] text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/5"
            />

            {search && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] transition hover:text-[#18181B]"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Result count */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] bg-[#FAFAFA] px-5 py-3 sm:px-6">
          <p className="text-[11px] text-[#71717A]">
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

          {search && (
            <button
              type="button"
              onClick={clearSearch}
              className="text-[11px] font-semibold text-[#1936B8] transition hover:text-[#142A8F]"
            >
              Clear search
            </button>
          )}
        </div>
      </section>

      {/* Candidate results */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <CandidateSkeleton key={item} />
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-red-200 bg-white px-5 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertCircle size={21} />
          </div>

          <h3 className="mt-4 text-[13px] font-bold text-[#18181B]">
            Unable to load candidates
          </h3>

          <p className="mt-1.5 text-xs text-[#71717A]">{loadError}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-[#1936B8] px-4 text-xs font-semibold text-white transition hover:bg-[#142A8F]"
          >
            <RefreshCw size={13} />
            Try again
          </button>
        </div>
      ) : filteredCandidates.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filteredCandidates.map((candidate) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              contacting={contactingCandidateId === candidate.id}
              contactDisabled={!companyId || contactingCandidateId !== null}
              onContact={() => contactCandidate(candidate)}
              onView={() => {
                setResumeDownloadError("");
                setSelectedCandidate(candidate);
              }}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-[#E4E4E7] bg-white px-5 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#71717A]">
            <Users size={21} />
          </div>

          <h3 className="mt-4 text-[13px] font-bold text-[#18181B]">
            No candidates found
          </h3>

          <p className="mx-auto mt-1.5 max-w-sm text-[11px] leading-5 text-[#71717A]">
            {search
              ? "We couldn't find any candidates matching your search. Try another name, email, or skill."
              : "There are currently no candidate profiles available."}
          </p>

          {search && (
            <button
              type="button"
              onClick={clearSearch}
              className="mt-4 text-[11px] font-semibold text-[#1936B8] transition hover:text-[#142A8F]"
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {/* Candidate profile modal */}
      {selectedCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/50 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => setSelectedCandidate(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="candidate-profile-title"
            className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/20 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-4 sm:px-7">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1936B8] text-white">
                    <UserRound size={16} />
                  </div>

                  <h2
                    id="candidate-profile-title"
                    className="text-base font-bold text-[#18181B]"
                  >
                    Candidate Profile
                  </h2>
                </div>

                <p className="mt-1 text-xs text-[#71717A]">
                  Professional background and qualifications
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                aria-label="Close profile"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] text-[#71717A] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal body */}
            <div className="overflow-y-auto p-5 sm:p-7">
              {/* Profile hero */}
              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <CandidateAvatar
                      candidate={selectedCandidate}
                      size="large"
                    />

                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-[#18181B] sm:text-xl">
                        {selectedCandidate.name}
                      </h3>

                      <p className="mt-1 text-sm text-[#52525B]">
                        {selectedCandidate.title}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#71717A]">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail size={13} />
                          {selectedCandidate.email || "Email not provided"}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} />
                          {selectedCandidate.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[11px] font-medium text-[#52525B]">
                    <CalendarDays size={13} className="text-[#71717A]" />
                    Joined {selectedCandidate.joinedAt}
                  </div>
                </div>
              </div>

              {/* Personal information */}
              <ProfileSection
                title="Personal Information"
                subtitle="Contact details and professional information."
                icon={UserRound}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <DetailItem
                    icon={Mail}
                    label="Email Address"
                    value={selectedCandidate.email || "Not provided"}
                  />

                  <DetailItem
                    icon={Phone}
                    label="Phone Number"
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
                    icon={BriefcaseBusiness}
                    label="Career Status"
                    value={selectedCandidate.careerStatus}
                  />

                  <DetailItem
                    icon={CalendarDays}
                    label="Member Since"
                    value={selectedCandidate.joinedAt}
                  />
                </div>
              </ProfileSection>

              {/* About */}
              <ProfileSection
                title="About"
                subtitle="Candidate introduction and profile summary."
                icon={FileText}
              >
                <p className="whitespace-pre-wrap text-sm leading-7 text-[#52525B]">
                  {selectedCandidate.about}
                </p>
              </ProfileSection>

              {/* Skills */}
              <ProfileSection
                title="Professional Skills"
                subtitle="Skills listed in the candidate's profile."
                icon={Sparkles}
              >
                {selectedCandidate.skillRecords.length ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.skillRecords.map((skill, index) => (
                      <div
                        key={skill.id || `${skill.name}-${index}`}
                        className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2"
                      >
                        <p className="text-xs font-semibold text-[#27272A]">
                          {skill.name}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptySection text="No skills provided." />
                )}
              </ProfileSection>

              {/* Education */}
              <ProfileSection
                title="Education"
                subtitle="Academic background and qualifications."
                icon={GraduationCap}
              >
                {selectedCandidate.educationRecords.length ? (
                  <div className="space-y-3">
                    {selectedCandidate.educationRecords.map((item, index) => (
                      <div
                        key={item.id || `${item.institution}-${index}`}
                        className="rounded-lg border border-[#E4E4E7] bg-white p-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
                            <GraduationCap size={17} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#27272A]">
                              {item.degree || "Education"}
                              {item.major ? ` · ${item.major}` : ""}
                            </p>

                            <p className="mt-1 text-sm text-[#52525B]">
                              {item.institution || "Institution not provided"}
                            </p>

                            <p className="mt-2 text-xs text-[#A1A1AA]">
                              {item.academic_year || item.start_year || ""}
                              {item.start_year && item.academic_year
                                ? ` · ${item.start_year}`
                                : ""}
                              {item.graduation_year
                                ? ` – ${item.graduation_year}`
                                : ""}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptySection text="No education details provided." />
                )}
              </ProfileSection>

              {/* Work experience */}
              <ProfileSection
                title="Work Experience"
                subtitle="Previous professional roles and employment history."
                icon={BriefcaseBusiness}
              >
                {selectedCandidate.experienceRecords.length ? (
                  <div className="space-y-3">
                    {selectedCandidate.experienceRecords.map((item, index) => (
                      <div
                        key={item.id || `${item.company_name}-${index}`}
                        className="rounded-lg border border-[#E4E4E7] bg-white p-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
                            <Building2 size={17} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#27272A]">
                              {item.job_title || "Position not provided"}
                            </p>

                            <p className="mt-1 text-sm text-[#52525B]">
                              {item.company_name || "Company not provided"}
                              {item.location ? ` · ${item.location}` : ""}
                            </p>

                            <p className="mt-2 text-xs text-[#A1A1AA]">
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
                              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#71717A]">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptySection text="No work experience provided." />
                )}
              </ProfileSection>

              {/* Resumes */}
              <ProfileSection
                title="Resumes"
                subtitle="Documents uploaded by the candidate."
                icon={FileText}
              >
                {selectedCandidate.resumes.length ? (
                  <div className="space-y-2">
                    {selectedCandidate.resumes.map((resume) => (
                      <div
                        key={resume.id}
                        className="flex flex-col gap-3 rounded-lg border border-[#E4E4E7] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
                            <FileText size={18} />
                          </div>

                          <div className="min-w-0">
                            <p className="break-all text-sm font-semibold text-[#27272A]">
                              {resume.name || resume.file_name || "Resume"}
                            </p>
                            <p className="mt-1 text-xs text-[#A1A1AA]">
                              Candidate resume
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            downloadCandidateResume(selectedCandidate, resume)
                          }
                          disabled={downloadingResumeId === resume.id}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#27272A] transition hover:bg-[#F4F4F5] disabled:cursor-wait disabled:opacity-60"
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
                  <EmptySection text="No resume has been uploaded to this profile." />
                )}

                {resumeDownloadError && (
                  <p className="mt-3 flex items-center gap-2 text-xs text-red-600">
                    <AlertCircle size={14} />
                    {resumeDownloadError}
                  </p>
                )}
              </ProfileSection>

              {/* Certifications */}
              <ProfileSection
                title="Certifications"
                subtitle="Professional certificates and achievements."
                icon={Award}
              >
                {selectedCandidate.certifications.length > 0 ? (
                  <div className="space-y-2">
                    {selectedCandidate.certifications.map((item, index) => (
                      <div
                        key={item.id || index}
                        className="flex flex-col gap-3 rounded-lg border border-[#E4E4E7] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
                            <Award size={18} />
                          </div>

                          <div className="min-w-0">
                            <p className="break-all text-sm font-semibold text-[#27272A]">
                              {item.title || item.name || "Certification"}
                            </p>
                            <p className="mt-1 text-xs text-[#A1A1AA]">
                              {item.file_name || "Certificate"}
                            </p>
                          </div>
                        </div>

                        {item.has_file || item.file_name ? (
                          <button
                            type="button"
                            onClick={() =>
                              downloadCandidateCertification(
                                selectedCandidate,
                                item,
                              )
                            }
                            disabled={
                              downloadingCertificationId === item.id
                            }
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#27272A] transition hover:bg-[#F4F4F5] disabled:cursor-wait disabled:opacity-60"
                          >
                            {downloadingCertificationId === item.id ? (
                              <LoaderCircle
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Download size={14} />
                            )}
                            {downloadingCertificationId === item.id
                              ? "Downloading..."
                              : "Download"}
                          </button>
                        ) : (
                          <span className="text-xs text-[#A1A1AA]">
                            No certificate file attached
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptySection text="No certifications have been added to this profile." />
                )}

                {certificationDownloadError && (
                  <p className="mt-3 flex items-center gap-2 text-xs text-red-600">
                    <AlertCircle size={14} />
                    {certificationDownloadError}
                  </p>
                )}
              </ProfileSection>

              {/* Contact action */}
              <div className="mt-7 rounded-xl bg-[#1936B8] p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      Interested in this candidate?
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-white/60">
                      Send a recruitment email to start a conversation.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => contactCandidate(selectedCandidate)}
                    disabled={!companyId || contactingCandidateId !== null}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-xs font-bold text-[#18181B] transition hover:bg-[#E4E4E7] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {contactingCandidateId === selectedCandidate.id ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Mail size={15} />
                    )}

                    {contactingCandidateId === selectedCandidate.id
                      ? "Sending email..."
                      : "Contact candidate"}
                  </button>
                </div>

                {companyName && (
                  <p className="mt-3 text-[11px] text-white/50">
                    Contacting on behalf of {companyName}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
