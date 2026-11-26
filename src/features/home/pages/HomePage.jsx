import { ArrowUpRight } from "lucide-react";
import Navbar from "../../../components/Navbar";
import WhatWeDo from "../../../components/WhatWeDo";
import HowItWorks from "../../../components/HowItWorks";
import AppFooter from "../../../components/Footer";

/* Hero background */
function HeroBackground() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#F8FAFC]"
      aria-hidden="true"
    >
      {/* 1. Base Radial Canvas */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,#FFFFFF_40%,#EEF2F7_100%)]" />

      {/* 2. Soft Architectural Perspective Grid */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(24,24,27,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(24,24,27,0.035)_1px,transparent_1px)] bg-[size:64px_64px]"
        style={{
          maskImage:
            "radial-gradient(ellipse 65% 55% at 50% 40%, transparent 30%, #000 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 65% 55% at 50% 40%, transparent 30%, #000 100%)",
        }}
      />

      {/* 3. Breathing Ambient Light Orbs */}
      <div className="hero-orb-slow absolute -right-32 -top-40 h-[680px] w-[680px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.12)_0%,rgba(37,99,235,0.025)_45%,transparent_70%)] blur-3xl" />

      <div className="hero-orb-reverse absolute -bottom-56 -left-32 h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.11)_0%,rgba(59,130,246,0.035)_48%,transparent_72%)] blur-3xl" />

      {/* 4. Precision Orbital Rings */}
      <div className="absolute -right-48 -top-48 h-[760px] w-[760px] opacity-80">
        <div className="hero-spin-slow absolute inset-0 rounded-full border border-dashed border-[#18181B]/[0.08]" />

        <div className="hero-spin-reverse absolute inset-16 rounded-full border border-[#18181B]/[0.06]">
          <span className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2563EB] shadow-[0_0_12px_rgba(37,99,235,0.7)]" />
        </div>
      </div>

      {/* 5. Flowing Ribbons & Energy Beams */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 800"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        style={{
          maskImage:
            "radial-gradient(ellipse 55% 50% at 50% 42%, transparent 40%, #000 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 55% 50% at 50% 42%, transparent 40%, #000 100%)",
        }}
      >
        <defs>
          <linearGradient id="charcoalRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#18181B" stopOpacity="0" />
            <stop offset="25%" stopColor="#18181B" stopOpacity="0.12" />
            <stop offset="75%" stopColor="#18181B" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#18181B" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="bluePulse" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0" />
            <stop offset="50%" stopColor="#60A5FA" stopOpacity="1" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Three distinct parallel curves */}
        <path
          d="M-120 595 C 300 560, 500 240, 1560 140"
          stroke="url(#charcoalRibbon)"
          strokeWidth="1.5"
        />

        <path
          d="M-120 640 C 320 600, 520 280, 1560 180"
          stroke="url(#charcoalRibbon)"
          strokeWidth="1.8"
        />

        <path
          d="M-120 685 C 340 645, 540 320, 1560 220"
          stroke="url(#charcoalRibbon)"
          strokeWidth="1.2"
        />

        {/* Animated blue light streams */}
        <path
          d="M-120 595 C 300 560, 500 240, 1560 140"
          stroke="url(#bluePulse)"
          strokeWidth="4"
          strokeLinecap="round"
          className="hero-beam"
        />

        <path
          d="M-120 640 C 320 600, 520 280, 1560 180"
          stroke="url(#bluePulse)"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="hero-beam-delayed"
        />

        <path
          d="M-120 685 C 340 645, 540 320, 1560 220"
          stroke="url(#bluePulse)"
          strokeWidth="3"
          strokeLinecap="round"
          className="hero-beam-offset"
        />
      </svg>

      {/* 6. Soft Bottom Fade */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white to-transparent" />

      <style>{`
        .hero-spin-slow {
          animation: heroSpin 90s linear infinite;
        }

        .hero-spin-reverse {
          animation: heroSpin 65s linear infinite reverse;
        }

        .hero-orb-slow {
          animation: heroFloat 16s ease-in-out infinite;
        }

        .hero-orb-reverse {
          animation: heroFloat 20s ease-in-out infinite reverse;
        }

        .hero-beam {
          stroke-dasharray: 200 1800;
          animation: heroBeamMove 10s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        .hero-beam-delayed {
          stroke-dasharray: 220 1800;
          animation: heroBeamMove 8s cubic-bezier(0.4, 0, 0.2, 1) 2.5s infinite;
        }

        .hero-beam-offset {
          stroke-dasharray: 160 1860;
          animation: heroBeamMove 12s cubic-bezier(0.4, 0, 0.2, 1) 5s infinite;
        }

        @keyframes heroSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes heroFloat {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(-24px, 18px, 0) scale(1.05); }
        }

        @keyframes heroBeamMove {
          0% { stroke-dashoffset: 2000; }
          100% { stroke-dashoffset: -200; }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-spin-slow,
          .hero-spin-reverse,
          .hero-orb-slow,
          .hero-orb-reverse,
          .hero-beam,
          .hero-beam-delayed,
          .hero-beam-offset {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}

/* Main hero section */
function Hero() {
  const steps = [
    "Find opportunities",
    "Connect with companies",
    "Grow your career",
  ];

  return (
    <section className="relative isolate flex min-h-[calc(100svh-76px)] items-center justify-center overflow-hidden px-5 pb-14 pt-20 sm:px-8 lg:pt-24">
      <HeroBackground />

      {/* Side typography - left */}
      <div className="pointer-events-none absolute left-7 top-1/2 hidden -translate-y-1/2 xl:flex xl:items-center xl:gap-4">
        <div className="h-24 w-px bg-[#18181B]/20" />

        <div className="flex flex-col gap-2">
          <span
            className="text-[10px] font-semibold tracking-[0.22em] text-[#18181B]/70"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            THE NEXT GENERATION
          </span>
        </div>
      </div>

      {/* Side typography - right */}
      <div className="pointer-events-none absolute right-7 top-1/2 hidden -translate-y-1/2 xl:flex xl:items-center xl:gap-4">
        <div className="flex flex-col items-end gap-2">
          <span
            className="text-[10px] font-semibold tracking-[0.22em] text-[#18181B]/70"
            style={{ writingMode: "vertical-rl" }}
          >
            STARTS WITH A STEP
          </span>
        </div>

        <div className="h-24 w-px bg-[#18181B]/20" />
      </div>

      {/* Main content */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl pt-20 flex-col items-center text-center">
        {/* Eyebrow */}
        <div className="mb-9 flex items-center gap-3 pt-5">
          <span className="h-px w-8 bg-[#2563EB]" />

          <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#3F3F46]">
            Your career journey starts here
          </span>

          <span className="h-px w-8 bg-[#2563EB]" />
        </div>

        {/* Headline */}
        <h1 className="font-semibold leading-[0.8] tracking-[-0.045em] text-[#18181B]">
          <span className="block text-[clamp(2.5rem,5.5vw,5rem)]">
            Your ambition deserves
          </span>

          <span className="mt-2 block text-[clamp(2.8rem,6.5vw,5.4rem)]">
            a{" "}
            <span className="relative inline-block text-[#2563EB]">
              bigger
              <svg
                className="absolute -bottom-5 left-0 w-full"
                viewBox="0 0 200 12"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M3 8C53 2 137 2 197 7"
                  stroke="#2563EB"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>{" "}
            opportunity.
          </span>
        </h1>

        {/* Description */}
        <p className="mx-auto mt-15 max-w-[510px] text-[14px] leading-7 text-[#71717A] sm:text-[15px] sm:leading-5">
          Discover meaningful jobs, explore internships, and connect with
          employers who can help turn your ambitions into a career.
        </p>

        {/* CTA */}
        <div className="mt-9">
          <a
            href="/jobs"
            className="group inline-flex items-center gap-4 rounded-full bg-[#18181B] py-1.5 pl-7 pr-1.5 text-[13px] font-semibold text-white shadow-[0_12px_35px_rgba(24,24,27,0.16)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#27272A]"
          >
            Explore opportunities
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#2563EB] text-white transition-all duration-300 group-hover:rotate-45 group-hover:bg-[#1D4ED8]">
              <ArrowUpRight size={19} />
            </span>
          </a>
        </div>

        {/* Journey steps */}
        <div className="mt-16 w-full max-w-[760px]">
          {/* Header */}
          <div className="mb-7 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#18181B]/60">
              The NextStep journey
            </span>

            <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#18181B]/35">
              3 steps to move forward
            </span>
          </div>

          {/* Steps */}
          <div className="relative grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-0">
            {/* Connecting line */}
            <div className="absolute left-[16.66%] right-[16.66%] top-[19px] hidden h-px bg-[#18181B]/15 sm:block" />

            {steps.map((step, index) => (
              <div
                key={step}
                className="group relative flex items-center gap-4 sm:flex-col sm:gap-4 sm:text-center"
              >
                {/* Number */}
                <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#18181B]/15 bg-white text-[11px] font-bold text-[#18181B] transition-all duration-300 group-hover:border-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white">
                  0{index + 1}
                </div>

                {/* Step label */}
                <div className="flex flex-col gap-1 sm:items-center">
                  <span className="text-[12px] font-semibold tracking-wide text-[#18181B] transition-colors duration-300 group-hover:text-[#2563EB]">
                    {step}
                  </span>

                  <span className="text-[9px] font-medium uppercase tracking-[0.16em] text-[#71717A]/70">
                    {["Discover", "Connect", "Grow"][index]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* Landing page */
export default function HomePage() {
  return (
    <main id="home" className="min-h-screen overflow-hidden bg-white font-sans">
      <Navbar />
      <Hero />
      <WhatWeDo />
      <HowItWorks />
      <AppFooter />
    </main>
  );
}
