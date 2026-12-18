import { motion } from "motion/react";
import { AlertCircle, X } from "lucide-react";

export default function Toast({ message, type = "success", onClose }) {
  if (!message) return null;

  const isSuccess = type === "success";

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.96 }}
      transition={{
        type: "spring",
        stiffness: 360,
        damping: 26,
      }}
      className="fixed right-6 top-6 z-[100] flex w-[calc(100%-3rem)] max-w-[390px] items-center gap-3.5 rounded-full border border-white/10 bg-[#18181B] p-3.5 pr-4 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.4)]"
      role="alert"
    >
      {/* Icon */}
      <motion.div
        initial={{ scale: 0.6, rotate: -15 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 15,
          delay: 0.08,
        }}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
          isSuccess ? "bg-[#1936B8] text-white" : "bg-red-500/15 text-red-400"
        }`}
      >
        {isSuccess ? (
          <motion.svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            initial="hidden"
            animate="visible"
          >
            <motion.path
              d="M5 12.5L10 17L19 7"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              variants={{
                hidden: { pathLength: 0, opacity: 0 },
                visible: { pathLength: 1, opacity: 1 },
              }}
              transition={{
                pathLength: { duration: 0.45, delay: 0.2 },
                opacity: { duration: 0.1, delay: 0.2 },
              }}
            />
          </motion.svg>
        ) : (
          <AlertCircle size={23} strokeWidth={2} />
        )}
      </motion.div>

      {/* Message */}
      <div className="min-w-0 flex-1 py-0.5">
        <p className="text-sm font-semibold tracking-tight text-white">
          {isSuccess ? "Successfully completed" : "Something went wrong"}
        </p>
        <p className="mt-0.5 text-[13px] leading-5 text-zinc-400">{message}</p>
      </div>

      {/* Close */}
      <button
        type="button"
        onClick={onClose}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
        aria-label="Dismiss notification"
      >
        <X size={17} />
      </button>
    </motion.div>
  );
}
