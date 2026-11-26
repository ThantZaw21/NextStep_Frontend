import { useEffect, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Users,
  Sparkles,
  Mail,
  GraduationCap,
  Search,
  FileText,
  Bell,
  Target,
  ShieldCheck,
  Send,
  MapPin,
  ChartNoAxesCombined,
  Globe2,
  Clock3,
  Zap,
} from "lucide-react";

import PublicNavbar from "../../../components/PublicNavbar";
import PublicFooter from "../../../components/PublicFooter";
import api from "../../../services/api";

const COMPANY_EMAIL = "careerconnectmm.ucs@gmail.com";

/* Registration flow:
   job seeker -> /register
   employer   -> /company/register */
const SEEKER_REGISTER_URL = "/register";
const COMPANY_REGISTER_URL = "/company/register";

const ease = [0.22, 1, 0.36, 1];

/* One consistent, quiet reveal used by every section */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.8, ease, delay },
});

/* Liquid glass material (same feel as the navbar pill) */
const glassDark =
  "relative overflow-hidden border border-white/25 bg-white/[0.08] backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),inset_0_-1px_0_rgba(255,255,255,0.1),0_20px_40px_-18px_rgba(0,0,0,0.5)]";

const glassSheen =
  "pointer-events-none absolute inset-0 bg-gradient-to-br from-white/30 via-white/0 to-white/10";

function SectionLabel({ children, dark = false }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className={`h-px w-8 ${dark ? "bg-blue-300" : "bg-[#2563EB]"}`} />
      <span
        className={`text-xs font-medium tracking-wide ${
          dark ? "text-blue-300" : "text-[#2563EB]"
        }`}
      >
        {children}
      </span>
    </div>
  );
}

/* =========================================================
   HERO (unchanged)
========================================================= */

function LandingHero() {
  const glass = glassDark;

  return (
    <section
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: "url('/images/rainbow.jpg')",
        backgroundPosition: "center center",
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(0,0,0,0.55),transparent_60%)]" />

      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1440px] flex-col justify-end px-7 pb-9 pt-28 sm:px-12 lg:px-20 lg:pb-12">
        <div className="flex items-end justify-between gap-8 xl:gap-12">
          {/* Left Hero Content */}
          <div className="min-w-0 flex-1">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, ease, delay: 0.2 }}
              className="mb-8 block text-[10px] font-medium uppercase tracking-[0.4em] text-white/75"
            >
              Welcome to NextStep
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, ease, delay: 0.3 }}
              className="font-serif text-[clamp(3.5rem,9.5vw,9rem)] font-light leading-[0.92] tracking-[-0.04em] text-white"
            >
              Make your
              <br />
              <span className="italic">next move.</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, ease, delay: 0.5 }}
              className="mt-10 flex flex-col gap-8 border-t border-white/30 pt-8 sm:flex-row sm:items-center sm:gap-14"
            >
              <p className="max-w-[300px] text-[13px] font-light leading-6 tracking-wide text-white/80">
                Discover jobs, internships, and new possibilities, all in one
                place.
              </p>

              <Link
                to="/register"
                className="group inline-flex items-center gap-4 text-[13px] font-medium uppercase tracking-[0.2em] text-white"
              >
                Start your journey
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 transition-all duration-500 group-hover:border-white group-hover:bg-white group-hover:text-[#18181B]">
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
                </span>
              </Link>
            </motion.div>
          </div>

          {/* Right Search Panel */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease, delay: 0.8 }}
            className={`${glass} hidden w-full max-w-[450px] -translate-y-34 shrink-0 rounded-[32px] p-6 lg:block`}
          >
            <span className={glassSheen} />

            <div className="relative">
              {/* Header */}
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-lime-300/30 bg-lime-300/20 text-lime-300">
                  <Sparkles className="h-5 w-5" />
                </span>

                <h3 className="text-xl font-semibold text-white">
                  Search for Grading
                </h3>
              </div>

              <p className="mt-2 text-sm font-light leading-5 text-white/80">
                Find the perfect job, internship, or opportunity that matches
                your skills.
              </p>

              {/* Search Field */}
              <div className="mt-5 flex items-center rounded-full bg-white/90 p-1.5 pl-4 shadow-lg">
                <Search className="h-4 w-4 shrink-0 text-zinc-500" />

                <input
                  type="text"
                  placeholder="Search for jobs, internships, or companies..."
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-zinc-800 outline-none placeholder:text-zinc-500"
                />

                <button
                  type="button"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white transition hover:bg-zinc-800"
                >
                  <Search className="h-5 w-5" />
                </button>
              </div>

            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   CHOOSE YOUR PATH (seeker -> /register, employer -> /company/register)
========================================================= */

function PathSection() {
  return (
    <section className="bg-white px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div
          {...fadeUp()}
          className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <SectionLabel>Get started</SectionLabel>

            <h2 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.03em] text-[#18181B] sm:text-6xl">
              How will you
              <br />
              <span className="italic text-zinc-400">use NextStep?</span>
            </h2>
          </div>

          <p className="max-w-xs text-sm leading-6 text-zinc-500">
            Choose the path that fits you. Each one takes you to the right
            registration.
          </p>
        </motion.div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* Job seeker */}
          <motion.div
            {...fadeUp(0.05)}
            className="group relative flex min-h-[440px] flex-col justify-between overflow-hidden rounded-[40px] border border-zinc-200 bg-[#F8FAFC] p-8 sm:p-11"
          >
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-200/60 blur-[90px] transition-opacity duration-700 group-hover:opacity-80" />

            <div className="relative flex items-start justify-between">
              <span className="text-xs font-medium tracking-wide text-[#2563EB]">
                Job seeker
              </span>

              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#2563EB] shadow-sm">
                <GraduationCap size={22} />
              </span>
            </div>

            <div className="relative">
              <h3 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.03em] text-[#18181B] sm:text-5xl">
                I'm looking for
                <br />
                my next step.
              </h3>

              <p className="mt-5 max-w-sm text-[15px] leading-7 text-zinc-500">
                Build your profile, discover jobs and internships, and apply
                with confidence. Students and graduates are welcome.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                <Link
                  to={SEEKER_REGISTER_URL}
                  className="group/btn flex items-center rounded-full bg-[#18181B] py-1 pl-7 pr-1 text-[13px] font-semibold text-white transition-colors duration-300 hover:bg-[#2563EB]"
                >
                  Register as job seeker
                  <span className="ml-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
                    <ArrowUpRight
                      size={16}
                      className="transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                    />
                  </span>
                </Link>

                <Link
                  to="/login"
                  className="border-b border-[#18181B]/30 pb-1 text-[13px] font-medium text-[#18181B] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  Already registered? Log in
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Employer */}
          <motion.div
            {...fadeUp(0.15)}
            className="group relative flex min-h-[440px] flex-col justify-between overflow-hidden rounded-[40px] bg-[#18181B] p-8 sm:p-11"
          >
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-[#2563EB]/40 blur-[100px] transition-opacity duration-700 group-hover:opacity-80" />
            <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-blue-400/10 blur-[100px]" />

            <div className="relative flex items-start justify-between">
              <span className="text-xs font-medium tracking-wide text-blue-300">
                Employer
              </span>

              <span
                className={`${glassDark} flex h-14 w-14 items-center justify-center rounded-full text-white`}
              >
                <span className={glassSheen} />
                <Building2 size={22} className="relative" />
              </span>
            </div>

            <div className="relative">
              <h3 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl">
                Are you
                <br />
                <span className="italic text-blue-300">an employer?</span>
              </h3>

              <p className="mt-5 max-w-sm text-[15px] leading-7 text-zinc-400">
                Create a company account, complete your company profile, and
                start publishing opportunities.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                <Link
                  to={COMPANY_REGISTER_URL}
                  className="group/btn flex items-center rounded-full bg-white py-1 pl-7 pr-1 text-[13px] font-semibold text-[#18181B] transition-colors duration-300 hover:bg-blue-50"
                >
                  Register your company
                  <span className="ml-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#2563EB] text-white">
                    <ArrowUpRight
                      size={16}
                      className="transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                    />
                  </span>
                </Link>

                <Link
                  to="/login"
                  className="border-b border-white/30 pb-1 text-[13px] font-medium text-white transition-colors hover:border-blue-300 hover:text-blue-300"
                >
                  Company login
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   FEATURED JOBS (slate, database driven)
========================================================= */

function FeaturedJobsSection() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/jobs/featured");
        const result = response.data?.data;

        const jobList = Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
            ? result.data
            : Array.isArray(response.data)
              ? response.data
              : [];

        if (mounted) setJobs(jobList.slice(0, 4));
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load job opportunities right now.",
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchJobs();

    return () => {
      mounted = false;
    };
  }, []);

  /* Applying needs a job seeker account: send to login and come back */
  const handleApply = (job) => {
    navigate("/login", {
      state: {
        intendedUrl: `/jobs/${job.id}/apply`,
        message: "Please sign in to apply for this opportunity.",
      },
    });
  };

  const getCompanyName = (job) =>
    job.company?.name ||
    job.company_name ||
    job.companyName ||
    job.employer?.name ||
    "Company";

  const getLocation = (job) =>
    job.location ||
    job.address ||
    job.city ||
    job.job_location ||
    "Location not specified";

  const getJobType = (job) =>
    job.job_type?.name || job.job_type || job.type?.name || job.type || "Job";

  const getPostedDate = (job) => {
    const date = job.published_at || job.created_at;
    if (!date) return "";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <section
      id="opportunities"
      className="bg-[#F8FAFC] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          {...fadeUp()}
          className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
        >
          <div>
            <SectionLabel>Career opportunities</SectionLabel>

            <h2 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.03em] text-[#18181B] sm:text-6xl">
              Explore the
              <br />
              <span className="italic text-zinc-400">latest openings.</span>
            </h2>
          </div>

          <div className="sm:max-w-[260px]">
            <p className="text-sm leading-6 text-zinc-500">
              Find opportunities that take you one step forward.
            </p>

            <Link
              to="/jobs"
              className="group mt-4 inline-flex items-center gap-2 border-b border-[#18181B]/40 pb-1.5 text-[13px] font-semibold text-[#18181B] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
            >
              View all opportunities
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </motion.div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-[28px] border border-zinc-200 bg-white p-7"
              >
                <div className="h-12 w-12 rounded-full bg-zinc-200" />
                <div className="mt-6 h-5 w-2/3 rounded-full bg-zinc-200" />
                <div className="mt-3 h-3 w-1/3 rounded-full bg-zinc-100" />
                <div className="mt-8 h-10 w-full rounded-full bg-zinc-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-[28px] border border-zinc-200 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#18181B] text-blue-400">
              <BriefcaseBusiness size={20} />
            </span>

            <p className="mt-4 text-sm font-semibold text-[#18181B]">
              Job listings are temporarily unavailable.
            </p>
            <p className="mt-1.5 text-xs text-zinc-500">{error}</p>

            <Link
              to="/jobs"
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB]"
            >
              Browse all jobs
              <ArrowUpRight size={14} />
            </Link>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-[28px] border border-zinc-200 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#18181B] text-blue-400">
              <BriefcaseBusiness size={20} />
            </span>

            <h3 className="mt-4 text-sm font-semibold text-[#18181B]">
              No opportunities available yet
            </h3>
            <p className="mt-1.5 text-xs text-zinc-500">
              New opportunities will appear here when they are published.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {jobs.map((job, index) => (
              <motion.article
                key={job.id}
                {...fadeUp(index * 0.08)}
                className="group flex flex-col rounded-[28px] border border-zinc-200 bg-white p-6 transition-all duration-500 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_28px_50px_-28px_rgba(37,99,235,0.35)] sm:p-8"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#18181B] text-blue-400">
                    {job.company?.logo_url || job.company?.logo ? (
                      <img
                        src={job.company.logo_url || job.company.logo}
                        alt={`${getCompanyName(job)} logo`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <BriefcaseBusiness size={18} />
                    )}
                  </div>

                  <span className="rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5 text-[11px] font-semibold text-blue-700">
                    {getJobType(job)}
                  </span>
                </div>

                <h3 className="mt-7 line-clamp-1 font-serif text-[26px] font-light tracking-[-0.02em] text-[#18181B] transition-colors group-hover:text-[#2563EB]">
                  {job.title || job.job_title || "Untitled position"}
                </h3>

                <p className="mt-1 text-sm text-zinc-500">
                  {getCompanyName(job)}
                </p>

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={13} />
                    {getLocation(job)}
                  </span>

                  {job.is_remote || job.remote ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Globe2 size={13} />
                      Remote
                    </span>
                  ) : null}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {(Array.isArray(job.skills)
                    ? job.skills.slice(0, 3)
                    : Array.isArray(job.tags)
                      ? job.tags.slice(0, 3)
                      : []
                  ).map((skill, skillIndex) => (
                    <span
                      key={skill.id || skillIndex}
                      className="rounded-full border border-zinc-200 px-3 py-1 text-[11px] font-medium text-zinc-500"
                    >
                      {typeof skill === "string"
                        ? skill
                        : skill.name || skill.title || "Skill"}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-5">
                  <div className="mt-5 text-[11px] text-zinc-400">
                    {getPostedDate(job) && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 size={12} />
                        {getPostedDate(job)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleApply(job)}
                    className="group/btn mt-5 flex items-center rounded-full bg-[#18181B] py-1 pl-5 pr-1 text-xs font-semibold text-white transition-colors duration-300 hover:bg-[#2563EB]"
                  >
                    Apply now
                    <span className="ml-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                      <ArrowUpRight
                        size={14}
                        className="transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                      />
                    </span>
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* =========================================================
   JOB SEEKER SECTION (white, charcoal glass panel)
========================================================= */

function SeekerSection() {
  const checklist = [
    "Education and qualifications",
    "Skills and experience",
    "Certificates and achievements",
  ];

  const stages = [
    {
      icon: GraduationCap,
      title: "Still studying?",
      text: "Find internships and begin gaining practical experience.",
    },
    {
      icon: BriefcaseBusiness,
      title: "Recently graduated or already working?",
      text: "Explore entry-level and experienced roles that match where you are.",
    },
  ];

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-white px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-24">
        <motion.div {...fadeUp()}>
          <div className="relative overflow-hidden rounded-[40px] bg-[#18181B] p-6 sm:p-10">
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#2563EB]/40 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-blue-400/20 blur-[100px]" />

            <div className="relative">
              <p className="text-xs font-medium tracking-wide text-white/60">
                Your job seeker profile
              </p>

              <div className={`${glassDark} mt-6 rounded-[28px] p-6`}>
                <span className={glassSheen} />

                <div className="relative">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/20 text-white">
                      <GraduationCap size={21} />
                    </span>

                    <div>
                      <p className="font-serif text-xl font-light text-white">
                        Your professional journey
                      </p>
                      <p className="mt-0.5 text-xs text-white/65">
                        Register once, apply anywhere
                      </p>
                    </div>
                  </div>

                  <ul className="mt-7 space-y-4">
                    {checklist.map((item) => (
                      <li key={item} className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-white">
                          <ArrowRight size={12} />
                        </span>
                        <span className="text-[13px] text-white/85">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 h-1.5 overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: "72%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.4, ease, delay: 0.3 }}
                      className="h-full rounded-full bg-[#60A5FA]"
                    />
                  </div>

                  <p className="mt-2 text-right text-[11px] text-white/55">
                    Your profile, your progress
                  </p>
                </div>
              </div>

              <div
                className={`${glassDark} mt-5 inline-flex items-center gap-3 rounded-full py-2 pl-2 pr-5`}
              >
                <span className={glassSheen} />
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2563EB]">
                  <Sparkles size={15} />
                </span>
                <span className="relative text-xs font-medium text-white">
                  Every career begins with a first step.
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div {...fadeUp(0.12)}>
          <SectionLabel>For job seekers</SectionLabel>

          <h2 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.03em] text-[#18181B] sm:text-6xl">
            Create your profile once.
            <span className="italic text-zinc-400"> Apply with ease.</span>
          </h2>

          <p className="mt-6 max-w-lg text-[15px] leading-7 text-zinc-500">
            You don't need years of work experience to start. Register as a job
            seeker, present your qualifications, and discover jobs and
            internships that match your current stage.
          </p>

          <div className="mt-8 border-t border-zinc-200">
            {stages.map((stage) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.title}
                  className="flex gap-4 border-b border-zinc-200 py-5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-[#F8FAFC] text-[#2563EB]">
                    <Icon size={18} />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#18181B]">
                      {stage.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-6 text-zinc-500">
                      {stage.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              to={SEEKER_REGISTER_URL}
              className="group flex items-center rounded-full bg-[#18181B] py-1 pl-7 pr-1 text-[13px] font-semibold text-white transition-colors duration-300 hover:bg-[#2563EB]"
            >
              Register as job seeker
              <span className="ml-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
            </Link>

            <Link
              to="/jobs"
              className="border-b border-[#18181B]/30 pb-1 text-[13px] font-medium text-[#18181B] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
            >
              Browse jobs first
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* =========================================================
   EMPLOYER SECTION (charcoal) -> /company/register
========================================================= */

function EmployerSection() {
  const benefits = [
    {
      icon: Send,
      title: "Publish jobs and internships",
      text: "Post opportunities from your company dashboard.",
    },
    {
      icon: Users,
      title: "Reach skilled people",
      text: "Connect with professionals and emerging graduates.",
    },
    {
      icon: ShieldCheck,
      title: "Start right away",
      text: "No waiting for admin approval once your profile is complete.",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#18181B] px-5 py-20 text-white sm:px-8 lg:px-12 lg:py-28">
      <div className="pointer-events-none absolute -right-40 -top-20 h-[520px] w-[520px] rounded-full bg-[#2563EB]/25 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[380px] w-[380px] rounded-full bg-blue-400/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:gap-24">
        <motion.div {...fadeUp()}>
          <SectionLabel dark>For employers</SectionLabel>

          <h2 className="font-serif text-4xl font-light leading-[1.02] tracking-[-0.03em] sm:text-6xl">
            Are you
            <br />
            <span className="italic text-blue-300">an employer?</span>
          </h2>

          <p className="mt-6 max-w-md text-[15px] leading-7 text-zinc-400">
            Register your company on NextStep, complete your company profile,
            and manage your recruitment in one place.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              to={COMPANY_REGISTER_URL}
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#2563EB] px-7 py-3.5 text-[13px] font-semibold text-white transition-colors duration-300 hover:bg-blue-500"
            >
              Register your company
              <ArrowUpRight
                size={15}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>

            {/* <a
              href={`mailto:${COMPANY_EMAIL}`}
              className={`${glassDark} inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-white/15`}
            >
              <span className={glassSheen} />
              <Mail size={14} className="relative" />
              <span className="relative">Contact our team</span>
            </a> */}
          </div>

          {/* <div className="mt-9 border-t border-white/10 pt-6">
            <p className="text-xs text-zinc-500">Employer enquiries</p>
            <a
              href={`mailto:${COMPANY_EMAIL}`}
              className="mt-1 block text-sm font-medium text-zinc-300 transition-colors hover:text-blue-300"
            >
              {COMPANY_EMAIL}
            </a>
          </div> */}
        </motion.div>

        <motion.div
          {...fadeUp(0.12)}
          className={`${glassDark} rounded-[36px] p-7 sm:p-9`}
        >
          <span className={glassSheen} />

          <div className="relative">
            <div className="mb-2 flex items-center gap-3 border-b border-white/15 pb-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/20 text-white">
                <Building2 size={18} />
              </span>
              <div>
                <p className="text-xs font-medium text-blue-300">
                  Company account
                </p>
                <h3 className="font-serif text-2xl font-light">
                  Hiring, made simple.
                </h3>
              </div>
            </div>

            <div className="divide-y divide-white/10">
              {benefits.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-4 py-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">
                      <Icon size={16} />
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-white">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs leading-5 text-zinc-400">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* =========================================================
   HOW IT WORKS (white) - toggle between the two paths
========================================================= */

function HowItWorksSection() {
  const [track, setTrack] = useState("seeker");

  const tracks = {
    seeker: {
      label: "Job seekers",
      cta: { to: SEEKER_REGISTER_URL, label: "Register as job seeker" },
      steps: [
        {
          title: "Create your account",
          description: "Register as a job seeker to get started.",
          icon: Users,
        },
        {
          title: "Build your profile",
          description: "Add your education, skills, and experience.",
          icon: FileText,
        },
        {
          title: "Discover and apply",
          description:
            "Explore jobs and internships, then apply with confidence.",
          icon: Search,
        },
        {
          title: "Track your progress",
          description: "Stay updated on your application statuses.",
          icon: ChartNoAxesCombined,
        },
      ],
      features: [
        {
          icon: FileText,
          title: "Professional profile",
          description:
            "Bring your education, skills, experience, and qualifications together.",
        },
        {
          icon: Target,
          title: "Relevant opportunities",
          description:
            "Discover jobs and internships aligned with your interests.",
        },
        {
          icon: Bell,
          title: "Application updates",
          description:
            "Follow your applications and stay informed about progress.",
        },
        {
          icon: ShieldCheck,
          title: "Verified companies",
          description: "Explore opportunities from verified organizations.",
        },
      ],
    },
    employer: {
      label: "Employers",
      cta: { to: COMPANY_REGISTER_URL, label: "Register your company" },
      steps: [
        {
          title: "Create a company account",
          description: "Register with your company email and a password.",
          icon: Building2,
        },
        {
          title: "Verify your email",
          description: "Confirm your email with a one-time password.",
          icon: Mail,
        },
        {
          title: "Complete company profile",
          description: "Add your organization details and company information.",
          icon: FileText,
        },
        {
          title: "Start hiring",
          description: "Open your dashboard and publish opportunities.",
          icon: Send,
        },
      ],
      features: [
        {
          icon: Building2,
          title: "Company profile",
          description: "Present your organization clearly to candidates.",
        },
        {
          icon: Send,
          title: "Publish opportunities",
          description: "Post jobs and internships directly on NextStep.",
        },
        {
          icon: Users,
          title: "Manage recruitment",
          description:
            "Follow applicants and your hiring progress in one place.",
        },
        {
          icon: ShieldCheck,
          title: "Email-verified account",
          description:
            "Confirm your company email and start without admin approval.",
        },
      ],
    },
  };

  const active = tracks[track];

  return (
    <section
      id="how-it-works"
      className="bg-white px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          {...fadeUp()}
          className="mb-14 flex flex-col justify-between gap-8 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <SectionLabel>How it works</SectionLabel>

            <h2 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.03em] text-[#18181B] sm:text-6xl">
              A clearer path to
              <span className="italic text-[#2563EB]"> what's next.</span>
            </h2>

            <p className="mt-5 max-w-md text-[15px] leading-7 text-zinc-500">
              Pick your side to see how NextStep works for you.
            </p>
          </div>

          {/* Segmented control */}
          <div
            role="tablist"
            aria-label="Choose how NextStep works for you"
            className="relative inline-flex w-fit rounded-full border border-zinc-200 bg-zinc-100/80 p-1.5 backdrop-blur-md"
          >
            {Object.entries(tracks).map(([key, item]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={track === key}
                onClick={() => setTrack(key)}
                className={`relative rounded-full px-6 py-2.5 text-[13px] font-semibold transition-colors duration-300 ${
                  track === key
                    ? "text-white"
                    : "text-zinc-500 hover:text-[#18181B]"
                }`}
              >
                {track === key && (
                  <motion.span
                    layoutId="track-pill"
                    transition={{ duration: 0.45, ease }}
                    className="absolute inset-0 rounded-full bg-[#18181B]"
                  />
                )}
                <span className="relative">{item.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div
          key={track}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          <div className="relative">
            <div className="absolute left-0 right-0 top-[27px] hidden h-px bg-zinc-200 lg:block" />

            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {active.steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <div key={step.title} className="group relative">
                    <span className="relative z-10 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#18181B] text-[13px] font-semibold text-white ring-8 ring-white transition-colors duration-300 group-hover:bg-[#2563EB]">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="mt-6">
                      <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[#2563EB]">
                        <Icon size={17} />
                      </span>

                      <h3 className="text-base font-semibold text-[#18181B]">
                        {step.title}
                      </h3>
                      <p className="mt-2 max-w-[240px] text-[13px] leading-6 text-zinc-500">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-20 rounded-[40px] bg-[#F8FAFC] p-7 sm:p-12">
            <div className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#2563EB]">
                  Platform features
                </p>
                <h3 className="mt-2 font-serif text-3xl font-light tracking-[-0.02em] text-[#18181B]">
                  Built to move you forward.
                </h3>
              </div>

              <Link
                to={active.cta.to}
                className="group flex w-fit items-center rounded-full bg-[#18181B] py-1 pl-6 pr-1 text-[13px] font-semibold text-white transition-colors duration-300 hover:bg-[#2563EB]"
              >
                {active.cta.label}
                <span className="ml-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                  <ArrowUpRight
                    size={15}
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            </div>

            <div className="grid gap-x-14 border-t border-zinc-200 sm:grid-cols-2">
              {active.features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="group flex gap-4 border-b border-zinc-200 py-6"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#18181B] transition-all duration-300 group-hover:border-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white">
                      <Icon size={17} />
                    </span>

                    <div>
                      <h4 className="text-sm font-semibold text-[#18181B]">
                        {feature.title}
                      </h4>
                      <p className="mt-1.5 max-w-sm text-[13px] leading-6 text-zinc-500">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* =========================================================
   EXTERNAL JOBS (blue band)
========================================================= */

function ExternalJobsSection() {
  return (
    <section className="bg-white px-5 pb-6 sm:px-8 lg:px-12">
      <motion.div
        {...fadeUp()}
        className="relative mx-auto max-w-7xl overflow-hidden rounded-[40px] bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#18181B] px-7 py-12 sm:px-12 lg:py-16"
      >
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/15" />
        <div className="pointer-events-none absolute -right-6 -top-14 h-60 w-60 rounded-full border border-white/20 bg-white/[0.04] backdrop-blur-sm" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-blue-300/20 blur-[90px]" />

        <div className="relative z-10 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-2 text-xs font-medium tracking-wide text-blue-100">
              <Globe2 size={14} />
              Beyond NextStep
            </div>

            <h2 className="font-serif text-4xl font-light leading-[1.02] tracking-[-0.03em] text-white sm:text-6xl">
              More opportunities.
              <br />
              <span className="italic text-blue-100">More possibilities.</span>
            </h2>

            <p className="mt-6 max-w-lg text-[15px] leading-7 text-blue-100/80">
              Discover additional job listings from external sources alongside
              opportunities published directly on NextStep.
            </p>
          </div>

          <div className="shrink-0">
            <Link
              to="/jobs"
              className="group flex w-fit items-center rounded-full bg-white py-1 pl-7 pr-1 text-[13px] font-semibold text-[#18181B] shadow-[0_14px_30px_-12px_rgba(0,0,0,0.5)] transition-colors duration-300 hover:bg-blue-50"
            >
              Explore all jobs
              <span className="ml-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#18181B] text-white">
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
            </Link>

            <p className="mt-3 text-xs text-blue-100/70">
              Internal and external opportunities
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* =========================================================
   FINAL CTA (white) - two clear paths
========================================================= */

function FinalCTA() {
  return (
    <section className="relative overflow-hidden bg-white px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-100/70 blur-[120px]" />

      <motion.div
        {...fadeUp()}
        className="relative mx-auto max-w-3xl text-center"
      >
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#18181B] text-blue-400">
          <Sparkles size={18} />
        </span>

        <h2 className="mt-8 font-serif text-5xl font-light leading-[1] tracking-[-0.04em] text-[#18181B] sm:text-7xl">
          Your next chapter
          <br />
          <span className="italic text-zinc-400">starts here.</span>
        </h2>

        <p className="mx-auto mt-6 max-w-md text-[15px] leading-7 text-zinc-500">
          Looking for work or looking to hire? Choose your path and create your
          NextStep account.
        </p>

        {/* <div className="mt-10 grid gap-4 text-left sm:grid-cols-2">
          <Link
            to={SEEKER_REGISTER_URL}
            className="group flex items-center justify-between gap-4 rounded-[28px] bg-[#18181B] p-6 text-white transition-colors duration-300 hover:bg-[#2563EB]"
          >
            <div>
              <p className="text-xs text-white/60">I'm a job seeker</p>
              <p className="mt-1 font-serif text-2xl font-light">
                Register as job seeker
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15">
              <ArrowUpRight
                size={17}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>
          </Link>

          <Link
            to={COMPANY_REGISTER_URL}
            className="group flex items-center justify-between gap-4 rounded-[28px] border border-zinc-200 bg-white/70 p-6 text-[#18181B] backdrop-blur-md transition-colors duration-300 hover:border-[#2563EB]"
          >
            <div>
              <p className="text-xs text-zinc-500">Are you an employer?</p>
              <p className="mt-1 font-serif text-2xl font-light">
                Register your company
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white">
              <Building2 size={17} />
            </span>
          </Link>
        </div> */}

        {/* <p className="mt-8 text-xs text-zinc-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#18181B] underline-offset-4 transition-colors hover:text-[#2563EB] hover:underline"
          >
            Log in
          </Link>
        </p> */}
      </motion.div>
    </section>
  );
}

/* =========================================================
   PUBLIC LANDING PAGE
========================================================= */

export default function PublicLandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-hidden bg-white">
        <PublicNavbar />

        <main>
          <LandingHero />
          <PathSection />
          <FeaturedJobsSection />
          <SeekerSection />
          <EmployerSection />
          <HowItWorksSection />
          <ExternalJobsSection />
          <FinalCTA />
        </main>

        <PublicFooter />
      </div>
    </MotionConfig>
  );
}
