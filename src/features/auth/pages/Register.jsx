import { Button, Input } from "../../../components/ui";
import { useState } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  UserRound,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../../../services/api/authApi";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  const { executeRecaptcha } = useGoogleReCaptcha();

  async function handleRegister(e) {
    e.preventDefault();

    setErrors({});
    setErrorMessage("");

    // Check whether reCAPTCHA is ready.
    if (!executeRecaptcha) {
      setErrorMessage("Security verification is not ready. Please try again.");
      return;
    }

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    // Validate password confirmation.
    if (data.password !== data.password_confirmation) {
      setErrors({
        password_confirmation: ["Passwords do not match."],
      });
      return;
    }

    setLoading(true);

    try {
      // 1. Generate reCAPTCHA token.
      const recaptchaToken = await executeRecaptcha("register");

      if (!recaptchaToken) {
        throw new Error("Security verification failed. Please try again.");
      }

      // 2. Send registration data with reCAPTCHA token.
      const result = await register({
        ...data,
        recaptcha_token: recaptchaToken,
      });

      // 3. Navigate to OTP verification.
      navigate("/verify-email", {
        state: { email: result.email },
      });
    } catch (error) {
      setErrors(error.fields || {});
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "h-[42px] w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] pl-10 pr-10 text-[13px] text-[#18181B] outline-none transition-all duration-200 placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:bg-white focus:ring-[3px] focus:ring-[#1936B8]/10";

  return (
    <main className="min-h-screen bg-[#F4F4F5] p-0 sm:p-3 lg:p-4">
      <div className="mx-auto grid min-h-screen max-w-[1440px] overflow-hidden bg-white shadow-[0_20px_80px_-30px_rgba(24,24,27,0.18)] sm:min-h-[calc(100dvh-24px)] sm:rounded-2xl lg:min-h-[calc(100dvh-32px)] lg:h-[calc(100dvh-32px)] lg:grid-cols-2">
        {/* LEFT PANEL */}
        <section className="relative hidden min-h-full overflow-hidden bg-[#18181B] lg:block">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=90"
            alt="Professionals collaborating in a modern workplace"
            className="absolute inset-0 h-full w-full object-cover opacity-75"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#18181B]/40 via-[#18181B]/30 to-[#18181B]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#18181B]/30 to-transparent" />

          <div className="absolute -left-40 top-1/3 h-[400px] w-[400px] rounded-full bg-[#1936B8]/25 blur-[120px]" />

          {/* Brand */}
          <Link
            to="/"
            className="absolute left-9 top-8 z-10 inline-flex items-center gap-3 xl:left-11 xl:top-9"
          >
            <span className="text-2xl font-bold tracking-tight text-white">
              NextStep<span className="text-[#6685F0]">.</span>
            </span>
          </Link>

          {/* Main content */}
          <div className="absolute bottom-0 left-0 right-0 z-10 p-9 xl:p-12">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-2 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6685F0]" />
              <span className="text-[10px] font-semibold uppercase tracking-[2px] text-white/80">
                Your career journey starts here
              </span>
            </div>

            <h1 className="max-w-[520px] text-4xl font-semibold leading-[1.12] tracking-[-1.5px] text-white xl:text-[52px]">
              Make your next move.
              <span className="mt-1 block text-[#8EA5FF]">Make it count.</span>
            </h1>

            <p className="mt-4 max-w-[410px] text-[13px] leading-7 text-white/65 xl:text-sm">
              Discover meaningful opportunities, connect with employers, and
              build a career that moves you closer to your ambitions.
            </p>

            {/* Benefits */}
            <div className="mt-7 space-y-3">
              {[
                "Explore jobs and internships",
                "Connect with companies and recruiters",
                "Build your professional profile",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={16} className="shrink-0 text-[#8EA5FF]" />
                  <span className="text-[13px] text-white/75">{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 border-t border-white/15 pt-5">
              <p className="text-[10px] tracking-[1.5px] text-white/40">
                YOUR FUTURE IS BUILT ONE STEP AT A TIME.
              </p>
            </div>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="flex min-h-screen items-center justify-center px-6 py-6 sm:px-10 lg:min-h-0 lg:px-10 lg:py-3 xl:px-16">
          <div className="w-full max-w-[390px]">
            {/* Mobile brand */}
            <Link
              to="/"
              className="mb-5 inline-flex items-center gap-2.5 lg:hidden"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1936B8] text-white">
                <ArrowUpRight size={21} />
              </span>

              <span className="text-xl font-bold tracking-tight text-[#18181B]">
                NextStep<span className="text-[#1936B8]">.</span>
              </span>
            </Link>

            {/* Heading */}
            <div className="mb-2">
              <h2 className="pt-10 text-[27px] font-semibold tracking-[-1px] text-[#18181B] sm:text-[25px]">
                Create your account
              </h2>

              <p className="mt-1.5 text-[12px] leading-5 text-[#71717A]">
                Join NextStep and take the next step in your career.
              </p>
            </div>

            {/* Google */}
            <Button
              type="button"
              onClick={() => {
                const apiBaseUrl =
                  import.meta.env.VITE_API_BASE_URL ||
                  "http://localhost:8080/api";
                const backendUrl = apiBaseUrl
                  .replace(/\/api\/?$/, "")
                  .replace(/\/$/, "");

                window.location.assign(`${backendUrl}/auth/google`);
              }}
              className="flex h-[42px] w-full items-center justify-center gap-3 rounded-lg border border-[#E4E4E7] bg-white text-[13px] font-semibold text-[#27272A] transition-all duration-200 hover:border-[#D4D4D8] hover:bg-[#FAFAFA] active:scale-[0.99]"
            >
              <svg viewBox="0 0 48 48" className="h-[17px] w-[17px]">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.25 5.48-4.71 7.18l7.28 5.65c4.25-3.92 7.48-9.72 7.48-17.3Z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.28-5.65c-2.02 1.36-4.6 2.15-8.62 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z"
                />
              </svg>
              Continue with Google
            </Button>

            {/* Divider */}
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E4E4E7]" />
              <span className="text-[9px] font-semibold tracking-[1.3px] text-[#A1A1AA]">
                OR CONTINUE WITH EMAIL
              </span>
              <div className="h-px flex-1 bg-[#E4E4E7]" />
            </div>

            {/* General error */}
            {errorMessage && (
              <div className="mb-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-[12px] text-red-600">
                {errorMessage}
              </div>
            )}

            {/* Registration form */}
            <form onSubmit={handleRegister} className="space-y-3">
              {/* Name */}
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#3F3F46]">
                  Full name
                </label>

                <div className="relative">
                  <UserRound
                    size={16}
                    strokeWidth={1.8}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                  />

                  <Input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className={inputClass}
                  />
                </div>

                {errors.name && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.name[0]}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#3F3F46]">
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={16}
                    strokeWidth={1.8}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                  />

                  <Input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className={inputClass}
                  />
                </div>

                {errors.email && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.email[0]}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#3F3F46]">
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={16}
                    strokeWidth={1.8}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                  />

                  <Input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a password"
                    autoComplete="new-password"
                    required
                    className={inputClass}
                  />

                  <Button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA] transition-colors hover:text-[#1936B8]"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                </div>

                {errors.password && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.password[0]}
                  </p>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#3F3F46]">
                  Confirm password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={16}
                    strokeWidth={1.8}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                  />

                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    name="password_confirmation"
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    required
                    className={inputClass}
                  />

                  <Button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label="Toggle confirm password visibility"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA] transition-colors hover:text-[#1936B8]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </Button>
                </div>

                {errors.password_confirmation && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.password_confirmation[0]}
                  </p>
                )}
              </div>

              {/* Terms */}
              <p className="pt-0.5 text-[10px] leading-[1.7] text-[#71717A]">
                By creating an account, you agree to our{" "}
                <Link
                  to="/terms"
                  className="font-semibold text-[#3F3F46] underline underline-offset-2 transition-colors hover:text-[#1936B8]"
                >
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link
                  to="/privacy"
                  className="font-semibold text-[#3F3F46] underline underline-offset-2 transition-colors hover:text-[#1936B8]"
                >
                  Privacy Policy
                </Link>
                .
              </p>

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading}
                className="group flex h-[43px] w-full items-center justify-center gap-2 rounded-lg bg-[#1936B8] text-[13px] font-semibold text-white shadow-md shadow-[#1936B8]/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#142B91] hover:shadow-[#1936B8]/25 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowUpRight
                      size={16}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </Button>
            </form>

            {/* Login */}
            <p className="mt-4 text-center text-[11px] text-[#71717A]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#18181B] transition-colors hover:text-[#1936B8]"
              >
                Sign in
              </Link>
            </p>

            {/* Company Registration Link */}
            <div className="mt-4 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3.5 text-center">
              <p className="text-[12px] text-[#71717A]">
                Looking to hire talent for your company?
              </p>

              <Link
                to="/company/register"
                className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-[#1936B8] transition-colors hover:text-[#142B91]"
              >
                Register your company
                <ArrowUpRight size={14} />
              </Link>
            </div>

            {/* Security */}
            <div className="mt-3 flex items-center justify-center gap-1.5 border-t border-[#F4F4F5] pt-3 text-[10px] text-[#A1A1AA]">
              <ShieldCheck size={13} className="text-[#1936B8]" />
              Your information is protected and securely handled.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
