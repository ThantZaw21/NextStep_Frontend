import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Target,
  Eye,
  Compass,
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Lightbulb,
  Heart,
  ShieldCheck,
  TrendingUp,
  Building2,
} from "lucide-react";

const values = [
  {
    icon: Users,
    title: "Accessibility",
    description:
      "We believe career opportunities should be accessible to everyone, regardless of their background or experience.",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description:
      "We continuously explore better ways to connect people, skills, and opportunities through technology.",
  },
  {
    icon: ShieldCheck,
    title: "Trust",
    description:
      "We aim to create a reliable environment where job seekers and organizations can connect with confidence.",
  },
  {
    icon: TrendingUp,
    title: "Growth",
    description:
      "We encourage continuous learning, professional development, and meaningful career progression.",
  },
];

const features = [
  {
    number: "01",
    icon: BriefcaseBusiness,
    title: "Discover opportunities",
    description:
      "Explore job openings and internships across different industries and career paths.",
  },
  {
    number: "02",
    icon: GraduationCap,
    title: "Develop your career",
    description:
      "Build your profile, showcase your skills, and take steps toward your professional goals.",
  },
  {
    number: "03",
    icon: Building2,
    title: "Connect with employers",
    description:
      "Discover organizations, explore their opportunities, and connect with potential employers.",
  },
];

export default function AboutUs() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] pb-20 pt-28 text-[#18181B] sm:pt-32">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-5 sm:px-7 lg:px-1">
        <div className="relative overflow-hidden rounded-[32px] border border-[#27272A] bg-[#18181B] px-6 py-14 shadow-[0_12px_35px_rgba(24,24,27,0.10)] sm:px-10 sm:py-16 lg:px-14 lg:py-20">
          {/* Decorative elements */}
          <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 -top-20 h-60 w-60 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-[#1936B8]/20 blur-3xl" />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-medium text-blue-200">
              <Compass size={15} />
              About NextStep
            </div>

            <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-6xl">
              Every career journey
              <span className="text-[#6685F0]"> starts somewhere.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base sm:leading-8">
              NextStep is a career platform designed to help job seekers
              discover opportunities, develop their skills, and connect with
              organizations that support their professional growth.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 rounded-full bg-[#1936B8] px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-[#142B91]"
              >
                Explore Opportunities
                <ArrowUpRight size={17} />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/25 hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>

          {/* Decorative icon */}
          <div className="pointer-events-none absolute bottom-8 right-10 hidden h-44 w-44 items-center justify-center rounded-[40px] border border-white/10 bg-white/[0.04] lg:flex">
            <Compass
              size={90}
              strokeWidth={0.8}
              className="text-[#6685F0]/80"
            />
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto mt-20 max-w-7xl px-5 sm:px-7 lg:px-1">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
          {/* Left */}
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1936B8]">
              Who we are
            </span>

            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-[#18181B] sm:text-4xl">
              Helping people move forward in their careers.
            </h2>

            <p className="mt-6 text-sm leading-7 text-zinc-600 sm:text-base sm:leading-8">
              Finding the right career opportunity can be challenging. Job
              seekers often struggle to discover suitable positions, understand
              their career options, and connect with employers.
            </p>

            <p className="mt-4 text-sm leading-7 text-zinc-600 sm:text-base sm:leading-8">
              NextStep aims to bring these experiences together in one platform.
              From finding jobs and internships to exploring companies and
              developing career profiles, we help users take meaningful steps
              toward their future.
            </p>
          </div>

          {/* Right */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-[28px] border border-[#27272A] bg-[#18181B] p-7 shadow-[0_12px_35px_rgba(24,24,27,0.07)] sm:p-10">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#1936B8]/20 blur-3xl" />

              <div className="relative space-y-8">
                {/* Mission */}
                <div className="flex gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#1936B8] text-white">
                    <Target size={24} />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Our Mission
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-zinc-400">
                      To simplify career discovery and create meaningful
                      connections between job seekers and employers through an
                      accessible and integrated platform.
                    </p>
                  </div>
                </div>

                <div className="h-px bg-white/10" />

                {/* Vision */}
                <div className="flex gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-[#6685F0]">
                    <Eye size={24} />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      Our Vision
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-zinc-400">
                      To become a trusted career development and recruitment
                      platform that empowers people to build brighter
                      professional futures.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="mx-auto mt-24 max-w-7xl px-5 sm:px-7 lg:px-1">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1936B8]">
            What we do
          </span>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
            More than just finding a job.
          </h2>

          <p className="mt-4 text-sm leading-7 text-zinc-500 sm:text-base">
            We bring career opportunities, professional development, and
            employer connections together in one experience.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.number}
                className="group rounded-[24px] border border-[#E5E5E5] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#1936B8]/30 hover:shadow-[0_16px_40px_rgba(24,24,27,0.05)] sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1936B8]/[0.07] text-[#1936B8] transition duration-300 group-hover:bg-[#1936B8] group-hover:text-white">
                    <Icon size={24} />
                  </div>

                  <span className="text-sm font-medium text-zinc-300">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-7 text-lg font-semibold text-[#18181B]">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-zinc-500">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* VALUES */}
      <section className="mx-auto mt-24 max-w-7xl px-5 sm:px-7 lg:px-1">
        <div className="rounded-[32px] border border-[#E5E5E5] bg-white p-7 shadow-[0_8px_30px_rgba(24,24,27,0.025)] sm:p-10 lg:p-14">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#1936B8]">
              Our values
            </span>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
              What guides our journey.
            </h2>

            <p className="mt-4 text-sm leading-7 text-zinc-500">
              Our principles shape how we design our platform, connect people,
              and approach the future of careers.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <div key={value.title}>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1936B8]/[0.07] text-[#1936B8]">
                    <Icon size={21} />
                  </div>

                  <h3 className="mt-5 text-base font-semibold text-[#18181B]">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-zinc-500">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto mt-20 max-w-7xl px-5 sm:px-7 lg:px-1">
        <div className="relative overflow-hidden rounded-[32px] border border-[#27272A] bg-[#18181B] px-7 py-12 text-center shadow-[0_12px_35px_rgba(24,24,27,0.08)] sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-[#1936B8]/20 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1936B8] text-white">
              <Heart size={24} />
            </div>

            <h2 className="mt-6 text-2xl font-semibold tracking-tight text-white sm:text-4xl">
              Your next step starts here.
            </h2>

            <p className="mt-4 text-sm leading-7 text-zinc-400 sm:text-base">
              Whether you're starting your career or searching for your next
              opportunity, NextStep is here to help you move forward.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 rounded-full bg-[#1936B8] px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#142B91]"
              >
                Find Opportunities
                <ArrowUpRight size={17} />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
