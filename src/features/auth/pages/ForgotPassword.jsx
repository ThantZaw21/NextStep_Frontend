import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowUpRight, ShieldCheck, ArrowLeft } from "lucide-react";
import { Button, Input } from "../../../components/ui";
import { forgotPassword } from "../../../services/api/authApi";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";

export default function ForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const { executeRecaptcha } = useGoogleReCaptcha();
  const navigate = useNavigate();

  const inputClass =
    "h-[42px] w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] pl-10 pr-4 text-[13px] text-[#18181B] outline-none transition-all duration-200 placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:bg-white focus:ring-[3px] focus:ring-[#1936B8]/10";

  async function handleSubmit(e) {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (!executeRecaptcha) {
      setErrorMessage("Security verification is not ready. Please try again.");
      return;
    }

    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email").trim();

    try {
      // 1. Generate reCAPTCHA token.
      const recaptchaToken = await executeRecaptcha("forgot_password");

      if (!recaptchaToken) {
        throw new Error("Security verification failed. Please try again.");
      }

      // 2. Request password reset OTP.
      const result = await forgotPassword({
        email,
        recaptcha_token: recaptchaToken,
      });

      // Support both Axios responses and unwrapped API responses.
      const response = result.data ?? result;
      const responseData = response.data ?? response;

      // 3. Display success and navigate to OTP verification.
      setSuccessMessage(
        response.message || "A verification code has been sent to your email.",
      );

      navigate("/verify-password-otp", {
        state: {
          email: responseData.email || email,
          maskedEmail: responseData.masked_email || "",
        },
      });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to process your request. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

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

          <Link
            to="/"
            className="absolute left-9 top-8 z-10 inline-flex items-center gap-3 xl:left-11 xl:top-9"
          >
            <span className="text-2xl font-bold tracking-tight text-white">
              NextStep<span className="text-[#6685F0]">.</span>
            </span>
          </Link>

          <div className="absolute bottom-0 left-0 right-0 z-10 p-9 xl:p-12">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-2 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6685F0]" />
              <span className="text-[10px] font-semibold uppercase tracking-[2px] text-white/80">
                Account recovery
              </span>
            </div>

            <h1 className="max-w-[520px] text-4xl font-semibold leading-[1.12] tracking-[-1.5px] text-white xl:text-[52px]">
              A fresh start.
              <span className="mt-1 block text-[#8EA5FF]">
                Just one step away.
              </span>
            </h1>

            <p className="mt-4 max-w-[410px] text-[13px] leading-7 text-white/65 xl:text-sm">
              Forgot your password? No worries. We'll help you securely recover
              your account and get back to your next opportunity.
            </p>

            <div className="mt-7 border-t border-white/15 pt-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10">
                  <ShieldCheck size={17} className="text-[#8EA5FF]" />
                </div>

                <div>
                  <p className="text-xs font-semibold text-white">
                    Secure account recovery
                  </p>
                  <p className="mt-1 text-[11px] text-white/55">
                    Your account security is our priority.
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
              className="mb-8 inline-flex items-center gap-2.5 lg:hidden"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1936B8] text-white">
                <ArrowUpRight size={21} />
              </span>

              <span className="text-xl font-bold tracking-tight text-[#18181B]">
                NextStep<span className="text-[#1936B8]">.</span>
              </span>
            </Link>

            {/* Heading */}
            <div className="mb-6">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[2px] text-[#1936B8]">
                Account recovery
              </p>

              <h2 className="text-[27px] font-semibold tracking-[-1px] text-[#18181B] sm:text-[30px]">
                Forgot your password?
              </h2>

              <p className="mt-2 text-[12px] leading-6 text-[#71717A]">
                Enter the email address associated with your account. We'll send
                you a verification code to reset your password.
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="mb-4 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-[12px] text-red-600">
                {errorMessage}
              </div>
            )}

            {/* Success Message */}
            {successMessage && (
              <div className="mb-4 rounded-lg border border-green-100 bg-green-50 px-3 py-2.5 text-[12px] text-green-700">
                {successMessage}
              </div>
            )}

            {/* Forgot Password Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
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
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="group flex h-[43px] w-full items-center justify-center gap-2 rounded-lg bg-[#1936B8] text-[13px] font-semibold text-white shadow-md shadow-[#1936B8]/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#142B91] hover:shadow-[#1936B8]/25 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Sending verification code...
                  </>
                ) : (
                  <>
                    Send verification code
                    <ArrowUpRight
                      size={16}
                      className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </Button>
            </form>

            {/* Back to Login */}
            <Link
              to="/login"
              className="mt-6 flex items-center justify-center gap-2 text-[12px] font-semibold text-[#71717A] transition-colors hover:text-[#1936B8]"
            >
              <ArrowLeft size={15} />
              Back to sign in
            </Link>

            {/* Security */}
            <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-[#F4F4F5] pt-4 text-[10px] text-[#A1A1AA]">
              <ShieldCheck size={13} className="text-[#1936B8]" />
              Your information is protected and securely handled.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
