import { motion } from "framer-motion";
import { Search, MapPin, ArrowUpRight } from "lucide-react";
import CompanySection from "../Components/CompanySection";
import HowItWorks from "../Components/HowItWorks";
import EmployerHowItWorks from "../Components/EmployerHowItWorks";
import PublicFooter from "../../../components/sub_components/PublicFooter";
import { useNavigate } from "react-router-dom";

const popularJobs = [
  "Software Developer",
  "UI/UX Designer",
  "Frontend Developer",
  "Internship",
  "Data Analyst",
];

export function HeroSection() {
  const navigate = useNavigate();
  return (
    <section className="relative isolate flex min-h-[780px] h-[100svh] max-h-[1050px] flex-col overflow-hidden bg-[#101820] text-white">
      {/* Cinematic background */}
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "url('https://framerusercontent.com/images/58NJY6pJ1vHf4CGB9CRxgjmVQ8.webp?height=960&width=1920')",
        }}
      />

      {/* Dark cinematic overlay */}
      <div className="absolute inset-0 -z-10 bg-[#07111B]/35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#07111B]/65 via-transparent to-[#07111B]/75" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#07111B]/30 via-transparent to-[#07111B]/20" />

      {/* Main content */}
      <div className="relative mx-auto flex w-full max-w-[1500px] flex-1 flex-col px-5 pb-8 pt-28 sm:px-8 lg:px-12">
        {/* Intro */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mx-auto mt-8 w-full max-w-3xl text-center sm:mt-12"
        >
          <h1 className="mt-7 text-4xl font-medium leading-tight tracking-[-0.04em] text-white sm:text-5xl md:text-6xl">
            A new path.
            <span className="text-white"> A new possibility.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            Discover meaningful jobs, internships and opportunities. Find where
            your ambitions can take you.
          </p>
        </motion.div>

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="mx-auto mt-9 w-full max-w-4xl"
        >
          <div className="rounded-[22px] border border-white/30 bg-[#101820]/55 p-2 shadow-[0_20px_70px_rgba(0,0,0,0.28)] backdrop-blur-2xl">
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-[1fr_1fr_auto]">
              {/* Keyword */}
              <div className="flex items-center gap-3 rounded-[15px] px-4 py-4 transition hover:bg-white/[0.06]">
                <Search className="h-5 w-5 shrink-0 text-[#1936B8]" />
                <input
                  type="text"
                  placeholder="Job title or keyword"
                  className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-white/55"
                />
              </div>

              {/* Location */}
              <div className="flex items-center gap-3 rounded-[15px] px-4 py-4 transition hover:bg-white/[0.06] sm:border-l sm:border-white/15">
                <MapPin className="h-5 w-5 shrink-0 text-[#1936B8]" />
                <input
                  type="text"
                  placeholder="City or location"
                  className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-white/55"
                />
              </div>

              {/* Search button */}
              <button
                type="button"
                onClick={() => navigate("/jobs")}
                className="group flex items-center justify-center gap-2 rounded-[15px] bg-[#1936B8] px-7 py-4 text-sm font-semibold text-white transition duration-300 hover:bg-[#142B91] sm:min-w-[145px]"
              >
                Find jobs
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>

          {/* Popular searches */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
              Popular
            </span>

            {popularJobs.map((job) => (
              <button
                key={job}
                type="button"
                className="text-xs text-white/75 transition hover:text-[#1936B8]"
              >
                {job}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Bottom editorial composition */}
        <div className="mt-auto flex flex-col items-end justify-between gap-5 pt-3 sm:flex-row sm:items-end">
          {/* Oversized brand title */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.35 }}
            className="w-full"
          >
            <h2 className="whitespace-nowrap font-semibold text-[clamp(76px,15vw,210px)] leading-[0.78] tracking-[-0.095em] text-white">
              NextStep<span className="text-[#1936B8]">.</span>
            </h2>
          </motion.div>

          {/* Supporting text and CTA */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55 }}
            className="flex w-full shrink-0 flex-col gap-4 sm:max-w-[260px] sm:pb-2"
          >
            <p className="text-sm leading-6 text-white/75">
              Your skills. Your ambitions. Your next opportunity. Take the first
              step toward something greater.
            </p>

            <a
              href="/jobs"
              className="group inline-flex w-fit items-center gap-2 text-sm font-semibold text-white transition hover:text-[#1936B8]"
            >
              Begin your journey
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default function PublicLandingPage() {
  return (
    <>
      <HeroSection />
      <CompanySection />
      <HowItWorks />
      <EmployerHowItWorks />
      <PublicFooter />
    </>
  );
}
