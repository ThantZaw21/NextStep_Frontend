
import {
  ArrowUpRight,
  BriefcaseBusiness,
  GraduationCap,
  TrendingUp,
} from "lucide-react";

const services = [
  {
    number: "01",
    title: "Job Recruitment",
    description:
      "Discover career opportunities and connect qualified candidates with employers seeking the right talent.",
    icon: BriefcaseBusiness,
    href: "/jobs",
  },
  {
    number: "02",
    title: "Student Internships",
    description:
      "Connect students with internship opportunities that provide practical experience and professional exposure.",
    icon: GraduationCap,
    href: "/internships",
  },
  {
    number: "03",
    title: "Career Development",
    description:
      "Support career growth through professional profiles, application tracking, and personalized opportunities.",
    icon: TrendingUp,
    href: "/career",
  },
];

export default function WhatWeDo() {
  return (
    <section
      id="what-we-do"
      className="bg-[#F8FAFC] px-5 py-16 sm:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="grid gap-5 border-b border-zinc-200 pb-8 md:grid-cols-2 md:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#2563EB]">
                What We Do
              </span>
            </div>

            <h2 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight text-[#18181B] sm:text-4xl">
              Creating pathways to your next opportunity.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-7 text-zinc-500 md:justify-self-end">
            We bring recruitment, internships, and career development
            together in one connected platform, helping people move
            confidently toward their professional goals.
          </p>
        </div>

        {/* Services List */}
        <div>
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <a
                key={service.number}
                href={service.href}
                className="group grid gap-4 border-b border-zinc-200 py-7 transition-colors duration-200 hover:bg-white sm:grid-cols-[55px_1fr_1.2fr_35px] sm:items-center sm:gap-7 sm:px-4"
              >
                {/* Number */}
                <span className="font-mono text-xs tracking-wider text-zinc-400">
                  {service.number}
                </span>

                {/* Title */}
                <div className="flex items-center gap-4">
                  <Icon
                    size={21}
                    strokeWidth={1.6}
                    className="shrink-0 text-zinc-500 transition-colors duration-200 group-hover:text-[#2563EB]"
                  />

                  <h3 className="text-lg font-semibold tracking-tight text-[#18181B] transition-colors duration-200 group-hover:text-[#2563EB] sm:text-xl">
                    {service.title}
                  </h3>
                </div>

                {/* Description */}
                <p className="max-w-lg text-sm leading-6 text-zinc-500">
                  {service.description}
                </p>

                {/* Arrow */}
                <div className="hidden justify-end sm:flex">
                  <ArrowUpRight
                    size={19}
                    strokeWidth={1.7}
                    className="text-zinc-400 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#2563EB]"
                  />
                </div>
              </a>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-7">
          <span className="text-xs font-medium text-zinc-400">
            One platform. Every opportunity.
          </span>

          <a
            href="/jobs"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#18181B] transition-colors hover:text-[#2563EB]"
          >
            Explore opportunities
            <ArrowUpRight
              size={16}
              className="text-[#2563EB]"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
