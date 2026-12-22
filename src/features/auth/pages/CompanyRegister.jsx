import { Button, Input, Select, Textarea } from "../../../components/ui";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import axiosClient from "../../../services/axios";

import {
  getCountries,
  getStates,
  getDistricts,
  getTownships,
  getWards,
} from "../../../services/api/locationApi";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  Users,
  Globe,
  BriefcaseBusiness,
} from "lucide-react";

import {
  register,
  verifyRegistrationEmail,
  resendRegistrationCode,
  registerCompany,
} from "../../../services/api/authApi";

// Initial account information
const initialAccount = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
};

// Initial company information
const initialCompany = {
  name: "",
  registration_number: "",
  description: "",
  email: "",
  phone: "",
  website: "",
  industry: "",
  company_size: "",
  founded_year: "",
  facebook_url: "",

  // Address information
  country_name: "",
  country_id: "",
  state_name: "",
  state_id: "",
  district_name: "",
  district_id: "",
  township_name: "",
  township_id: "",
  ward_name: "",
  ward_id: "",
  address_line: "",
  postal_code: "",
};

// Registration steps
const steps = [
  { number: 1, label: "Account" },
  { number: 2, label: "Verification" },
  { number: 3, label: "Company profile" },
];

export default function CompanyRegister() {
  const navigate = useNavigate();
  const { executeRecaptcha } = useGoogleReCaptcha();

  // Registration states
  const [currentStep, setCurrentStep] = useState(1);
  const [account, setAccount] = useState(initialAccount);
  const [company, setCompany] = useState(initialCompany);
  const [otp, setOtp] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [industries, setIndustries] = useState([]);
  const [industriesLoading, setIndustriesLoading] = useState(false);

  // Location data
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [townships, setTownships] = useState([]);
  const [wards, setWards] = useState([]);

  const usesMyanmarLocations =
    company.country_name.trim().toLowerCase() === "myanmar";

  // Location loading states
  const [locationLoading, setLocationLoading] = useState({
    countries: false,
    states: false,
    districts: false,
    townships: false,
    wards: false,
  });

  // --------------------------------------------------
  // INDUSTRIES API
  // --------------------------------------------------
  useEffect(() => {
    if (currentStep !== 3) return;

    let cancelled = false;

    async function loadIndustries() {
      setIndustriesLoading(true);

      try {
        const response = await axiosClient.get("/v1/industries");
        const data = response?.industries ?? response?.data?.industries ?? [];

        if (!cancelled) {
          setIndustries(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (!cancelled) {
          setIndustries([]);
          console.error("Failed to load industries:", error);
        }
      } finally {
        if (!cancelled) {
          setIndustriesLoading(false);
        }
      }
    }

    loadIndustries();

    return () => {
      cancelled = true;
    };
  }, [currentStep]);

  // --------------------------------------------------
  // LOCATION API
  // --------------------------------------------------

  // Load countries
  useEffect(() => {
    let cancelled = false;

    async function loadCountries() {
      setLocationLoading((prev) => ({
        ...prev,
        countries: true,
      }));

      try {
        const data = await getCountries();

        if (!cancelled) {
          setCountries(data);
        }
      } catch (error) {
        if (!cancelled) {
          setCountries([]);
          console.error("Failed to load countries:", error);
        }
      } finally {
        if (!cancelled) {
          setLocationLoading((prev) => ({
            ...prev,
            countries: false,
          }));
        }
      }
    }

    loadCountries();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (
      company.country_name.trim().toLowerCase() !== "myanmar" ||
      company.country_id
    )
      return;

    const myanmar = countries.find(
      (country) => country.name.toLowerCase() === "myanmar",
    );

    if (myanmar) {
      setCompany((prev) => ({
        ...prev,
        country_id: String(myanmar.id),
      }));
    }
  }, [countries, company.country_name, company.country_id]);

  // Load states when country changes
  useEffect(() => {
    let cancelled = false;

    async function loadStates() {
      if (!company.country_id) {
        setStates([]);
        return;
      }

      setLocationLoading((prev) => ({
        ...prev,
        states: true,
      }));

      try {
        const data = await getStates(company.country_id);

        if (!cancelled) {
          setStates(data);
        }
      } catch (error) {
        if (!cancelled) {
          setStates([]);
          console.error("Failed to load states:", error);
        }
      } finally {
        if (!cancelled) {
          setLocationLoading((prev) => ({
            ...prev,
            states: false,
          }));
        }
      }
    }

    loadStates();

    return () => {
      cancelled = true;
    };
  }, [company.country_id]);

  // Load districts when state changes
  useEffect(() => {
    let cancelled = false;

    async function loadDistricts() {
      if (!company.state_id) {
        setDistricts([]);
        return;
      }

      setLocationLoading((prev) => ({
        ...prev,
        districts: true,
      }));

      try {
        const data = await getDistricts(company.state_id);

        if (!cancelled) {
          setDistricts(data);
        }
      } catch (error) {
        if (!cancelled) {
          setDistricts([]);
          console.error("Failed to load districts:", error);
        }
      } finally {
        if (!cancelled) {
          setLocationLoading((prev) => ({
            ...prev,
            districts: false,
          }));
        }
      }
    }

    loadDistricts();

    return () => {
      cancelled = true;
    };
  }, [company.state_id]);

  // Load townships when district changes
  useEffect(() => {
    let cancelled = false;

    async function loadTownships() {
      if (!company.district_id) {
        setTownships([]);
        return;
      }

      setLocationLoading((prev) => ({
        ...prev,
        townships: true,
      }));

      try {
        const data = await getTownships(company.district_id);

        if (!cancelled) {
          setTownships(data);
        }
      } catch (error) {
        if (!cancelled) {
          setTownships([]);
          console.error("Failed to load townships:", error);
        }
      } finally {
        if (!cancelled) {
          setLocationLoading((prev) => ({
            ...prev,
            townships: false,
          }));
        }
      }
    }

    loadTownships();

    return () => {
      cancelled = true;
    };
  }, [company.district_id]);

  // Load wards when township changes
  useEffect(() => {
    let cancelled = false;

    async function loadWards() {
      if (!company.township_id) {
        setWards([]);
        return;
      }

      setLocationLoading((prev) => ({
        ...prev,
        wards: true,
      }));

      try {
        const data = await getWards(company.township_id);

        if (!cancelled) {
          setWards(data);
        }
      } catch (error) {
        if (!cancelled) {
          setWards([]);
          console.error("Failed to load wards:", error);
        }
      } finally {
        if (!cancelled) {
          setLocationLoading((prev) => ({
            ...prev,
            wards: false,
          }));
        }
      }
    }

    loadWards();

    return () => {
      cancelled = true;
    };
  }, [company.township_id]);

  // --------------------------------------------------
  // FORM HANDLERS
  // --------------------------------------------------

  // Account input handler
  const updateAccount = (e) => {
    const { name, value } = e.target;

    setAccount((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Company input handler
  const updateCompany = (e) => {
    const { name, value } = e.target;

    setCompany((prev) => {
      const updated = {
        ...prev,
        [name]: value,
      };

      if (name === "country_name") {
        const isMyanmar = value.trim().toLowerCase() === "myanmar";

        const myanmar = countries.find(
          (country) => country.name.toLowerCase() === "myanmar",
        );

        updated.country_id = isMyanmar ? String(myanmar?.id || "") : "";
        updated.state_name = "";
        updated.district_name = "";
        updated.township_name = "";
        updated.ward_name = "";
        updated.state_id = "";
        updated.district_id = "";
        updated.township_id = "";
        updated.ward_id = "";
      }

      // Reset dependent locations
      if (name === "country_id") {
        updated.state_id = "";
        updated.district_id = "";
        updated.township_id = "";
        updated.ward_id = "";
      }

      if (name === "state_id") {
        updated.district_name = "";
        updated.township_name = "";
        updated.ward_name = "";
        updated.district_id = "";
        updated.township_id = "";
        updated.ward_id = "";
      }

      if (name === "district_id") {
        updated.township_name = "";
        updated.ward_name = "";
        updated.township_id = "";
        updated.ward_id = "";
      }

      if (name === "township_id") {
        updated.ward_name = "";
        updated.ward_id = "";
      }

      return updated;
    });

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // --------------------------------------------------
  // STEP 1: ACCOUNT REGISTRATION
  // --------------------------------------------------

  async function handleAccountSubmit(e) {
    e.preventDefault();

    setErrors({});
    setMessage("");
    setMessageType("");

    if (!executeRecaptcha) {
      setMessage("Security verification is not ready. Please try again.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    const form = new FormData(e.currentTarget);

    try {
      const recaptchaToken = await executeRecaptcha("register");

      if (!recaptchaToken) {
        throw new Error("Security verification failed. Please try again.");
      }

      const result = await register({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        password_confirmation: form.get("password_confirmation"),
        account_type: "company",
        recaptcha_token: recaptchaToken,
      });

      setMessage(result.message || "Verification code sent.");
      setMessageType("success");
      setCurrentStep(2);
    } catch (error) {
      setErrors(error.fields || {});
      setMessage(error.message || "Registration failed.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  // --------------------------------------------------
  // STEP 2: EMAIL VERIFICATION
  // --------------------------------------------------

  async function handleVerifyOtp(e) {
    e.preventDefault();

    setErrors({});
    setMessage("");
    setMessageType("");

    // Validate OTP
    if (!/^\d{6}$/.test(otp)) {
      setErrors({
        otp: "Enter the six-digit verification code.",
      });

      return;
    }

    setLoading(true);

    try {
      const result = await verifyRegistrationEmail({
        email: account.email,
        otp: otp,
      });

      // Save authentication token
      if (!result.token) {
        throw new Error("Authentication token was not returned.");
      }

      localStorage.setItem("auth_token", result.token);

      setMessage(result.message || "Email verified successfully.");
      setMessageType("success");
      setCurrentStep(3);
    } catch (error) {
      setErrors(error.fields || {});
      setMessage(error.message || "OTP verification failed.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  // Resend OTP
  async function handleResendOtp() {
    setResending(true);
    setErrors({});
    setMessage("");
    setMessageType("");

    try {
      const result = await resendRegistrationCode(account.email);

      setMessage(result.message || "A new verification code has been sent.");
      setMessageType("success");
    } catch (error) {
      setErrors(error.fields || {});
      setMessage(error.message || "Could not resend verification code.");
      setMessageType("error");
    } finally {
      setResending(false);
    }
  }

  // --------------------------------------------------
  // STEP 3: COMPANY REGISTRATION
  // --------------------------------------------------

  async function handleCompanySubmit(event) {
    event.preventDefault();

    setLoading(true);
    setErrors({});
    setMessage("");
    setMessageType("");

    try {
      const result = await registerCompany(company);

      setMessage(
        result.message ||
          "Your company profile has been registered successfully.",
      );

      setMessageType("success");
      navigate("/company/dashboard", { replace: true });
    } catch (error) {
      setErrors(error.fields || {});
      setMessage(error.message || "Company registration failed.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  // --------------------------------------------------
  // UI HELPERS
  // --------------------------------------------------

  // Input styles
  const inputClass = (field) =>
    `w-full rounded-xl border ${
      errors[field]
        ? "border-red-400 focus:border-red-400 focus:ring-red-100"
        : "border-zinc-200 focus:border-[#1936B8] focus:ring-[#1936B8]/10"
    } bg-white px-4 py-3 text-[13px] text-[#18181B] outline-none transition-all placeholder:text-zinc-400 focus:ring-4`;

  // Error renderer
  const renderError = (field) => {
    if (!errors[field]) return null;

    const error = Array.isArray(errors[field])
      ? errors[field][0]
      : errors[field];

    return <p className="mt-1.5 text-xs text-red-500">{error}</p>;
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
        {/* LEFT PANEL */}
        <aside className="relative hidden overflow-hidden bg-[#18181B] px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16 xl:py-12">
          {/* Background decorations */}
          <div className="pointer-events-none absolute -right-40 top-10 h-[500px] w-[500px] rounded-full bg-[#1936B8]/[0.12] blur-[120px]" />

          <div className="pointer-events-none absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-[#1936B8]/[0.08] blur-[120px]" />

          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.045)_1px,transparent_0)] bg-[size:28px_28px]" />

          {/* Brand */}
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="text-xl font-bold tracking-tight">
                NextStep<span className="text-[#6685F0]">.</span>
              </span>
            </Link>
          </div>

          {/* Main content */}
          <div className="relative z-10 max-w-lg">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2">
              <Building2 size={14} className="text-[#8EA5FF]" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-300">
                Employer onboarding
              </span>
            </div>

            <h1 className="text-5xl font-semibold leading-[1.12] tracking-[-0.055em] xl:text-6xl">
              Find the people
              <span className="mt-2 block text-[#8EA5FF]">
                who move you forward.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-[14px] leading-7 text-zinc-400">
              Build your company presence, connect with talented candidates, and
              discover the people who will help your organization grow.
            </p>

            {/* Features */}
            <div className="mt-12 space-y-6">
              {[
                {
                  icon: ShieldCheck,
                  title: "Simple registration",
                  description:
                    "Create your employer account in just a few steps.",
                },
                {
                  icon: Users,
                  title: "Access talented candidates",
                  description: "Discover job seekers and emerging graduates.",
                },
                {
                  icon: BriefcaseBusiness,
                  title: "Grow your organization",
                  description:
                    "Build your company presence and post opportunities.",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#8EA5FF]">
                      <Icon size={19} />
                    </div>

                    <div>
                      <h3 className="text-[13px] font-semibold text-white">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-[12px] leading-5 text-zinc-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Trust line */}
            <div className="mt-12 flex items-center gap-3">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#18181B] bg-zinc-800 text-zinc-400"
                  >
                    <Users size={13} />
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-zinc-400">
                Built to connect companies with talent.
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 border-t border-white/10 pt-6">
            <p className="text-[11px] text-zinc-500">
              © {new Date().getFullYear()} NextStep. All rights reserved.
            </p>
          </div>
        </aside>

        {/* RIGHT PANEL */}
        <main className="flex min-h-screen flex-col px-5 py-7 sm:px-8 sm:py-10 lg:px-12 xl:px-16">
          <div className="mx-auto flex w-full max-w-[620px] flex-1 flex-col">
            {/* Mobile brand */}
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <span className="text-lg font-bold tracking-tight text-[#18181B]">
                  NextStep<span className="text-[#1936B8]">.</span>
                </span>
              </Link>

              <Link
                to="/"
                className="text-xs font-medium text-zinc-500 transition-colors hover:text-[#1936B8]"
              >
                Back to home
              </Link>
            </div>

            {/* Header */}
            <div className="mb-8">
              <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#1936B8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1936B8]" />
                Employer registration
              </div>

              <h2 className="text-3xl font-semibold tracking-[-0.045em] text-[#18181B] sm:text-[36px]">
                Create your company account
              </h2>

              <p className="mt-3 max-w-lg text-[13px] leading-6 text-zinc-500">
                Get started by creating your account and setting up your company
                profile.
              </p>
            </div>

            {/* Progress */}
            <div className="mb-8">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-500">
                  STEP {currentStep} OF 3
                </span>

                <span className="text-[11px] font-medium text-[#1936B8]">
                  {currentStep === 1
                    ? "Account setup"
                    : currentStep === 2
                      ? "Email verification"
                      : "Company information"}
                </span>
              </div>

              <div className="mb-5 flex gap-1.5">
                {steps.map((step) => (
                  <div
                    key={step.number}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                      currentStep >= step.number
                        ? "bg-[#1936B8]"
                        : "bg-zinc-200"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center">
                {steps.map((step, index) => {
                  const completed = currentStep > step.number;
                  const active = currentStep === step.number;

                  return (
                    <div
                      key={step.number}
                      className={`flex flex-1 items-center ${
                        index === steps.length - 1 ? "flex-none" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold transition-all ${
                            completed
                              ? "bg-[#1936B8] text-white"
                              : active
                                ? "bg-[#EEF2FF] text-[#1936B8] ring-1 ring-[#1936B8]"
                                : "bg-zinc-100 text-zinc-400"
                          }`}
                        >
                          {completed ? <Check size={13} /> : step.number}
                        </div>

                        <span
                          className={`whitespace-nowrap text-[10px] font-medium sm:text-[11px] ${
                            active || completed
                              ? "text-[#18181B]"
                              : "text-zinc-400"
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>

                      {index !== steps.length - 1 && (
                        <div className="mx-3 h-px flex-1 bg-zinc-200 sm:mx-5" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Message */}
            {message && (
              <div
                className={`mb-5 flex items-start gap-3 rounded-xl border px-4 py-3 ${
                  messageType === "success"
                    ? "border-green-100 bg-green-50 text-green-800"
                    : "border-red-100 bg-red-50 text-red-700"
                }`}
              >
                <ShieldCheck size={16} className="mt-0.5 shrink-0" />
                <p className="text-[12px] leading-5">{message}</p>
              </div>
            )}

            {/* ==========================================
                STEP 1: ACCOUNT
            ========================================== */}
            {currentStep === 1 && (
              <form onSubmit={handleAccountSubmit} className="space-y-5">
                {/* Contact Person Name */}
                <div>
                  <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                    Contact Person Name
                    <span className="ml-1 text-[#1936B8]">*</span>
                  </label>

                  <div className="relative">
                    <Users
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                    />

                    <Input
                      type="text"
                      name="name"
                      value={account.name}
                      onChange={updateAccount}
                      placeholder="Enter your full name"
                      className={`${inputClass("name")} pl-11`}
                      autoComplete="name"
                      required
                    />
                  </div>

                  {renderError("name")}
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                    Company email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                    />

                    <Input
                      type="email"
                      name="email"
                      value={account.email}
                      onChange={updateAccount}
                      placeholder="company@example.com"
                      className={`${inputClass("email")} pl-11`}
                      autoComplete="email"
                      required
                    />
                  </div>

                  {renderError("email")}
                </div>

                {/* Password */}
                <div>
                  <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                    Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                    />

                    <Input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={account.password}
                      onChange={updateAccount}
                      placeholder="Create a strong password"
                      className={`${inputClass("password")} pl-11 pr-12`}
                      autoComplete="new-password"
                      required
                    />

                    <Button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 transition-colors hover:text-[#1936B8]"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </Button>
                  </div>

                  {renderError("password")}
                </div>

                {/* Confirm password */}
                <div>
                  <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                    Confirm password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                    />

                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      name="password_confirmation"
                      value={account.password_confirmation}
                      onChange={updateAccount}
                      placeholder="Enter your password again"
                      className={`${inputClass("password_confirmation")} pl-11 pr-12`}
                      autoComplete="new-password"
                      required
                    />

                    <Button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label="Toggle confirm password visibility"
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 transition-colors hover:text-[#1936B8]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </Button>
                  </div>

                  {renderError("password_confirmation")}
                </div>

                {/* Security notice */}
                <div className="flex gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#1936B8] ring-1 ring-zinc-200">
                    <ShieldCheck size={18} />
                  </div>

                  <div>
                    <p className="text-[12px] font-semibold text-[#18181B]">
                      Email verification required
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-zinc-500">
                      We'll send a verification code to your company email
                      before proceeding.
                    </p>
                  </div>
                </div>

                {/* Continue */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-5 text-[13px] font-semibold text-white transition-all hover:bg-[#142B91] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating account..." : "Continue"}

                  {!loading && (
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  )}
                </Button>
              </form>
            )}

            {/* ==========================================
                STEP 2: OTP VERIFICATION
            ========================================== */}
            {currentStep === 2 && (
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                {/* Icon */}
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#1936B8]">
                  <Mail size={22} />
                </div>

                {/* Text */}
                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-[#18181B]">
                    Verify your email
                  </h3>

                  <p className="mt-2 text-[13px] leading-6 text-zinc-500">
                    We've sent a six-digit verification code to your email
                    address.
                  </p>

                  <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2">
                    <Mail size={14} className="text-zinc-500" />

                    <span className="text-[12px] font-semibold text-[#18181B]">
                      {account.email}
                    </span>
                  </div>
                </div>

                {/* OTP */}
                <div>
                  <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                    Verification code
                  </label>

                  <Input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, ""));
                      setErrors({});
                    }}
                    placeholder="000000"
                    className={`${inputClass("otp")} h-14 text-center text-xl font-bold tracking-[0.5em]`}
                  />

                  {renderError("otp")}
                </div>

                {/* Verify */}
                <Button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-5 text-[13px] font-semibold text-white transition-all hover:bg-[#142B91] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Verifying..." : "Verify email"}

                  {!loading && (
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  )}
                </Button>

                {/* Resend */}
                <div className="rounded-xl border border-zinc-200 bg-white p-4 text-center">
                  <p className="text-[12px] text-zinc-500">
                    Didn't receive your code?
                  </p>

                  <Button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resending}
                    className="mt-2 text-[12px] font-semibold text-[#1936B8] transition-colors hover:text-[#142B91] disabled:opacity-50"
                  >
                    {resending ? "Sending..." : "Resend verification code"}
                  </Button>
                </div>

                {/* Back */}
                <Button
                  type="button"
                  onClick={() => {
                    setCurrentStep(1);
                    setOtp("");
                    setErrors({});
                    setMessage("");
                    setMessageType("");
                  }}
                  className="mx-auto flex items-center gap-2 text-[12px] font-medium text-zinc-500 transition-colors hover:text-[#18181B]"
                >
                  <ArrowLeft size={15} />
                  Back to account details
                </Button>
              </form>
            )}

            {/* ==========================================
                STEP 3: COMPANY PROFILE
            ========================================== */}
            {currentStep === 3 && (
              <form
                onSubmit={handleCompanySubmit}
                className="space-y-5 overflow-auto"
              >
                {/* Introduction */}
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#1936B8]">
                    <Building2 size={20} />
                  </div>

                  <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#18181B]">
                    Company information
                  </h3>

                  <p className="mt-2 text-[13px] leading-6 text-zinc-500">
                    Tell us about your organization and where it is located.
                  </p>
                </div>

                {/* Basic company information */}
                <div className="space-y-5">
                  <h4 className="text-sm font-semibold text-[#18181B]">
                    Basic information
                  </h4>

                  {/* Company name */}
                  <div>
                    <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                      Company name <span className="text-[#1936B8]">*</span>
                    </label>

                    <Input
                      type="text"
                      name="name"
                      value={company.name}
                      onChange={updateCompany}
                      placeholder="Enter your company name"
                      className={inputClass("name")}
                      required
                    />

                    {renderError("name")}
                  </div>

                  {/* Registration number */}
                  <div>
                    <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                      Registration number{" "}
                      <span className="text-[#1936B8]">*</span>
                    </label>

                    <Input
                      type="text"
                      name="registration_number"
                      value={company.registration_number}
                      onChange={updateCompany}
                      placeholder="Enter company registration number"
                      className={inputClass("registration_number")}
                      required
                    />

                    {renderError("registration_number")}
                  </div>

                  {/* Industry and company size */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                        Industry <span className="text-[#1936B8]">*</span>
                      </label>

                      <Select
                        name="industry"
                        value={company.industry}
                        onChange={updateCompany}
                        className={inputClass("industry")}
                        disabled={industriesLoading}
                        required
                      >
                        <option value="">
                          {industriesLoading
                            ? "Loading industries..."
                            : "Select industry"}
                        </option>

                        {industries.map((industry) => (
                          <option key={industry.id} value={industry.name}>
                            {industry.name}
                          </option>
                        ))}
                      </Select>

                      {renderError("industry")}
                    </div>

                    <div>
                      <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                        Company size
                      </label>

                      <Select
                        name="company_size"
                        value={company.company_size}
                        onChange={updateCompany}
                        className={inputClass("company_size")}
                      >
                        <option value="">Select company size</option>
                        <option value="1-10">1–10 employees</option>
                        <option value="11-50">11–50 employees</option>
                        <option value="51-200">51–200 employees</option>
                        <option value="201-500">201–500 employees</option>
                        <option value="501-1000">501–1,000 employees</option>
                        <option value="1000+">1,000+ employees</option>
                      </Select>

                      {renderError("company_size")}
                    </div>
                  </div>

                  {/* Founded year */}
                  <div>
                    <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                      Founded year
                    </label>

                    <Input
                      type="number"
                      name="founded_year"
                      value={company.founded_year}
                      onChange={updateCompany}
                      placeholder="e.g. 2015"
                      min="1800"
                      max={new Date().getFullYear()}
                      className={inputClass("founded_year")}
                    />

                    {renderError("founded_year")}
                  </div>

                  {/* Email and phone */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                        Company email
                      </label>

                      <div className="relative">
                        <Mail
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                        />

                        <Input
                          type="email"
                          name="email"
                          value={company.email}
                          onChange={updateCompany}
                          placeholder="company@example.com"
                          className={`${inputClass("email")} pl-10`}
                        />
                      </div>

                      {renderError("email")}
                    </div>

                    <div>
                      <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                        Phone number
                      </label>

                      <Input
                        type="tel"
                        name="phone"
                        value={company.phone}
                        onChange={updateCompany}
                        placeholder="+95 ..."
                        className={inputClass("phone")}
                      />

                      {renderError("phone")}
                    </div>
                  </div>

                  {/* Website */}
                  <div>
                    <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                      Company website
                    </label>

                    <div className="relative">
                      <Globe
                        size={16}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                      />

                      <Input
                        type="url"
                        name="website"
                        value={company.website}
                        onChange={updateCompany}
                        placeholder="https://www.example.com"
                        className={`${inputClass("website")} pl-11`}
                      />
                    </div>

                    {renderError("website")}
                  </div>

                  {/* Facebook URL */}
                  <div>
                    <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                      Facebook page
                    </label>

                    <Input
                      type="url"
                      name="facebook_url"
                      value={company.facebook_url}
                      onChange={updateCompany}
                      placeholder="https://www.facebook.com/yourcompany"
                      className={inputClass("facebook_url")}
                    />

                    {renderError("facebook_url")}
                  </div>

                  {/* Description */}
                  <div>
                    <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                      Company description
                    </label>

                    <Textarea
                      name="description"
                      value={company.description}
                      onChange={updateCompany}
                      placeholder="Introduce your company, services, and what makes your organization unique..."
                      rows={4}
                      className={`${inputClass("description")} resize-y`}
                    />

                    {renderError("description")}
                  </div>
                </div>

                {/* ==========================================
                    COMPANY LOCATION
                ========================================== */}
                <div className="border-t border-zinc-200 pt-5">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#1936B8]">
                      <MapPin size={18} />
                    </div>

                    <div>
                      <h4 className="text-[13px] font-semibold text-[#18181B]">
                        Company location
                      </h4>

                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        Provide your organization's registered or operating
                        location.
                      </p>
                    </div>
                  </div>

                  {/* Country and region */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    {/* Country */}
                    <div>
                      <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                        Country
                      </label>

                      <Input
                        type="text"
                        name="country_name"
                        value={company.country_name}
                        onChange={updateCompany}
                        placeholder="Enter any country"
                        className={inputClass("country_name")}
                      />

                      {renderError("country_name")}
                    </div>

                    {/* State */}
                    <div>
                      <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                        Region / State
                      </label>

                      {usesMyanmarLocations ? (
                        <Select
                          name="state_id"
                          value={company.state_id}
                          onChange={updateCompany}
                          disabled={
                            !company.country_id ||
                            locationLoading.states ||
                            states.length === 0
                          }
                          className={inputClass("state_id")}
                        >
                          <option value="">
                            {!company.country_id
                              ? "Select country first"
                              : locationLoading.states
                                ? "Loading states..."
                                : states.length === 0
                                  ? "No states available"
                                  : "Select region / state"}
                          </option>

                          {states.map((state) => (
                            <option key={state.id} value={state.id}>
                              {state.name}
                            </option>
                          ))}
                        </Select>
                      ) : (
                        <Input
                          name="state_name"
                          value={company.state_name}
                          onChange={updateCompany}
                          placeholder="Enter region or state"
                          className={inputClass("state_name")}
                        />
                      )}

                      {renderError(
                        usesMyanmarLocations ? "state_id" : "state_name",
                      )}
                    </div>
                  </div>

                  {/* District */}
                  <div className="mt-5">
                    <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                      District
                    </label>

                    {usesMyanmarLocations ? (
                      <Select
                        name="district_id"
                        value={company.district_id}
                        onChange={updateCompany}
                        disabled={
                          !company.state_id ||
                          locationLoading.districts ||
                          districts.length === 0
                        }
                        className={inputClass("district_id")}
                      >
                        <option value="">
                          {!company.state_id
                            ? "Select state first"
                            : locationLoading.districts
                              ? "Loading districts..."
                              : districts.length === 0
                                ? "No districts available"
                                : "Select district"}
                        </option>

                        {districts.map((district) => (
                          <option key={district.id} value={district.id}>
                            {district.name}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        name="district_name"
                        value={company.district_name}
                        onChange={updateCompany}
                        placeholder="Enter district"
                        className={inputClass("district_name")}
                      />
                    )}

                    {renderError(
                      usesMyanmarLocations ? "district_id" : "district_name",
                    )}
                  </div>

                  {/* Township and Ward */}
                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    {/* Township */}
                    <div>
                      <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                        Township
                      </label>

                      {usesMyanmarLocations ? (
                        <Select
                          name="township_id"
                          value={company.township_id}
                          onChange={updateCompany}
                          disabled={
                            !company.district_id ||
                            locationLoading.townships ||
                            townships.length === 0
                          }
                          className={inputClass("township_id")}
                        >
                          <option value="">
                            {!company.district_id
                              ? "Select district first"
                              : locationLoading.townships
                                ? "Loading townships..."
                                : townships.length === 0
                                  ? "No townships available"
                                  : "Select township"}
                          </option>

                          {townships.map((township) => (
                            <option key={township.id} value={township.id}>
                              {township.name}
                            </option>
                          ))}
                        </Select>
                      ) : (
                        <Input
                          name="township_name"
                          value={company.township_name}
                          onChange={updateCompany}
                          placeholder="Enter township"
                          className={inputClass("township_name")}
                        />
                      )}

                      {renderError(
                        usesMyanmarLocations ? "township_id" : "township_name",
                      )}
                    </div>

                    {/* Ward */}
                    <div>
                      <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                        Ward
                      </label>

                      {usesMyanmarLocations ? (
                        <Select
                          name="ward_id"
                          value={company.ward_id}
                          onChange={updateCompany}
                          disabled={
                            !company.township_id ||
                            locationLoading.wards ||
                            wards.length === 0
                          }
                          className={inputClass("ward_id")}
                        >
                          <option value="">
                            {!company.township_id
                              ? "Select township first"
                              : locationLoading.wards
                                ? "Loading wards..."
                                : wards.length === 0
                                  ? "No wards available"
                                  : "Select ward"}
                          </option>

                          {wards.map((ward) => (
                            <option key={ward.id} value={ward.id}>
                              {ward.name}
                            </option>
                          ))}
                        </Select>
                      ) : (
                        <Input
                          name="ward_name"
                          value={company.ward_name}
                          onChange={updateCompany}
                          placeholder="Enter ward"
                          className={inputClass("ward_name")}
                        />
                      )}

                      {renderError(
                        usesMyanmarLocations ? "ward_id" : "ward_name",
                      )}
                    </div>
                  </div>

                  {/* Address line */}
                  <div className="mt-5">
                    <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                      Address line
                    </label>

                    <Input
                      type="text"
                      name="address_line"
                      value={company.address_line}
                      onChange={updateCompany}
                      placeholder="Building name, street, floor, unit number..."
                      className={inputClass("address_line")}
                    />

                    {renderError("address_line")}
                  </div>

                  {/* Postal code */}
                  <div className="mt-5">
                    <label className="mb-2 block text-[12px] font-semibold text-zinc-700">
                      Postal code
                    </label>

                    <Input
                      type="text"
                      name="postal_code"
                      value={company.postal_code}
                      onChange={updateCompany}
                      placeholder="Postal code"
                      className={inputClass("postal_code")}
                    />

                    {renderError("postal_code")}
                  </div>
                </div>

                {/* Notice */}
                <div className="flex gap-3 rounded-xl border border-[#DCE4FF] bg-[#F5F7FF] p-4">
                  <ShieldCheck
                    size={18}
                    className="mt-0.5 shrink-0 text-[#1936B8]"
                  />

                  <div>
                    <p className="text-[12px] font-semibold text-[#18181B]">
                      Your company profile
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-zinc-600">
                      Make sure your information is accurate. It helps job
                      seekers learn about your organization and builds trust.
                    </p>
                  </div>
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-5 text-[13px] font-semibold text-white transition-all hover:bg-[#142B91] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Completing registration...
                    </>
                  ) : (
                    <>
                      Complete registration
                      <ArrowUpRight
                        size={17}
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </Button>

                {/* Back */}
                <Button
                  type="button"
                  onClick={() => {
                    setCurrentStep(2);
                    setErrors({});
                    setMessage("");
                    setMessageType("");
                  }}
                  className="mx-auto flex items-center gap-2 text-[12px] font-medium text-zinc-500 transition-colors hover:text-[#18181B]"
                >
                  <ArrowLeft size={15} />
                  Back to verification
                </Button>
              </form>
            )}

            {/* FOOTER */}
            <div className="mt-8 border-t border-zinc-200 pt-5">
              <p className="text-center text-[12px] text-zinc-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-[#18181B] transition-colors hover:text-[#1936B8]"
                >
                  Sign in
                </Link>
              </p>

              <p className="mt-3 text-center text-[11px] text-zinc-400">
                Registering as an individual?{" "}
                <Link
                  to="/register"
                  className="font-medium text-zinc-600 underline underline-offset-2 transition-colors hover:text-[#1936B8]"
                >
                  Create a normal account
                </Link>
              </p>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-zinc-400">
                <ShieldCheck size={13} className="text-[#1936B8]" />
                Secure company registration
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
