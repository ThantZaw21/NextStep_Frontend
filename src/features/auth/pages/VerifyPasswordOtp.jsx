import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  RefreshCw,
  LockKeyhole,
  CheckCircle2,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, Input } from "../../../components/ui";
import {
  verifyPasswordResetOtp,
  resendPasswordResetCode,
} from "../../../services/api/authApi";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";

export default function VerifyPasswordOtp() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [seconds, setSeconds] = useState(60);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const inputs = useRef([]);

  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email;
  const maskedEmail = location.state?.maskedEmail;

  const { executeRecaptcha } = useGoogleReCaptcha();

  // Redirect if the email is missing.
  useEffect(() => {
    if (!email) {
      navigate("/forgot-password", { replace: true });
    }
  }, [email, navigate]);

  // Countdown timer.
  useEffect(() => {
    if (seconds <= 0) return;

    const timer = setTimeout(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [seconds]);

  // Verify password reset OTP.
  async function handleVerify(e) {
    e.preventDefault();
    setErrorMessage("");

    if (otp.some((digit) => !digit)) {
      setErrorMessage("Please enter all 6 digits.");
      return;
    }

    if (!executeRecaptcha) {
      setErrorMessage("Security verification is not ready. Please try again.");
      return;
    }

    setLoading(true);

    try {
      // 1. Generate reCAPTCHA token.
      const recaptchaToken = await executeRecaptcha("forgot_password");

      if (!recaptchaToken) {
        throw new Error("Security verification failed. Please try again.");
      }

      // 2. Verify OTP with the backend.
      const result = await verifyPasswordResetOtp({
        email,
        otp,
        recaptcha_token: recaptchaToken,
      });

      const response = result.data ?? result;
      const responseData = response.data ?? response;

      // 3. Navigate to the new password page.
      if (!responseData.reset_token) {
        throw new Error("Unable to create a password reset session.");
      }

      navigate("/reset-password", {
        replace: true,
        state: {
          email,
          resetToken: responseData.reset_token,
        },
      });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Invalid or expired verification code.",
      );
    } finally {
      setLoading(false);
    }
  }

  // Handle individual digit input.
  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;

    const updated = [...otp];
    updated[index] = value.slice(-1);

    setOtp(updated);
    setErrorMessage("");

    if (value && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  // Handle keyboard navigation.
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  // Handle pasted OTP.
  const handlePaste = (e) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    const updated = ["", "", "", "", "", ""];

    pasted.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    setErrorMessage("");

    inputs.current[Math.min(pasted.length, 5)]?.focus();
  };

  // Resend password reset code.
  const handleResend = async () => {
    if (seconds > 0 || resending) return;

    setErrorMessage("");
    setResending(true);

    try {
      await resendPasswordResetCode(email);

      setOtp(["", "", "", "", "", ""]);
      setSeconds(60);
      inputs.current[0]?.focus();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to resend the verification code.",
      );
    } finally {
      setResending(false);
    }
  };

  if (!email) return null;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAFAFA] px-4 py-4 sm:py-6">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-[#1936B8]/[0.06] blur-[100px]" />

      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[420px] w-[420px] rounded-full bg-zinc-200/70 blur-[100px]" />

      {/* Main Container */}
      <div className="relative w-full max-w-[1050px] overflow-hidden rounded-[28px] border border-[#E5E5E5] bg-white shadow-[0_25px_80px_rgba(24,24,27,0.07)]">
        <div className="grid min-h-[540px] lg:grid-cols-2">
          {/* Left Panel */}
          <div className="relative hidden overflow-hidden bg-[#18181B] p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
            <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-white/10" />
            <div className="absolute bottom-20 right-10 h-64 w-64 rounded-full bg-[#1936B8]/15 blur-[70px]" />

            {/* Brand */}
            <div className="relative z-10">
              <Link to="/" className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1936B8]">
                  <ShieldCheck size={23} className="text-white" />
                </div>

                <span className="text-xl font-bold tracking-tight">
                  NextStep
                </span>
              </Link>
            </div>

            {/* Main Message */}
            <div className="relative z-10 max-w-md">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2">
                <LockKeyhole size={14} className="text-[#8EA5FF]" />
                <span className="text-xs font-medium text-zinc-300">
                  Account Recovery
                </span>
              </div>

              <h2 className="text-3xl font-semibold leading-[1.2] tracking-tight xl:text-[40px]">
                Your account.
                <span className="text-[#8EA5FF]"> Your security.</span>
              </h2>

              <p className="mt-5 max-w-sm text-sm leading-7 text-zinc-400">
                Verify your identity using the code sent to your email. We're
                helping you securely regain access to your NextStep account.
              </p>

              {/* Security Steps */}
              <div className="mt-7 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
                    <Mail size={17} className="text-[#8EA5FF]" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      Email confirmation
                    </p>
                    <p className="mt-1 text-xs leading-5 text-zinc-400">
                      Confirm your registered email address.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
                    <ShieldCheck size={17} className="text-[#8EA5FF]" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      Identity verification
                    </p>
                    <p className="mt-1 text-xs leading-5 text-zinc-400">
                      Verify your six-digit security code.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10">
                    <CheckCircle2 size={17} className="text-[#8EA5FF]" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      Reset your password
                    </p>
                    <p className="mt-1 text-xs leading-5 text-zinc-400">
                      Create a new password securely.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="relative z-10">
              <p className="text-xs text-zinc-500">
                © {new Date().getFullYear()} NextStep. All rights reserved.
              </p>
            </div>
          </div>

          {/* Right Panel */}
          <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-8 lg:px-10 lg:py-6 xl:px-12">
            {/* Mobile Brand */}
            <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#18181B]">
                <ShieldCheck size={22} className="text-[#8EA5FF]" />
              </div>

              <span className="text-lg font-bold text-[#18181B]">NextStep</span>
            </Link>

            {/* Verification Icon */}
            <div className="mb-5">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1936B8]/[0.07]">
                <Mail size={26} strokeWidth={1.8} className="text-[#1936B8]" />
              </div>
            </div>

            {/* Heading */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[2px] text-[#1936B8]">
                Password recovery
              </p>

              <h1 className="text-3xl font-semibold tracking-tight text-[#18181B] sm:text-[36px]">
                Verify your email
              </h1>

              <p className="mt-3 max-w-md text-sm leading-7 text-[#71717A]">
                We've sent a 6-digit password reset code to your email. Enter
                the code below to continue.
              </p>
            </div>

            {/* Email Information */}
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white">
                <Mail size={17} className="text-[#71717A]" />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-[#A1A1AA]">Verification sent to</p>
                <p className="mt-1 break-all text-sm font-semibold text-[#18181B]">
                  {maskedEmail || email}
                </p>
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-sm text-red-600">{errorMessage}</p>
              </div>
            )}

            {/* OTP Form */}
            <form onSubmit={handleVerify} className="mt-6">
              <label className="mb-3 block text-sm font-medium text-[#18181B]">
                Enter verification code
              </label>

              <div className="flex gap-2 sm:gap-3">
                {otp.map((digit, index) => (
                  <Input
                    key={index}
                    ref={(element) => (inputs.current[index] = element)}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(e.target.value, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    onFocus={(e) => e.target.select()}
                    className={`h-11 min-w-0 flex-1 rounded-xl border text-center text-lg font-semibold text-[#18181B] outline-none transition-all sm:h-[52px] ${
                      errorMessage
                        ? "border-red-300 bg-red-50 focus:border-red-500"
                        : "border-[#E4E4E7] bg-[#FAFAFA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:bg-white focus:ring-4 focus:ring-[#1936B8]/10"
                    }`}
                  />
                ))}
              </div>

              {/* Verify Button */}
              <Button
                type="submit"
                disabled={otp.some((digit) => !digit) || loading}
                className="group mt-5 flex h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1936B8] text-sm font-semibold text-white transition hover:bg-[#142B91] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify code
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </Button>
            </form>

            {/* Resend Code */}
            <div className="mt-5">
              <p className="text-center text-sm text-[#71717A]">
                Didn't receive the code?
              </p>

              <Button
                type="button"
                disabled={seconds > 0 || resending}
                onClick={handleResend}
                className={`mt-3 flex w-full items-center justify-center gap-2 text-sm font-semibold transition ${
                  seconds > 0 || resending
                    ? "cursor-not-allowed text-[#A1A1AA]"
                    : "text-[#1936B8] hover:text-[#142B91]"
                }`}
              >
                <RefreshCw
                  size={15}
                  className={
                    seconds > 0 ? "" : "transition-transform hover:rotate-180"
                  }
                />

                {resending
                  ? "Sending..."
                  : seconds > 0
                    ? `Resend code in 00:${String(seconds).padStart(2, "0")}`
                    : "Resend verification code"}
              </Button>
            </div>

            {/* Back to Forgot Password */}
            <div className="mt-6 border-t border-[#EEEEEE] pt-4">
              <Link
                to="/forgot-password"
                className="group inline-flex items-center gap-2 text-sm font-medium text-[#71717A] transition hover:text-[#1936B8]"
              >
                <ArrowLeft
                  size={16}
                  className="transition-transform group-hover:-translate-x-1"
                />
                Back to forgot password
              </Link>
            </div>

            {/* Mobile Footer */}
            <p className="mt-6 text-center text-xs text-[#A1A1AA] lg:hidden">
              © {new Date().getFullYear()} NextStep. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
