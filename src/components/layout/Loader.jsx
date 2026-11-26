
export default function Loader({
  message = "Loading...",
  fullScreen = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center ${
        fullScreen ? "min-h-screen bg-[#F8FAFC]" : "py-8"
      }`}
    >
      {/* Animated loader */}
      <div className="relative flex h-16 w-16 items-center justify-center">
        {/* Outer ring */}
        <div className="absolute h-14 w-14 rounded-2xl border border-blue-100 animate-pulse" />

        {/* Morphing square */}
        <div className="h-9 w-9 rounded-lg bg-[#2563EB] shadow-lg shadow-blue-500/20 animate-morph" />
      </div>

      {/* Loading message */}
      {message && (
        <p className="mt-5 text-sm font-medium tracking-wide text-[#27272A]">
          {message}
        </p>
      )}

      {/* Loading indicator */}
      <div className="mt-3 h-1 w-16 overflow-hidden rounded-full bg-[#E4E4E7]">
        <div className="h-full w-1/2 animate-loading rounded-full bg-[#2563EB]" />
      </div>

      <style>{`
        @keyframes morph {
          0%, 100% {
            border-radius: 8px;
            transform: rotate(0deg) scale(1);
          }
          50% {
            border-radius: 50%;
            transform: rotate(180deg) scale(0.85);
          }
        }

        @keyframes loading {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(200%);
          }
        }

        .animate-morph {
          animation: morph 1.8s ease-in-out infinite;
        }

        .animate-loading {
          animation: loading 1.4s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-morph,
          .animate-loading {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
