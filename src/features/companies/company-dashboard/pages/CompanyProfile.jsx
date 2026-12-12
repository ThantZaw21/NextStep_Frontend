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
  X,
  BriefcaseBusiness,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import companyService from "../../../../services/api/companyService";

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
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoError, setLogoError] = useState("");

  // Release temporary preview URL when the component unmounts.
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

  // Upload company logo immediately after selection.
  const handleLogoUpload = async (event) => {
    const file = event.target.files?.[0];

    // Reset input so the same file can be selected again.
    event.target.value = "";

    if (!file || !companyId || uploadingLogo) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setLogoError("Only JPEG, PNG, and WebP images are allowed.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setLogoError("Company logo must not exceed 2 MB.");
      return;
    }

    const preview = URL.createObjectURL(file);

    setLogoPreview(preview);
    setLogoError("");
    setUploadingLogo(true);

    try {
      const response = await companyService.uploadCompanyLogo(companyId, file);

      const uploadedLogoUrl = response?.data?.logo_url;

      if (!response?.success || !uploadedLogoUrl) {
        throw new Error(response?.message || "Unable to upload company logo.");
      }

      // Save permanent URL returned by Laravel.
      setLogoUrl(uploadedLogoUrl);
      setLogoPreview(null);

      setSaved(false);
    } catch (err) {
      console.error("Company logo upload failed:", err);

      setLogoPreview(null);

      setLogoError(
        err.message || "Unable to upload company logo. Please try again.",
      );
    } finally {
      setUploadingLogo(false);
    }
  };

  // Save company profile to the backend.
  const handleSave = async () => {
    if (!companyId || saving) return;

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

      const updatedProfile = mapCompanyToProfile(updatedCompany);
      const updatedAddress = mapCompanyToAddress(updatedCompany.address);
      const updatedAddressIds = mapAddressToIds(updatedCompany.address);

      setProfile(updatedProfile);
      setOriginalProfile(updatedProfile);

      setAddress(updatedAddress);
      setOriginalAddress(updatedAddress);

      setAddressIds(updatedAddressIds);

      setSaved(true);
      setIsEditing(false);
    } catch (err) {
      console.error("Company profile update failed:", err);

      setSaveError(
        err.message || "Unable to save company profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Restore the last server-saved values.
  const handleCancel = () => {
    setProfile(originalProfile);
    setAddress(originalAddress);

    setSaveError("");
    setSaved(false);
    setIsEditing(false);
  };

  const inputClass =
    "w-full px-4 py-3 rounded-lg border border-zinc-200 bg-white text-sm text-[#18181B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition disabled:bg-zinc-50 disabled:text-zinc-500";

  const labelClass = "block text-xs font-semibold text-zinc-600 mb-2";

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
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle size={32} className="animate-spin text-[#2563EB]" />
          <p className="text-sm text-zinc-500">Loading company profile...</p>
        </div>
      </div>
    );
  }

  // Error state.
  if (error) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
        <div className="max-w-[700px] mx-auto mt-12 bg-white border border-zinc-200 rounded-xl p-8 text-center">
          <AlertCircle size={36} className="mx-auto text-red-500 mb-4" />

          <h2 className="text-lg font-bold text-[#18181B]">
            Unable to load company profile
          </h2>

          <p className="text-sm text-zinc-500 mt-2">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 px-5 py-2.5 bg-[#18181B] text-white rounded-lg text-sm font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div className="max-w-[1300px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
              <span>Company</span>
              <span>/</span>
              <span className="text-zinc-600">Company Profile</span>
            </div>

            <h1 className="text-2xl font-bold text-[#18181B]">
              Company Profile
            </h1>

            <p className="text-sm text-zinc-500 mt-1">
              Manage your company information and public profile.
            </p>
          </div>

          {!isEditing ? (
            <button
              type="button"
              onClick={() => {
                setSaved(false);
                setSaveError("");
                setIsEditing(true);
              }}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#18181B] text-white rounded-lg text-sm font-semibold hover:bg-zinc-800 transition"
            >
              <Pencil size={16} />
              Edit Profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2.5 border border-zinc-200 rounded-lg text-sm font-semibold text-zinc-600 hover:bg-zinc-100 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#18181B] text-white rounded-lg text-sm font-semibold hover:bg-zinc-800 disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>

        {/* Success Message */}
        {saved && (
          <div className="flex items-center gap-2 p-4 mb-6 bg-emerald-50 border border-emerald-100 rounded-xl text-sm text-emerald-700">
            <CheckCircle2 size={18} />
            Profile changes saved successfully.
          </div>
        )}

        {/* Save Error */}
        {saveError && (
          <div className="flex items-center gap-2 p-4 mb-6 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
            <AlertCircle size={18} />
            {saveError}
          </div>
        )}

        {/* Profile Completion */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 md:p-6 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-bold text-[#18181B]">Profile Completion</h2>
              <p className="text-xs text-zinc-500 mt-1">
                Complete your company information.
              </p>
            </div>

            <span className="text-xl font-bold text-[#18181B]">
              {completion}%
            </span>
          </div>

          <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2563EB] rounded-full transition-all"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>

        {/* Company Header */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {/* Company Logo */}
              <div className="relative shrink-0">
                <div className="w-28 h-28 rounded-xl border border-zinc-200 bg-zinc-50 shadow-sm overflow-hidden flex items-center justify-center">
                  {logoPreview || logoUrl ? (
                    <img
                      src={logoPreview || logoUrl}
                      alt="Company logo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 size={42} className="text-zinc-400" />
                  )}

                  {uploadingLogo && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-xl">
                      <LoaderCircle
                        size={28}
                        className="animate-spin text-white"
                      />
                    </div>
                  )}
                </div>

                {isEditing && (
                  <label
                    className={`absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[#18181B] text-white flex items-center justify-center transition ${
                      uploadingLogo
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer hover:bg-[#2563EB]"
                    }`}
                    title="Upload company logo"
                  >
                    <Camera size={15} />

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingLogo}
                      onChange={handleLogoUpload}
                    />
                  </label>
                )}
              </div>

              {/* Company Information */}
              <div className="min-w-0">
                <h2 className="text-2xl font-bold text-[#18181B]">
                  {profile.name || "Company Name"}
                </h2>

                <p className="text-sm text-zinc-500 mt-1">
                  {profile.industry || "Industry not provided"}
                </p>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-xs text-zinc-500">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} />
                    {profile.location || "Location not provided"}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Users size={14} />
                    {profile.companySize || "Company size not provided"}
                  </span>

                  {profile.website && (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-[#2563EB] hover:underline"
                    >
                      <Globe size={14} />
                      Website
                    </a>
                  )}
                </div>
              </div>
            </div>

            <p className="text-xs text-zinc-400">Company ID: {companyId}</p>
          </div>

          {/* Logo Upload Status */}
          {logoError && (
            <div className="flex items-center gap-2 mt-5 p-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600">
              <AlertCircle size={17} />
              {logoError}
            </div>
          )}

          {uploadingLogo && (
            <p className="text-xs text-blue-600 mt-4 flex items-center gap-2">
              <LoaderCircle size={14} className="animate-spin" />
              Uploading company logo...
            </p>
          )}

          {!uploadingLogo && isEditing && (
            <p className="text-xs text-zinc-400 mt-4">
              Upload a JPEG, PNG, or WebP image. Maximum size: 2 MB.
            </p>
          )}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <section className="bg-white border border-zinc-200 rounded-xl p-5 md:p-6">
              <div className="mb-6">
                <h2 className="font-bold text-[#18181B]">Basic Information</h2>
                <p className="text-xs text-zinc-500 mt-1">
                  Essential details about your company.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[
                  { key: "name", label: "Company Name" },
                  { key: "industry", label: "Industry" },
                  { key: "website", label: "Company Website" },
                  { key: "email", label: "Contact Email" },
                  { key: "phone", label: "Contact Phone" },
                  { key: "companySize", label: "Company Size" },
                  { key: "founded", label: "Founded Year" },
                ].map(({ key, label }) => (
                  <div key={key}>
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
                          key === "founded"
                            ? new Date().getFullYear()
                            : undefined
                        }
                        value={profile[key]}
                        onChange={(e) => updateField(key, e.target.value)}
                        className={inputClass}
                      />
                    ) : (
                      <p className="text-sm text-[#18181B] font-medium">
                        {profile[key] || "Not provided"}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Business Address */}
            <section className="bg-white border border-zinc-200 rounded-xl p-5 md:p-6">
              <div className="mb-6">
                <h2 className="font-bold text-[#18181B]">Business Address</h2>
                <p className="text-xs text-zinc-500 mt-1">
                  Your company's registered or physical business address.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {[
                  { key: "country", label: "Country" },
                  { key: "state", label: "State / Region" },
                  { key: "district", label: "District" },
                  { key: "township", label: "Township" },
                  { key: "ward", label: "Ward" },
                ].map(({ key, label }) => (
                  <div key={key}>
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
                  { key: "address_line", label: "Address Line" },
                  { key: "postal_code", label: "Postal Code" },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className={labelClass}>{label}</label>

                    {isEditing ? (
                      <input
                        type="text"
                        value={address[key]}
                        onChange={(e) =>
                          updateAddressField(key, e.target.value)
                        }
                        className={inputClass}
                      />
                    ) : (
                      <p className="text-sm text-[#18181B] font-medium">
                        {address[key] || "Not provided"}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* About Company */}
            <section className="bg-white border border-zinc-200 rounded-xl p-5 md:p-6">
              <h2 className="font-bold text-[#18181B]">About Company</h2>

              <p className="text-xs text-zinc-500 mt-1 mb-5">
                Introduce your company and working environment.
              </p>

              {isEditing ? (
                <textarea
                  rows={5}
                  value={profile.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  className={inputClass}
                  placeholder="Write about your company..."
                />
              ) : (
                <p className="text-sm text-zinc-600 leading-7 whitespace-pre-line">
                  {profile.description || "No company description provided."}
                </p>
              )}
            </section>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Company Overview */}
            <section className="bg-white border border-zinc-200 rounded-xl p-5">
              <h2 className="font-bold text-[#18181B] mb-5">
                Company Overview
              </h2>

              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <BriefcaseBusiness
                    size={18}
                    className="text-zinc-400 mt-0.5"
                  />
                  <div>
                    <p className="text-xs text-zinc-400">Industry</p>
                    <p className="text-sm font-medium text-[#18181B] mt-1">
                      {profile.industry || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users size={18} className="text-zinc-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-zinc-400">Company Size</p>
                    <p className="text-sm font-medium text-[#18181B] mt-1">
                      {profile.companySize || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays size={18} className="text-zinc-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-zinc-400">Founded</p>
                    <p className="text-sm font-medium text-[#18181B] mt-1">
                      {profile.founded || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-zinc-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-zinc-400">Location</p>
                    <p className="text-sm font-medium text-[#18181B] mt-1">
                      {profile.location || "Not provided"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Social Media */}
            <section className="bg-white border border-zinc-200 rounded-xl p-5">
              <h2 className="font-bold text-[#18181B]">Social Media</h2>

              <p className="text-xs text-zinc-500 mt-1 mb-5">
                Connect your company's social media profile.
              </p>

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
                    className="text-sm text-[#2563EB] hover:underline break-all"
                  >
                    {profile.facebook}
                  </a>
                ) : (
                  <p className="text-sm text-zinc-500">Not provided</p>
                )}
              </div>
            </section>

            {/* Public Profile Preview */}
            <section className="bg-white border border-zinc-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Globe size={17} className="text-zinc-500" />
                <h2 className="font-bold text-[#18181B]">Public Profile</h2>
              </div>

              <p className="text-xs text-zinc-500 leading-5 mb-4">
                Preview how job seekers may see your company information.
              </p>

              <div className="border border-zinc-200 rounded-lg p-4">
                <div className="w-11 h-11 rounded-lg bg-zinc-100 overflow-hidden flex items-center justify-center mb-3">
                  {logoPreview || logoUrl ? (
                    <img
                      src={logoPreview || logoUrl}
                      alt="Company logo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 size={22} className="text-zinc-500" />
                  )}
                </div>

                <h3 className="font-bold text-sm text-[#18181B]">
                  {profile.name || "Company Name"}
                </h3>

                <p className="text-xs text-zinc-500 mt-1">
                  {profile.industry || "Industry not provided"}
                </p>

                <p className="text-xs text-zinc-500 mt-3 line-clamp-3">
                  {profile.description || "No description provided."}
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
