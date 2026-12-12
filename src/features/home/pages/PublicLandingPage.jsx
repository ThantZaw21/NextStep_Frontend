
import { motion } from "framer-motion";
import { Search, MapPin, ArrowUpRight } from "lucide-react";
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
    <section className="bg-[#F4F8FF] px-4 pb-8 pt-27 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 lg:grid-cols-12">

        {/* LEFT HERO CONTENT */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="rounded-[28px] bg-white p-6 sm:p-8 lg:col-span-6 xl:p-9"
        >
          {/* Badge */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#CBE9FD]/50 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#1951FC]" />
            <span className="text-xs font-medium text-[#03195B] sm:text-sm">
              Opportunities built for your future
            </span>
          </div>

          {/* Heading */}
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-[#03195B] sm:text-5xl xl:text-[60px]">
            Find work that
            <span className="block bg-gradient-to-r from-[#1951FC] via-[#3781FC] to-[#77C6FA] bg-clip-text text-transparent">
              moves you forward.
            </span>
          </h1>

          {/* Description */}
          <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-500 sm:text-base">
            Discover jobs, internships and career opportunities that match
            your skills. Find the right opportunity and take your next step
            with NextStep.
          </p>

          {/* SEARCH BOX */}
          <div className="mt-6 rounded-[24px] border border-[#CBE9FD]/70 bg-[#F4F8FF] p-2">

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">

              {/* Keyword */}
              <div className="flex items-center gap-3 rounded-[18px] bg-white px-4 py-4">
                <Search className="h-5 w-5 shrink-0 text-[#3781FC]" />
                <input
                  type="text"
                  placeholder="Job title or keyword"
                  className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
                />
              </div>

              {/* Location */}
              <div className="flex items-center gap-3 rounded-[18px] bg-white px-4 py-4">
                <MapPin className="h-5 w-5 shrink-0 text-[#3781FC]" />
                <input
                  type="text"
                  placeholder="City, state or country"
                  className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
                />
              </div>
            </div>

            {/* Search Button */}
            <button
              type="button"
              className="group mt-2 flex w-full items-center justify-center gap-2 rounded-[18px] bg-gradient-to-r from-[#0B2CB1] via-[#1951FC] to-[#3781FC] py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/15 transition duration-300 hover:shadow-xl hover:shadow-blue-900/25"
            >
              Search jobs
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* Popular Searches */}
          <div className="mt-4">
            <p className="mb-3 text-xs font-medium text-zinc-400">
              Popular searches
            </p>

            <div className="flex flex-wrap gap-2">
              {popularJobs.map((job) => (
                <button
                  key={job}
                  type="button"
                  className="rounded-full border border-[#CBE9FD] bg-[#F4F8FF] px-3 py-1.5 text-xs text-[#03195B]/75 transition hover:border-[#3781FC] hover:bg-[#CBE9FD]/60 hover:text-[#0B2CB1] sm:text-sm"
                >
                  {job}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* MIDDLE IMAGE */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="relative min-h-[380px] overflow-hidden rounded-[28px] lg:col-span-3 xl:col-span-3"
        >
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85"
            alt="Professionals working together"
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Image Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#03195B]/80 via-[#03195B]/10 to-transparent" />

          {/* Top Label */}
          <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#03195B] backdrop-blur-md">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#1951FC]" />
            Build your career
          </div>

          {/* Bottom Text */}
          <div className="absolute bottom-5 left-5 right-5">
            <p className="text-sm font-medium text-white/70">
              Find your opportunity
            </p>

            <h3 className="mt-2 text-2xl font-semibold leading-tight text-white sm:text-3xl">
              Your future starts with the right connection.
            </h3>
          </div>
        </motion.div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-4 lg:col-span-3 xl:col-span-3">

          {/* Statistics Card */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#03195B] via-[#0B2CB1] to-[#1951FC] p-6"
          >
            {/* Decorative Glow */}
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#3781FC]/40 blur-3xl" />

            <p className="relative text-sm text-white/60">
              Opportunities to explore
            </p>

            <div className="relative">
              <h2 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Explore
              </h2>

              <p className="mt-2 max-w-xs text-sm leading-6 text-white/60">
                Jobs, internships and new career possibilities.
              </p>
            </div>

            <a
              href="/jobs"
              className="group relative flex w-fit items-center gap-2 text-sm font-semibold text-[#CBE9FD] transition hover:text-white"
            >
              Explore opportunities
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </motion.div>

          {/* Secondary Image */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="relative min-h-[240px] flex-1 overflow-hidden rounded-[28px]"
          >
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=85"
              alt="Students collaborating on their careers"
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Image Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#03195B]/80 via-[#03195B]/10 to-transparent" />

            {/* Bottom Content */}
            <div className="absolute bottom-5 left-5 right-5">
              <span className="rounded-full bg-gradient-to-r from-[#1951FC] to-[#3781FC] px-3 py-1.5 text-xs font-semibold text-white">
                Career development
              </span>

              <h3 className="mt-3 text-2xl font-semibold leading-tight text-white">
                Learn. Grow.
                <br />
                Achieve more.
              </h3>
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
