
import { useState } from "react";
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
  MapPin,
  Pencil,
  Save,
  X,
  Mail,
  Phone,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 text-sm text-[#18181B] outline-none transition focus:border-[#F97316] focus:ring-2 focus:ring-orange-100";

const labelClass = "mb-2 block text-sm font-medium text-[#3F3F46]";

// Reusable section
function Section({ title, subtitle, icon: Icon, children, action }) {
  return (
    <section className="rounded-[22px] border border-[#E4E4E7] bg-white p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#FFF7ED] p-3">
            <Icon size={20} className="text-[#F97316]" />
          </div>

          <div>
            <h2 className="font-semibold text-[#18181B]">{title}</h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">{subtitle}</p>
          </div>
        </div>

        {action}
      </div>

      {children}
    </section>
  );
}

// Reusable form field
function Field({ label, children }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

// Display information in read-only mode
function Info({ label, value }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-[#A1A1AA]">{label}</p>
      <p className="break-words text-sm font-medium text-[#18181B]">
        {value || "Not added yet"}
      </p>
    </div>
  );
}

// Add button
function AddButton({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border border-[#FED7AA] px-4 py-2 text-sm font-medium text-[#F97316] transition hover:bg-[#FFF7ED]"
    >
      <Plus size={16} />
      {children}
    </button>
  );
}

// Empty message
function EmptyMessage({ children }) {
  return (
    <div className="rounded-xl bg-[#FAFAFA] p-6 text-center">
      <p className="text-sm text-[#A1A1AA]">{children}</p>
    </div>
  );
}

export default function Profile() {
  // Page mode: view or edit
  const [isEditing, setIsEditing] = useState(false);

  // Personal information
  const [personal, setPersonal] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    headline: "",
    careerStatus: "",
    bio: "",
  });

  // Other profile information
  const [educations, setEducations] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [skills, setSkills] = useState([]);
  const [certifications, setCertifications] = useState([]);

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [resume, setResume] = useState(null);

  // Keep a copy of the original information for Cancel
  const [savedProfile, setSavedProfile] = useState(null);

  // Update personal information
  const updatePersonal = (field, value) => {
    setPersonal((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Update items inside arrays
  const updateItem = (setter, index, field, value) => {
    setter((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  // Remove an item
  const removeItem = (setter, index) => {
    setter((prev) => prev.filter((_, i) => i !== index));
  };

  // Add education
  const addEducation = () => {
    setEducations((prev) => [
      ...prev,
      {
        institution: "",
        degree: "",
        major: "",
        academicYear: "",
        startYear: "",
        graduationYear: "",
      },
    ]);
  };

  // Add experience
  const addExperience = () => {
    setExperiences((prev) => [
      ...prev,
      {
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

  // Add skill
  const addSkill = () => {
    setSkills((prev) => [
      ...prev,
      {
        name: "",
        category: "",
        proficiency: "",
      },
    ]);
  };

  // Add certification
  const addCertification = () => {
    setCertifications((prev) => [
      ...prev,
      {
        title: "",
        file: null,
      },
    ]);
  };

  // Start editing
  const handleEdit = () => {
    setSavedProfile({
      personal: { ...personal },
      educations: [...educations],
      experiences: [...experiences],
      skills: [...skills],
      certifications: [...certifications],
      profilePhoto,
      resume,
    });

    setIsEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {
    if (savedProfile) {
      setPersonal(savedProfile.personal);
      setEducations(savedProfile.educations);
      setExperiences(savedProfile.experiences);
      setSkills(savedProfile.skills);
      setCertifications(savedProfile.certifications);
      setProfilePhoto(savedProfile.profilePhoto);
      setResume(savedProfile.resume);
    }

    setIsEditing(false);
  };

  // Save changes
  const handleSubmit = (e) => {
    e.preventDefault();

    // Laravel API integration will be added here.
    console.log({
      personal,
      educations,
      experiences,
      skills,
      certifications,
      profilePhoto,
      resume,
    });

    setIsEditing(false);
    setSavedProfile(null);
  };

  const photoUrl = profilePhoto
    ? URL.createObjectURL(profilePhoto)
    : null;

  return (
    <div className="space-y-6">

      {/* Page heading */}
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
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] px-5 py-3 text-sm font-medium text-[#52525B] transition hover:bg-[#FAFAFA]"
            >
              <X size={16} />
              Cancel
            </button>

            <button
              type="submit"
              form="profile-form"
              className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#333333]"
            >
              <Save size={16} />
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Profile content */}
      <form
        id="profile-form"
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* Personal information */}
        <Section
          title="Personal Information"
          subtitle="Your basic account and professional information"
          icon={UserRound}
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {/* Profile photo */}
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E4E4E7] bg-[#FFF7ED] text-[#F97316]">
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
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E4E4E7] px-4 py-2 text-sm font-medium transition hover:bg-[#FAFAFA]">
                    <Upload size={15} />
                    Upload photo

                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        setProfilePhoto(e.target.files?.[0] || null)
                      }
                    />
                  </label>

                  <p className="mt-2 text-xs text-[#A1A1AA]">
                    Choose an image for your profile.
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
                    className={inputClass}
                    value={personal.name}
                    onChange={(e) =>
                      updatePersonal("name", e.target.value)
                    }
                    placeholder="Your full name"
                  />
                </Field>

                <Field label="Email address">
                  <input
                    className={`${inputClass} bg-[#F4F4F5]`}
                    value={personal.email}
                    readOnly
                    placeholder="Your registered email"
                  />
                  <p className="mt-1 text-xs text-[#A1A1AA]">
                    Your registered email cannot be changed here.
                  </p>
                </Field>

                <Field label="Phone number">
                  <input
                    className={inputClass}
                    value={personal.phone}
                    onChange={(e) =>
                      updatePersonal("phone", e.target.value)
                    }
                    placeholder="09xxxxxxxxx"
                  />
                </Field>

                <Field label="Location">
                  <input
                    className={inputClass}
                    value={personal.location}
                    onChange={(e) =>
                      updatePersonal("location", e.target.value)
                    }
                    placeholder="Yangon, Myanmar"
                  />
                </Field>

                <Field label="Professional headline">
                  <input
                    className={inputClass}
                    value={personal.headline}
                    onChange={(e) =>
                      updatePersonal("headline", e.target.value)
                    }
                    placeholder="e.g. Junior Laravel Developer"
                  />
                </Field>

                <Field label="Career status">
                  <select
                    className={inputClass}
                    value={personal.careerStatus}
                    onChange={(e) =>
                      updatePersonal("careerStatus", e.target.value)
                    }
                  >
                    <option value="">Select career status</option>
                    <option value="Student">Student</option>
                    <option value="Fresh Graduate">Fresh Graduate</option>
                    <option value="Employed">Employed</option>
                    <option value="Unemployed">Unemployed</option>
                  </select>
                </Field>
              </>
            ) : (
              <>
                <Info label="Full name" value={personal.name} />
                <Info label="Email address" value={personal.email} />
                <Info label="Phone number" value={personal.phone} />
                <Info label="Location" value={personal.location} />
                <Info
                  label="Professional headline"
                  value={personal.headline}
                />
                <Info
                  label="Career status"
                  value={personal.careerStatus}
                />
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
                  onChange={(e) =>
                    updatePersonal("bio", e.target.value)
                  }
                  placeholder="Introduce yourself, your background, and your career goals..."
                />
              </Field>
            ) : (
              <Info label="About me" value={personal.bio} />
            )}
          </div>
        </Section>

        {/* Education */}
        <Section
          title="Education"
          subtitle="Your academic background"
          icon={GraduationCap}
          action={
            isEditing && (
              <AddButton onClick={addEducation}>
                Add education
              </AddButton>
            )
          }
        >
          {educations.length === 0 ? (
            <EmptyMessage>
              No education information added yet.
            </EmptyMessage>
          ) : (
            <div className="space-y-5">
              {educations.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-[#E4E4E7] p-5"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-semibold text-[#18181B]">
                      Education {index + 1}
                    </h3>

                    {isEditing && (
                      <button
                        type="button"
                        onClick={() =>
                          removeItem(setEducations, index)
                        }
                        className="rounded-lg p-2 transition hover:bg-red-50"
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
                            className={inputClass}
                            value={item[field]}
                            onChange={(e) =>
                              updateItem(
                                setEducations,
                                index,
                                field,
                                e.target.value
                              )
                            }
                            placeholder={label}
                          />
                        </Field>
                      ))}
                    </div>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Info
                        label="Institution"
                        value={item.institution}
                      />
                      <Info label="Degree" value={item.degree} />
                      <Info label="Major" value={item.major} />
                      <Info
                        label="Current academic year"
                        value={item.academicYear}
                      />
                      <Info
                        label="Start year"
                        value={item.startYear}
                      />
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

        {/* Work experience */}
        <Section
          title="Work Experience"
          subtitle="Your previous and current employment"
          icon={BriefcaseBusiness}
          action={
            isEditing && (
              <AddButton onClick={addExperience}>
                Add experience
              </AddButton>
            )
          }
        >
          {experiences.length === 0 ? (
            <EmptyMessage>
              No work experience added yet.
            </EmptyMessage>
          ) : (
            <div className="space-y-5">
              {experiences.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-[#E4E4E7] p-5"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-semibold text-[#18181B]">
                      Experience {index + 1}
                    </h3>

                    {isEditing && (
                      <button
                        type="button"
                        onClick={() =>
                          removeItem(setExperiences, index)
                        }
                        className="rounded-lg p-2 hover:bg-red-50"
                      >
                        <Trash2 size={17} className="text-red-500" />
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {[
                          ["companyName", "Company name"],
                          ["jobTitle", "Job title"],
                          ["location", "Location"],
                          ["employmentType", "Employment type"],
                        ].map(([field, label]) => (
                          <Field key={field} label={label}>
                            <input
                              className={inputClass}
                              value={item[field]}
                              onChange={(e) =>
                                updateItem(
                                  setExperiences,
                                  index,
                                  field,
                                  e.target.value
                                )
                              }
                              placeholder={label}
                            />
                          </Field>
                        ))}

                        <Field label="Start date">
                          <input
                            type="date"
                            className={inputClass}
                            value={item.startDate}
                            onChange={(e) =>
                              updateItem(
                                setExperiences,
                                index,
                                "startDate",
                                e.target.value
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
                            onChange={(e) =>
                              updateItem(
                                setExperiences,
                                index,
                                "endDate",
                                e.target.value
                              )
                            }
                          />
                        </Field>
                      </div>

                      <label className="mt-4 flex items-center gap-2 text-sm text-[#52525B]">
                        <input
                          type="checkbox"
                          checked={item.isCurrent}
                          onChange={(e) => {
                            updateItem(
                              setExperiences,
                              index,
                              "isCurrent",
                              e.target.checked
                            );

                            if (e.target.checked) {
                              updateItem(
                                setExperiences,
                                index,
                                "endDate",
                                ""
                              );
                            }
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
                            onChange={(e) =>
                              updateItem(
                                setExperiences,
                                index,
                                "description",
                                e.target.value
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
                        <Info
                          label="Company"
                          value={item.companyName}
                        />
                        <Info
                          label="Job title"
                          value={item.jobTitle}
                        />
                        <Info
                          label="Employment type"
                          value={item.employmentType}
                        />
                        <Info
                          label="Location"
                          value={item.location}
                        />
                        <Info
                          label="Start date"
                          value={item.startDate}
                        />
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
                          <p className="mb-1 text-xs font-medium text-[#A1A1AA]">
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

        {/* Skills */}
        <Section
          title="Skills"
          subtitle="Your professional and technical skills"
          icon={Code}
          action={
            isEditing && (
              <AddButton onClick={addSkill}>
                Add skill
              </AddButton>
            )
          }
        >
          {skills.length === 0 ? (
            <EmptyMessage>No skills added yet.</EmptyMessage>
          ) : (
            <div className="space-y-4">
              {isEditing ? (
                skills.map((item, index) => (
                  <div
                    key={index}
                    className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]"
                  >
                    <Field label="Skill name">
                      <input
                        className={inputClass}
                        value={item.name}
                        onChange={(e) =>
                          updateItem(
                            setSkills,
                            index,
                            "name",
                            e.target.value
                          )
                        }
                        placeholder="e.g. Laravel"
                      />
                    </Field>

                    <Field label="Category">
                      <input
                        className={inputClass}
                        value={item.category}
                        onChange={(e) =>
                          updateItem(
                            setSkills,
                            index,
                            "category",
                            e.target.value
                          )
                        }
                        placeholder="e.g. Backend"
                      />
                    </Field>

                    <Field label="Proficiency">
                      <select
                        className={inputClass}
                        value={item.proficiency}
                        onChange={(e) =>
                          updateItem(
                            setSkills,
                            index,
                            "proficiency",
                            e.target.value
                          )
                        }
                      >
                        <option value="">Select level</option>
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                      </select>
                    </Field>

                    <button
                      type="button"
                      onClick={() => removeItem(setSkills, index)}
                      className="mb-1 rounded-lg p-3 hover:bg-red-50"
                    >
                      <Trash2 size={18} className="text-red-500" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="flex flex-wrap gap-3">
                  {skills.map((item, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3"
                    >
                      <p className="text-sm font-semibold text-[#18181B]">
                        {item.name || "Unnamed skill"}
                      </p>

                      <p className="mt-1 text-xs text-[#71717A]">
                        {[item.category, item.proficiency]
                          .filter(Boolean)
                          .join(" · ") || "No additional details"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Section>

        {/* Certifications */}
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
            <EmptyMessage>
              No certifications added yet.
            </EmptyMessage>
          ) : (
            <div className="space-y-4">
              {certifications.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-4 rounded-xl border border-[#E4E4E7] p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex flex-1 items-center gap-3">
                    <div className="rounded-xl bg-[#FFF7ED] p-3">
                      <Award
                        size={22}
                        className="text-[#F97316]"
                      />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-[#18181B]">
                        {item.title || "Untitled certification"}
                      </h3>

                      <p className="mt-1 text-xs text-[#A1A1AA]">
                        {item.file?.name || "Certificate image not uploaded"}
                      </p>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="flex items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E4E4E7] px-4 py-2 text-xs font-medium hover:bg-[#FAFAFA]">
                        <Upload size={14} />
                        Upload image

                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            updateItem(
                              setCertifications,
                              index,
                              "file",
                              e.target.files?.[0] || null
                            )
                          }
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          removeItem(setCertifications, index)
                        }
                        className="rounded-lg p-2 hover:bg-red-50"
                      >
                        <Trash2
                          size={17}
                          className="text-red-500"
                        />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Resume */}
        <Section
          title="My Resume"
          subtitle="Your resume for employers to review"
          icon={FileText}
        >
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-[#FFF7ED] p-3">
                <FileText
                  size={25}
                  className="text-[#F97316]"
                />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#18181B]">
                  {resume?.name || "No resume uploaded"}
                </h3>

                <p className="mt-1 text-xs text-[#A1A1AA]">
                  PDF, DOC, or DOCX format
                </p>
              </div>
            </div>

            {isEditing && (
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#333333]">
                  <Upload size={15} />
                  Choose file

                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) =>
                      setResume(e.target.files?.[0] || null)
                    }
                  />
                </label>

                {resume && (
                  <button
                    type="button"
                    onClick={() => setResume(null)}
                    className="text-sm font-medium text-red-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                )}
              </div>
            )}
          </div>
        </Section>

        {/* Bottom actions */}
        {isEditing && (
          <div className="flex justify-end gap-3 pb-4">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-full border border-[#E4E4E7] px-6 py-3 text-sm font-medium text-[#52525B] transition hover:bg-[#FAFAFA]"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#333333]"
            >
              <Save size={16} />
              Save Changes
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
