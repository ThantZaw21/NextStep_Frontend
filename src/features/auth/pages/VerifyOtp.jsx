import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../../services/api";

export default function VerifyOtp() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [seconds, setSeconds] = useState(60);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const inputs = useRef([]);
  const location = useLocation();
  const email = location.state?.email;
  const navigate = useNavigate();

  async function handleVerify(e) {
    e.preventDefault(); //prevent page reload
    setErrorMessage("");
    setLoading(true);
    //combine 6 otp digits into one string
    const enteredOtp = otp.join("");

    try {
      const response = await api.post("/verify-email", {
        email,
        otp: enteredOtp,
      });

      //redirect to login
      if (response.data.success) {
        navigate("/login", {
          state: {
            message: response.data.message,
            email,
          },
        });
      }
    } catch (error) {
      //display error message
      setErrorMessage(
        error.response?.data?.message ||
          "Something went wrong.Please try again.",
      );
    }
  }

  useEffect(() => {
    if (seconds === 0) return;

    const timer = setTimeout(() => {
      setSeconds((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [seconds]);

  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;

    const updated = [...otp];
    updated[index] = value.slice(-1);
    setOtp(updated);

    if (value && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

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

  const handlePaste = (e) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    const updated = [...otp];

    pasted.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleResend = () => {
    if (seconds > 0) return;

    setOtp(["", "", "", "", "", ""]);
    setSeconds(30);
    inputs.current[0]?.focus();

    // Connect resend OTP API here.
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] px-4 py-10">
      <div className="w-full max-w-[440px]">
        {/* Verification Card */}
        <div className="rounded-2xl border border-[#E9ECF1] bg-white p-7 shadow-[0_12px_45px_rgba(15,23,42,0.045)] sm:p-9">
          {/* Verification Icon */}
          <div className="mb-6 flex justify-center">
            <div className="relative flex h-[66px] w-[66px] items-center justify-center rounded-2xl bg-[#0B1F3A]/[0.06]">
              <Mail size={29} strokeWidth={1.7} className="text-[#0B1F3A]" />

              <div className="absolute -bottom-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-[#C5F36B]">
                <ShieldCheck size={14} className="text-[#0B1F3A]" />
              </div>
            </div>
          </div>

          {/* Heading */}
          <div className="text-center">
            <h1 className="text-[26px] font-bold tracking-tight text-[#0B1F3A]">
              Verify your email
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#7B8492]">
              We've sent a verification code to your email address. Enter the
              code below to continue.
            </p>

            <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-lg border border-[#E9ECF1] bg-[#F8FAFC] px-3 py-2">
              <Mail size={15} className="shrink-0 text-[#8B95A5]" />

              <span className="break-all text-sm font-semibold text-[#0B1F3A]">
                {email}
              </span>
            </div>
          </div>

          {errorMessage && (
            <p className="mt-3 text-center text-sm font-medium text-red-600">
              {errorMessage}
            </p>
          )}
          {/* OTP Form */}
          <form onSubmit={handleVerify} className="mt-8">
            <label className="mb-4 block text-center text-[13px] font-semibold text-[#25364A]">
              Enter your 6-digit code
            </label>

            {/* OTP Inputs */}
            <div className="flex justify-center gap-2 sm:gap-3">
              {otp.map((digit, index) => (
                <input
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
                  className="h-12 w-10 rounded-xl border border-[#E1E5EB] bg-[#FAFBFC] text-center text-lg font-bold text-[#0B1F3A] outline-none transition-all duration-200 hover:border-[#C8D0DC] focus:border-[#163A63] focus:bg-white focus:ring-4 focus:ring-[#163A63]/[0.07] sm:h-[54px] sm:w-12"
                />
              ))}
            </div>

            {/* Verify Button */}
            <button
              type="submit"
              disabled={otp.some((digit) => !digit) || loading}
              className="group mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#163A63] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                "Verifying..."
              ) : (
                <>
                  Verify and continue
                  <ArrowRight
                    size={17}
                    className="text-[#C5F36B] transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          {/* Resend Code */}
          <div className="mt-7 text-center">
            <p className="text-sm text-[#7B8492]">Didn't receive the code?</p>

            <button
              type="button"
              disabled={seconds > 0}
              onClick={handleResend}
              className={`mt-2 inline-flex items-center justify-center gap-2 text-sm font-semibold transition ${
                seconds > 0
                  ? "cursor-not-allowed text-[#A0A7B2]"
                  : "text-[#163A63] hover:text-[#0B1F3A]"
              }`}
            >
              {seconds > 0 ? (
                <>
                  <RefreshCw size={14} />
                  Resend code in 00:{String(seconds).padStart(2, "0")}
                </>
              ) : (
                <>
                  <RefreshCw size={14} />
                  Resend verification code
                </>
              )}
            </button>
          </div>

          {/* Back to Registration */}
          <div className="mt-7 border-t border-[#EEF0F3] pt-6">
            <a
              href="/register"
              className="group flex items-center justify-center gap-2 text-sm font-medium text-[#7B8492] transition hover:text-[#0B1F3A]"
            >
              <ArrowLeft
                size={16}
                className="transition-transform group-hover:-translate-x-1"
              />
              Back to registration
            </a>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-[#A0A7B2]">
          © {new Date().getFullYear()} NextStep. All rights reserved.
        </p>
      </div>
    </div>
  );
}
