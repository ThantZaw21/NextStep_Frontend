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
} from "lucide-react";

const initialProfile = {
  name: "NextStep Technologies",
  industry: "Information Technology",
  website: "https://www.example.com",
  email: "contact@example.com",
  location: "Yangon, Myanmar",
  companySize: "11–50 employees",
  founded: "2020",
  description:
    "We are a technology-focused company building innovative digital solutions and creating opportunities for talented professionals.",
  about:
    "Our company focuses on developing modern software solutions, digital platforms, and technology services. We believe in continuous learning, collaboration, and creating meaningful career opportunities for talented individuals.\n\nWe are committed to building a professional environment where people can grow their skills, contribute to impactful projects, and develop their careers.",
  linkedin: "https://linkedin.com/company/example",
  facebook: "https://facebook.com/example",
  instagram: "https://instagram.com/example",
};

const initialAddress = {
  country_id: "",
  region_state_id: "",
  city_id: "",
  township_id: "",
  ward_id: "",
  street_id: "",
  address_line: "",
  postal_code: "",
};

// Change these URLs if your Laravel API uses different routes.
const ADDRESS_ENDPOINTS = {
  countries: "/api/addresses/countries",
  regions: "/api/addresses/regions",
  cities: "/api/addresses/cities",
  townships: "/api/addresses/townships",
  wards: "/api/addresses/wards",
  streets: "/api/addresses/streets",
};

const getOptionList = (payload) => {
  const list = payload?.data?.data ?? payload?.data ?? payload;
  return Array.isArray(list) ? list : [];
};

export default function CompanyProfile() {
  const [profile, setProfile] = useState(initialProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const [logoPreview, setLogoPreview] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);

  const [address, setAddress] = useState(initialAddress);

  const [addressOptions, setAddressOptions] = useState({
    countries: [],
    regions: [],
    cities: [],
    townships: [],
    wards: [],
    streets: [],
  });

  const [addressLoading, setAddressLoading] = useState(false);

  // Update company profile fields
  const updateField = (field, value) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);
  };

  // Update address fields and reset dependent fields
  const updateAddressField = (field, value) => {
    const resetFields = {
      country_id: [
        "region_state_id",
        "city_id",
        "township_id",
        "ward_id",
        "street_id",
      ],
      region_state_id: ["city_id", "township_id", "ward_id", "street_id"],
      city_id: ["township_id", "ward_id", "street_id"],
      township_id: ["ward_id", "street_id"],
      ward_id: ["street_id"],
    };

    setAddress((current) => {
      const next = {
        ...current,
        [field]: value,
      };

      (resetFields[field] || []).forEach((dependentField) => {
        next[dependentField] = "";
      });

      return next;
    });

    setSaved(false);
  };

  // Load address dropdown options from Laravel
  const loadAddressOptions = async (key, params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(
        ([, value]) => value !== "" && value != null,
      ),
    ).toString();

    try {
      setAddressLoading(true);

      const response = await fetch(
        `${ADDRESS_ENDPOINTS[key]}${query ? `?${query}` : ""}`,
        {
          headers: {
            Accept: "application/json",
          },
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error(`Unable to load ${key}.`);
      }

      const payload = await response.json();

      setAddressOptions((current) => ({
        ...current,
        [key]: getOptionList(payload),
      }));
    } catch (error) {
      console.error(error);

      setAddressOptions((current) => ({
        ...current,
        [key]: [],
      }));
    } finally {
      setAddressLoading(false);
    }
  };

  // Load countries initially
  useEffect(() => {
    loadAddressOptions("countries");
  }, []);

  // Country -> Regions / States
  useEffect(() => {
    setAddressOptions((current) => ({
      ...current,
      regions: [],
      cities: [],
      townships: [],
      wards: [],
      streets: [],
    }));

    if (address.country_id) {
      loadAddressOptions("regions", {
        country_id: address.country_id,
      });
    }
  }, [address.country_id]);

  // Region / State -> Cities
  useEffect(() => {
    setAddressOptions((current) => ({
      ...current,
      cities: [],
      townships: [],
      wards: [],
      streets: [],
    }));

    if (address.region_state_id) {
      loadAddressOptions("cities", {
        region_state_id: address.region_state_id,
      });
    }
  }, [address.region_state_id]);

  // City -> Townships
  useEffect(() => {
    setAddressOptions((current) => ({
      ...current,
      townships: [],
      wards: [],
      streets: [],
    }));

    if (address.city_id) {
      loadAddressOptions("townships", {
        city_id: address.city_id,
      });
    }
  }, [address.city_id]);

  // Township -> Wards
  useEffect(() => {
    setAddressOptions((current) => ({
      ...current,
      wards: [],
      streets: [],
    }));

    if (address.township_id) {
      loadAddressOptions("wards", {
        township_id: address.township_id,
      });
    }
  }, [address.township_id]);

  // Ward -> Streets
  useEffect(() => {
    setAddressOptions((current) => ({
      ...current,
      streets: [],
    }));

    if (address.ward_id) {
      loadAddressOptions("streets", {
        ward_id: address.ward_id,
      });
    }
  }, [address.ward_id]);

  // Handle logo and cover uploads
  const handleImageChange = (event, type) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    const preview = URL.createObjectURL(file);

    if (type === "logo") {
      setLogoPreview(preview);
    } else {
      setCoverPreview(preview);
    }
  };

  // Save profile (frontend mock)
  const handleSave = () => {
    setIsEditing(false);
    setSaved(true);
  };

  // Cancel editing
  const handleCancel = () => {
    setProfile(initialProfile);
    setLogoPreview(null);
    setCoverPreview(null);
    setAddress(initialAddress);
    setIsEditing(false);
    setSaved(false);
  };

  // Profile completion
  const completionFields = [
    profile.name,
    profile.industry,
    profile.website,
    profile.email,
    profile.location,
    profile.companySize,
    profile.founded,
    profile.description,
    profile.about,
    address.country_id,
    address.region_state_id,
    address.city_id,
    address.township_id,
    address.ward_id,
    address.street_id,
    address.address_line,
  ];

  const completedFields = completionFields.filter((field) =>
    field?.trim(),
  ).length;

  const completion = Math.round(
    (completedFields / completionFields.length) * 100,
  );

  const inputClass =
    "w-full px-4 py-3 rounded-lg border border-zinc-200 bg-white text-sm text-[#18181B] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition";

  const labelClass = "block text-xs font-semibold text-zinc-600 mb-2";

  const addressFields = [
    {
      key: "country_id",
      label: "Country",
      options: addressOptions.countries,
      disabled: false,
    },
    {
      key: "region_state_id",
      label: "Region / State",
      options: addressOptions.regions,
      disabled: !address.country_id,
    },
    {
      key: "city_id",
      label: "City",
      options: addressOptions.cities,
      disabled: !address.region_state_id,
    },
    {
      key: "township_id",
      label: "Township",
      options: addressOptions.townships,
      disabled: !address.city_id,
    },
    {
      key: "ward_id",
      label: "Ward",
      options: addressOptions.wards,
      disabled: !address.township_id,
    },
    {
      key: "street_id",
      label: "Street",
      options: addressOptions.streets,
      disabled: !address.ward_id,
    },
  ];

  const getAddressName = (key) => {
    return (
      addressOptions[
        {
          country_id: "countries",
          region_state_id: "regions",
          city_id: "cities",
          township_id: "townships",
          ward_id: "wards",
          street_id: "streets",
        }[key]
      ]?.find((option) => String(option.id) === String(address[key]))?.name ||
      "Not provided"
    );
  };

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
                className="flex items-center gap-2 px-4 py-2.5 border border-zinc-200 rounded-lg text-sm font-semibold text-zinc-600 hover:bg-zinc-100"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSave}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#18181B] text-white rounded-lg text-sm font-semibold hover:bg-zinc-800"
              >
                <Save size={16} />
                Save Changes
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

        {/* Profile Completion */}
        {/* <div className="bg-white border border-zinc-200 rounded-xl p-5 md:p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
            <div>
              <h2 className="font-bold text-[#18181B]">Profile Completion</h2>

              <p className="text-xs text-zinc-500 mt-1">
                Complete your company information to build trust with job
                seekers.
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
        </div> */}

        {/* Company Profile Header */}
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden mb-6">
          {/* Cover Image */}
          <div className="relative h-48 md:h-64 bg-zinc-100">
            {coverPreview ? (
              <img
                src={coverPreview}
                alt="Company cover"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-[#27272A] flex items-center justify-center">
                <Building2 size={64} className="text-white/10" />
              </div>
            )}

            {isEditing && (
              <label className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 bg-white/95 text-zinc-700 rounded-lg text-xs font-semibold cursor-pointer hover:bg-white shadow-sm">
                <Camera size={15} />
                Edit cover photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageChange(e, "cover")}
                />
              </label>
            )}
          </div>

          {/* Company Information */}
          <div className="px-6 md:px-8 pb-7">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
              {/* Logo and Details */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-5">
                {/* Company Logo */}
                <div className="relative -mt-14 shrink-0">
                  <div className="w-28 h-28 rounded-xl border-4 border-white bg-white shadow-sm overflow-hidden flex items-center justify-center">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Company logo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Building2 size={42} className="text-zinc-400" />
                    )}
                  </div>

                  {isEditing && (
                    <label className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[#18181B] text-white flex items-center justify-center cursor-pointer hover:bg-[#2563EB] transition">
                      <Camera size={15} />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageChange(e, "logo")}
                      />
                    </label>
                  )}
                </div>

                {/* Company Details */}
                <div className="min-w-0 pb-1">
                  {isEditing ? (
                    <input
                      value={profile.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className={`${inputClass} max-w-md font-bold text-xl`}
                      placeholder="Company name"
                    />
                  ) : (
                    <h2 className="text-2xl font-bold text-[#18181B]">
                      {profile.name}
                    </h2>
                  )}

                  <p className="text-sm text-zinc-500 mt-1">
                    {profile.industry}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 text-xs text-zinc-500">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={14} />
                      {profile.location}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Users size={14} />
                      {profile.companySize}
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

              {/* Actions */}
              <div className="flex items-center gap-2 md:pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setSaved(false);
                    setIsEditing(true);
                  }}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#18181B] text-white rounded-lg text-sm font-semibold hover:bg-zinc-700 transition"
                >
                  <Pencil size={15} />
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Company Information */}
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
                <div>
                  <label className={labelClass}>Company Name</label>

                  {isEditing ? (
                    <input
                      value={profile.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-sm text-[#18181B] font-medium">
                      {profile.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Industry</label>

                  {isEditing ? (
                    <input
                      value={profile.industry}
                      onChange={(e) => updateField("industry", e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-sm text-[#18181B] font-medium">
                      {profile.industry}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Company Website</label>

                  {isEditing ? (
                    <input
                      value={profile.website}
                      onChange={(e) => updateField("website", e.target.value)}
                      className={inputClass}
                      placeholder="https://example.com"
                    />
                  ) : (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-[#2563EB] hover:underline break-all"
                    >
                      {profile.website}
                    </a>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Contact Email</label>

                  {isEditing ? (
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-sm text-[#18181B] font-medium">
                      {profile.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Company Size</label>

                  {isEditing ? (
                    <select
                      value={profile.companySize}
                      onChange={(e) =>
                        updateField("companySize", e.target.value)
                      }
                      className={inputClass}
                    >
                      <option>1–10 employees</option>
                      <option>11–50 employees</option>
                      <option>51–200 employees</option>
                      <option>201–500 employees</option>
                      <option>501–1000 employees</option>
                      <option>1000+ employees</option>
                    </select>
                  ) : (
                    <p className="text-sm text-[#18181B] font-medium">
                      {profile.companySize}
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Founded Year</label>

                  {isEditing ? (
                    <input
                      type="number"
                      value={profile.founded}
                      onChange={(e) => updateField("founded", e.target.value)}
                      className={inputClass}
                    />
                  ) : (
                    <p className="text-sm text-[#18181B] font-medium">
                      {profile.founded}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Public Location</label>

                  {isEditing ? (
                    <input
                      value={profile.location}
                      onChange={(e) => updateField("location", e.target.value)}
                      className={inputClass}
                      placeholder="City, Country (e.g. Yangon, Myanmar)"
                    />
                  ) : (
                    <p className="text-sm text-[#18181B] font-medium">
                      {profile.location}
                    </p>
                  )}

                  <p className="text-xs text-zinc-400 mt-2">
                    This general location can be shown publicly to job seekers.
                  </p>
                </div>
              </div>
            </section>

            {/* Business Address */}
            <section className="bg-white border border-zinc-200 rounded-xl p-5 md:p-6">
              <div className="mb-6">
                <h2 className="font-bold text-[#18181B]">Business Address</h2>
                <p className="text-xs text-zinc-500 mt-1">
                  Enter your company's registered or physical business address.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Country */}
                <div>
                  <label className={labelClass}>Country</label>
                  <input
                    type="text"
                    value={address.country}
                    onChange={(e) =>
                      updateAddressField("country", e.target.value)
                    }
                    disabled={!isEditing}
                    className={inputClass}
                    placeholder="e.g. Myanmar"
                  />
                </div>

                {/* State / Region */}
                <div>
                  <label className={labelClass}>State / Region</label>
                  <input
                    type="text"
                    value={address.region_state}
                    onChange={(e) =>
                      updateAddressField("region_state", e.target.value)
                    }
                    disabled={!isEditing}
                    className={inputClass}
                    placeholder="e.g. Yangon Region"
                  />
                </div>

                {/* City */}
                <div>
                  <label className={labelClass}>City</label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) => updateAddressField("city", e.target.value)}
                    disabled={!isEditing}
                    className={inputClass}
                    placeholder="e.g. Yangon"
                  />
                </div>

                {/* Township */}
                <div>
                  <label className={labelClass}>Township</label>
                  <input
                    type="text"
                    value={address.township}
                    onChange={(e) =>
                      updateAddressField("township", e.target.value)
                    }
                    disabled={!isEditing}
                    className={inputClass}
                    placeholder="e.g. Kamayut Township"
                  />
                </div>

                {/* Ward */}
                <div>
                  <label className={labelClass}>Ward</label>
                  <input
                    type="text"
                    value={address.ward}
                    onChange={(e) => updateAddressField("ward", e.target.value)}
                    disabled={!isEditing}
                    className={inputClass}
                    placeholder="e.g. Ward 5"
                  />
                </div>

                {/* Street */}
                <div>
                  <label className={labelClass}>Street / Road</label>
                  <input
                    type="text"
                    value={address.street}
                    onChange={(e) =>
                      updateAddressField("street", e.target.value)
                    }
                    disabled={!isEditing}
                    className={inputClass}
                    placeholder="e.g. Pyay Road"
                  />
                </div>

                {/* Address Line */}
                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Building / House Number and Address Line
                  </label>
                  <input
                    type="text"
                    value={address.address_line}
                    onChange={(e) =>
                      updateAddressField("address_line", e.target.value)
                    }
                    disabled={!isEditing}
                    className={inputClass}
                    placeholder="e.g. No. 123, Building A, Floor 5"
                  />
                </div>

                {/* Postal Code */}
                <div>
                  <label className={labelClass}>Postal Code</label>
                  <input
                    type="text"
                    value={address.postal_code}
                    onChange={(e) =>
                      updateAddressField("postal_code", e.target.value)
                    }
                    disabled={!isEditing}
                    className={inputClass}
                    placeholder="e.g. 11041"
                  />
                </div>
              </div>

              <p className="text-xs text-zinc-400 mt-5">
                Please provide an accurate business address so applicants and
                authorized representatives can identify your company's location.
              </p>
            </section>

            {/* About Company */}
            <section className="bg-white border border-zinc-200 rounded-xl p-5 md:p-6">
              <h2 className="font-bold text-[#18181B]">About Company</h2>

              <p className="text-xs text-zinc-500 mt-1 mb-5">
                Introduce your company, mission, and working environment.
              </p>

              <div className="mb-5">
                <label className={labelClass}>Short Description</label>

                {isEditing ? (
                  <textarea
                    rows={3}
                    value={profile.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    className={inputClass}
                    placeholder="Write a short company introduction..."
                  />
                ) : (
                  <p className="text-sm text-zinc-600 leading-7">
                    {profile.description}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Company Overview</label>

                {isEditing ? (
                  <textarea
                    rows={7}
                    value={profile.about}
                    onChange={(e) => updateField("about", e.target.value)}
                    className={inputClass}
                    placeholder="Tell job seekers about your company..."
                  />
                ) : (
                  <p className="text-sm text-zinc-600 leading-7 whitespace-pre-line">
                    {profile.about}
                  </p>
                )}
              </div>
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
                      {profile.industry}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users size={18} className="text-zinc-400 mt-0.5" />

                  <div>
                    <p className="text-xs text-zinc-400">Company Size</p>

                    <p className="text-sm font-medium text-[#18181B] mt-1">
                      {profile.companySize}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays size={18} className="text-zinc-400 mt-0.5" />

                  <div>
                    <p className="text-xs text-zinc-400">Founded</p>

                    <p className="text-sm font-medium text-[#18181B] mt-1">
                      {profile.founded}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-zinc-400 mt-0.5" />

                  <div>
                    <p className="text-xs text-zinc-400">Location</p>

                    <p className="text-sm font-medium text-[#18181B] mt-1">
                      {profile.location}
                    </p>
                  </div>
                </div>
              </div>
            </section>
            {/* Social Links */}
            <section className="bg-white border border-zinc-200 rounded-xl p-5 md:p-6">
              <h2 className="font-bold text-[#18181B]">Social Media</h2>

              <p className="text-xs text-zinc-500 mt-1 mb-5">
                Connect your company's social media profiles.
              </p>

              <div className="space-y-4">
                {[
                  {
                    key: "linkedin",
                    label: "LinkedIn",
                    Icon: BriefcaseBusiness,
                  },
                  {
                    key: "facebook",
                    label: "Facebook",
                    Icon: Globe,
                  },
                  {
                    key: "instagram",
                    label: "Instagram",
                    Icon: Camera,
                  },
                ].map(({ key, label, Icon }) => (
                  <div key={key} className="flex items-center gap-3">
                    <div className="w-10 h-10 shrink-0 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-600">
                      <Icon size={18} />
                    </div>

                    {isEditing ? (
                      <div className="flex-1">
                        <label className={labelClass}>{label}</label>

                        <input
                          value={profile[key]}
                          onChange={(e) => updateField(key, e.target.value)}
                          className={inputClass}
                          placeholder={`${label} URL`}
                        />
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <p className="text-xs text-zinc-400">{label}</p>

                        <a
                          href={profile[key] || "#"}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-[#2563EB] hover:underline break-all"
                        >
                          {profile[key] || "Not provided"}
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
            {/* Public Profile Preview */}
            <section className="bg-white border border-zinc-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Globe size={17} className="text-zinc-500" />

                <h2 className="font-bold text-[#18181B]">Public Profile</h2>
              </div>

              <p className="text-xs text-zinc-500 leading-5 mb-4">
                This information will be displayed to job seekers when they view
                your company profile.
              </p>

              <div className="border border-zinc-200 rounded-lg p-4">
                <div className="w-11 h-11 rounded-lg bg-zinc-100 flex items-center justify-center mb-3">
                  <Building2 size={22} className="text-zinc-500" />
                </div>

                <h3 className="font-bold text-sm text-[#18181B]">
                  {profile.name}
                </h3>

                <p className="text-xs text-zinc-500 mt-1">{profile.industry}</p>

                <p className="text-xs text-zinc-500 mt-3 line-clamp-3">
                  {profile.description}
                </p>
              </div>

              <p className="text-[11px] text-zinc-400 mt-3">
                Public visibility depends on company verification.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
