import { motion } from "motion/react";
import { Check, AlertCircle, X } from "lucide-react";

export default function Toast({ message, type = "success", onClose }) {
  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <motion.div
      initial={{ opacity: 0, y: -25, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 380,
        damping: 28,
      }}
      className="fixed right-6 top-6 z-[100] flex w-[calc(100%-3rem)] max-w-md items-center gap-4 rounded-full bg-white p-4 shadow-[0_15px_45px_-12px_rgba(24,24,27,0.18)] ring-1 ring-black/[0.04]"
      role="alert"
    >
      {/* Animated Icon */}
      <motion.div
        initial={{ scale: 0.5, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 15,
          delay: 0.1,
        }}
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${
          isSuccess
            ? "bg-[#1936B8]/[0.08] text-[#1936B8]"
            : "bg-red-50 text-red-500"
        }`}
      >
        {isSuccess ? (
          <motion.svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill="none"
            initial="hidden"
            animate="visible"
          >
            <motion.path
              d="M5 12.5L10 17L19 7"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              variants={{
                hidden: { pathLength: 0, opacity: 0 },
                visible: { pathLength: 1, opacity: 1 },
              }}
              transition={{
                pathLength: { duration: 0.45, delay: 0.25 },
                opacity: { duration: 0.1, delay: 0.25 },
              }}
            />
          </motion.svg>
        ) : (
          <AlertCircle size={27} strokeWidth={2} />
        )}
      </motion.div>

      {/* Message */}
      <div className="min-w-0 flex-1 py-1">
        <p className="text-base font-semibold tracking-tight text-[#18181B]">
          {isSuccess ? "All done!" : "Something went wrong"}
        </p>

        <p className="mt-1 text-sm leading-5 text-[#71717A]">{message}</p>
      </div>

      {/* Close */}
      <button
        type="button"
        onClick={onClose}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#A1A1AA] transition-colors duration-200 hover:bg-[#F4F4F5] hover:text-[#18181B]"
        aria-label="Dismiss notification"
      >
        <X size={18} />
      </button>
    </motion.div>
  );
}
