import { useState, useEffect } from "react";
import profileService from "../../../../services/api/ProfileService";

import {
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  Code,
  Award,
  FileText,
  Plus,
  Trash2,
  Upload,
  Pencil,
  Save,
  Target,
  Download,
  X,
} from "lucide-react";

// ============================================================
// 1. SHARED STYLES
// ============================================================

const inputClass =
  "w-full rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 text-sm text-[#18181B] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-orange-100";

const labelClass = "mb-2 block text-sm font-medium text-[#3F3F46]";

// ============================================================
// 2. REUSABLE UI COMPONENTS
// ============================================================

function Section({ title, subtitle, icon: Icon, children, action }) {
  return (
    <section className="rounded-[22px] border border-[#E4E4E7] bg-white p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-orange-50 p-3">
            <Icon size={20} className="text-[#F97316]" />
          </div>

          <div>
            <h2 className="font-semibold text-[#18181B]">{title}</h2>
            <p className="mt-1 text-xs text-[#71717A]">{subtitle}</p>
          </div>
        </div>

        {action}
      </div>

      {children}
    </section>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-[#71717A]">{label}</p>
      <p className="break-words text-sm font-medium text-[#18181B]">
        {value || "Not added yet"}
      </p>
    </div>
  );
}

function AddButton({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border border-orange-200 px-4 py-2 text-sm font-medium text-[#F97316] transition hover:bg-orange-50"
    >
      <Plus size={16} />
      {children}
    </button>
  );
}

function EmptyMessage({ children }) {
  return (
    <div className="rounded-xl bg-[#F8FAFC] p-6 text-center">
      <p className="text-sm text-[#71717A]">{children}</p>
    </div>
  );
}

// ============================================================
// 3. PROFILE COMPONENT
// ============================================================

export default function Profile() {
  // ----------------------------------------------------------
  // 3.1 Component states
  // ----------------------------------------------------------

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [personal, setPersonal] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    headline: "",
    careerStatus: "",
    bio: "",
  });

  const [educations, setEducations] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [skills, setSkills] = useState([]);

  // Career interests
  const [careerInterestOptions, setCareerInterestOptions] = useState([]);
  const [careerInterests, setCareerInterests] = useState([]);
  const [customCareerInterests, setCustomCareerInterests] = useState([]);
  const [newCareerInterest, setNewCareerInterest] = useState("");

  // Certifications
  const [certifications, setCertifications] = useState([]);
  const [deletedCertificationIds, setDeletedCertificationIds] = useState([]);

  // Multiple resumes
  const [resumes, setResumes] = useState([]);
  const [selectedResumeFile, setSelectedResumeFile] = useState(null);
  const [deletedResumeIds, setDeletedResumeIds] = useState([]);
  const [downloadingResumeId, setDownloadingResumeId] = useState(null);

  // Existing records marked for deletion
  const [deletedEducationIds, setDeletedEducationIds] = useState([]);
  const [deletedExperienceIds, setDeletedExperienceIds] = useState([]);
  const [deletedSkillIds, setDeletedSkillIds] = useState([]);

  // Profile photo
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [selectedProfilePhoto, setSelectedProfilePhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  // Original information for cancellation
  const [savedProfile, setSavedProfile] = useState(null);

  // ----------------------------------------------------------
  // 3.2 Shared array functions
  // ----------------------------------------------------------

  const updateItem = (setter, index, field, value) => {
    setter((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const removeItem = (setter, index) => {
    setter((previous) => previous.filter((_, i) => i !== index));
  };

  // ----------------------------------------------------------
  // 3.3 Education API functions
  // ----------------------------------------------------------

  const fetchEducations = async () => {
    const response = await profileService.getEducations();
    const records = response?.data?.data ?? response?.data ?? response;

    if (!Array.isArray(records)) {
      throw new Error("Invalid education response from server.");
    }

    setEducations(
      records.map((item) => ({
        ...item,
        academicYear: item.academic_year ?? "",
        startYear: item.start_year ?? "",
        graduationYear: item.graduation_year ?? "",
      })),
    );
  };

  const saveEducations = async () => {
    for (const id of deletedEducationIds) {
      await profileService.deleteEducation(id);
    }

    const recordsToSave = educations.filter((item) =>
      [
        item.institution,
        item.degree,
        item.major,
        item.academicYear,
        item.startYear,
        item.graduationYear,
      ].some((value) => String(value ?? "").trim() !== ""),
    );

    for (const item of recordsToSave) {
      if (!item.institution?.trim()) {
        throw new Error("Institution is required for each education record.");
      }

      const data = {
        institution: item.institution.trim(),
        degree: item.degree || null,
        major: item.major || null,
        academic_year: item.academicYear || null,
        start_year: item.startYear || null,
        graduation_year: item.graduationYear || null,
      };

      if (item.id) {
        await profileService.updateEducation(item.id, data);
      } else {
        await profileService.createEducation(data);
      }
    }

    await fetchEducations();
    setDeletedEducationIds([]);
  };

  const addEducation = () => {
    setEducations((previous) => [
      ...previous,
      {
        tempId: `education-${Date.now()}`,
        institution: "",
        degree: "",
        major: "",
        academicYear: "",
        startYear: "",
        graduationYear: "",
      },
    ]);
  };

  const removeEducation = (index) => {
    const education = educations[index];

    if (education?.id) {
      setDeletedEducationIds((previous) => [...previous, education.id]);
    }

    removeItem(setEducations, index);
  };

  // ----------------------------------------------------------
  // 3.4 Work Experience API functions
  // ----------------------------------------------------------

  const fetchExperiences = async () => {
    const response = await profileService.getExperiences();
    const records = response?.data?.data ?? response?.data ?? response;

    if (!Array.isArray(records)) {
      throw new Error("Invalid work experience response from server.");
    }

    setExperiences(
      records.map((item) => ({
        ...item,
        companyName: item.company_name ?? "",
        jobTitle: item.job_title ?? "",
        employmentType: item.employment_type_id
          ? String(item.employment_type_id)
          : "",
        location: item.location ?? "",
        startDate: item.start_date?.substring(0, 10) ?? "",
        endDate: item.end_date?.substring(0, 10) ?? "",
        isCurrent: Boolean(item.is_current),
        description: item.description ?? "",
      })),
    );
  };

  const saveExperiences = async () => {
    for (const id of deletedExperienceIds) {
      await profileService.deleteExperience(id);
    }

    const recordsToSave = experiences.filter((item) =>
      [
        item.companyName,
        item.jobTitle,
        item.location,
        item.startDate,
        item.endDate,
        item.description,
      ].some((value) => String(value ?? "").trim() !== ""),
    );

    for (const item of recordsToSave) {
      if (!item.companyName?.trim() || !item.jobTitle?.trim()) {
        throw new Error("Company name and job title are required.");
      }

      if (!item.startDate) {
        throw new Error("Start date is required.");
      }

      if (!item.isCurrent && !item.endDate) {
        throw new Error("End date is required for previous employment.");
      }

      if (!item.isCurrent && item.endDate < item.startDate) {
        throw new Error("End date cannot be before start date.");
      }

      const data = {
        company_name: item.companyName.trim(),
        job_title: item.jobTitle.trim(),
        employment_type_id: item.employmentType
          ? Number(item.employmentType)
          : null,
        location: item.location?.trim() || null,
        start_date: item.startDate,
        end_date: item.isCurrent ? null : item.endDate,
        is_current: Boolean(item.isCurrent),
        description: item.description?.trim() || null,
      };

      if (item.id) {
        await profileService.updateExperience(item.id, data);
      } else {
        await profileService.createExperience(data);
      }
    }

    await fetchExperiences();
    setDeletedExperienceIds([]);
  };

  const addExperience = () => {
    setExperiences((previous) => [
      ...previous,
      {
        tempId: `experience-${Date.now()}`,
        companyName: "",
        jobTitle: "",
        employmentType: "",
        location: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        description: "",
      },
    ]);
  };

  const removeExperience = (index) => {
    const experience = experiences[index];

    if (experience?.id) {
      setDeletedExperienceIds((previous) => [...previous, experience.id]);
    }

    removeItem(setExperiences, index);
  };

  // ----------------------------------------------------------
  // 3.5 Skills API functions
  // Category and proficiency have been removed.
  // ----------------------------------------------------------

  const fetchSkills = async () => {
    const response = await profileService.getSkills();
    const records = response?.data?.data ?? response?.data ?? response;

    if (!Array.isArray(records)) {
      throw new Error("Invalid skills response from server.");
    }

    setSkills(
      records.map((item) => ({
        id: item.id,
        name: item.name ?? "",
        tempId: null,
      })),
    );
  };

  const saveSkills = async () => {
    for (const id of deletedSkillIds) {
      await profileService.deleteSkill(id);
    }

    for (const item of skills) {
      if (!item.name?.trim()) {
        throw new Error("Skill name is required.");
      }

      // Only newly added skills need to be created.
      if (!item.id) {
        await profileService.createSkill({
          name: item.name.trim(),
        });
      }
    }

    await fetchSkills();
    setDeletedSkillIds([]);
  };

  const addSkill = () => {
    setSkills((previous) => [
      ...previous,
      {
        tempId: `skill-${Date.now()}`,
        name: "",
      },
    ]);
  };

  const removeSkill = (index) => {
    const skill = skills[index];

    if (skill?.id) {
      setDeletedSkillIds((previous) => [...previous, skill.id]);
    }

    removeItem(setSkills, index);
  };

  // ----------------------------------------------------------
  // 3.6 Career Interests API functions
  // Supports predefined and user-defined interests.
  // ----------------------------------------------------------

  const fetchCareerInterests = async () => {
    const [optionsResponse, selectedResponse] = await Promise.all([
      profileService.getCareerInterestOptions(),
      profileService.getCareerInterests(),
    ]);

    const options =
      optionsResponse?.data?.data ?? optionsResponse?.data ?? optionsResponse;

    const selectedData =
      selectedResponse?.data?.data ??
      selectedResponse?.data ??
      selectedResponse;

    setCareerInterestOptions(Array.isArray(options) ? options : []);

    // Support the existing array response and the expanded object response.
    const selectedOptions = Array.isArray(selectedData)
      ? selectedData
      : (selectedData?.interests ?? selectedData?.predefined_interests ?? []);

    setCareerInterests(
      Array.isArray(selectedOptions)
        ? selectedOptions.map((item) => Number(item.id))
        : [],
    );

    const customOptions = Array.isArray(selectedData)
      ? []
      : (selectedData?.custom_interests ?? []);

    setCustomCareerInterests(
      Array.isArray(customOptions)
        ? customOptions
            .map((item) => (typeof item === "string" ? item : item.name))
            .filter(Boolean)
        : [],
    );
  };

  const toggleCareerInterest = (id) => {
    const interestId = Number(id);

    setCareerInterests((previous) =>
      previous.includes(interestId)
        ? previous.filter((item) => item !== interestId)
        : [...previous, interestId],
    );
  };

  const addCustomCareerInterest = () => {
    const value = newCareerInterest.trim();

    if (!value) return;

    const alreadyExists = customCareerInterests.some(
      (item) => item.toLowerCase() === value.toLowerCase(),
    );

    const matchesPredefined = careerInterestOptions.some(
      (item) =>
        (item.label || item.value || "").toLowerCase() === value.toLowerCase(),
    );

    if (alreadyExists || matchesPredefined) {
      setNewCareerInterest("");
      return;
    }

    setCustomCareerInterests((previous) => [...previous, value]);
    setNewCareerInterest("");
  };

  const removeCustomCareerInterest = (interest) => {
    setCustomCareerInterests((previous) =>
      previous.filter((item) => item !== interest),
    );
  };

  const saveCareerInterests = async () => {
    await profileService.updateCareerInterests({
      interest_ids: careerInterests,
      custom_interests: customCareerInterests,
    });

    await fetchCareerInterests();
  };

  // ----------------------------------------------------------
  // 3.7 Certifications API functions
  // ----------------------------------------------------------

  const fetchCertifications = async () => {
    const response = await profileService.getCertifications();
    const records = response?.data?.data ?? response?.data ?? response;

    setCertifications(
      Array.isArray(records)
        ? records.map((item) => ({
            id: item.id,
            title: item.title ?? "",
            file: null,
            fileName: item.media?.[0]?.original_filename ?? "",
          }))
        : [],
    );
  };

  const addCertification = () => {
    setCertifications((previous) => [
      ...previous,
      {
        tempId: `certification-${Date.now()}`,
        title: "",
        file: null,
        fileName: "",
      },
    ]);
  };

  const removeCertification = (index) => {
    const certification = certifications[index];

    if (certification?.id) {
      setDeletedCertificationIds((previous) => [...previous, certification.id]);
    }

    removeItem(setCertifications, index);
  };

  const saveCertifications = async () => {
    for (const id of deletedCertificationIds) {
      await profileService.deleteCertification(id);
    }

    const recordsToSave = certifications.filter(
      (item) => item.title?.trim() || item.file,
    );

    for (const item of recordsToSave) {
      if (!item.title?.trim()) {
        throw new Error("Certification title is required.");
      }

      const formData = new FormData();
      formData.append("title", item.title.trim());

      if (item.file) {
        formData.append("image", item.file);
      }

      if (item.id) {
        formData.append("_method", "PUT");
        await profileService.updateCertification(item.id, formData);
      } else {
        await profileService.createCertification(formData);
      }
    }

    await fetchCertifications();
    setDeletedCertificationIds([]);
  };

  // ----------------------------------------------------------
  // 3.8 Resume API functions
  // ----------------------------------------------------------

  const fetchResume = async () => {
    const response = await profileService.getResume();
    const records = response?.data?.data ?? response?.data ?? response;

    if (!Array.isArray(records)) {
      throw new Error("Invalid resume response from server.");
    }

    setResumes(records);
  };

  const uploadResume = async () => {
    if (!selectedResumeFile) return;

    const formData = new FormData();
    formData.append("resume", selectedResumeFile);

    await profileService.uploadResume(formData);
    setSelectedResumeFile(null);
  };

  const downloadResume = async (resume) => {
    try {
      setDownloadingResumeId(resume.id);

      const response = await profileService.downloadResume(resume.id);
      const blob = response instanceof Blob ? response : response?.data;

      if (!(blob instanceof Blob)) {
        throw new Error("Invalid resume file received.");
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = resume.file_name || "resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error("Resume download failed:", error);
      alert(error.response?.data?.message || "Failed to download resume.");
    } finally {
      setDownloadingResumeId(null);
    }
  };

  const markResumeForDeletion = (resumeId) => {
    setDeletedResumeIds((previous) =>
      previous.includes(resumeId) ? previous : [...previous, resumeId],
    );
  };

  const saveResumeChanges = async () => {
    for (const id of deletedResumeIds) {
      await profileService.deleteResume(id);
    }

    if (selectedResumeFile) {
      await uploadResume();
    }

    await fetchResume();

    setDeletedResumeIds([]);
    setSelectedResumeFile(null);
  };

  // ----------------------------------------------------------
  // 3.9 Profile photo functions
  // ----------------------------------------------------------

  const loadProfilePhoto = async () => {
    try {
      const response = await profileService.getProfilePhoto();
      const imageBlob = response instanceof Blob ? response : response?.data;

      if (!(imageBlob instanceof Blob)) {
        throw new Error("The profile photo response is not a valid image.");
      }

      const imageUrl = URL.createObjectURL(imageBlob);

      setProfilePhoto((previousUrl) => {
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        return imageUrl;
      });
    } catch (error) {
      if (error.response?.status !== 404 && error.status !== 404) {
        console.error("Failed to load profile photo:", error);
      }

      setProfilePhoto((previousUrl) => {
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        return null;
      });
    }
  };

  // ----------------------------------------------------------
  // 3.10 Loading effects
  // ----------------------------------------------------------

  useEffect(() => {
    const loadProfileSections = async () => {
      const results = await Promise.allSettled([
        fetchEducations(),
        fetchExperiences(),
        fetchSkills(),
        fetchCareerInterests(),
        fetchCertifications(),
        fetchResume(),
      ]);

      results.forEach((result, index) => {
        if (result.status === "rejected") {
          console.error(
            `Failed to load profile section ${index + 1}:`,
            result.reason,
          );
        }
      });
    };

    loadProfileSections();
  }, []);

  useEffect(() => {
    if (!selectedProfilePhoto) {
      setPhotoPreview(null);
      return undefined;
    }

    const previewUrl = URL.createObjectURL(selectedProfilePhoto);
    setPhotoPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedProfilePhoto]);

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        setLoadError("");

        const response = await profileService.getProfile();
        const profile = response?.data?.data ?? response?.data ?? response;

        if (!isMounted) return;

        setPersonal({
          name: profile.name ?? "",
          email: profile.email ?? "",
          phone: profile.phone ?? "",
          location: profile.location ?? "",
          headline: profile.headline ?? "",
          careerStatus: profile.career_status_id
            ? String(profile.career_status_id)
            : "",
          bio: profile.bio ?? "",
        });
      } catch (error) {
        if (!isMounted) return;

        console.error("Failed to load profile:", error);

        setLoadError(
          error.response?.data?.message ||
            error.message ||
            "Failed to load your profile.",
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchProfile();
    loadProfilePhoto();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (profilePhoto) URL.revokeObjectURL(profilePhoto);
    };
  }, [profilePhoto]);

  // ----------------------------------------------------------
  // 3.11 Personal information update
  // ----------------------------------------------------------

  const updatePersonal = (field, value) => {
    setPersonal((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ----------------------------------------------------------
  // 3.12 Edit and cancel functions
  // ----------------------------------------------------------

  const handleEdit = () => {
    setSavedProfile({
      personal: { ...personal },
      educations: educations.map((item) => ({ ...item })),
      experiences: experiences.map((item) => ({ ...item })),
      skills: skills.map((item) => ({ ...item })),
      certifications: certifications.map((item) => ({ ...item })),
      careerInterests: [...careerInterests],
      customCareerInterests: [...customCareerInterests],
      resumes: resumes.map((item) => ({ ...item })),
      profilePhoto,
    });

    setDeletedEducationIds([]);
    setDeletedExperienceIds([]);
    setDeletedSkillIds([]);
    setDeletedCertificationIds([]);
    setDeletedResumeIds([]);

    setSelectedResumeFile(null);
    setSelectedProfilePhoto(null);
    setNewCareerInterest("");

    setIsEditing(true);
  };

  const handleCancel = () => {
    if (savedProfile) {
      setPersonal(savedProfile.personal);
      setEducations(savedProfile.educations);
      setExperiences(savedProfile.experiences);
      setSkills(savedProfile.skills);
      setCertifications(savedProfile.certifications);
      setCareerInterests(savedProfile.careerInterests);
      setCustomCareerInterests(savedProfile.customCareerInterests);
      setResumes(savedProfile.resumes);
      setProfilePhoto(savedProfile.profilePhoto);
    }

    setDeletedEducationIds([]);
    setDeletedExperienceIds([]);
    setDeletedSkillIds([]);
    setDeletedCertificationIds([]);
    setDeletedResumeIds([]);

    setSelectedProfilePhoto(null);
    setSelectedResumeFile(null);
    setNewCareerInterest("");

    setIsEditing(false);
    setSavedProfile(null);
  };

  // ----------------------------------------------------------
  // 3.13 Save function
  // ----------------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSaving) return;

    try {
      setIsSaving(true);

      await profileService.updateProfile({
        name: personal.name,
        phone: personal.phone || null,
        location: personal.location || null,
        headline: personal.headline || null,
        bio: personal.bio || null,
      });

      await saveEducations();
      await saveExperiences();
      await saveSkills();
      await saveCareerInterests();
      await saveCertifications();
      await saveResumeChanges();

      if (selectedProfilePhoto) {
        const formData = new FormData();
        formData.append("image", selectedProfilePhoto);

        await profileService.uploadProfilePhoto(formData);
        await loadProfilePhoto();

        setSelectedProfilePhoto(null);
      }

      setIsEditing(false);
      setSavedProfile(null);

      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update failed:", error);

      alert(
        error.response?.data?.message ||
          error.message ||
          "Failed to update profile.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  // ----------------------------------------------------------
  // 3.14 Derived values and loading state
  // ----------------------------------------------------------

  const photoUrl = photoPreview || profilePhoto;

  const selectedCareerInterestOptions = careerInterestOptions.filter((option) =>
    careerInterests.includes(Number(option.id)),
  );

  const visibleResumes = resumes.filter(
    (resume) => !deletedResumeIds.includes(resume.id),
  );

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-[#71717A]">Loading your profile...</p>
      </div>
    );
  }

  // ============================================================
  // 4. PROFILE PAGE UI
  // ============================================================

  return (
    <div className={`space-y-6 ${isEditing ? "pb-28" : ""}`}>
      {/* 4.1 Page heading */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#18181B]">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-[#71717A]">
            Manage your personal information and professional profile.
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={handleEdit}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#333333]"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        ) : (
          <span className="text-sm font-medium text-[#71717A]">
            Editing profile
          </span>
        )}
      </div>

      {loadError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {loadError}
        </div>
      )}

      <form id="profile-form" onSubmit={handleSubmit} className="space-y-6">
        {/* 4.2 Personal Information */}

        <Section
          title="Personal Information"
          subtitle="Your basic account and professional information"
          icon={UserRound}
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E4E4E7] bg-orange-50 text-[#F97316]">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={36} />
              )}
            </div>

            <div>
              {isEditing ? (
                <>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E4E4E7] px-4 py-2 text-sm font-medium transition hover:bg-[#F8FAFC]">
                    <Upload size={15} />
                    Upload photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(event) =>
                        setSelectedProfilePhoto(event.target.files?.[0] || null)
                      }
                    />
                  </label>

                  <p className="mt-2 text-xs text-[#71717A]">
                    JPG, PNG, or WEBP. Maximum file size: 2 MB.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-xl font-semibold text-[#18181B]">
                    {personal.name || "Your Name"}
                  </h2>

                  <p className="mt-1 text-sm text-[#71717A]">
                    {personal.headline || "Professional headline not added"}
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {isEditing ? (
              <>
                <Field label="Full name">
                  <input
                    type="text"
                    className={inputClass}
                    value={personal.name}
                    onChange={(event) =>
                      updatePersonal("name", event.target.value)
                    }
                    placeholder="Your full name"
                    required
                  />
                </Field>

                <Field label="Email address">
                  <input
                    type="email"
                    className={`${inputClass} bg-[#F4F4F5]`}
                    value={personal.email}
                    readOnly
                    placeholder="Your registered email"
                  />
                  <p className="mt-1 text-xs text-[#71717A]">
                    Your registered email cannot be changed here.
                  </p>
                </Field>

                <Field label="Phone number">
                  <input
                    type="tel"
                    className={inputClass}
                    value={personal.phone}
                    onChange={(event) =>
                      updatePersonal("phone", event.target.value)
                    }
                    placeholder="09xxxxxxxxx"
                  />
                </Field>

                <Field label="Location">
                  <input
                    type="text"
                    className={inputClass}
                    value={personal.location}
                    onChange={(event) =>
                      updatePersonal("location", event.target.value)
                    }
                    placeholder="Yangon, Myanmar"
                  />
                </Field>

                <Field label="Professional headline">
                  <input
                    type="text"
                    className={inputClass}
                    value={personal.headline}
                    onChange={(event) =>
                      updatePersonal("headline", event.target.value)
                    }
                    placeholder="e.g. Junior Laravel Developer"
                  />
                </Field>

                <Field label="Career status">
                  <input
                    type="text"
                    className={`${inputClass} bg-[#F4F4F5]`}
                    value={personal.careerStatus}
                    readOnly
                    placeholder="Career status not configured"
                  />
                </Field>
              </>
            ) : (
              <>
                <Info label="Full name" value={personal.name} />
                <Info label="Email address" value={personal.email} />
                <Info label="Phone number" value={personal.phone} />
                <Info label="Location" value={personal.location} />
                <Info label="Professional headline" value={personal.headline} />
                <Info label="Career status" value={personal.careerStatus} />
              </>
            )}
          </div>

          <div className="mt-6">
            {isEditing ? (
              <Field label="About me">
                <textarea
                  rows={5}
                  className={inputClass}
                  value={personal.bio}
                  onChange={(event) =>
                    updatePersonal("bio", event.target.value)
                  }
                  placeholder="Introduce yourself, your background, and your career goals..."
                />
              </Field>
            ) : (
              <Info label="About me" value={personal.bio} />
            )}
          </div>
        </Section>

        {/* 4.3 Career Interests */}

        <Section
          title="What Are You Looking For?"
          subtitle="Choose the career fields you are interested in"
          icon={Target}
        >
          {isEditing ? (
            <>
              <p className="mb-5 text-sm text-[#71717A]">
                Select predefined career fields or add your own interests. These
                preferences will help us recommend relevant opportunities.
              </p>

              {careerInterestOptions.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {careerInterestOptions.map((option) => {
                    const selected = careerInterests.includes(
                      Number(option.id),
                    );

                    return (
                      <label
                        key={option.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                          selected
                            ? "border-[#F97316] bg-orange-50"
                            : "border-[#E4E4E7] bg-white hover:border-orange-200 hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleCareerInterest(option.id)}
                          className="h-4 w-4 accent-[#F97316]"
                        />

                        <span
                          className={`text-sm font-medium ${
                            selected ? "text-[#F97316]" : "text-[#3F3F46]"
                          }`}
                        >
                          {option.label || option.value}
                        </span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <EmptyMessage>
                  No predefined career interest options are currently available.
                </EmptyMessage>
              )}

              <div className="mt-6 border-t border-[#E4E4E7] pt-5">
                <h3 className="mb-2 text-sm font-semibold text-[#18181B]">
                  Add your own interests
                </h3>

                <p className="mb-4 text-xs text-[#71717A]">
                  Add career fields that are not available in the predefined
                  options.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    className={inputClass}
                    value={newCareerInterest}
                    onChange={(event) =>
                      setNewCareerInterest(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addCustomCareerInterest();
                      }
                    }}
                    placeholder="e.g. Blockchain Development"
                  />

                  <button
                    type="button"
                    onClick={addCustomCareerInterest}
                    disabled={!newCareerInterest.trim()}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F97316] px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus size={16} />
                    Add interest
                  </button>
                </div>

                {customCareerInterests.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {customCareerInterests.map((interest) => (
                      <span
                        key={interest}
                        className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-medium text-[#F97316]"
                      >
                        {interest}

                        <button
                          type="button"
                          onClick={() => removeCustomCareerInterest(interest)}
                          className="rounded-full p-0.5 transition hover:bg-orange-100"
                          title={`Remove ${interest}`}
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <p className="mt-4 text-xs text-[#71717A]">
                {careerInterests.length + customCareerInterests.length} career
                interest(s) selected
              </p>
            </>
          ) : selectedCareerInterestOptions.length === 0 &&
            customCareerInterests.length === 0 ? (
            <EmptyMessage>No career interests added yet.</EmptyMessage>
          ) : (
            <div className="flex flex-wrap gap-3">
              {selectedCareerInterestOptions.map((option) => (
                <span
                  key={option.id}
                  className="rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-medium text-[#F97316]"
                >
                  {option.label || option.value}
                </span>
              ))}

              {customCareerInterests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full border border-[#E4E4E7] bg-[#F8FAFC] px-4 py-2 text-sm font-medium text-[#18181B]"
                >
                  {interest}
                </span>
              ))}
            </div>
          )}
        </Section>

        {/* 4.4 Education */}

        <Section
          title="Education"
          subtitle="Your academic background"
          icon={GraduationCap}
          action={
            isEditing && (
              <AddButton onClick={addEducation}>Add education</AddButton>
            )
          }
        >
          {educations.length === 0 ? (
            <EmptyMessage>No education information added yet.</EmptyMessage>
          ) : (
            <div className="space-y-5">
              {educations.map((item, index) => (
                <div
                  key={item.id ?? item.tempId ?? index}
                  className="rounded-xl border border-[#E4E4E7] p-5"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-semibold text-[#18181B]">
                      Education {index + 1}
                    </h3>

                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => removeEducation(index)}
                        className="rounded-lg p-2 transition hover:bg-red-50"
                        title="Remove education"
                      >
                        <Trash2 size={17} className="text-red-500" />
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {[
                        ["institution", "Institution"],
                        ["degree", "Degree"],
                        ["major", "Major"],
                        ["academicYear", "Current academic year"],
                        ["startYear", "Start year"],
                        ["graduationYear", "Graduation year"],
                      ].map(([field, label]) => (
                        <Field key={field} label={label}>
                          <input
                            type={
                              field === "startYear" ||
                              field === "graduationYear"
                                ? "number"
                                : "text"
                            }
                            min={
                              field === "startYear" ||
                              field === "graduationYear"
                                ? 1900
                                : undefined
                            }
                            max={
                              field === "startYear" ||
                              field === "graduationYear"
                                ? 2100
                                : undefined
                            }
                            required={field === "institution"}
                            className={inputClass}
                            value={item[field] ?? ""}
                            onChange={(event) =>
                              updateItem(
                                setEducations,
                                index,
                                field,
                                event.target.value,
                              )
                            }
                            placeholder={label}
                          />
                        </Field>
                      ))}
                    </div>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Info label="Institution" value={item.institution} />
                      <Info label="Degree" value={item.degree} />
                      <Info label="Major" value={item.major} />
                      <Info
                        label="Current academic year"
                        value={item.academicYear}
                      />
                      <Info label="Start year" value={item.startYear} />
                      <Info
                        label="Graduation year"
                        value={item.graduationYear}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* 4.5 Work Experience */}

        <Section
          title="Work Experience"
          subtitle="Your previous and current employment"
          icon={BriefcaseBusiness}
          action={
            isEditing && (
              <AddButton onClick={addExperience}>Add experience</AddButton>
            )
          }
        >
          {experiences.length === 0 ? (
            <EmptyMessage>No work experience added yet.</EmptyMessage>
          ) : (
            <div className="space-y-5">
              {experiences.map((item, index) => (
                <div
                  key={item.id ?? item.tempId ?? index}
                  className="rounded-xl border border-[#E4E4E7] p-5"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-semibold text-[#18181B]">
                      Experience {index + 1}
                    </h3>

                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => removeExperience(index)}
                        className="rounded-lg p-2 transition hover:bg-red-50"
                        title="Remove experience"
                      >
                        <Trash2 size={17} className="text-red-500" />
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Company name">
                          <input
                            className={inputClass}
                            value={item.companyName}
                            onChange={(event) =>
                              updateItem(
                                setExperiences,
                                index,
                                "companyName",
                                event.target.value,
                              )
                            }
                            placeholder="Company name"
                          />
                        </Field>

                        <Field label="Job title">
                          <input
                            className={inputClass}
                            value={item.jobTitle}
                            onChange={(event) =>
                              updateItem(
                                setExperiences,
                                index,
                                "jobTitle",
                                event.target.value,
                              )
                            }
                            placeholder="Job title"
                          />
                        </Field>

                        <Field label="Location">
                          <input
                            className={inputClass}
                            value={item.location}
                            onChange={(event) =>
                              updateItem(
                                setExperiences,
                                index,
                                "location",
                                event.target.value,
                              )
                            }
                            placeholder="e.g. Yangon, Myanmar"
                          />
                        </Field>

                        <Field label="Start date">
                          <input
                            type="date"
                            className={inputClass}
                            value={item.startDate}
                            onChange={(event) =>
                              updateItem(
                                setExperiences,
                                index,
                                "startDate",
                                event.target.value,
                              )
                            }
                          />
                        </Field>

                        <Field label="End date">
                          <input
                            type="date"
                            className={inputClass}
                            value={item.endDate}
                            disabled={item.isCurrent}
                            onChange={(event) =>
                              updateItem(
                                setExperiences,
                                index,
                                "endDate",
                                event.target.value,
                              )
                            }
                          />
                        </Field>
                      </div>

                      <label className="mt-4 flex items-center gap-2 text-sm text-[#52525B]">
                        <input
                          type="checkbox"
                          checked={item.isCurrent}
                          onChange={(event) => {
                            const checked = event.target.checked;

                            setExperiences((previous) =>
                              previous.map((experience, i) =>
                                i === index
                                  ? {
                                      ...experience,
                                      isCurrent: checked,
                                      endDate: checked
                                        ? ""
                                        : experience.endDate,
                                    }
                                  : experience,
                              ),
                            );
                          }}
                          className="accent-[#F97316]"
                        />
                        I currently work here
                      </label>

                      <div className="mt-4">
                        <Field label="Description">
                          <textarea
                            rows={4}
                            className={inputClass}
                            value={item.description}
                            onChange={(event) =>
                              updateItem(
                                setExperiences,
                                index,
                                "description",
                                event.target.value,
                              )
                            }
                            placeholder="Describe your responsibilities and achievements..."
                          />
                        </Field>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-5">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Info label="Company" value={item.companyName} />
                        <Info label="Job title" value={item.jobTitle} />
                        <Info label="Location" value={item.location} />
                        <Info label="Start date" value={item.startDate} />
                        <Info
                          label="End date"
                          value={
                            item.isCurrent
                              ? "Currently working here"
                              : item.endDate
                          }
                        />
                      </div>

                      {item.description && (
                        <div>
                          <p className="mb-1 text-xs font-medium text-[#71717A]">
                            Description
                          </p>
                          <p className="whitespace-pre-line text-sm leading-6 text-[#52525B]">
                            {item.description}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* 4.6 Skills */}

        <Section
          title="Skills"
          subtitle="Your professional and technical skills"
          icon={Code}
          action={
            isEditing && <AddButton onClick={addSkill}>Add skill</AddButton>
          }
        >
          {skills.length === 0 ? (
            <EmptyMessage>No skills added yet.</EmptyMessage>
          ) : isEditing ? (
            <div className="space-y-3">
              {skills.map((item, index) => (
                <div
                  key={item.id ?? item.tempId ?? index}
                  className="flex items-center gap-3"
                >
                  <input
                    className={`${inputClass} ${item.id ? "bg-[#F4F4F5]" : ""}`}
                    value={item.name}
                    readOnly={Boolean(item.id)}
                    onChange={(event) =>
                      updateItem(setSkills, index, "name", event.target.value)
                    }
                    placeholder="e.g. Laravel"
                  />

                  <button
                    type="button"
                    onClick={() => removeSkill(index)}
                    className="shrink-0 rounded-xl p-3 transition hover:bg-red-50"
                    title="Remove skill"
                  >
                    <Trash2 size={18} className="text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {skills.map((item, index) => (
                <span
                  key={item.id ?? item.tempId ?? index}
                  className="rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-medium text-[#F97316]"
                >
                  {item.name || "Unnamed skill"}
                </span>
              ))}
            </div>
          )}
        </Section>

        {/* 4.7 Certifications */}

        <Section
          title="Certifications"
          subtitle="Certificates and professional qualifications"
          icon={Award}
          action={
            isEditing && (
              <AddButton onClick={addCertification}>
                Add certification
              </AddButton>
            )
          }
        >
          {certifications.length === 0 ? (
            <EmptyMessage>No certifications added yet.</EmptyMessage>
          ) : (
            <div className="space-y-4">
              {certifications.map((item, index) => (
                <div
                  key={item.id ?? item.tempId ?? index}
                  className="rounded-xl border border-[#E4E4E7] p-5"
                >
                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-[#18181B]">
                          Certification {index + 1}
                        </h3>

                        <button
                          type="button"
                          onClick={() => removeCertification(index)}
                          className="rounded-lg p-2 transition hover:bg-red-50"
                          title="Remove certification"
                        >
                          <Trash2 size={17} className="text-red-500" />
                        </button>
                      </div>

                      <Field label="Certification title">
                        <input
                          type="text"
                          className={inputClass}
                          value={item.title}
                          onChange={(event) =>
                            updateItem(
                              setCertifications,
                              index,
                              "title",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. Laravel Certified Developer"
                        />
                      </Field>

                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E4E4E7] px-4 py-2 text-xs font-medium transition hover:bg-[#F8FAFC]">
                          <Upload size={14} />
                          Upload certificate image
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(event) =>
                              updateItem(
                                setCertifications,
                                index,
                                "file",
                                event.target.files?.[0] || null,
                              )
                            }
                          />
                        </label>

                        <p className="text-xs text-[#71717A]">
                          {item.file?.name ||
                            item.fileName ||
                            "No certificate image"}
                        </p>
                      </div>

                      <p className="text-xs text-[#71717A]">
                        JPG, PNG, or WEBP. Maximum file size: 2 MB.
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-orange-50 p-3">
                        <Award size={22} className="text-[#F97316]" />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-[#18181B]">
                          {item.title || "Untitled certification"}
                        </h3>

                        <p className="mt-1 text-xs text-[#71717A]">
                          {item.fileName || "Certificate image not uploaded"}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* 4.8 Resumes */}

        <Section
          title="My Resumes"
          subtitle="Manage the resumes you share with employers"
          icon={FileText}
        >
          <div className="space-y-4">
            {visibleResumes.length === 0 && !selectedResumeFile ? (
              <EmptyMessage>No resumes uploaded yet.</EmptyMessage>
            ) : (
              visibleResumes.map((resume) => (
                <div
                  key={resume.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="shrink-0 rounded-xl bg-orange-50 p-3">
                      <FileText size={25} className="text-[#F97316]" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-all text-sm font-semibold text-[#18181B]">
                        {resume.file_name || "Resume.pdf"}
                      </h3>
                      <p className="mt-1 text-xs text-[#71717A]">
                        PDF document
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadResume(resume)}
                      disabled={downloadingResumeId === resume.id}
                      className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] px-4 py-2.5 text-sm font-medium text-[#3F3F46] transition hover:bg-white disabled:opacity-50"
                    >
                      <Download size={15} />
                      {downloadingResumeId === resume.id
                        ? "Downloading..."
                        : "Download"}
                    </button>

                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => markResumeForDeletion(resume.id)}
                        className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-medium text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}

            {/* Resumes marked for deletion */}

            {isEditing &&
              resumes
                .filter((resume) => deletedResumeIds.includes(resume.id))
                .map((resume) => (
                  <div
                    key={resume.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/50 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <FileText size={22} className="shrink-0 text-red-400" />

                      <div className="min-w-0">
                        <p className="break-all text-sm font-medium text-[#71717A] line-through">
                          {resume.file_name || "Resume.pdf"}
                        </p>
                        <p className="mt-1 text-xs text-red-500">
                          Will be removed when you save changes
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setDeletedResumeIds((previous) =>
                          previous.filter((id) => id !== resume.id),
                        )
                      }
                      className="text-sm font-medium text-[#F97316] hover:underline"
                    >
                      Undo
                    </button>
                  </div>
                ))}

            {/* Newly selected resume */}

            {selectedResumeFile && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50/50 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText size={22} className="shrink-0 text-[#F97316]" />

                  <div className="min-w-0">
                    <p className="break-all text-sm font-medium text-[#18181B]">
                      {selectedResumeFile.name}
                    </p>
                    <p className="mt-1 text-xs text-[#F97316]">
                      New resume selected
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedResumeFile(null)}
                  className="shrink-0 rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                  title="Remove selected file"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            {isEditing && (
              <div className="pt-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#333333]">
                  <Upload size={15} />
                  Choose PDF
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;

                      if (!file) return;

                      if (file.type !== "application/pdf") {
                        alert("Please select a PDF file.");
                        event.target.value = "";
                        return;
                      }

                      if (file.size > 10 * 1024 * 1024) {
                        alert("Resume file size must not exceed 10 MB.");
                        event.target.value = "";
                        return;
                      }

                      setSelectedResumeFile(file);
                      event.target.value = "";
                    }}
                  />
                </label>

                <p className="mt-3 text-xs text-[#71717A]">
                  PDF format only. Maximum file size: 10 MB. Resume changes will
                  be applied when you click Save Changes.
                </p>
              </div>
            )}
          </div>
        </Section>
      </form>

      {/* 4.9 Floating bottom actions */}

      {isEditing && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E4E4E7] bg-white/95 px-4 py-4 shadow-[0_-8px_30px_rgba(0,0,0,0.06)] backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-[#18181B]">
                Unsaved profile changes
              </p>
              <p className="mt-1 text-xs text-[#71717A]">
                Save your changes when you're finished.
              </p>
            </div>

            <div className="ml-auto flex items-center gap-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="rounded-full border border-[#E4E4E7] px-5 py-3 text-sm font-medium text-[#52525B] transition hover:bg-[#F8FAFC] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                form="profile-form"
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={16} />
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
