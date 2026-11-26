
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import api from "../../../services/api";

const initialAccount = {
  email: "",
  password: "",
  password_confirmation: "",
};

const initialCompany = {
  company_name: "",
  registration_number: "",
  industry: "",
  website: "",
  phone: "",
  description: "",
  address: "",
  city: "",
  country: "Myanmar",
};

const steps = [
  { number: 1, label: "Account" },
  { number: 2, label: "Verification" },
  { number: 3, label: "Company profile" },
];

export default function CompanyRegister() {
  const navigate = useNavigate();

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

  const updateCompany = (e) => {
    const { name, value } = e.target;

    setCompany((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const getErrorMessage = (error) => {
    return (
      error.response?.data?.message ||
      "Something went wrong. Please try again."
    );
  };

  const getValidationErrors = (error) => {
    return error.response?.data?.errors || {};
  };



  const inputClass = (field) =>
    `w-full rounded-lg border ${
      errors[field] ? "border-red-400" : "border-zinc-200"
    } bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100`;

  const renderError = (field) => {
    if (!errors[field]) return null;

    const error = Array.isArray(errors[field])
      ? errors[field][0]
      : errors[field];

    return (
      <p className="mt-1.5 text-xs text-red-500">
        {error}
      </p>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="grid min-h-screen lg:grid-cols-[0.85fr_1.15fr]">

        {/* LEFT PANEL */}
        <aside className="relative hidden overflow-hidden bg-[#18181B] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
          <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-blue-600/20 blur-[100px]" />

          <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-500/10 blur-[100px]" />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB]">
                <Building2 size={21} />
              </div>

              <span className="text-xl font-bold tracking-tight">
                NextStep
              </span>
            </Link>
          </div>

          <div className="relative z-10 max-w-lg">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-2">
              <Building2 size={14} className="text-blue-300" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-200">
                Employer registration
              </span>
            </div>

            <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-0.06em] xl:text-6xl">
              Build your team.
              <span className="mt-2 block text-blue-300">
                Find your next talent.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-sm leading-7 text-zinc-400">
              Create your company account, introduce your organization, and
              connect with talented people looking for their next opportunity.
            </p>

            <div className="mt-12 space-y-5">
              {[
                {
                  icon: ShieldCheck,
                  title: "Simple company registration",
                  description: "Create an account using your company email.",
                },
                {
                  icon: Users,
                  title: "Connect with talent",
                  description: "Discover job seekers and emerging graduates.",
                },
                {
                  icon: Building2,
                  title: "Manage your organization",
                  description: "Build your company presence on NextStep.",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="flex items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-blue-300">
                      <Icon size={18} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-zinc-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 border-t border-white/10 pt-6">
            <p className="text-xs text-zinc-500">
              © {new Date().getFullYear()} NextStep. All rights reserved.
            </p>
          </div>
        </aside>

        {/* RIGHT PANEL */}
        <main className="flex min-h-screen flex-col px-5 py-8 sm:px-10 lg:px-12 xl:px-20">
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col">

            {/* Mobile brand */}
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link to="/" className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                  <Building2 size={18} />
                </div>

                <span className="font-bold text-[#18181B]">
                  NextStep
                </span>
              </Link>

              <Link
                to="/"
                className="text-xs font-medium text-zinc-500 hover:text-[#2563EB]"
              >
                Back to home
              </Link>
            </div>

            {/* Header */}
            <div className="mb-8">
              <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#2563EB]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                Company account
              </div>

              <h2 className="text-3xl font-semibold tracking-[-0.05em] text-[#18181B] sm:text-4xl">
                Register your company
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-500">
                Follow these steps to create your company account on NextStep.
              </p>
            </div>

            {/* Progress */}
            <div className="mb-9">
              <div className="flex items-center">
                {steps.map((step, index) => {
                  const completed = currentStep > step.number;
                  const active = currentStep === step.number;

                  return (
                    <div
                      key={step.number}
                      className="flex flex-1 items-center last:flex-none"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                            completed
                              ? "border-[#2563EB] bg-[#2563EB] text-white"
                              : active
                                ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                                : "border-zinc-200 bg-white text-zinc-400"
                          }`}
                        >
                          {completed ? <Check size={16} /> : step.number}
                        </div>

                        <span
                          className={`whitespace-nowrap text-[10px] font-semibold ${
                            active || completed
                              ? "text-[#18181B]"
                              : "text-zinc-400"
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>

                      {index !== steps.length - 1 && (
                        <div
                          className={`mx-3 mb-5 h-px flex-1 ${
                            completed ? "bg-[#2563EB]" : "bg-zinc-200"
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Feedback message */}
            {message && (
              <div
                className={`mb-5 flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs leading-5 ${
                  message.toLowerCase().includes("success") ||
                  message.toLowerCase().includes("sent") ||
                  message.toLowerCase().includes("verified")
                    ? "border-blue-100 bg-blue-50 text-blue-800"
                    : "border-red-100 bg-red-50 text-red-700"
                }`}
              >
                <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            {/* STEP 1: ACCOUNT */}
            {currentStep === 1 && (
              <form
                onSubmit=""
                className="space-y-5"
              >
                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-700">
                    Company email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                    />

                    <input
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

                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-700">
                    Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={account.password}
                      onChange={updateAccount}
                      placeholder="Create a strong password"
                      className={`${inputClass("password")} pl-11 pr-12`}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  {renderError("password")}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-700">
                    Confirm password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="password_confirmation"
                      value={account.password_confirmation}
                      onChange={updateAccount}
                      placeholder="Enter your password again"
                      className={`${inputClass("password_confirmation")} pl-11 pr-12`}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>

                  {renderError("password_confirmation")}
                </div>

                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                  <div className="flex gap-3">
                    <ShieldCheck
                      size={18}
                      className="shrink-0 text-[#2563EB]"
                    />

                    <p className="text-xs leading-5 text-zinc-500">
                      We will send a verification code to this email address
                      before you complete your company profile.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating account..." : "Continue"}

                  {!loading && <ArrowRight size={17} />}
                </button>
              </form>
            )}

            {/* STEP 2: OTP */}
            {currentStep === 2 && (
              <form
                onSubmit={handleVerifyOtp}
                className="space-y-6"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
                  <Mail size={25} />
                </div>

                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-[#18181B]">
                    Verify your email
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    We sent a six-digit verification code to:
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[#18181B]">
                    {account.email}
                  </p>
                </div>

                <div>
                  <label className="mb-3 block text-xs font-semibold text-zinc-700">
                    Verification code
                  </label>

                  <input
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
                    className={`${inputClass("otp")} text-center text-2xl font-bold tracking-[0.5em]`}
                  />

                  {renderError("otp")}
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Verifying..." : "Verify email"}

                  {!loading && <ArrowRight size={17} />}
                </button>

                <div className="text-center">
                  <p className="text-xs text-zinc-500">
                    Didn't receive the code?
                  </p>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resending}
                    className="mt-2 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] disabled:opacity-50"
                  >
                    {resending ? "Sending..." : "Resend verification code"}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentStep(1);
                    setOtp("");
                    setErrors({});
                    setMessage("");
                  }}
                  className="mx-auto flex items-center gap-2 text-xs font-medium text-zinc-500 transition-colors hover:text-[#18181B]"
                >
                  <ArrowLeft size={14} />
                  Back to account details
                </button>
              </form>
            )}

            {/* STEP 3: COMPANY INFORMATION */}
            {currentStep === 3 && (
              <form
                onSubmit={handleCompanySubmit}
                className="space-y-5"
              >
                <div className="mb-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                    <Building2 size={22} />
                  </div>

                  <h3 className="mt-4 text-xl font-semibold tracking-tight text-[#18181B]">
                    Tell us about your company
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    Complete your organization profile to get started.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-700">
                    Company name *
                  </label>

                  <input
                    type="text"
                    name="company_name"
                    value={company.company_name}
                    onChange={updateCompany}
                    placeholder="Enter your company name"
                    className={inputClass("company_name")}
                    required
                  />

                  {renderError("company_name")}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-700">
                    Company registration number
                  </label>

                  <input
                    type="text"
                    name="registration_number"
                    value={company.registration_number}
                    onChange={updateCompany}
                    placeholder="Enter registration number (if available)"
                    className={inputClass("registration_number")}
                  />

                  {renderError("registration_number")}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-700">
                    Industry *
                  </label>

                  <select
                    name="industry"
                    value={company.industry}
                    onChange={updateCompany}
                    className={inputClass("industry")}
                    required
                  >
                    <option value="">Select your industry</option>
                    <option value="Information Technology">
                      Information Technology
                    </option>
                    <option value="Education">Education</option>
                    <option value="Finance and Banking">
                      Finance and Banking
                    </option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Retail and E-commerce">
                      Retail and E-commerce
                    </option>
                    <option value="Construction">Construction</option>
                    <option value="Hospitality and Tourism">
                      Hospitality and Tourism
                    </option>
                    <option value="Media and Communication">
                      Media and Communication
                    </option>
                    <option value="Other">Other</option>
                  </select>

                  {renderError("industry")}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-zinc-700">
                      Company email
                    </label>

                    <input
                      type="email"
                      value={account.email}
                      disabled
                      className={`${inputClass("email")} cursor-not-allowed bg-zinc-50 text-zinc-500`}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-zinc-700">
                      Phone number *
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      value={company.phone}
                      onChange={updateCompany}
                      placeholder="+95 ..."
                      className={inputClass("phone")}
                      required
                    />

                    {renderError("phone")}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-700">
                    Website
                  </label>

                  <input
                    type="url"
                    name="website"
                    value={company.website}
                    onChange={updateCompany}
                    placeholder="https://www.example.com"
                    className={inputClass("website")}
                  />

                  {renderError("website")}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-zinc-700">
                    Company description *
                  </label>

                  <textarea
                    name="description"
                    value={company.description}
                    onChange={updateCompany}
                    placeholder="Tell us about your company, what you do, and your organization..."
                    rows={4}
                    className={`${inputClass("description")} resize-y`}
                    required
                  />

                  {renderError("description")}
                </div>

                <div className="border-t border-zinc-200 pt-5">
                  <div className="mb-4 flex items-center gap-2">
                    <MapPin size={16} className="text-[#2563EB]" />

                    <h4 className="text-sm font-semibold text-[#18181B]">
                      Company location
                    </h4>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-zinc-700">
                      Address *
                    </label>

                    <input
                      type="text"
                      name="address"
                      value={company.address}
                      onChange={updateCompany}
                      placeholder="Building, street, township..."
                      className={inputClass("address")}
                      required
                    />

                    {renderError("address")}
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-zinc-700">
                        City *
                      </label>

                      <input
                        type="text"
                        name="city"
                        value={company.city}
                        onChange={updateCompany}
                        placeholder="e.g. Yangon"
                        className={inputClass("city")}
                        required
                      />

                      {renderError("city")}
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-zinc-700">
                        Country *
                      </label>

                      <input
                        type="text"
                        name="country"
                        value={company.country}
                        onChange={updateCompany}
                        className={inputClass("country")}
                        required
                      />

                      {renderError("country")}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                  <div className="flex gap-3">
                    <ShieldCheck
                      size={18}
                      className="shrink-0 text-[#2563EB]"
                    />

                    <p className="text-xs leading-5 text-blue-900">
                      After submitting your company information, you can
                      access your company account and start using NextStep.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating company profile..." : "Complete registration"}

                  {!loading && <ArrowUpRight size={17} />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentStep(2);
                    setErrors({});
                    setMessage("");
                  }}
                  className="mx-auto flex items-center gap-2 text-xs font-medium text-zinc-500 transition-colors hover:text-[#18181B]"
                >
                  <ArrowLeft size={14} />
                  Back to verification
                </button>
              </form>
            )}

            {/* Footer */}
            <div className="mt-auto border-t border-zinc-200 pt-6">
              <p className="text-center text-xs text-zinc-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                >
                  Sign in
                </Link>
              </p>

              <p className="mt-3 text-center text-[11px] text-zinc-400">
                Registering as an individual?{" "}
                <Link
                  to="/register"
                  className="font-medium text-zinc-600 underline underline-offset-2 hover:text-[#2563EB]"
                >
                  Create a normal account
                </Link>
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
