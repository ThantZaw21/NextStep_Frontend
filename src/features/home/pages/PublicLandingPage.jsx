import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Search, MapPin, ArrowUpRight, ChevronDown } from "lucide-react";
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

const stats = [
  { value: "12k+", label: "Open roles" },
  { value: "3,400", label: "Companies" },
  { value: "98%", label: "Reply rate" },
];

const ACCENT = "#5B7CFF";
const BRAND = "#1936B8";

function AnimatedStat({ value, suffix = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const target = Number(value);
    const duration = 1800;
    const startTime = performance.now();

    let frame;

    const updateCount = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);

      // Smooth ease-out animation
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      setCount(Math.floor(easedProgress * target));

      if (progress < 1) {
        frame = requestAnimationFrame(updateCount);
      }
    };

    frame = requestAnimationFrame(updateCount);

    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export function HeroSection() {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const go = (q = keyword, l = location) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("search", q.trim());
    if (l.trim()) params.set("location", l.trim());
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : "/jobs");
  };

  const fade = (delay = 0, y = 22) => ({
    initial: reduce ? false : { opacity: 0, y, filter: "blur(8px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.9, delay, ease: [0.2, 0.8, 0.2, 1] },
  });

  return (
    <section className="relative isolate flex min-h-[780px] h-[100svh] max-h-[1050px] flex-col overflow-hidden bg-[#0B1017] text-white">
      {/* Background photo with slow settle-in zoom */}
      <video
        aria-hidden="true"
        autoPlay
        muted
        loop
        playsInline
        className="fixed inset-0 -z-20 h-full w-full object-cover"
      >
        <source src="/images/vd-1.mp4" type="video/mp4" />
      </video>

      {/* Overlays: soft vignette, readable top and bottom */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[#0B1017]/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0B1017]/75 via-[#0B1017]/10 to-[#0B1017]/90"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_38%,rgba(11,16,23,0.45),transparent_70%)]"
      />

      <div className="relative mx-auto flex w-full max-w-[1500px] flex-1 flex-col px-5 pb-8 pt-28 sm:px-8 lg:px-12">
        {/* Headline */}
        <div className="mx-auto mt-6 w-full max-w-3xl text-center sm:mt-10">
          {/* <motion.p
            {...fade(0.05, 10)}
            className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/85 backdrop-blur-xl"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            New roles added every day
          </motion.p> */}

          {/* Improved headline */}
          <motion.h1
            {...fade(0.15)}
            className="text-[2.6rem] mt-15 font-semibold leading-[1.08] tracking-[-0.055em] sm:text-6xl md:text-7xl"
          >
            Where your ambition
            <br />
            <span className="bg-gradient-to-r from-white via-white to-[#9DB2FF] bg-clip-text text-transparent">
              meets opportunity.
            </span>
          </motion.h1>

          <motion.p
            {...fade(0.3)}
            className="mx-auto mt-2 max-w-md text-sm leading-7 text-white/75 sm:text-base"
          >
            Discover jobs and internships that match your skills, and take the
            next step toward your career.
          </motion.p>
        </div>

        {/* Search */}
        <motion.div
          {...fade(0.45, 26)}
          className="mx-auto mt-5 w-full max-w-4xl"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              go();
            }}
            role="search"
            className="rounded-[26px] border border-white/25 bg-white/10 p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)] backdrop-blur-2xl transition duration-300 focus-within:border-white/50 focus-within:bg-white/[0.14] focus-within:shadow-[0_0_0_4px_rgba(91,124,255,0.28),0_30px_80px_-20px_rgba(0,0,0,0.6)]"
          >
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-[1.2fr_1fr_auto]">
              <label className="flex cursor-text items-center gap-3 rounded-[18px] px-4 py-3.5 transition hover:bg-white/[0.07]">
                <Search
                  className="h-5 w-5 shrink-0"
                  style={{ color: ACCENT }}
                />
                <span className="sr-only">Job title or keyword</span>
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title or keyword"
                  className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-white/55"
                />
              </label>

              <label className="flex cursor-text items-center gap-3 rounded-[18px] px-4 py-3.5 transition hover:bg-white/[0.07] sm:border-l sm:border-white/15">
                <MapPin
                  className="h-5 w-5 shrink-0"
                  style={{ color: ACCENT }}
                />
                <span className="sr-only">City or location</span>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City or location"
                  className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-white/55"
                />
              </label>

              <button
                type="submit"
                className="group flex items-center justify-center gap-2 rounded-[18px] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(25,54,184,0.9)] transition duration-300 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 sm:min-w-[150px]"
                style={{ backgroundColor: BRAND }}
              >
                Find jobs
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </div>
          </form>

          {/* Popular searches */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-xs text-white/55">Popular:</span>
            {popularJobs.map((job) => (
              <button
                key={job}
                type="button"
                onClick={() => go(job, "")}
                className="rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-xs text-white/80 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/15 hover:text-white"
              >
                {job}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Bottom composition */}
        <div className="mt-3 flex flex-col items-center gap-7 pt-1">
          {/* Animated statistics */}
          <motion.div
            {...fade(0.8, 16)}
            className="grid w-full max-w-[600px] grid-cols-3 divide-x divide-white/20"
          >
            {stats.map((s) => (
              <div
                key={s.label}
                className="flex flex-col items-center justify-center px-3 text-center"
              >
                <p className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  <AnimatedStat
                    value={s.value.replace(/[^0-9]/g, "")}
                    suffix={s.value.replace(/[0-9,]/g, "")}
                  />
                </p>

                <p className="mt-2 text-xs font-medium text-white/65 sm:text-sm">
                  {s.label}
                </p>
              </div>
            ))}
          </motion.div>

          {/* CTA */}
          <motion.div {...fade(1, 16)}>
            <a
              href="/jobs"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-[#9DB2FF]"
            >
              Begin your journey
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </motion.div>
        </div>
      </div>

      {/* Scroll cue */}
      <motion.div
        aria-hidden="true"
        animate={reduce ? undefined : { y: [0, 6, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-white/50 lg:block"
      >
        <ChevronDown className="h-5 w-5" />
      </motion.div>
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
