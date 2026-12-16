import { motion } from "framer-motion";
import { Search, MapPin, ArrowUpRight, BriefcaseBusiness } from "lucide-react";
import CompanySection from "../Components/CompanySection";
import HowItWorks from "../Components/HowItWorks";
import EmployerHowItWorks from "../Components/EmployerHowItWorks";
import PublicFooter from "../../../components/sub_components/PublicFooter";

const popularJobs = [
  "Software Developer",
  "UI/UX Designer",
  "Frontend Developer",
  "Internship",
  "Data Analyst",
];

export function HeroSection() {
  return (
    <section className="bg-[#FAFAFA] px-4 pb-10 pt-27 sm:px-6 sm:pb-14 lg:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT HERO CONTENT */}
        <motion.div
          initial={{ opacity: 0, x: -25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-[28px] border border-zinc-200/80 bg-white p-6 shadow-[0_8px_35px_rgba(24,24,27,0.045)] sm:p-8 lg:col-span-6 xl:p-9"
        >
          {/* Subtle Decoration */}
          <div className="pointer-events-none absolute -right-28 -top-32 h-80 w-80 rounded-full bg-[#1936B8]/[0.055] blur-[85px]" />

          <div className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-[#1936B8]/[0.035] blur-[80px]" />

          <div className="relative z-10">
            {/* Badge */}
            {/* <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-2">
              <span className="h-2 w-2 rounded-full bg-[#1936B8]" />
              <span className="text-xs font-semibold text-[#1936B8] sm:text-sm">
                Opportunities built for your future
              </span>
            </div> */}

            {/* Heading */}
            <h1 className="max-w-3xl text-[38px] font-semibold leading-[1.12] tracking-[-0.045em] text-[#18181B] sm:text-5xl xl:text-[58px]">
              Find work that
              <span className="block text-[#1936B8]">moves you forward.</span>
            </h1>

            {/* Description */}
            <p className="mt-5 max-w-xl text-sm leading-7 text-zinc-500 sm:text-base">
              Discover jobs, internships and career opportunities that match
              your skills. Find the right opportunity and take your next step
              with NextStep.
            </p>

            {/* SEARCH BOX */}
            <div className="mt-8 rounded-[22px] border border-zinc-200 bg-[#FAFAFA] p-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {/* Keyword */}
                <div className="flex items-center gap-3 rounded-[16px] border border-zinc-200 bg-white px-4 py-4 transition duration-300 focus-within:border-[#1936B8] focus-within:ring-4 focus-within:ring-[#1936B8]/10">
                  <Search className="h-5 w-5 shrink-0 text-[#1936B8]" />

                  <input
                    type="text"
                    placeholder="Job title or keyword"
                    className="w-full bg-transparent text-sm text-[#18181B] outline-none placeholder:text-zinc-400"
                  />
                </div>

                {/* Location */}
                <div className="flex items-center gap-3 rounded-[16px] border border-zinc-200 bg-white px-4 py-4 transition duration-300 focus-within:border-[#1936B8] focus-within:ring-4 focus-within:ring-[#1936B8]/10">
                  <MapPin className="h-5 w-5 shrink-0 text-[#1936B8]" />

                  <input
                    type="text"
                    placeholder="City, state or country"
                    className="w-full bg-transparent text-sm text-[#18181B] outline-none placeholder:text-zinc-400"
                  />
                </div>
              </div>

              {/* Search Button */}
              <button
                type="button"
                className="group mt-2.5 flex w-full items-center justify-center gap-2 rounded-[16px] bg-[#1936B8] py-3.5 text-sm font-semibold text-white shadow-sm shadow-[#1936B8]/15 transition duration-300 hover:bg-[#142B91] hover:shadow-md"
              >
                Search jobs
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </div>

            {/* Popular Searches */}
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold text-zinc-500">
                Popular searches
              </p>

              <div className="flex flex-wrap gap-2">
                {popularJobs.map((job) => (
                  <button
                    key={job}
                    type="button"
                    className="rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-600 transition duration-200 hover:border-blue-200 hover:bg-blue-50 hover:text-[#1936B8] sm:text-sm"
                  >
                    {job}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* MIDDLE IMAGE */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="group relative min-h-[380px] overflow-hidden rounded-[28px] lg:col-span-3"
        >
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85"
            alt="Professionals working together"
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />

          {/* Image Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/90 via-[#18181B]/15 to-transparent" />

          {/* Top Label */}
          <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#18181B] shadow-sm backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#1936B8]" />
            Build your career
          </div>

          {/* Bottom Content */}
          <div className="absolute bottom-6 left-5 right-5">
            <p className="text-sm font-medium text-white/70">
              Find your opportunity
            </p>

            <h3 className="mt-2 text-2xl font-semibold leading-tight text-white sm:text-[27px]">
              Your future starts with the right connection.
            </h3>

            <div className="mt-4 h-1 w-12 rounded-full bg-[#1936B8]" />
          </div>
        </motion.div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          {/* Statistics / Explore Card */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#18181B] p-6"
          >
            {/* Decoration */}
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#1936B8]/15 blur-3xl" />

            <div className="relative mt-5">
              <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Explore
              </h2>

              <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-400">
                Jobs, internships and new career possibilities.
              </p>
            </div>

            <a
              href="/jobs"
              className="group relative mt-6 flex w-fit items-center gap-2 text-sm font-semibold text-white transition hover:text-[#6685F0]"
            >
              Explore opportunities
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </motion.div>

          {/* SECONDARY IMAGE */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="group relative min-h-[240px] flex-1 overflow-hidden rounded-[28px]"
          >
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=85"
              alt="Students collaborating on their careers"
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />

            {/* Image Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/90 via-[#18181B]/10 to-transparent" />

            {/* Bottom Content */}
            <div className="absolute bottom-6 left-5 right-5">
              <span className="inline-flex rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                Career development
              </span>

              <h3 className="mt-3 text-2xl font-semibold leading-tight text-white">
                Learn. Grow.
                <br />
                Achieve more.
              </h3>

              <div className="mt-4 h-1 w-12 rounded-full bg-[#1936B8]" />
            </div>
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
