import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { UserRound, X, ArrowUpRight, BriefcaseBusiness } from "lucide-react";
import { useLocation } from "react-router-dom";
import useProfileCompletion from "../../services/api/useProfileCompletion";

export default function ProfileCompletionMonitor() {
  const { pathname } = useLocation();
  const [authToken, setAuthToken] = useState(() =>
    localStorage.getItem("auth_token"),
  );
  const [dismissed, setDismissed] = useState(false);
  const isAuthenticated = Boolean(authToken);

  const { completion, closePopup } = useProfileCompletion(
    isAuthenticated,
    pathname,
  );

  useEffect(() => {
    const handleAuthChanged = () => {
      sessionStorage.removeItem("profile_completion_shown");
      setAuthToken(localStorage.getItem("auth_token"));
      setDismissed(false);
    };

    window.addEventListener("auth-changed", handleAuthChanged);

    return () => {
      window.removeEventListener("auth-changed", handleAuthChanged);
    };
  }, []);

  const dismissPopup = () => {
    setDismissed(true);
    closePopup();
  };

  const isVisible =
    isAuthenticated && completion && !completion.is_complete && !dismissed;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, x: -12, y: -5 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: -10, y: -5 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed left-4 top-4 z-[9999] w-[calc(100%-32px)] max-w-[320px]"
        >
          <div className="rounded-xl border border-[#E4E4E7] bg-white p-3.5 shadow-[0_4px_18px_rgba(0,0,0,0.07)]">
            {/* Header */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#1936B8]">
                <UserRound size={16} strokeWidth={1.8} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-[12px] font-semibold text-[#18181B]">
                  Complete your profile
                </h3>
                <p className="mt-0.5 text-[10px] text-[#71717A]">
                  Take the next step in your career.
                </p>
              </div>

              <button
                type="button"
                onClick={dismissPopup}
                aria-label="Dismiss notification"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                <X size={14} />
              </button>
            </div>

            {/* Message */}
            <div className="mt-3 flex items-start gap-2">
              <BriefcaseBusiness
                size={14}
                className="mt-0.5 shrink-0 text-[#1936B8]"
                strokeWidth={1.8}
              />
              <p className="text-[11px] leading-[1.65] text-[#52525B]">
                Add your skills, education, and experience to help employers
                discover you and find job opportunities that match your profile.
              </p>
            </div>

            {/* Missing Sections */}
            {completion.missing_sections.length > 0 && (
              <p className="mt-2.5 border-t border-[#F0F0F0] pt-2.5 text-[10px] leading-relaxed text-[#71717A]">
                <span className="font-semibold text-[#52525B]">Missing: </span>
                {completion.missing_sections.join(", ")}
              </p>
            )}

            {/* Footer */}
            <div className="mt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={dismissPopup}
                className="text-[10px] font-medium text-[#71717A] transition-colors hover:text-[#18181B]"
              >
                Maybe later
              </button>

              <button
                type="button"
                onClick={() => {
                  dismissPopup();
                  window.location.href = pathname.startsWith("/company")
                    ? "/company/profile"
                    : "/dashboard";
                }}
                className="inline-flex items-center gap-1 rounded-md bg-[#1936B8] px-2.5 py-1.5 text-[10px] font-semibold text-white transition-colors hover:bg-[#142D91]"
              >
                Complete profile
                <ArrowUpRight size={12} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
