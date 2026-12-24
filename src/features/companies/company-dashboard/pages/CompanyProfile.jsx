import { useEffect, useState } from "react";
import {
  Building2,
  Globe,
  MapPin,
  Users,
  CalendarDays,
  Camera,
  Pencil,
  Save,
  ChevronRight,
  X,
  BriefcaseBusiness,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import companyService from "../../../../services/api/companyService";

import Toast from "../../../../components/common/Toast";

const emptyProfile = {
  name: "",
  industry: "",
  website: "",
  email: "",
  phone: "",
  location: "",
  companySize: "",
  founded: "",
  description: "",
  facebook: "",
};

const emptyAddress = {
  country: "",
  state: "",
  district: "",
  township: "",
  ward: "",
  address_line: "",
  postal_code: "",
};

const emptyAddressIds = {
  country_id: null,
  state_id: null,
  district_id: null,
  township_id: null,
  ward_id: null,
};

const getAddressLocation = (address) => {
  if (!address) return "";

  return [
    address.township?.name,
    address.district?.name,
    address.state?.name,
    address.country?.name,
  ]
    .filter(Boolean)
    .join(", ");
};

const mapCompanyToProfile = (company) => ({
  name: company.name ?? "",
  industry: company.industry ?? "",
  website: company.website ?? "",
  email: company.email ?? "",
  phone: company.phone ?? "",
  location: getAddressLocation(company.address),
  companySize: company.company_size ?? "",
  founded: company.founded_year?.toString() ?? "",
  description: company.description ?? "",
  facebook: company.facebook_url ?? "",
});

const mapCompanyToAddress = (address) => ({
  country: address?.country?.name ?? "",
  state: address?.state?.name ?? "",
  district: address?.district?.name ?? "",
  township: address?.township?.name ?? "",
  ward: address?.ward?.name ?? "",
  address_line: address?.address_line ?? "",
  postal_code: address?.postal_code ?? "",
});

const mapAddressToIds = (address) => ({
  country_id: address?.country?.id ?? null,
  state_id: address?.state?.id ?? null,
  district_id: address?.district?.id ?? null,
  township_id: address?.township?.id ?? null,
  ward_id: address?.ward?.id ?? null,
});

// Compact section heading
function SectionHeader({ title, description }) {
  return (
    <div className="mb-5">
      <h2 className="text-sm font-semibold tracking-tight text-[#18181B]">
        {title}
      </h2>

      {description && (
        <p className="mt-1 text-xs leading-5 text-[#71717A]">{description}</p>
      )}
    </div>
  );
}

// Reusable content section
function ProfileSection({ children, className = "" }) {
  return (
    <section
      className={`rounded-xl border border-[#E4E4E7] bg-white p-4 transition-colors sm:p-5 ${className}`}
    >
      {children}
    </section>
  );
}

// Information item for the company overview
function OverviewItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
        <Icon size={16} strokeWidth={1.8} />
      </div>

      <div className="min-w-0 pt-0.5">
        <p className="text-[11px] font-medium text-[#A1A1AA]">{label}</p>

        <p className="mt-1 break-words text-[13px] font-medium text-[#27272A]">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

export default function CompanyProfile() {
  const [profile, setProfile] = useState(emptyProfile);
  const [originalProfile, setOriginalProfile] = useState(emptyProfile);

  const [address, setAddress] = useState(emptyAddress);
  const [originalAddress, setOriginalAddress] = useState(emptyAddress);

  const [addressIds, setAddressIds] = useState(emptyAddressIds);

  const [companyId, setCompanyId] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");

  // Company logo states.
  const [logoUrl, setLogoUrl] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [pendingLogoFile, setPendingLogoFile] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoError, setLogoError] = useState("");

  const [toast, setToast] = useState(null);

  // Release temporary preview URL when it changes or the component unmounts.
  useEffect(() => {
    return () => {
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  // Load authenticated user's company profile.
  useEffect(() => {
    const loadCompanyProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await companyService.getMyCompanies();
        const companies = response?.data?.companies ?? [];

        if (!Array.isArray(companies) || companies.length === 0) {
          setError("No company is associated with your account.");
          return;
        }

        // Currently display the first company associated with this user.
        const company = companies[0];

        const mappedProfile = mapCompanyToProfile(company);
        const mappedAddress = mapCompanyToAddress(company.address);
        const mappedAddressIds = mapAddressToIds(company.address);

        setCompanyId(company.id);

        setProfile(mappedProfile);
        setOriginalProfile(mappedProfile);

        setAddress(mappedAddress);
        setOriginalAddress(mappedAddress);

        setAddressIds(mappedAddressIds);

        // Load previously uploaded company logo.
        setLogoUrl(company.logo_url ?? null);
      } catch (err) {
        console.error("Company profile loading failed:", err);

        setError(
          err.message ||
            "Unable to load your company profile. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadCompanyProfile();
  }, []);

  // Automatically dismiss toast after 3 seconds.
  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [toast]);

  // Update profile fields.
  const updateField = (field, value) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);
    setSaveError("");
  };

  // Update address fields.
  const updateAddressField = (field, value) => {
    setAddress((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);
    setSaveError("");
  };

  // Preview the selected logo locally; upload it only when the profile is saved.
  const handleLogoSelect = (event) => {
    const file = event.target.files?.[0];

    // Reset input so the same file can be selected again.
    event.target.value = "";

    if (!file || saving || uploadingLogo) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setPendingLogoFile(null);
      setLogoPreview(null);
      setLogoError("Only JPEG, PNG, and WebP images are allowed.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setPendingLogoFile(null);
      setLogoPreview(null);
      setLogoError("Company logo must not exceed 2 MB.");
      return;
    }

    const preview = URL.createObjectURL(file);

    setPendingLogoFile(file);
    setLogoPreview(preview);
    setLogoError("");
    setSaveError("");
    setSaved(false);
  };

  // Save company profile to the backend.
  const handleSave = async () => {
    if (!companyId || saving) return;

    let profileUpdated = false;

    try {
      setSaving(true);
      setSaveError("");
      setSaved(false);

      const payload = {
        name: profile.name.trim(),
        industry: profile.industry.trim() || null,
        website: profile.website.trim() || null,
        email: profile.email.trim(),
        phone: profile.phone.trim() || null,
        company_size: profile.companySize || null,
        founded_year: profile.founded ? Number(profile.founded) : null,
        description: profile.description.trim() || null,
        facebook_url: profile.facebook.trim() || null,

        ...addressIds,

        address_line: address.address_line.trim() || null,
        postal_code: address.postal_code.trim() || null,
      };

      const response = await companyService.updateCompany(companyId, payload);

      const updatedCompany = response?.data?.company;

      if (!response?.success || !updatedCompany) {
        throw new Error(
          response?.message || "Unable to update company profile.",
        );
      }

      profileUpdated = true;

      const updatedProfile = mapCompanyToProfile(updatedCompany);
      const updatedAddress = mapCompanyToAddress(updatedCompany.address);
      const updatedAddressIds = mapAddressToIds(updatedCompany.address);

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);

      setAddress(updatedAddress);
      setOriginalAddress(updatedAddress);

      setAddressIds(updatedAddressIds);

      if (pendingLogoFile) {
        setUploadingLogo(true);

        try {
          const logoResponse = await companyService.uploadCompanyLogo(
            companyId,
            pendingLogoFile,
          );
          const uploadedLogoUrl = logoResponse?.data?.logo_url;

          if (!logoResponse?.success || !uploadedLogoUrl) {
            throw new Error(
              logoResponse?.message || "Unable to upload company logo.",
            );
          }

          setLogoUrl(uploadedLogoUrl);
          setLogoPreview(null);
          setPendingLogoFile(null);
          setLogoError("");
        } finally {
          setUploadingLogo(false);
        }
      } else {
        setLogoUrl(updatedCompany.logo_url ?? logoUrl);
      }

      setSaved(false);
      setIsEditing(false);

      setToast({
        type: "success",
        message: "Company profile updated successfully.",
      });
    } catch (err) {
      console.error("Company profile save failed:", err);

      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Unable to save company profile. Please try again.";

      setSaveError(
        profileUpdated
          ? `Profile details were saved, but the logo upload failed: ${errorMessage}`
          : errorMessage,
      );
    } finally {
      setSaving(false);
    }
  };

  // Restore the last server-saved values.
  const handleCancel = () => {
    setProfile(originalProfile);
    setAddress(originalAddress);

    setPendingLogoFile(null);
    setLogoPreview(null);
    setLogoError("");
    setSaveError("");
    setSaved(false);
    setIsEditing(false);
  };

  const inputClass =
    "w-full h-10 rounded-lg border border-[#E4E4E7] bg-white px-3 text-[13px] text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#A1A1AA] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10 disabled:bg-[#FAFAFA] disabled:text-[#71717A]";

  const labelClass = "mb-1.5 block text-[11px] font-semibold text-[#52525B]";

  const readOnlyClass =
    "min-h-10 flex items-center break-words text-[13px] font-medium text-[#3F3F46]";

  const completionFields = [
    profile.name,
    profile.industry,
    profile.website,
    profile.email,
    profile.companySize,
    profile.founded,
    profile.description,
    address.country,
    address.state,
    address.township,
  ];

  const completedFields = completionFields.filter(
    (field) => String(field ?? "").trim() !== "",
  ).length;

  const completion = Math.round(
    (completedFields / completionFields.length) * 100,
  );

  // Loading state.
  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-8">
        {/* PAGE HEADER */}
        <div className="space-y-2">
          <div className="h-3 w-32 animate-pulse rounded bg-[#E4E4E7]" />
          <div className="h-7 w-48 animate-pulse rounded bg-[#E4E4E7]" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[#F4F4F5]" />
        </div>

        {/* Company Identity */}
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-[#F4F4F5]" />

            <div className="flex-1 space-y-3">
              <div className="h-5 w-48 max-w-full animate-pulse rounded bg-[#E4E4E7]" />
              <div className="h-3 w-64 max-w-full animate-pulse rounded bg-[#F4F4F5]" />
              <div className="h-3 w-40 animate-pulse rounded bg-[#F4F4F5]" />
            </div>

            <div className="h-10 w-28 animate-pulse rounded-lg bg-[#F4F4F5]" />
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Left Content */}
          <div className="space-y-5 lg:col-span-2">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-[#E4E4E7] bg-white p-5"
              >
                <div className="mb-5 h-5 w-36 animate-pulse rounded bg-[#E4E4E7]" />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {[1, 2, 3, 4].map((field) => (
                    <div key={field} className="space-y-2">
                      <div className="h-3 w-24 animate-pulse rounded bg-[#F4F4F5]" />
                      <div className="h-10 w-full animate-pulse rounded-lg bg-[#F4F4F5]" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-5">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="rounded-xl border border-[#E4E4E7] bg-white p-5"
              >
                <div className="mb-5 h-5 w-32 animate-pulse rounded bg-[#E4E4E7]" />
                <div className="space-y-4">
                  {[1, 2, 3].map((field) => (
                    <div key={field} className="space-y-2">
                      <div className="h-3 w-24 animate-pulse rounded bg-[#F4F4F5]" />
                      <div className="h-4 w-full animate-pulse rounded bg-[#E4E4E7]" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state.
  if (error) {
    return (
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="mx-auto mt-8 max-w-[480px] rounded-xl border border-[#E4E4E7] bg-white px-6 py-10 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle size={21} />
          </div>

          <h2 className="mt-4 text-base font-semibold text-[#18181B]">
            Unable to load company profile
          </h2>

          <p className="mt-2 text-xs leading-5 text-[#71717A]">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex h-9 items-center justify-center rounded-lg bg-[#1936B8] px-4 text-xs font-semibold text-white transition hover:bg-[#142C96]"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-8">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#A1A1AA]">
            <span>Workspace</span>
            <ChevronRight size={13} className="text-[#D4D4D8]" />
            <span className="text-[#52525B]">Company Profile</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-[27px]">
              Manage Company Profile
            </h1>
          </div>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={() => {
              setSaved(false);
              setSaveError("");
              setIsEditing(true);
            }}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#1936B8] px-4 text-xs font-semibold text-white transition hover:bg-[#142C96] focus:outline-none focus:ring-2 focus:ring-[#1936B8]/20 focus:ring-offset-2"
          >
            <Pencil size={14} />
            Edit Profile
          </button>
        )}
      </div>

      {/* FEEDBACK MESSAGES */}
      {saveError && (
        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs ${
            saved
              ? "border-emerald-100 bg-emerald-50 text-emerald-700"
              : "border-red-100 bg-red-50 text-red-700"
          }`}
        >
          {saved ? (
            <CheckCircle2 size={16} className="shrink-0" />
          ) : (
            <AlertCircle size={16} className="shrink-0" />
          )}

          {saved ? "Profile changes saved successfully." : saveError}
        </div>
      )}

      {/* COMPANY IDENTITY */}
      <section className="rounded-xl border border-[#E4E4E7] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            {/* COMPANY LOGO */}
            <div className="relative shrink-0">
              <div className="flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#FAFAFA]">
                {logoPreview || logoUrl ? (
                  <img
                    src={logoPreview || logoUrl}
                    alt="Company logo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Building2 size={29} className="text-[#A1A1AA]" />
                )}

                {uploadingLogo && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/50">
                    <LoaderCircle
                      size={22}
                      className="animate-spin text-white"
                    />
                  </div>
                )}
              </div>

              {isEditing && (
                <label
                  className={`absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#1936B8] text-white shadow-sm ${
                    saving || uploadingLogo
                      ? "cursor-not-allowed opacity-60"
                      : "cursor-pointer transition hover:bg-[#142C96]"
                  }`}
                  aria-label="Change company logo"
                  title="Change company logo"
                >
                  <Camera size={14} />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={handleLogoSelect}
                    disabled={saving || uploadingLogo}
                    aria-label="Upload company logo"
                  />
                </label>
              )}
            </div>

            {/* COMPANY INFORMATION */}
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold tracking-tight text-[#18181B] sm:text-xl">
                {profile.name || "Company Name"}
              </h2>

              <p className="mt-1 text-xs text-[#71717A]">
                {profile.industry || "Industry not provided"}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#71717A]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={13} />
                  {profile.location || "Location not provided"}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <Users size={13} />
                  {profile.companySize || "Company size not provided"}
                </span>

                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#1936B8] transition hover:text-[#142C96] hover:underline"
                  >
                    <Globe size={13} />
                    Website
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
            <span className="text-[10px] font-medium text-[#A1A1AA]">
              Company ID
            </span>
            <span className="text-xs font-semibold tabular-nums text-[#52525B]">
              #{companyId}
            </span>
          </div>
        </div>

        {/* LOGO STATUS */}
        {(logoError || uploadingLogo || (isEditing && !logoError)) && (
          <div className="mt-4 border-t border-[#F0F0F1] pt-3">
            {logoError && (
              <div className="flex items-center gap-2 text-xs text-red-600">
                <AlertCircle size={14} />
                {logoError}
              </div>
            )}

            {uploadingLogo && (
              <p className="flex items-center gap-2 text-xs text-[#1936B8]">
                <LoaderCircle size={14} className="animate-spin" />
                Uploading company logo...
              </p>
            )}

            {!uploadingLogo && !logoError && isEditing && (
              <p className="text-[11px] text-[#A1A1AA]">
                {pendingLogoFile
                  ? "New logo selected. It will be uploaded when you save changes."
                  : "JPEG, PNG, or WebP. Maximum file size: 2 MB."}
              </p>
            )}
          </div>
        )}
      </section>

      {/* PROFILE COMPLETION */}
      <section className="rounded-xl border border-[#E4E4E7] bg-white px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-semibold text-[#18181B]">
              Profile Completion
            </h2>

            <p className="mt-1 text-[11px] text-[#A1A1AA]">
              Complete your company information to improve your public profile.
            </p>
          </div>

          <span className="text-base font-semibold tabular-nums text-[#1936B8]">
            {completion}%
          </span>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#F0F0F1]">
          <div
            className="h-full rounded-full bg-[#1936B8] transition-all duration-500"
            style={{ width: `${completion}%` }}
          />
        </div>

        <p className="mt-2 text-[10px] text-[#A1A1AA]">
          {completedFields} of {completionFields.length} information fields
          completed
        </p>
      </section>

      {/* MAIN CONTENT */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        {/* LEFT COLUMN */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          {/* BASIC INFORMATION */}
          <ProfileSection>
            <SectionHeader
              title="Basic Information"
              description="Essential details about your company."
            />

            <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
              {[
                { key: "name", label: "Company Name" },
                { key: "industry", label: "Industry" },
                { key: "website", label: "Company Website" },
                { key: "email", label: "Contact Email" },
                { key: "phone", label: "Contact Phone" },
                { key: "companySize", label: "Company Size" },
                { key: "founded", label: "Founded Year" },
              ].map(({ key, label }) => (
                <div key={key} className="min-w-0">
                  <label className={labelClass}>{label}</label>

                  {isEditing ? (
                    <input
                      type={
                        key === "email"
                          ? "email"
                          : key === "founded"
                            ? "number"
                            : "text"
                      }
                      min={key === "founded" ? 1800 : undefined}
                      max={
                        key === "founded" ? new Date().getFullYear() : undefined
                      }
                      value={profile[key]}
                      onChange={(e) => updateField(key, e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className={readOnlyClass}>
                      {profile[key] || "Not provided"}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </ProfileSection>

          {/* BUSINESS ADDRESS */}
          <ProfileSection>
            <SectionHeader
              title="Business Address"
              description="Your company's registered or physical business address."
            />

            <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
              {[
                { key: "country", label: "Country" },
                { key: "state", label: "State / Region" },
                { key: "district", label: "District" },
                { key: "township", label: "Township" },
                { key: "ward", label: "Ward" },
              ].map(({ key, label }) => (
                <div key={key} className="min-w-0">
                  <label className={labelClass}>{label}</label>

                  <input
                    type="text"
                    value={address[key]}
                    readOnly
                    disabled
                    className={inputClass}
                    title="Location selection will be available when address management is connected."
                  />
                </div>
              ))}

              {[
                // { key: "address_line", label: "Address Line" },
                // { key: "postal_code", label: "Postal Code" },
              ].map(({ key, label }) => (
                <div key={key} className="min-w-0">
                  <label className={labelClass}>{label}</label>

                  {isEditing ? (
                    <input
                      type="text"
                      value={address[key]}
                      onChange={(e) => updateAddressField(key, e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className={readOnlyClass}>
                      {address[key] || "Not provided"}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </ProfileSection>

          {/* ABOUT COMPANY */}
          <ProfileSection>
            <SectionHeader
              title="About Company"
              description="Introduce your company and working environment."
            />

            {isEditing ? (
              <textarea
                rows={5}
                value={profile.description}
                onChange={(e) => updateField("description", e.target.value)}
                className="w-full resize-y rounded-lg border border-[#E4E4E7] bg-white px-3 py-3 text-[13px] leading-6 text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#A1A1AA] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10"
                placeholder="Write about your company..."
              />
            ) : (
              <p className="whitespace-pre-line text-[13px] leading-6 text-[#52525B]">
                {profile.description || "No company description provided."}
              </p>
            )}
          </ProfileSection>
        </div>

        {/* RIGHT COLUMN */}
        <aside className="min-w-0 space-y-5">
          {/* COMPANY OVERVIEW */}
          <ProfileSection>
            <SectionHeader
              title="Company Overview"
              description="A quick summary of your organization."
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1">
              <OverviewItem
                icon={BriefcaseBusiness}
                label="Industry"
                value={profile.industry}
              />

              <OverviewItem
                icon={Users}
                label="Company Size"
                value={profile.companySize}
              />

              <OverviewItem
                icon={CalendarDays}
                label="Founded"
                value={profile.founded}
              />

              <OverviewItem
                icon={MapPin}
                label="Location"
                value={profile.location}
              />
            </div>
          </ProfileSection>

          {/* SOCIAL MEDIA */}
          <ProfileSection>
            <SectionHeader
              title="Social Media"
              description="Connect your company's social media profile."
            />

            <div>
              <label className={labelClass}>Facebook</label>

              {isEditing ? (
                <input
                  type="url"
                  value={profile.facebook}
                  onChange={(e) => updateField("facebook", e.target.value)}
                  className={inputClass}
                  placeholder="https://facebook.com/your-company"
                />
              ) : profile.facebook ? (
                <a
                  href={profile.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all text-[13px] font-medium text-[#1936B8] transition hover:text-[#142C96] hover:underline"
                >
                  {profile.facebook}
                </a>
              ) : (
                <p className="text-[13px] text-[#A1A1AA]">Not provided</p>
              )}
            </div>
          </ProfileSection>

          {/* PUBLIC PROFILE PREVIEW */}
          <ProfileSection>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
                <Globe size={16} />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-[#18181B]">
                  Public Profile
                </h2>

                <p className="text-[10px] text-[#A1A1AA]">
                  Candidate-facing preview
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
                  {logoPreview || logoUrl ? (
                    <img
                      src={logoPreview || logoUrl}
                      alt="Company logo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Building2 size={21} className="text-[#A1A1AA]" />
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-[13px] font-semibold text-[#18181B]">
                    {profile.name || "Company Name"}
                  </h3>

                  <p className="mt-0.5 text-[11px] text-[#71717A]">
                    {profile.industry || "Industry not provided"}
                  </p>
                </div>
              </div>

              <div className="mt-3 border-t border-[#E4E4E7] pt-3">
                <p className="line-clamp-3 text-[11px] leading-5 text-[#71717A]">
                  {profile.description || "No description provided."}
                </p>
              </div>

              {profile.location && (
                <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#71717A]">
                  <MapPin size={12} />
                  <span className="truncate">{profile.location}</span>
                </div>
              )}
            </div>
          </ProfileSection>
        </aside>
      </div>

      {isEditing && (
        <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white/95 p-2 shadow-[0_8px_30px_rgba(24,24,27,0.12)] backdrop-blur-md">
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-4 text-xs font-semibold text-[#52525B] transition hover:border-[#D4D4D8] hover:bg-[#F4F4F5] disabled:opacity-50"
          >
            <X size={15} />
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#1936B8] px-4 text-xs font-semibold text-white transition hover:bg-[#142C96] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      )}
    </div>
  );
}
