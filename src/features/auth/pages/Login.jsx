
import { useState } from "react";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../../../services/api";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const location = useLocation();
  const [message] = useState(location.state?.message || "");
  const verifiedEmail = location.state?.email;
  const navigate = useNavigate();

  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:8000/auth/google";
  };

  async function handleLogin(e) {
    e.preventDefault();

    setErrorMessage("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      await api.get("http://localhost:8000/sanctum/csrf-cookie");

      const response = await api.post("/login", {
        ...data,
        remember: rememberMe,
      });

      console.log(response.data);
      navigate("/home", { replace: true });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.errors?.email?.[0] ||
          error.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "h-[43px] w-full rounded-[8px] border border-[#E5E7EB] bg-white pl-[38px] pr-[38px] text-[13px] text-[#18181B] outline-none transition duration-200 placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:ring-[3px] focus:ring-[#2563EB]/10";

  return (
    <div className="min-h-screen bg-[#F4F6FA] p-3 sm:p-4 lg:p-5">

      {/* Main Container */}
      <div className="mx-auto grid min-h-[calc(100dvh-24px)] max-w-[1400px] overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_12px_60px_-25px_rgba(24,24,27,0.20)] sm:min-h-[calc(100dvh-32px)] lg:h-[calc(100dvh-40px)] lg:min-h-0 lg:grid-cols-[0.92fr_1.08fr]">

        {/* LEFT PANEL */}
        <div className="relative hidden overflow-hidden lg:block">

          {/* Background Image */}
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85"
            alt="Professionals collaborating in a modern workplace"
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Overlay */}
          <div className="absolute inset-0 bg-[#101828]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101828]/95 via-[#101828]/55 to-[#101828]/15" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101828]/20 to-transparent" />

          {/* Brand */}
          <div className="absolute left-9 top-9 z-10 xl:left-12 xl:top-11">
            <Link
              to="/"
              className="text-[26px] font-bold tracking-tight text-white"
            >
              NextStep<span className="text-[#60A5FA]">.</span>
            </Link>
          </div>

          {/* Main Content */}
          <div className="absolute bottom-0 left-0 right-0 z-10 p-9 xl:p-12">

            <div className="mb-5 flex items-center gap-2">
              <div className="h-[3px] w-9 rounded-full bg-[#60A5FA]" />

              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#BFDBFE]">
                Welcome back
              </span>
            </div>

            <h2 className="max-w-[550px] text-4xl font-bold leading-[1.15] tracking-tight text-white xl:text-[46px]">
              Your next step.
              <br />
              <span className="text-[#60A5FA]">
                Your future starts here.
              </span>
            </h2>

            <p className="mt-5 max-w-[430px] text-[14px] leading-7 text-white/75 xl:text-[15px]">
              Sign in to discover meaningful careers, connect with employers,
              and continue building the future you want.
            </p>

            {/* Bottom Information */}
            <div className="mt-8 flex items-center gap-3 border-t border-white/15 pt-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10">
                <ShieldCheck size={17} className="text-[#60A5FA]" />
              </div>

              <div>
                <p className="text-xs font-semibold text-white">
                  Your journey, your opportunities
                </p>

                <p className="mt-1 text-[11px] text-white/55">
                  Take your next step with NextStep.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex min-h-full items-center justify-center overflow-y-auto scrollbar-hide px-6 py-6 sm:px-10 lg:px-12 xl:px-16">

          <div className="w-full max-w-[390px]">

            {/* Mobile Brand */}
            <Link
              to="/"
              className="mb-6 inline-block text-xl font-bold tracking-tight text-[#18181B] lg:hidden"
            >
              NextStep<span className="text-[#2563EB]">.</span>
            </Link>

            {/* Heading */}
            <div className="mb-6">
              <h1 className="text-[28px] font-bold tracking-[-0.8px] text-[#18181B] sm:text-[30px]">
                Welcome back
              </h1>

              <p className="mt-2 text-[13px] leading-5 text-[#71717A]">
                Sign in to access your account and continue your journey.
              </p>
            </div>

            {/* Success Message */}
            {message && (
              <div className="mb-3 rounded-lg border border-green-100 bg-green-50 px-3 py-2.5 text-[12px] text-green-700">
                {message}
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="mb-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-[12px] text-red-600">
                {errorMessage}
              </div>
            )}

            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="flex h-[43px] w-full items-center justify-center gap-2.5 rounded-[8px] border border-[#E5E7EB] bg-white text-[13px] font-medium text-[#27272A] transition hover:bg-[#F9FAFB] hover:border-[#D1D5DB] active:scale-[0.99]"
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
            </button>

            {/* Divider */}
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E5E7EB]" />

              <span className="text-[10px] text-[#9CA3AF]">
                OR
              </span>

              <div className="h-px flex-1 bg-[#E5E7EB]" />
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-3">

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-[#3F3F46]">
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={16}
                    strokeWidth={1.7}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
                  />

                  <input
                    type="email"
                    name="email"
                    defaultValue={verifiedEmail || ""}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[12px] font-semibold text-[#3F3F46]">
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-semibold text-[#71717A] transition hover:text-[#2563EB]"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={16}
                    strokeWidth={1.7}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#2563EB]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <label className="flex cursor-pointer items-center gap-2 pt-1 text-[11px] text-[#71717A]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#2563EB]"
                />

                Keep me signed in
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex h-[44px] w-full items-center justify-center gap-2 rounded-[8px] bg-[#18181B] text-[13px] font-semibold text-white transition duration-200 hover:bg-[#2563EB] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  "Signing in..."
                ) : (
                  <>
                    Sign in to NextStep

                    <ArrowUpRight
                      size={16}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Register */}
            <p className="mt-4 text-center text-[12px] text-[#71717A]">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#18181B] hover:text-[#2563EB]"
              >
                Create an account
              </Link>
            </p>

            {/* Security */}
            <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-[#9CA3AF]">
              <ShieldCheck size={13} strokeWidth={1.7} />
              Secure login
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
