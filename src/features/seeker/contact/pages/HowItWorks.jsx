import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";

const journeys = [
  {
    number: "01",
    title: "Job Seeker",
    description: "Find opportunities and grow your career.",
    icon: UserRound,
    color: "bg-[#1936B8]",
    steps: [
      {
        icon: UserRound,
        title: "Create Account",
        text: "Set up your account.",
      },
      { icon: FileText, title: "Build Profile", text: "Showcase your skills." },
      {
        icon: Search,
        title: "Explore Jobs",
        text: "Find your next opportunity.",
      },
      { icon: Target, title: "Find Matches", text: "Discover relevant jobs." },
      { icon: Send, title: "Apply & Track", text: "Manage your applications." },
    ],
    link: "/register",
    button: "Create an account",
  },
  {
    number: "02",
    title: "Employer",
    description: "Find the right people for your company.",
    icon: Building2,
    color: "bg-[#18181B]",
    steps: [
      {
        icon: Building2,
        title: "Create Company",
        text: "Set up your company profile.",
      },
      {
        icon: BriefcaseBusiness,
        title: "Post Opportunities",
        text: "Publish jobs and internships.",
      },
      {
        icon: Search,
        title: "Find Candidates",
        text: "Explore candidate profiles.",
      },
      {
        icon: Users,
        title: "Manage Hiring",
        text: "Review and manage applicants.",
      },
    ],
    link: "/company/register",
    button: "Register your company",
  },
  {
    number: "03",
    title: "Recruiter",
    description: "Collaborate with companies and recruit talent.",
    icon: Users,
    color: "bg-[#1936B8]",
    steps: [
      {
        icon: UserRound,
        title: "Join NextStep",
        text: "Create your recruiter account.",
      },
      {
        icon: Building2,
        title: "Connect Company",
        text: "Choose a company to work with.",
      },
      {
        icon: ShieldCheck,
        title: "Get Authorized",
        text: "Receive company authorization.",
      },
      {
        icon: Users,
        title: "Start Recruiting",
        text: "Collaborate on recruitment.",
      },
    ],
    link: "/register",
    button: "Join as recruiter",
  },
];

const features = [
  {
    icon: Target,
    title: "Relevant Matches",
    description: "Discover opportunities that fit your profile.",
  },
  {
    icon: Bookmark,
    title: "Save Opportunities",
    description: "Keep interesting jobs within reach.",
  },
  {
    icon: FileText,
    title: "Track Applications",
    description: "Follow your application progress.",
  },
  {
    icon: TrendingUp,
    title: "Career Growth",
    description: "Move forward with new opportunities.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Work together on recruitment.",
  },
  {
    icon: LayoutDashboard,
    title: "Organized Workspace",
    description: "Manage everything in one place.",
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
    <div className="group flex h-full flex-col rounded-3xl border border-[#E5E5E5] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#1936B8]/30 hover:shadow-[0_18px_45px_-25px_rgba(25,54,184,0.25)] sm:p-7">
      <div className="mb-6 flex items-start justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl ${journey.color} text-white`}
        >
          <Icon size={23} />
        </div>

        <span className="text-sm font-semibold tracking-widest text-zinc-300">
          {journey.number}
        </span>
      </div>

      <h3 className="text-2xl font-bold tracking-tight text-[#18181B]">
        {journey.title}
      </h3>

      <p className="mt-2 min-h-[44px] text-sm leading-6 text-zinc-500">
        {journey.description}
      </p>

      <div className="my-7 h-px bg-[#E5E5E5]" />

      <div className="flex-1 space-y-5">
        {journey.steps.map((step, index) => {
          const StepIcon = step.icon;

          return (
            <div key={step.title} className="flex items-start gap-3">
              <div className="relative">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1936B8]/[0.06] text-[#1936B8]">
                  <StepIcon size={17} />
                </div>

                {index !== journey.steps.length - 1 && (
                  <div className="absolute left-1/2 top-10 h-5 w-px -translate-x-1/2 bg-zinc-200" />
                )}
              </div>

              <div className="min-w-0 pt-0.5">
                <p className="text-sm font-semibold text-[#18181B]">
                  {step.title}
                </p>
                <p className="mt-0.5 text-xs leading-5 text-zinc-500">
                  {step.text}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <Link
        to={journey.link}
        className="mt-8 flex items-center justify-between rounded-xl border border-[#E5E5E5] px-4 py-3 text-sm font-semibold text-[#18181B] transition-all hover:border-[#1936B8] hover:bg-[#1936B8] hover:text-white"
      >
        {journey.button}
        <ArrowUpRight size={17} />
      </Link>
    </div>
  );
}

export default function HowItWorks() {
  return (
    <div className="min-h-screen overflow-hidden bg-white text-[#18181B]">
      {/* HERO */}
      <section className="relative bg-white">
        <div className="pointer-events-none absolute -right-40 -top-32 h-[500px] w-[500px] rounded-full bg-[#1936B8]/[0.035] blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-20 md:grid-cols-2 md:pb-28 md:pt-28">
          <div>
            <SectionLabel>HOW NEXTSTEP WORKS</SectionLabel>

            <h1 className="max-w-xl text-4xl font-bold leading-[1.12] tracking-tight text-[#18181B] sm:text-5xl lg:text-6xl">
              Your next opportunity starts
              <span className="text-[#1936B8]"> here.</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-zinc-500">
              Find jobs, connect with talent, and take your career forward — all
              in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1936B8] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#1936B8]/15 transition hover:bg-[#142B91]"
              >
                Explore Jobs
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E5E5E5] px-6 py-3.5 text-sm font-semibold text-[#18181B] transition hover:border-[#1936B8] hover:text-[#1936B8]"
              >
                Get Started
                <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-zinc-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#1936B8]" />
                For job seekers
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#1936B8]" />
                For employers
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#1936B8]" />
                For recruiters
              </span>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto w-full max-w-[510px]">
            <div className="absolute -inset-5 rounded-[36px] bg-[#1936B8]/[0.045] blur-2xl" />

            <div className="relative overflow-hidden rounded-[28px] border border-[#E5E5E5] bg-[#FAFAFA] p-5 shadow-[0_25px_70px_-35px_rgba(24,24,27,0.25)] sm:p-7">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-5">
                <div>
                  <p className="text-xs font-medium text-zinc-400">
                    YOUR NEXTSTEP
                  </p>
                  <h3 className="mt-1 text-lg font-bold">
                    Your journey begins
                  </h3>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1936B8] text-white">
                  <Sparkles size={20} />
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-[#18181B] p-5 text-white">
                <p className="text-xs font-medium text-zinc-400">
                  YOUR CAREER JOURNEY
                </p>
                <p className="mt-2 text-2xl font-bold">
                  Discover. Connect. Grow.
                </p>
                <p className="mt-2 text-sm text-zinc-400">
                  Make your next move count.
                </p>

                <div className="mt-6 flex items-center gap-2">
                  <div className="h-1.5 flex-1 rounded-full bg-[#6685F0]" />
                  <div className="h-1.5 flex-1 rounded-full bg-[#6685F0]/50" />
                  <div className="h-1.5 flex-1 rounded-full bg-white/15" />
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  {
                    icon: UserRound,
                    title: "Build your profile",
                    detail: "Show your potential",
                  },
                  {
                    icon: Search,
                    title: "Discover opportunities",
                    detail: "Find the right match",
                  },
                  {
                    icon: Send,
                    title: "Take the next step",
                    detail: "Apply and move forward",
                  },
                ].map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="flex items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-4"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1936B8]/[0.07] text-[#1936B8]">
                        <Icon size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {item.detail}
                        </p>
                      </div>

                      {index === 0 ? (
                        <CheckCircle2 size={19} className="text-[#1936B8]" />
                      ) : (
                        <ChevronRight size={19} className="text-zinc-300" />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl bg-[#1936B8]/[0.06] px-4 py-3">
                <span className="text-xs font-semibold text-[#1936B8]">
                  Your future starts with one step.
                </span>
                <ArrowUpRight size={17} className="text-[#1936B8]" />
              </div>
            </div>

            <div className="absolute -left-5 top-24 hidden items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-xl sm:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1936B8] text-white">
                <BriefcaseBusiness size={19} />
              </div>
              <div>
                <p className="text-xs font-bold">New opportunities</p>
                <p className="mt-1 text-[10px] text-zinc-500">
                  One step closer
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THREE USER JOURNEYS */}
      <section className="bg-[#FAFAFA] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <SectionLabel>CHOOSE YOUR JOURNEY</SectionLabel>
              <h2 className="max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
                One platform.
                <span className="text-[#1936B8]"> Three ways forward.</span>
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-6 text-zinc-500">
              Whether you're looking for work or building a team, start here.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {journeys.map((journey) => (
              <JourneyCard key={journey.number} journey={journey} />
            ))}
          </div>
        </div>
      </section>

      {/* PLATFORM FEATURES */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 text-center">
            <SectionLabel>BUILT FOR YOUR NEXT STEP</SectionLabel>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need.
              <span className="text-[#1936B8]"> All in one place.</span>
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-zinc-500">
              Simple tools to help you find opportunities and manage
              recruitment.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-[#E5E5E5] bg-white p-6 transition-all duration-300 hover:border-[#1936B8]/30 hover:shadow-[0_12px_35px_-25px_rgba(25,54,184,0.3)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1936B8]/[0.06] text-[#1936B8] transition-colors group-hover:bg-[#1936B8] group-hover:text-white">
                    <Icon size={21} />
                  </div>

                  <h3 className="mt-5 text-base font-bold">{feature.title}</h3>

                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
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
            Ready to take your
            <span className="text-[#6685F0]"> next step?</span>
          </h2>

          <p className="mt-5 max-w-md text-sm leading-6 text-zinc-400">
            Start exploring opportunities and make your next move today.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1936B8] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#142B91]"
            >
              Get Started
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10"
            >
              Explore Jobs
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
