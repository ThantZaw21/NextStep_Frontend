import { Button, Input } from "../../../components/ui";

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
import { login, getAuthenticatedUser } from "../../../services/api/authApi";
import { saveAuth } from "../../../services/api/authStorage";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";

const BRAND = "#1936B8";
const BRAND_HOVER = "#142B91";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { executeRecaptcha } = useGoogleReCaptcha();

  const location = useLocation();
  const [message] = useState(
    location.state?.message ||
      (new URLSearchParams(location.search).get("reason") === "session-expired"
        ? "Your session expired. Please sign in again."
        : ""),
  );
  const verifiedEmail = location.state?.email;

  const navigate = useNavigate();

  const handleGoogleLogin = () => {
    const apiBaseUrl =
      import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
    const backendUrl = apiBaseUrl.replace(/\/api\/?$/, "").replace(/\/$/, "");

    window.location.assign(`${backendUrl}/auth/google`);
  };

  async function handleLogin(e) {
    e.preventDefault();

    setErrorMessage("");

    // Check whether the reCAPTCHA script is ready.
    if (!executeRecaptcha) {
      setErrorMessage("Security verification is not ready. Please try again.");
      return;
    }

    setLoading(true);

    const form = new FormData(e.currentTarget);

    try {
      // 1. Generate reCAPTCHA token.
      const recaptchaToken = await executeRecaptcha("login");

      if (!recaptchaToken) {
        throw new Error("Security verification failed. Please try again.");
      }

      // 2. Authenticate user.
      const result = await login({
        email: form.get("email"),
        password: form.get("password"),
        remember: rememberMe,
        recaptcha_token: recaptchaToken,
      });

      // 3. Save Passport token and authenticated user data.
      saveAuth(result);

      // 4. Retrieve authenticated user information.
      const response = await getAuthenticatedUser();
      const user = response.user;

      if (!user) {
        throw new Error("Unable to retrieve authenticated user information.");
      }

      // Save the complete authenticated user, including company memberships.
      saveAuth({ ...result, user });

      // 5. Read global user roles.
      const roles = (user.roles || []).map((role) =>
        (typeof role === "string" ? role : role.name).toLowerCase(),
      );

      // 6. Read company-specific roles from company_users.
      const companyRoles = (user.companies || []).map((company) =>
        company.role?.toLowerCase(),
      );

      // 7. Define administrator roles.
      const adminRoles = [
        "super-admin",
        "user-administrator",
        "role-administrator",
        "permission-administrator",
      ];

      // 8. Preserve the original destination if login started from another page.
      const requestedRedirect = new URLSearchParams(location.search).get(
        "redirect",
      );

      const safeRedirect =
        requestedRedirect?.startsWith("/") &&
        !requestedRedirect.startsWith("//")
          ? requestedRedirect
          : null;

      const redirectTo = location.state?.from || safeRedirect;

      if (redirectTo) {
        // Return to the invitation acceptance page or original destination.
        navigate(redirectTo, { replace: true });
      } else if (roles.some((role) => adminRoles.includes(role))) {
        // Administrators go to the admin dashboard.
        navigate("/admin/dashboard", { replace: true });
      } else if (companyRoles.includes("owner")) {
        // Company owners go to the company dashboard.
        navigate("/company/dashboard", { replace: true });
      } else {
        // Job seekers and recruiters share the normal homepage.
        navigate("/", { replace: true });
      }
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "h-[42px] w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] pl-10 pr-10 text-[13px] text-[#18181B] outline-none transition-all duration-200 placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:bg-white focus:ring-[3px] focus:ring-[#1936B8]/10";

  return (
    <main className="min-h-screen bg-[#F4F4F5] p-0 sm:p-3 lg:p-4">
      <div className="mx-auto grid min-h-screen max-w-[1440px] overflow-hidden bg-white shadow-[0_20px_80px_-30px_rgba(24,24,27,0.18)] sm:min-h-[calc(100dvh-24px)] sm:rounded-2xl lg:min-h-0 lg:h-[calc(100dvh-32px)] lg:grid-cols-[0.92fr_1.08fr]">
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

          {/* Main Content */}
          <div className="absolute bottom-0 left-0 right-0 z-10 p-9 xl:p-12">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-2 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6685F0]" />
              <span className="text-[10px] font-semibold uppercase tracking-[2px] text-white/80">
                Welcome back
              </span>
            </div>

            <h1 className="max-w-[520px] text-4xl font-semibold leading-[1.12] tracking-[-1.5px] text-white xl:text-[52px]">
              Your next step.
              <span className="mt-1 block text-[#8EA5FF]">
                Your future starts here.
              </span>
            </h1>

            <p className="mt-4 max-w-[410px] text-[13px] leading-7 text-white/65 xl:text-sm">
              Sign in to discover meaningful careers, connect with employers,
              and continue building the future you want.
            </p>

            <div className="mt-7 border-t border-white/15 pt-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10">
                  <ShieldCheck size={17} className="text-[#8EA5FF]" />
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
        </section>

        {/* RIGHT PANEL */}
        <section className="flex min-h-screen items-center justify-center px-6 py-6 sm:px-10 lg:min-h-0 lg:px-10 lg:py-3 xl:px-16">
          <div className="w-full max-w-[390px]">
            {/* Mobile Brand */}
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
            <div className="mb-5">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[2px] text-[#1936B8]">
                Welcome back
              </p>

              <h2 className="text-[27px] font-semibold tracking-[-1px] text-[#18181B] sm:text-[30px]">
                Sign in to your account
              </h2>

              <p className="mt-1.5 text-[12px] leading-5 text-[#71717A]">
                Continue your journey and discover new opportunities.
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
            <Button
              type="button"
              onClick={handleGoogleLogin}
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

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-3">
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
                  <label className="text-[11px] font-semibold text-[#3F3F46]">
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-semibold text-[#71717A] transition-colors hover:text-[#1936B8]"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={16}
                    strokeWidth={1.8}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                  />

                  <Input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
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
              </div>

              {/* Remember Me */}
              <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-[11px] text-[#71717A]">
                <Input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#1936B8]"
                />
                Keep me signed in
              </label>

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading}
                className="group flex h-[43px] w-full items-center justify-center gap-2 rounded-lg bg-[#1936B8] text-[13px] font-semibold text-white shadow-md shadow-[#1936B8]/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#142B91] hover:shadow-[#1936B8]/25 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to NextStep
                    <ArrowUpRight
                      size={16}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </Button>
            </form>

            {/* Register */}
            <p className="mt-4 text-center text-[11px] text-[#71717A]">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#18181B] transition-colors hover:text-[#1936B8]"
              >
                Create an account
              </Link>
            </p>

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
