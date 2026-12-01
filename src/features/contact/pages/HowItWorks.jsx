import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  FileText,
  Search,
  Send,
  Sparkles,
  TrendingUp,
  UserRound,
  Users,
  Bookmark,
  Target,
  Layers3,
  ChevronRight,
  ShieldCheck,
  GraduationCap,
  LayoutDashboard,
} from "lucide-react";

export default function HowItWorks() {
  const seekerSteps = [
    {
      number: "01",
      icon: UserRound,
      title: "Create your account",
      description:
        "Sign up, verify your email and create your personal account to begin exploring opportunities.",
      tag: "Getting started",
    },
    {
      number: "02",
      icon: FileText,
      title: "Build your profile",
      description:
        "Add your education, skills, experience and resume to help employers understand your potential.",
      tag: "Your foundation",
    },
    {
      number: "03",
      icon: Search,
      title: "Explore opportunities",
      description:
        "Discover jobs and internships, browse openings and explore opportunities that match your interests.",
      tag: "Discover",
    },
    {
      number: "04",
      icon: Target,
      title: "Find your matches",
      description:
        "Explore relevant opportunities based on your profile and skills to discover positions worth pursuing.",
      tag: "Personalized",
    },
    {
      number: "05",
      icon: Send,
      title: "Apply & track",
      description:
        "Apply for opportunities, organize your applications and stay informed about your recruitment progress.",
      tag: "Take action",
    },
  ];

  const employerSteps = [
    {
      number: "01",
      icon: Building2,
      title: "Create your company",
      description:
        "Register your employer account and complete your company profile to establish your organization.",
    },
    {
      number: "02",
      icon: BriefcaseBusiness,
      title: "Publish opportunities",
      description:
        "Create job postings with requirements, qualifications, responsibilities and other essential details.",
    },
    {
      number: "03",
      icon: Users,
      title: "Discover candidates",
      description:
        "Review candidate profiles, education, experience, skills and resumes to identify suitable applicants.",
    },
    {
      number: "04",
      icon: Layers3,
      title: "Manage recruitment",
      description:
        "Organize applications, shortlist candidates, coordinate interviews and manage your hiring process.",
    },
  ];

  const recruiterSteps = [
    {
      number: "01",
      icon: UserRound,
      title: "Join NextStep",
      description:
        "Register your own recruiter account and create your personal professional profile.",
    },
    {
      number: "02",
      icon: Users,
      title: "Connect with a company",
      description:
        "Request to join an existing company workspace and connect with its recruitment team.",
    },
    {
      number: "03",
      icon: ShieldCheck,
      title: "Get authorized",
      description:
        "Receive company approval to access recruitment responsibilities and company-related activities.",
    },
    {
      number: "04",
      icon: LayoutDashboard,
      title: "Collaborate",
      description:
        "Work with your team to manage job postings, candidates and recruitment activities.",
    },
  ];

  const features = [
    {
      icon: Target,
      title: "Relevant job matches",
      description:
        "Discover opportunities that align with your skills and professional profile.",
    },
    {
      icon: Bookmark,
      title: "Save opportunities",
      description:
        "Keep interesting positions in one place and revisit them whenever you're ready.",
    },
    {
      icon: FileText,
      title: "Application tracking",
      description:
        "Keep track of your applications and stay organized throughout your job search.",
    },
    {
      icon: GraduationCap,
      title: "Career development",
      description:
        "Explore resources that support your learning, professional growth and career planning.",
    },
    {
      icon: Users,
      title: "Recruitment collaboration",
      description:
        "Companies and authorized recruiters can collaborate throughout the hiring process.",
    },
    {
      icon: ShieldCheck,
      title: "Organized accounts",
      description:
        "Role-based access helps users access the tools and workspace relevant to their responsibilities.",
    },
  ];

  return (
    <main className="overflow-hidden bg-white text-[#18181B]">

      {/* ================================================= */}
      {/* INTRO */}
      {/* ================================================= */}

      <section className="relative overflow-hidden bg-[#18181B]">
        <div className="absolute right-[-10%] top-[-30%] h-[500px] w-[500px] rounded-full bg-orange-500/10 blur-[130px]" />
        <div className="absolute bottom-[-35%] left-[-10%] h-[400px] w-[400px] rounded-full bg-orange-500/10 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl py-24 sm:py-32 lg:py-36">
          <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">

            {/* Intro text */}
            <div>
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-2 text-sm font-medium text-orange-400">
                <Sparkles size={16} />
                How NextStep works
              </div>

              <h1 className="max-w-3xl text-4xl font-bold leading-[1.15] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Every opportunity begins with a{" "}
                <span className="text-orange-500">next step.</span>
              </h1>

              <p className="mt-8 max-w-xl text-base leading-8 text-zinc-400 sm:text-lg">
                Whether you're looking for your first internship, building your
                career or hiring new talent, NextStep brings the process together
                in one place.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  to="/jobs"
                  className="group inline-flex items-center gap-3 rounded-xl bg-orange-500 px-6 py-3.5 font-semibold text-white transition hover:bg-orange-600"
                >
                  Explore opportunities
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/register"
                  className="inline-flex items-center gap-3 rounded-xl border border-white/15 px-6 py-3.5 font-semibold text-white transition hover:border-white/30 hover:bg-white/5"
                >
                  Get started
                </Link>
              </div>

              <div className="mt-12 flex flex-wrap gap-8 border-t border-white/10 pt-8">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Job seekers
                  </p>
                  <p className="mt-1 text-sm text-zinc-500">
                    Find your next opportunity
                  </p>
                </div>

                <div className="h-10 w-px bg-white/10" />

                <div>
                  <p className="text-sm font-semibold text-white">
                    Employers
                  </p>
                  <p className="mt-1 text-sm text-zinc-500">
                    Discover potential talent
                  </p>
                </div>

                <div className="h-10 w-px bg-white/10" />

                <div>
                  <p className="text-sm font-semibold text-white">
                    Recruiters
                  </p>
                  <p className="mt-1 text-sm text-zinc-500">
                    Collaborate with teams
                  </p>
                </div>
              </div>
            </div>

            {/* Process visual */}
            <div className="relative mx-auto w-full max-w-xl lg:ml-auto">

              {/* Main panel */}
              <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl sm:p-8">

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                      Your journey
                    </p>
                    <h2 className="mt-2 text-xl font-semibold text-white">
                      From discovery to progress
                    </h2>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white">
                    <TrendingUp size={23} />
                  </div>
                </div>

                {/* Journey steps */}
                <div className="relative mt-9">

                  {/* Line */}
                  <div className="absolute left-[22px] top-7 bottom-7 w-px bg-zinc-700" />

                  <div className="space-y-5">
                    {[
                      {
                        icon: UserRound,
                        title: "Create your profile",
                        subtitle: "Build your professional foundation",
                        active: false,
                      },
                      {
                        icon: Search,
                        title: "Discover opportunities",
                        subtitle: "Explore jobs and internships",
                        active: true,
                      },
                      {
                        icon: Target,
                        title: "Find relevant matches",
                        subtitle: "Discover opportunities for your skills",
                        active: false,
                      },
                      {
                        icon: Send,
                        title: "Apply for jobs",
                        subtitle: "Take your next career step",
                        active: false,
                      },
                    ].map((step, index) => {
                      const Icon = step.icon;

                      return (
                        <div
                          key={step.title}
                          className={`relative flex items-center gap-4 rounded-2xl border p-4 transition ${
                            step.active
                              ? "border-orange-500/30 bg-orange-500/10"
                              : "border-white/5 bg-white/[0.02]"
                          }`}
                        >
                          <div
                            className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                              step.active
                                ? "bg-orange-500 text-white"
                                : "border border-white/10 bg-[#18181B] text-zinc-400"
                            }`}
                          >
                            <Icon size={20} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3
                              className={`text-sm font-semibold ${
                                step.active
                                  ? "text-white"
                                  : "text-zinc-300"
                              }`}
                            >
                              {step.title}
                            </h3>

                            <p className="mt-1 text-xs leading-5 text-zinc-500">
                              {step.subtitle}
                            </p>
                          </div>

                          <span className="text-xs text-zinc-600">
                            0{index + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom note */}
                <div className="mt-7 flex items-center gap-3 rounded-2xl border border-orange-500/10 bg-orange-500/5 p-4">
                  <Sparkles
                    size={19}
                    className="shrink-0 text-orange-400"
                  />
                  <p className="text-sm leading-6 text-zinc-400">
                    A connected experience designed to make your next move easier.
                  </p>
                </div>
              </div>

              {/* Floating element */}
              <div className="absolute -bottom-5 -right-3 hidden rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xl sm:block">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <CheckCircle2 size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-zinc-900">
                      Your next step
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Starts with discovery.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ================================================= */}
      {/* JOURNEY OVERVIEW */}
      {/* ================================================= */}

      <section className="relative py-24 sm:py-28">
        <div className="mx-auto max-w-7xl">

          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">
                The process
              </p>

              <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                A journey designed
                <br />
                <span className="text-zinc-400">
                  around your goals.
                </span>
              </h2>
            </div>

            <p className="max-w-xl leading-8 text-zinc-500 lg:ml-auto">
              NextStep connects opportunity discovery, professional profiles,
              recruitment and career growth through a structured experience.
              Every user has a journey designed around their role.
            </p>
          </div>

          {/* Journey cards */}
          <div className="mt-16 grid gap-5 md:grid-cols-3">

            {/* Seeker */}
            <div className="group relative overflow-hidden rounded-[26px] border border-orange-200 bg-[#FFF7ED] p-7 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-100/50 sm:p-9">
              <div className="absolute right-[-50px] top-[-50px] h-48 w-48 rounded-full bg-orange-200/30 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.15em] text-orange-600">
                    Journey 01
                  </span>
                  <UserRound size={21} className="text-orange-500" />
                </div>

                <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-200">
                  <GraduationCap size={28} />
                </div>

                <h3 className="mt-7 text-2xl font-bold text-zinc-900">
                  Job seekers
                </h3>

                <p className="mt-4 min-h-[80px] text-sm leading-7 text-zinc-600">
                  Build your profile, discover jobs, find relevant matches and
                  manage your applications.
                </p>

                <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-orange-600">
                  <span>5 steps to get started</span>
                  <ArrowRight size={17} />
                </div>
              </div>
            </div>

            {/* Employer */}
            <div className="group relative overflow-hidden rounded-[26px] border border-zinc-200 bg-[#FAFAFA] p-7 transition hover:-translate-y-1 hover:shadow-xl sm:p-9">
              <div className="absolute right-[-50px] top-[-50px] h-48 w-48 rounded-full bg-zinc-200/50 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">
                    Journey 02
                  </span>
                  <Building2 size={21} className="text-zinc-500" />
                </div>

                <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#18181B] text-white">
                  <BriefcaseBusiness size={28} />
                </div>

                <h3 className="mt-7 text-2xl font-bold text-zinc-900">
                  Employers
                </h3>

                <p className="mt-4 min-h-[80px] text-sm leading-7 text-zinc-600">
                  Create your company presence, publish opportunities and
                  manage the hiring process.
                </p>

                <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-zinc-800">
                  <span>4 steps to hire</span>
                  <ArrowRight size={17} />
                </div>
              </div>
            </div>

            {/* Recruiter */}
            <div className="group relative overflow-hidden rounded-[26px] border border-zinc-200 bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl sm:p-9">
              <div className="absolute right-[-50px] top-[-50px] h-48 w-48 rounded-full bg-zinc-100 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">
                    Journey 03
                  </span>
                  <Users size={21} className="text-zinc-500" />
                </div>

                <div className="mt-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-sm">
                  <Users size={28} />
                </div>

                <h3 className="mt-7 text-2xl font-bold text-zinc-900">
                  Recruiters
                </h3>

                <p className="mt-4 min-h-[80px] text-sm leading-7 text-zinc-600">
                  Create an account, connect with a company and collaborate
                  with an authorized recruitment team.
                </p>

                <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-zinc-800">
                  <span>4 steps to collaborate</span>
                  <ArrowRight size={17} />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================================================= */}
      {/* JOB SEEKER WORKFLOW */}
      {/* ================================================= */}

      <section className="relative overflow-hidden bg-[#18181B] py-24 sm:py-28">
        <div className="absolute right-[-15%] top-[15%] h-[400px] w-[400px] rounded-full bg-orange-500/10 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl">

          {/* Heading */}
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-2 text-sm text-orange-400">
                <UserRound size={16} />
                Job seeker journey
              </div>

              <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                Find the opportunity.
                <br />
                <span className="text-orange-500">
                  Make it yours.
                </span>
              </h2>
            </div>

            <p className="max-w-xl leading-8 text-zinc-400 lg:ml-auto">
              Your journey from creating an account to applying for the right
              opportunity is organized into simple, manageable steps.
            </p>
          </div>

          {/* Steps */}
          <div className="relative mt-16">

            {/* Connecting line */}
            <div className="absolute left-8 top-8 hidden h-[calc(100%-64px)] w-px bg-zinc-700 lg:block" />

            <div className="space-y-5">
              {seekerSteps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <div
                    key={step.number}
                    className="group relative grid gap-6 rounded-[24px] border border-white/10 bg-white/[0.03] p-6 transition hover:border-orange-500/30 hover:bg-white/[0.05] sm:p-8 lg:grid-cols-[72px_1fr_200px] lg:items-center"
                  >
                    {/* Number icon */}
                    <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-[#18181B] text-orange-400 transition group-hover:border-orange-500/30 group-hover:bg-orange-500/10">
                      <Icon size={25} />
                    </div>

                    {/* Content */}
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-semibold tracking-widest text-orange-500">
                          STEP {step.number}
                        </span>

                        <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-500">
                          {step.tag}
                        </span>
                      </div>

                      <h3 className="mt-3 text-xl font-semibold text-white sm:text-2xl">
                        {step.title}
                      </h3>

                      <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
                        {step.description}
                      </p>
                    </div>

                    {/* Side visual */}
                    <div className="hidden border-l border-white/10 pl-6 lg:block">
                      <p className="text-xs uppercase tracking-widest text-zinc-600">
                        Your progress
                      </p>

                      <div className="mt-4 flex items-center gap-2">
                        {seekerSteps.map((_, i) => (
                          <div
                            key={i}
                            className={`h-1.5 flex-1 rounded-full ${
                              i <= index
                                ? "bg-orange-500"
                                : "bg-zinc-700"
                            }`}
                          />
                        ))}
                      </div>

                      <p className="mt-3 text-sm font-medium text-zinc-400">
                        {index + 1} of {seekerSteps.length} steps
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom message */}
          <div className="mt-12 flex flex-col gap-6 rounded-[24px] border border-orange-500/20 bg-orange-500/[0.05] p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white">
                <TrendingUp size={23} />
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white">
                  Your career journey starts here.
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-7 text-zinc-400">
                  Build a strong profile and start discovering opportunities
                  that can move your career forward.
                </p>
              </div>
            </div>

            <Link
              to="/register"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 font-semibold text-white transition hover:bg-orange-600"
            >
              Create account
              <ArrowRight size={18} />
            </Link>
          </div>

        </div>
      </section>

      {/* ================================================= */}
      {/* EMPLOYER WORKFLOW */}
      {/* ================================================= */}

      <section className="relative py-24 sm:py-28">
        <div className="mx-auto max-w-7xl">

          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">

            {/* Heading */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-medium text-zinc-600">
                <Building2 size={16} />
                Employer journey
              </div>

              <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                From hiring needs
                <br />
                <span className="text-orange-500">
                  to the right talent.
                </span>
              </h2>

              <p className="mt-6 max-w-xl leading-8 text-zinc-500">
                NextStep helps employers create opportunities, discover
                candidates and organize recruitment activities within
                a dedicated company workspace.
              </p>

              <Link
                to="/company/register"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#18181B] px-6 py-3.5 font-semibold text-white transition hover:bg-zinc-800"
              >
                Start hiring
                <ArrowRight size={18} />
              </Link>
            </div>

            {/* Employer visual */}
            <div className="relative overflow-hidden rounded-[28px] bg-[#18181B] p-7 sm:p-10">
              <div className="absolute right-[-50px] top-[-50px] h-60 w-60 rounded-full bg-orange-500/10 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-zinc-500">
                      Recruitment workspace
                    </p>
                    <h3 className="mt-3 text-xl font-semibold text-white">
                      Hiring workflow
                    </h3>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white">
                    <BriefcaseBusiness size={23} />
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  {[
                    {
                      label: "Company profile",
                      status: "Setup",
                      icon: Building2,
                    },
                    {
                      label: "Job publication",
                      status: "Publish",
                      icon: BriefcaseBusiness,
                    },
                    {
                      label: "Candidate review",
                      status: "Review",
                      icon: Users,
                    },
                    {
                      label: "Recruitment management",
                      status: "Manage",
                      icon: Layers3,
                    },
                  ].map((item, index) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-400">
                          <Icon size={20} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-white">
                            {item.label}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500">
                            Step 0{index + 1}
                          </p>
                        </div>

                        <div className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-zinc-400">
                          {item.status}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 flex items-center gap-3 rounded-2xl bg-orange-500 p-5">
                  <CheckCircle2
                    size={22}
                    className="shrink-0 text-white"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      A more organized recruitment process
                    </p>
                    <p className="mt-1 text-xs text-orange-100">
                      Manage your hiring activities in one place.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Employer steps */}
          <div className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {employerSteps.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="relative rounded-[24px] border border-zinc-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold tracking-widest text-orange-500">
                      {step.number}
                    </span>

                    <Icon size={21} className="text-zinc-400" />
                  </div>

                  <h3 className="mt-7 text-lg font-semibold text-zinc-900">
                    {step.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-zinc-500">
                    {step.description}
                  </p>

                  <div className="mt-7 h-1 w-12 rounded-full bg-orange-500" />
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ================================================= */}
      {/* RECRUITER WORKFLOW */}
      {/* ================================================= */}

      <section className="border-y border-zinc-200 bg-[#FAFAFA] py-24 sm:py-28">
        <div className="mx-auto max-w-7xl">

          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">

            {/* Recruiter visual */}
            <div className="relative overflow-hidden rounded-[28px] bg-[#18181B] p-7 sm:p-10">
              <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />

              <div className="relative">
                <p className="text-xs uppercase tracking-widest text-zinc-500">
                  Team collaboration
                </p>

                <h3 className="mt-3 text-xl font-semibold text-white">
                  Recruiter workspace
                </h3>

                <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 text-white">
                      <UserRound size={23} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-white">
                        Recruiter account
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        Independent account
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-3">
                    <div className="flex-1 rounded-xl border border-orange-500/20 bg-orange-500/10 p-4">
                      <p className="text-xs text-orange-400">
                        Company connection
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        Membership request
                      </p>
                    </div>

                    <ArrowRight size={20} className="text-zinc-600" />

                    <div className="flex-1 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-xs text-zinc-500">
                        Access
                      </p>
                      <p className="mt-2 text-sm font-semibold text-white">
                        Authorized
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-orange-400">
                      <Users size={20} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-white">
                        Collaborate with your team
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        Access company recruitment activities.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-600">
                <Users size={16} />
                Recruiter journey
              </div>

              <h2 className="mt-6 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                Work together.
                <br />
                <span className="text-orange-500">
                  Hire smarter.
                </span>
              </h2>

              <p className="mt-6 max-w-xl leading-8 text-zinc-500">
                Recruiters can create their own accounts and connect to
                companies through a membership request. Company authorization
                provides access to relevant recruitment responsibilities.
              </p>

              <div className="mt-10 space-y-5">
                {recruiterSteps.map((step) => {
                  const Icon = step.icon;

                  return (
                    <div
                      key={step.number}
                      className="flex gap-4"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-orange-500">
                        <Icon size={21} />
                      </div>

                      <div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold tracking-widest text-orange-500">
                            {step.number}
                          </span>
                          <h3 className="font-semibold text-zinc-900">
                            {step.title}
                          </h3>
                        </div>

                        <p className="mt-2 text-sm leading-7 text-zinc-500">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================= */}
      {/* FEATURES */}
      {/* ================================================= */}

      <section className="py-24 sm:py-28">
        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">
                The NextStep experience
              </p>

              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
                More than a job platform.
              </h2>
            </div>

            <p className="max-w-xl leading-8 text-zinc-500 lg:max-w-md">
              A connected set of features that helps job seekers and
              recruitment teams manage their journey more effectively.
            </p>
          </div>

          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group relative overflow-hidden rounded-[24px] border border-zinc-200 bg-white p-7 transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/30 sm:p-8"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7ED] text-orange-500 transition group-hover:bg-orange-500 group-hover:text-white">
                      <Icon size={25} />
                    </div>

                    <span className="text-xs font-medium text-zinc-300">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-7 text-xl font-semibold text-zinc-900">
                    {feature.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-zinc-500">
                    {feature.description}
                  </p>

                  <div className="mt-7 flex items-center gap-2 text-sm font-medium text-orange-500 opacity-0 transition group-hover:opacity-100">
                    <span>Discover</span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ================================================= */}
      {/* FINAL SECTION */}
      {/* ================================================= */}

      <section className="border-t border-zinc-200 bg-[#FAFAFA] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">

          <div className="relative overflow-hidden rounded-[32px] bg-[#18181B] px-7 py-14 sm:px-12 sm:py-16 lg:px-16">
            <div className="absolute right-[-100px] top-[-100px] h-80 w-80 rounded-full bg-orange-500/10 blur-[100px]" />
            <div className="absolute bottom-[-100px] left-[-100px] h-72 w-72 rounded-full bg-orange-500/5 blur-[100px]" />

            <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">
                  Your next step
                </p>

                <h2 className="mt-5 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                  Ready to explore what's next?
                </h2>

                <p className="mt-6 max-w-xl leading-8 text-zinc-400">
                  Start discovering opportunities, build your professional
                  profile or connect with talent through NextStep.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 lg:flex-col">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-3 rounded-xl bg-orange-500 px-6 py-3.5 font-semibold text-white transition hover:bg-orange-600"
                >
                  Get started
                  <ArrowRight size={18} />
                </Link>

                <Link
                  to="/jobs"
                  className="inline-flex items-center justify-center gap-3 rounded-xl border border-white/15 px-6 py-3.5 font-semibold text-white transition hover:bg-white/5"
                >
                  Browse jobs
                  <ChevronRight size={18} />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

    </main>
  );
}