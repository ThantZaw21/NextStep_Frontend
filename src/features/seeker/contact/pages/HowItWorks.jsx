import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  FileText,
  GraduationCap,
  Search,
  Send,
  ShieldCheck,
  Target,
  TrendingUp,
  UserRound,
  Users,
  Bell,
  MessageCircle,
} from "lucide-react";

const journeys = [
  {
    number: "01",
    title: "Job Seeker",
    description:
      "Discover opportunities, showcase your abilities, and take the next step in your career.",
    icon: UserRound,
    steps: [
      ["Create Your Account", "Register and set up your personal account."],
      ["Build Your Profile", "Add your education, experience, and skills."],
      ["Explore Opportunities", "Browse available jobs and internships."],
      ["Find Relevant Matches", "Discover jobs that fit your qualifications."],
      ["Apply for Jobs", "Submit applications and track their progress."],
      ["Save Opportunities", "Bookmark interesting jobs for later."],
    ],
    link: "/register",
    button: "Create an account",
  },
  {
    number: "02",
    title: "Employer",
    description:
      "Build your company presence, publish opportunities, and find people who fit your team.",
    icon: Building2,
    steps: [
      [
        "Register Your Company",
        "Create an account and provide company details.",
      ],
      ["Build Company Profile", "Showcase your company and its information."],
      ["Post Opportunities", "Publish jobs and internship opportunities."],
      ["Discover Candidates", "Explore available candidate profiles."],
      ["Review Applications", "Check applicant details and qualifications."],
      ["Manage Recruitment", "Organize applicants and hiring activities."],
    ],
    link: "/company/register",
    button: "Register your company",
  },
  {
    number: "03",
    title: "Recruiter",
    description:
      "Connect with companies and collaborate with their teams to manage recruitment.",
    icon: Users,
    steps: [
      ["Create Your Account", "Register as a recruiter on NextStep."],
      ["Connect With Company", "Choose the company you want to work with."],
      ["Get Authorized", "Receive permission from the company."],
      ["Explore Candidates", "Discover potential candidates."],
      ["Manage Applicants", "Review and organize applications."],
      ["Collaborate With Teams", "Work together on recruitment activities."],
    ],
    link: "/register",
    button: "Join as recruiter",
  },
];

const features = [
  {
    icon: UserRound,
    title: "Professional Profiles",
    description:
      "Create a profile that highlights your education, experience, skills, and career interests.",
  },
  {
    icon: Target,
    title: "Relevant Job Matches",
    description:
      "Discover opportunities based on your profile and the skills employers are looking for.",
  },
  {
    icon: Bookmark,
    title: "Saved Opportunities",
    description:
      "Bookmark interesting jobs and internships so you can easily find them again.",
  },
  {
    icon: FileText,
    title: "Application Tracking",
    description:
      "Keep track of your submitted applications and stay informed about their progress.",
  },
  {
    icon: Bell,
    title: "Notifications",
    description:
      "Receive updates about important activities and changes related to your account.",
  },
  {
    icon: Users,
    title: "Recruitment Collaboration",
    description:
      "Help company teams organize candidate reviews and manage recruitment activities.",
  },
];

const faqs = [
  {
    question: "Is NextStep free to use for job seekers?",
    answer:
      "Job seekers can create an account, build their profiles, explore opportunities, save jobs, and apply through the available job listings.",
  },
  {
    question: "Can students find internships on NextStep?",
    answer:
      "Yes. Students and other job seekers can explore available internship opportunities alongside regular job listings.",
  },
  {
    question: "How can a company publish job opportunities?",
    answer:
      "Companies can register an employer account, complete their company information, and use the platform to publish job and internship opportunities.",
  },
  {
    question: "What is the difference between an employer and a recruiter?",
    answer:
      "An employer manages the company account and its recruitment activities. A recruiter joins a company through authorization and helps manage recruitment.",
  },
  {
    question: "Can I track my job applications?",
    answer:
      "Yes. Job seekers can view their submitted applications and follow their application progress from their account.",
  },
];

function SectionLabel({ children }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <span className="h-1.5 w-1.5 rounded-full bg-[#1936B8]" />
      <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#1936B8]">
        {children}
      </span>
    </div>
  );
}

function JourneyCard({ journey }) {
  const Icon = journey.icon;

  return (
    <div className="flex h-full flex-col rounded-3xl border border-[#E5E5E5] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#1936B8]/30 hover:shadow-[0_18px_45px_-25px_rgba(25,54,184,0.25)] sm:p-7">
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1936B8] text-white">
          <Icon size={23} />
        </div>
        <span className="text-sm font-semibold tracking-widest text-zinc-300">
          {journey.number}
        </span>
      </div>

      <h3 className="mt-6 text-2xl font-bold text-[#18181B]">
        {journey.title}
      </h3>

      <p className="mt-2 min-h-[66px] text-sm leading-6 text-zinc-500">
        {journey.description}
      </p>

      <div className="my-6 h-px bg-[#E5E5E5]" />

      <div className="flex-1 space-y-5">
        {journey.steps.map(([title, text], index) => (
          <div key={title} className="flex gap-3">
            <div className="relative">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1936B8]/[0.07] text-xs font-bold text-[#1936B8]">
                {index + 1}
              </div>
              {index !== journey.steps.length - 1 && (
                <div className="absolute left-1/2 top-9 h-6 w-px -translate-x-1/2 bg-zinc-200" />
              )}
            </div>
            <div className="pt-0.5">
              <p className="text-sm font-semibold text-[#18181B]">{title}</p>
              <p className="mt-1 text-xs leading-5 text-zinc-500">{text}</p>
            </div>
          </div>
        ))}
      </div>

      <Link
        to={journey.link}
        className="mt-8 flex items-center justify-between rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm font-semibold text-[#18181B] transition hover:border-[#1936B8] hover:bg-[#1936B8] hover:text-white"
      >
        {journey.button}
        <ArrowUpRight size={17} />
      </Link>
    </div>
  );
}

function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-[#E5E5E5]">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span className="text-sm font-semibold text-[#18181B] sm:text-base">
          {question}
        </span>
        <ChevronDown
          size={19}
          className={`shrink-0 text-[#1936B8] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <p className="max-w-3xl pb-5 text-sm leading-7 text-zinc-500">
          {answer}
        </p>
      )}
    </div>
  );
}

export default function HowItWorks() {
  return (
    <div className="overflow-hidden bg-white text-[#18181B]">
      {/* HERO */}
      <section className="relative bg-white">
        <div className="pointer-events-none absolute -right-40 -top-32 h-[500px] w-[500px] rounded-full bg-[#1936B8]/[0.04] blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <SectionLabel>HOW NEXTSTEP WORKS</SectionLabel>

            <h1 className="max-w-xl text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
              Everything you need to move
              <span className="text-[#1936B8]"> forward.</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-zinc-500">
              NextStep brings job seekers, employers, and recruiters together.
              Discover opportunities, connect with talent, and manage your
              career journey through one platform.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1936B8] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#1936B8]/15 transition hover:bg-[#142B91]"
              >
                Explore Jobs <ArrowRight size={17} />
              </Link>

              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E5E5E5] px-6 py-3.5 text-sm font-semibold transition hover:border-[#1936B8] hover:text-[#1936B8]"
              >
                Get Started <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-zinc-500">
              {["Job Seekers", "Employers", "Recruiters"].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-[#1936B8]" />
                  For {item.toLowerCase()}
                </span>
              ))}
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto w-full max-w-[510px]">
            <div className="absolute -inset-5 rounded-[36px] bg-[#1936B8]/[0.05] blur-2xl" />

            <div className="relative rounded-[28px] border border-[#E5E5E5] bg-[#FAFAFA] p-5 shadow-[0_25px_70px_-35px_rgba(24,24,27,0.25)] sm:p-7">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-5">
                <div>
                  <p className="text-xs font-medium text-zinc-400">
                    YOUR NEXTSTEP
                  </p>
                  <h3 className="mt-1 text-lg font-bold">
                    One platform, more possibilities.
                  </h3>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1936B8] text-white">
                  <TrendingUp size={20} />
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-[#18181B] p-6 text-white">
                <p className="text-xs font-medium text-zinc-400">
                  YOUR CAREER JOURNEY
                </p>
                <p className="mt-2 text-2xl font-bold">
                  Discover. Connect. Grow.
                </p>
                <p className="mt-2 text-sm text-zinc-400">
                  Make your next move count.
                </p>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  [UserRound, "Build your profile", "Show your potential"],
                  [Search, "Discover opportunities", "Find relevant jobs"],
                  [Send, "Apply for opportunities", "Take the next step"],
                ].map(([Icon, title, detail], index) => (
                  <div
                    key={title}
                    className="flex items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-4"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1936B8]/[0.07] text-[#1936B8]">
                      <Icon size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{title}</p>
                      <p className="mt-1 text-xs text-zinc-500">{detail}</p>
                    </div>
                    {index === 0 ? (
                      <CheckCircle2 size={19} className="text-[#1936B8]" />
                    ) : (
                      <ArrowUpRight size={18} className="text-zinc-300" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* USER JOURNEYS */}
      <section className="bg-[#FAFAFA] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12">
            <SectionLabel>CHOOSE YOUR JOURNEY</SectionLabel>
            <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
              One platform.
              <span className="text-[#1936B8]"> Three ways forward.</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-500">
              Every user has a different goal. NextStep provides dedicated tools
              and workflows to support each role.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {journeys.map((journey) => (
              <JourneyCard key={journey.number} journey={journey} />
            ))}
          </div>
        </div>
      </section>

      {/* JOB MATCHING */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 md:grid-cols-2">
          <div>
            <SectionLabel>SMARTER JOB DISCOVERY</SectionLabel>
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Find opportunities that
              <span className="text-[#1936B8]"> fit your skills.</span>
            </h2>
            <p className="mt-5 text-sm leading-7 text-zinc-500">
              Your profile helps describe your professional background. NextStep
              uses information such as your skills and job requirements to help
              you discover relevant opportunities.
            </p>

            <div className="mt-7 space-y-4">
              {[
                ["Your Skills", "Highlight the abilities you bring to a role."],
                [
                  "Your Interests",
                  "Explore opportunities related to your career goals.",
                ],
                [
                  "Job Requirements",
                  "Understand what employers are looking for.",
                ],
              ].map(([title, text]) => (
                <div key={title} className="flex gap-3">
                  <CheckCircle2
                    size={19}
                    className="mt-0.5 shrink-0 text-[#1936B8]"
                  />
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-zinc-500">
                      {text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              to="/jobs"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#1936B8] hover:gap-3"
            >
              Explore opportunities <ArrowRight size={17} />
            </Link>
          </div>

          <div className="rounded-3xl bg-[#18181B] p-6 text-white sm:p-9">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-zinc-400">
                  JOB DISCOVERY
                </p>
                <h3 className="mt-2 text-xl font-bold">
                  Your next opportunity
                </h3>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1936B8]">
                <Target size={22} />
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.05] p-5">
              <p className="text-xs text-zinc-400">YOUR PROFILE</p>
              <p className="mt-2 text-lg font-semibold">Skills & Experience</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["React", "Laravel", "PHP", "MySQL", "JavaScript"].map(
                  (skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-white/10 px-3 py-2 text-xs text-zinc-200"
                    >
                      {skill}
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="my-5 flex justify-center">
              <ArrowRight className="rotate-90 text-[#6685F0]" size={22} />
            </div>

            <div className="rounded-2xl border border-[#6685F0]/30 bg-[#1936B8]/20 p-5">
              <div className="flex items-center gap-3">
                <BriefcaseBusiness size={20} className="text-[#6685F0]" />
                <p className="font-semibold">Relevant Opportunities</p>
              </div>
              <p className="mt-3 text-sm leading-6 text-zinc-300">
                Discover job listings that align with your skills and
                professional interests.
              </p>
            </div>
            <p className="mt-5 text-xs leading-5 text-zinc-500">
              Illustrative example of how profile information can support job
              discovery.
            </p>
          </div>
        </div>
      </section>

      {/* PLATFORM FEATURES */}
      <section className="bg-[#FAFAFA] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <SectionLabel>PLATFORM FEATURES</SectionLabel>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need.
              <span className="text-[#1936B8]"> All in one place.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-zinc-500">
              Explore useful tools designed to make job searching and
              recruitment easier to manage.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-[#E5E5E5] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#1936B8]/30 hover:shadow-[0_12px_35px_-25px_rgba(25,54,184,0.3)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1936B8]/[0.06] text-[#1936B8] transition-colors group-hover:bg-[#1936B8] group-hover:text-white">
                    <Icon size={21} />
                  </div>
                  <h3 className="mt-5 text-base font-bold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-zinc-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionLabel>GOT QUESTIONS?</SectionLabel>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Frequently asked
              <span className="text-[#1936B8]"> questions.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-zinc-500">
              Find answers to common questions about using NextStep and getting
              started.
            </p>
            <div className="mt-7 flex items-center gap-3 text-sm text-zinc-500">
              <MessageCircle size={19} className="text-[#1936B8]" />
              Ready to get started?
            </div>
            <Link
              to="/register"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#1936B8]"
            >
              Create your account <ArrowUpRight size={17} />
            </Link>
          </div>

          <div>
            {faqs.map((faq) => (
              <FAQItem key={faq.question} {...faq} />
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#18181B] px-6 py-20 sm:py-24">
        <div className="mx-auto flex max-w-7xl flex-col items-center text-center">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#6685F0]">
            <GraduationCap size={28} />
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6685F0]">
            YOUR NEXT CHAPTER
          </p>

          <h2 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Your future is waiting.
            <span className="text-[#6685F0]"> Take the first step.</span>
          </h2>

          <p className="mt-5 max-w-md text-sm leading-7 text-zinc-400">
            Whether you're searching for your next opportunity or building your
            team, start your journey with NextStep.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1936B8] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#142B91]"
            >
              Get Started <ArrowRight size={17} />
            </Link>

            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10"
            >
              Explore Jobs <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
