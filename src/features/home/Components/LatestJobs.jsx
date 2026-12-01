
import { MapPin, Clock3, ArrowUpRight, Bookmark, BriefcaseBusiness } from "lucide-react";

const jobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "Tech Solutions",
    location: "Yangon, Myanmar",
    type: "Full-time",
    salary: "Negotiable",
    posted: "2 days ago",
    logo: "https://ui-avatars.com/api/?name=TS&background=FFF7ED&color=EA580C&bold=true",
    featured: true,
  },
  {
    id: 2,
    title: "UI/UX Designer",
    company: "Creative Studio",
    location: "Yangon, Myanmar",
    type: "Full-time",
    salary: "Negotiable",
    posted: "1 day ago",
    logo: "https://ui-avatars.com/api/?name=CS&background=F4F4F5&color=18181B&bold=true",
    featured: false,
  },
  {
    id: 3,
    title: "Junior Laravel Developer",
    company: "Digital Myanmar",
    location: "Remote",
    type: "Full-time",
    salary: "Negotiable",
    posted: "3 days ago",
    logo: "https://ui-avatars.com/api/?name=DM&background=FFF7ED&color=EA580C&bold=true",
    featured: false,
  },
  {
    id: 4,
    title: "Software Engineering Intern",
    company: "Innovation Hub",
    location: "Yangon, Myanmar",
    type: "Internship",
    salary: "Negotiable",
    posted: "4 days ago",
    logo: "https://ui-avatars.com/api/?name=IH&background=F4F4F5&color=18181B&bold=true",
    featured: false,
  },
];

export default function LatestJobs() {
  return (
    <section className="bg-[#F3F4F6] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#F97316]">
              Explore opportunities
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
              Latest job openings
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-7 text-zinc-500 sm:text-base">
              Find opportunities that match your skills, interests,
              and career ambitions.
            </p>
          </div>

          <a
            href="/jobs"
            className="group flex w-fit items-center gap-2 text-sm font-semibold text-[#18181B] transition hover:text-[#F97316]"
          >
            View all jobs
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>

        {/* Job Listings */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {jobs.map((job) => (
            <article
              key={job.id}
              className="group relative rounded-2xl border border-zinc-200/80 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#FED7AA] hover:shadow-[0_12px_35px_rgba(24,24,27,0.06)] sm:p-6"
            >
              {/* Top Row */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-100 bg-zinc-50">
                    <img
                      src={job.logo}
                      alt={`${job.company} logo`}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-semibold text-[#18181B] transition group-hover:text-[#EA580C]">
                      {job.title}
                    </h3>
                    <p className="mt-1 text-sm text-zinc-500">
                      {job.company}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={`Save ${job.title}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-400 transition hover:border-[#FED7AA] hover:bg-[#FFF7ED] hover:text-[#F97316]"
                >
                  <Bookmark size={17} />
                </button>
              </div>

              {/* Job Information */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <MapPin size={15} />
                  {job.location}
                </span>

                <span className="flex items-center gap-1.5">
                  <BriefcaseBusiness size={15} />
                  {job.type}
                </span>

                <span className="flex items-center gap-1.5">
                  <Clock3 size={15} />
                  {job.posted}
                </span>
              </div>

              {/* Bottom Row */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-5">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    Salary
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#18181B]">
                    {job.salary}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {job.featured && (
                    <span className="rounded-full bg-[#FFF7ED] px-3 py-1.5 text-xs font-semibold text-[#EA580C]">
                      Featured
                    </span>
                  )}

                  <a
                    href={`/jobs/${job.id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#18181B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#F97316]"
                  >
                    View details
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 text-center">
          <a
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
          >
            Explore all opportunities
            <ArrowUpRight size={17} />
          </a>
        </div>

      </div>
    </section>
  );
}
