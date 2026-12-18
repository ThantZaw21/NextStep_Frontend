import { useEffect, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  Check,
  X,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { completePasswordReset } from "../../../services/api/authApi";

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email;
  const resetToken = location.state?.resetToken;

  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!email || !resetToken) {
      navigate("/forgot-password", { replace: true });
    }
  }, [email, resetToken, navigate]);

  const passwordRules = [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "One uppercase letter", valid: /[A-Z]/.test(password) },
    { label: "One number", valid: /[0-9]/.test(password) },
    { label: "One special character", valid: /[^A-Za-z0-9]/.test(password) },
  ];

  const passwordsMatch =
    passwordConfirmation.length > 0 && password === passwordConfirmation;

  const allRulesPassed = passwordRules.every((rule) => rule.valid);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!allRulesPassed) {
      setError("Please make sure your password meets all requirements.");
      return;
    }

    if (password !== passwordConfirmation) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const result = await completePasswordReset({
        email,
        reset_token: resetToken,
        password,
        password_confirmation: passwordConfirmation,
      });

      const response = result?.data ?? result;
      const responseData = response?.data ?? response;

      if (response?.success === false) {
        throw new Error(response.message || "Unable to reset your password.");
      }

      navigate("/login", {
        replace: true,
        state: {
          message:
            responseData?.message ||
            response?.message ||
            "Your password has been reset successfully. Please log in.",
          email,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAFAFA] px-4 py-4 sm:py-6">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-[#1936B8]/[0.06] blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[420px] w-[420px] rounded-full bg-zinc-200/70 blur-[100px]" />

      {/* Main container */}
      <div className="relative w-full max-w-[1050px] overflow-hidden rounded-[28px] border border-[#E5E5E5] bg-white shadow-[0_25px_80px_rgba(24,24,27,0.07)]">
        <div className="grid min-h-[540px] lg:grid-cols-2">
          {/* LEFT PANEL */}
          <section className="relative hidden overflow-hidden bg-[#18181B] p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
            {/* Decorative background */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/[0.05]" />
            <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full border border-white/[0.05]" />
            <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#1936B8]/20 blur-3xl" />

            {/* Brand */}
            <Link
              to="/"
              className="relative z-10 flex w-fit items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1936B8] text-white">
                <ShieldCheck size={21} strokeWidth={2.2} />
              </div>

              <span className="text-xl font-bold tracking-tight text-white">
                Next<span className="text-[#8FA3FF]">Step</span>
              </span>
            </Link>

            {/* Main content */}
            <div className="relative z-10 my-8 max-w-[390px]">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3 py-2">
                <LockKeyhole size={14} className="text-[#9BAEFF]" />
                <span className="text-[10px] font-semibold tracking-[0.16em] text-[#D1D5DB]">
                  ACCOUNT RECOVERY
                </span>
              </div>

              <h1 className="text-[38px] font-semibold leading-[1.2] tracking-tight text-white xl:text-[42px]">
                Your account.
                <br />
                <span className="text-[#9BAEFF]">Your security.</span>
              </h1>

              <p className="mt-5 max-w-[340px] text-sm leading-7 text-[#A1A1AA]">
                Set a new password to keep your account secure and continue your
                journey with NextStep.
              </p>

              {/* Security steps */}
              <div className="mt-9 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-[#9BAEFF]">
                    <Check size={17} />
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-white">
                      Email verification
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#71717A]">
                      Your email address has been successfully verified.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-[#9BAEFF]">
                    <LockKeyhole size={17} />
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-white">
                      Create a new password
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#71717A]">
                      Choose a strong password to protect your account.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-[#9BAEFF]">
                    <ShieldCheck size={17} />
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-white">
                      Account secured
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#71717A]">
                      Sign in and continue where you left off.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="relative z-10 pt-5">
              <p className="text-xs text-[#71717A]">
                © {new Date().getFullYear()} NextStep. All rights reserved.
              </p>
            </div>
          </section>

          {/* RIGHT PANEL */}
          <section className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-8 lg:px-10 lg:py-6 xl:px-12">
            <div className="mx-auto w-full max-w-[390px]">
              {/* Mobile brand */}
              <Link
                to="/"
                className="mb-7 flex w-fit items-center gap-2.5 lg:hidden"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1936B8] text-white">
                  <ShieldCheck size={19} />
                </div>

                <span className="text-lg font-bold tracking-tight text-[#18181B]">
                  Next<span className="text-[#1936B8]">Step</span>
                </span>
              </Link>

              {/* Heading */}
              <div className="mb-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1936B8]/[0.07] text-[#1936B8]">
                  <LockKeyhole size={23} strokeWidth={2} />
                </div>

                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.17em] text-[#1936B8]">
                  Password recovery
                </p>

                <h2 className="text-[29px] font-semibold tracking-tight text-[#18181B] sm:text-[32px]">
                  Create new password
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#71717A]">
                  Choose a strong password that you haven't used before.
                </p>
              </div>

              {/* Email information */}
              <div className="mb-5 flex items-center gap-3 rounded-xl bg-[#F7F8FA] px-4 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#1936B8]">
                  <ShieldCheck size={17} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Resetting password for
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-[#27272A]">
                    {email}
                  </p>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* New password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-[#27272A]"
                  >
                    New password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError("");
                      }}
                      placeholder="Enter your new password"
                      autoComplete="new-password"
                      required
                      className="h-12 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] pl-11 pr-12 text-sm text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8]/40 focus:bg-white focus:ring-2 focus:ring-[#1936B8]/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A1A1AA] transition hover:text-[#27272A]"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label
                    htmlFor="passwordConfirmation"
                    className="mb-2 block text-sm font-medium text-[#27272A]"
                  >
                    Confirm new password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
                    />

                    <input
                      id="passwordConfirmation"
                      type={showConfirmation ? "text" : "password"}
                      value={passwordConfirmation}
                      onChange={(e) => {
                        setPasswordConfirmation(e.target.value);
                        setError("");
                      }}
                      placeholder="Re-enter your new password"
                      autoComplete="new-password"
                      required
                      className="h-12 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] pl-11 pr-12 text-sm text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8]/40 focus:bg-white focus:ring-2 focus:ring-[#1936B8]/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmation(!showConfirmation)}
                      aria-label={
                        showConfirmation
                          ? "Hide confirmation password"
                          : "Show confirmation password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A1A1AA] transition hover:text-[#27272A]"
                    >
                      {showConfirmation ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {passwordConfirmation.length > 0 && (
                    <p
                      className={`mt-2 flex items-center gap-1.5 text-xs ${
                        passwordsMatch ? "text-emerald-600" : "text-red-500"
                      }`}
                    >
                      {passwordsMatch ? <Check size={13} /> : <X size={13} />}
                      {passwordsMatch
                        ? "Passwords match"
                        : "Passwords do not match"}
                    </p>
                  )}
                </div>

                {/* Password requirements */}
                <div className="rounded-xl bg-[#F7F8FA] px-4 py-3.5">
                  <p className="mb-3 text-xs font-semibold text-[#52525B]">
                    Password requirements
                  </p>

                  <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                    {passwordRules.map((rule) => (
                      <div key={rule.label} className="flex items-center gap-2">
                        <span
                          className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full ${
                            rule.valid
                              ? "bg-emerald-100 text-emerald-600"
                              : "bg-[#E4E4E7] text-[#A1A1AA]"
                          }`}
                        >
                          {rule.valid ? (
                            <Check size={11} strokeWidth={2.5} />
                          ) : (
                            <span className="h-1 w-1 rounded-full bg-current" />
                          )}
                        </span>

                        <span
                          className={`text-[11px] ${
                            rule.valid ? "text-emerald-700" : "text-[#71717A]"
                          }`}
                        >
                          {rule.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Error message */}
                {error && (
                  <div className="rounded-xl bg-red-50 px-4 py-3">
                    <p className="text-xs leading-5 text-red-600">{error}</p>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={
                    loading ||
                    !password ||
                    !passwordConfirmation ||
                    !allRulesPassed ||
                    !passwordsMatch
                  }
                  className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-5 text-sm font-semibold text-white shadow-[0_5px_15px_rgba(25,54,184,0.14)] transition duration-200 hover:bg-[#142D9C] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Updating password...
                    </>
                  ) : (
                    <>
                      Reset password
                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
              </form>

              {/* Footer */}
              <div className="mt-6 border-t border-[#F0F0F0] pt-5">
                <div className="flex items-center justify-center gap-2 text-xs text-[#A1A1AA]">
                  <ShieldCheck size={14} />
                  <span>Your account security matters to us.</span>
                </div>

                <p className="mt-4 text-center text-xs text-[#A1A1AA]">
                  Remember your password?{" "}
                  <Link
                    to="/login"
                    className="font-semibold text-[#1936B8] transition hover:text-[#142D9C]"
                  >
                    Sign in
                  </Link>
                </p>
              </div>

              {/* Mobile footer */}
              <p className="mt-6 text-center text-[11px] text-[#A1A1AA] lg:hidden">
                © {new Date().getFullYear()} NextStep. All rights reserved.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
