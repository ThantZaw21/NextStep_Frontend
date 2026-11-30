
import { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Bookmark,
  ArrowUpRight,
  SlidersHorizontal,
  Building2,
  Clock3,
  BriefcaseBusiness,
  Sparkles,
  TrendingUp,
  ChevronRight,
  ChevronDown,
  X,
  CheckCircle2,
} from "lucide-react";

/* =====================================================
   SAMPLE DATA
===================================================== */

const jobs = [
  {
    id: 1,
    company: "Tech Solutions Myanmar",
    logo: "https://cdn.simpleicons.org/google/4285F4",
    title: "Frontend Developer",
    location: "Yangon",
    type: "Full-time",
    workplace: "Hybrid",
    experience: "Junior Level",
    salary: "500,000 - 700,000 MMK",
    posted: "2 days ago",
    date: 2,
    description:
      "We are looking for a passionate Frontend Developer to build modern, responsive web applications and deliver excellent user experiences.",
    skills: ["React", "JavaScript", "Tailwind CSS"],
    featured: true,
  },
  {
    id: 2,
    company: "Digital Innovation Co.",
    logo: "https://cdn.simpleicons.org/microsoft/5E5E5E",
    title: "Laravel Backend Developer",
    location: "Yangon",
    type: "Full-time",
    workplace: "On-site",
    experience: "Junior Level",
    salary: "450,000 - 650,000 MMK",
    posted: "3 days ago",
    date: 3,
    description:
      "Join our development team to design and develop scalable backend systems, REST APIs, and database-driven applications.",
    skills: ["PHP", "Laravel", "MySQL"],
  },
  {
    id: 3,
    company: "Creative Web Studio",
    logo: "https://cdn.simpleicons.org/figma/F24E1E",
    title: "Junior Web Developer",
    location: "Mandalay",
    type: "Full-time",
    workplace: "Remote",
    experience: "Entry Level",
    salary: "Negotiable",
    posted: "5 days ago",
    date: 5,
    description:
      "An opportunity for a motivated junior developer to work on real-world websites and collaborate with an experienced development team.",
    skills: ["HTML", "CSS", "JavaScript"],
  },
  {
    id: 4,
    company: "Myanmar Digital Group",
    logo: "https://cdn.simpleicons.org/github/181717",
    title: "Software Developer Intern",
    location: "Yangon",
    type: "Internship",
    workplace: "On-site",
    experience: "Entry Level",
    salary: "300,000 MMK",
    posted: "1 week ago",
    date: 7,
    description:
      "Learn and contribute to real software projects while working alongside developers in a collaborative environment.",
    skills: ["PHP", "MySQL", "Git"],
  },
];

/* =====================================================
   COMPANY LOGO
===================================================== */

function CompanyLogo({ company, logo }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
      {!imageError && logo ? (
        <img
          src={logo}
          alt={`${company} logo`}
          className="h-full w-full object-contain p-2.5"
          onError={() => setImageError(true)}
        />
      ) : (
        <Building2 size={22} className="text-[#2563EB]" />
      )}
    </div>
  );
}

/* =====================================================
   FILTER COMPONENTS
===================================================== */

function FilterSection({ title, children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[#E5E7EB] py-5 last:border-0">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between text-left text-[10px] font-bold uppercase tracking-[0.18em] text-[#71717A]"
      >
        {title}
        <ChevronDown
          size={14}
          className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && <div className="mt-4 space-y-3">{children}</div>}
    </div>
  );
}

function FilterOption({ label, count, checked, onChange }) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-3 text-[12px] text-[#52525B] transition hover:text-[#2563EB]">
      <span className="flex items-center gap-2.5">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="h-3.5 w-3.5 cursor-pointer rounded accent-[#2563EB]"
        />
        {label}
      </span>

      {count !== undefined && (
        <span className="text-[10px] text-[#A1A1AA]">{count}</span>
      )}
    </label>
  );
}

function FilterSelect({ label, options, value, onChange }) {
  return (
    <div className="min-w-0 flex-1">
      <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.15em] text-[#71717A]">
        {label}
      </label>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 cursor-pointer rounded-xl border border-[#E5E7EB] bg-white px-3 py-2.5 text-[12px] text-[#18181B] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/* =====================================================
   JOB CARD
===================================================== */

function JobCard({ job }) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_45px_rgba(37,99,235,0.08)] sm:p-6">
      <div className="flex items-start gap-4">
        <CompanyLogo company={job.company} logo={job.logo} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-medium text-[#71717A]">
              {job.company}
            </p>

            {job.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[9px] font-bold text-[#2563EB]">
                <Sparkles size={10} />
                Featured
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-[16px] font-semibold leading-snug tracking-tight text-[#18181B] transition-colors group-hover:text-[#2563EB] sm:text-[17px]">
            {job.title}
          </h3>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#71717A]">
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-[#2563EB]" />
              {job.location}
            </span>

            <span className="flex items-center gap-1.5">
              <BriefcaseBusiness size={13} />
              {job.type}
            </span>

            <span className="flex items-center gap-1.5">
              <Clock3 size={13} />
              {job.workplace}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSaved(!saved)}
          aria-label={saved ? "Unsave job" : "Save job"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 ${
            saved
              ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]"
              : "border-[#E5E7EB] bg-white text-[#A1A1AA] hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
          }`}
        >
          <Bookmark
            size={17}
            strokeWidth={1.8}
            fill={saved ? "currentColor" : "none"}
          />
        </button>
      </div>

      <p className="mt-5 text-[12px] leading-6 text-[#71717A]">
        {job.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {job.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1.5 text-[10px] font-medium text-[#52525B] transition group-hover:border-[#DBEAFE]"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[#F1F5F9] pt-5">
        <div>
          <p className="text-[10px] font-medium text-[#A1A1AA]">
            Monthly salary
          </p>

          <p className="mt-1 text-[14px] font-bold tracking-tight text-[#18181B]">
            {job.salary}
          </p>

          <p className="mt-1.5 text-[10px] text-[#A1A1AA]">
            Posted {job.posted}
          </p>
        </div>

        <button
          type="button"
          className="group/button inline-flex items-center gap-2 rounded-full bg-[#18181B] py-2 pl-5 pr-2 text-[11px] font-semibold text-white transition-all duration-300 hover:bg-[#2563EB]"
        >
          View Details
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2563EB] transition-all duration-300 group-hover/button:rotate-45 group-hover/button:bg-white group-hover/button:text-[#2563EB]">
            <ArrowUpRight size={14} />
          </span>
        </button>
      </div>
    </article>
  );
}

/* =====================================================
   SUGGESTED JOB
===================================================== */

function SuggestedJob({ title, company, salary, match }) {
  return (
    <div className="border-b border-[#E5E7EB] py-4 last:border-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-[12px] font-semibold text-[#18181B] transition-colors hover:text-[#2563EB]">
            {title}
          </h4>

          <p className="mt-1 text-[10px] text-[#71717A]">{company}</p>
        </div>

        <span className="shrink-0 rounded-full bg-[#EFF6FF] px-2 py-1 text-[9px] font-bold text-[#2563EB]">
          {match}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[10px] font-medium text-[#52525B]">
          {salary}
        </span>

        <button
          type="button"
          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#2563EB] transition hover:gap-2"
        >
          View <ChevronRight size={12} />
        </button>
      </div>
    </div>
  );
}

/* =====================================================
   RIGHT SIDEBAR
===================================================== */

function RightSidebar() {
  return (
    <aside className="space-y-7 lg:sticky lg:top-28 lg:self-start">
      {/* Suggested jobs */}
      <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <Sparkles size={15} />
          </div>

          <h3 className="text-[13px] font-semibold text-[#18181B]">
            Suggested Jobs
          </h3>
        </div>

        <p className="mt-3 text-[10px] leading-5 text-[#A1A1AA]">
          Opportunities selected based on your interests and skills.
        </p>

        <div className="mt-2">
          <SuggestedJob
            title="React Developer"
            company="Tech Solutions Myanmar"
            salary="400K - 600K MMK"
            match="92% match"
          />

          <SuggestedJob
            title="PHP Developer"
            company="Digital Innovation"
            salary="350K - 500K MMK"
            match="88% match"
          />

          <SuggestedJob
            title="Junior Web Developer"
            company="Creative Web Studio"
            salary="Negotiable"
            match="85% match"
          />
        </div>

        <button
          type="button"
          className="mt-4 inline-flex items-center gap-2 text-[10px] font-bold text-[#2563EB] transition hover:gap-3"
        >
          See all recommendations
          <ArrowUpRight size={13} />
        </button>
      </section>

      {/* Profile strength */}
      <section className="relative overflow-hidden rounded-2xl border border-[#DBEAFE] bg-gradient-to-br from-white via-[#F8FAFC] to-[#EFF6FF] p-5">
        <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#60A5FA]/10 blur-2xl" />

        <div className="relative">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#2563EB] shadow-sm">
              <TrendingUp size={15} />
            </div>

            <h3 className="text-[13px] font-semibold text-[#18181B]">
              Profile Strength
            </h3>
          </div>

          <div className="mt-5 flex items-end justify-between">
            <span className="text-3xl font-bold tracking-tight text-[#18181B]">
              75%
            </span>

            <span className="mb-1 flex items-center gap-1 text-[10px] font-medium text-[#2563EB]">
              <CheckCircle2 size={12} />
              Almost there
            </span>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#DBEAFE]">
            <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA]" />
          </div>

          <p className="mt-4 text-[11px] leading-6 text-[#71717A]">
            Complete your profile to help recruiters understand your
            experience and discover better opportunities.
          </p>

          <button
            type="button"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#18181B] py-2 pl-4 pr-2 text-[10px] font-semibold text-white transition hover:bg-[#2563EB]"
          >
            Complete Profile
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB]">
              <ArrowUpRight size={12} />
            </span>
          </button>
        </div>
      </section>
    </aside>
  );
}

/* =====================================================
   MAIN PAGE
===================================================== */

export default function FindJobs() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [filters, setFilters] = useState({
    jobType: [],
    experience: [],
    workplace: [],
    sortBy: "Relevance",
    datePosted: "Any time",
  });

  const clearAllFilters = () => {
    setFilters({
      jobType: [],
      experience: [],
      workplace: [],
      sortBy: "Relevance",
      datePosted: "Any time",
    });
  };

  const handleFilterChange = (category, value) => {
    setFilters((previous) => ({
      ...previous,
      [category]: previous[category].includes(value)
        ? previous[category].filter((item) => item !== value)
        : [...previous[category], value],
    }));
  };

  const handleSelectChange = (category, value) => {
    setFilters((previous) => ({
      ...previous,
      [category]: value,
    }));
  };

  const activeFilterCount =
    filters.jobType.length +
    filters.experience.length +
    filters.workplace.length;

  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    const keyword = search.trim().toLowerCase();
    const city = location.trim().toLowerCase();

    if (keyword) {
      result = result.filter((job) =>
        [
          job.title,
          job.company,
          job.description,
          ...job.skills,
        ]
          .join(" ")
          .toLowerCase()
          .includes(keyword),
      );
    }

    if (city) {
      result = result.filter((job) =>
        job.location.toLowerCase().includes(city),
      );
    }

    if (filters.jobType.length) {
      result = result.filter((job) =>
        filters.jobType.includes(job.type),
      );
    }

    if (filters.experience.length) {
      result = result.filter((job) =>
        filters.experience.includes(job.experience),
      );
    }

    if (filters.workplace.length) {
      result = result.filter((job) =>
        filters.workplace.includes(job.workplace),
      );
    }

    if (filters.datePosted !== "Any time") {
      const days = {
        "24 hours": 1,
        "7 days": 7,
        "30 days": 30,
      }[filters.datePosted];

      result = result.filter((job) => job.date <= days);
    }

    if (filters.sortBy === "Newest") {
      result.sort((a, b) => a.date - b.date);
    } else if (filters.sortBy === "Oldest") {
      result.sort((a, b) => b.date - a.date);
    }

    return result;
  }, [search, location, filters]);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F8FAFC] font-sans text-[#18181B]">
      <main className="relative isolate min-h-screen">
        {/* Subtle page background decoration */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,#FFFFFF_35%,#EEF2F7_100%)]" />

          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(24,24,27,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(24,24,27,0.025)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />

          <div className="absolute -right-32 -top-40 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.10)_0%,transparent_70%)] blur-3xl" />

          <div className="absolute -left-40 top-52 h-[400px] w-[400px] rounded-full bg-[radial-gradient(circle,rgba(96,165,250,0.10)_0%,transparent_70%)] blur-3xl" />
        </div>

        <div className="mx-auto w-full max-w-[1440px] px-7 pb-20 pt-28 sm:px-12 lg:px-20">
          {/* =====================================================
              MAIN CONTENT
          ===================================================== */}
          <div className="grid items-start gap-7 lg:grid-cols-[220px_minmax(0,1fr)_250px] xl:gap-8">
            {/* LEFT FILTER SIDEBAR */}
            <aside
              className={`${
                showMobileFilters ? "block" : "hidden"
              } scrollbar-hide lg:sticky lg:top-28 lg:block lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain`}
            >
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_5px_25px_rgba(24,24,27,0.025)]">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                      <SlidersHorizontal size={15} />
                    </div>

                    <h2 className="text-[13px] font-semibold text-[#18181B]">
                      Filters
                    </h2>

                    {activeFilterCount > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2563EB] px-1.5 text-[9px] font-bold text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="text-[10px] font-medium text-[#2563EB] transition hover:text-[#1D4ED8]"
                    >
                      Clear
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowMobileFilters(false)}
                      className="text-[#71717A] lg:hidden"
                      aria-label="Close filters"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div className="border-b border-[#E5E7EB] py-4">
                  <FilterSelect
                    label="Sort by"
                    options={[
                      { label: "Relevance", value: "Relevance" },
                      { label: "Newest", value: "Newest" },
                      { label: "Oldest", value: "Oldest" },
                    ]}
                    value={filters.sortBy}
                    onChange={(value) =>
                      handleSelectChange("sortBy", value)
                    }
                  />
                </div>

                <div className="border-b border-[#E5E7EB] py-4">
                  <FilterSelect
                    label="Date posted"
                    options={[
                      { label: "Any time", value: "Any time" },
                      { label: "Last 24 hours", value: "24 hours" },
                      { label: "Last 7 days", value: "7 days" },
                      { label: "Last 30 days", value: "30 days" },
                    ]}
                    value={filters.datePosted}
                    onChange={(value) =>
                      handleSelectChange("datePosted", value)
                    }
                  />
                </div>

                <FilterSection title="Job Type" defaultOpen>
                  {[
                    ["Full-time", "86"],
                    ["Part-time", "18"],
                    ["Internship", "12"],
                    ["Contract", "4"],
                  ].map(([label, count]) => (
                    <FilterOption
                      key={label}
                      label={label}
                      count={count}
                      checked={filters.jobType.includes(label)}
                      onChange={() =>
                        handleFilterChange("jobType", label)
                      }
                    />
                  ))}
                </FilterSection>

                <FilterSection title="Experience Level">
                  {[
                    ["Entry Level", "45"],
                    ["Junior Level", "38"],
                    ["Mid Level", "25"],
                    ["Senior Level", "12"],
                  ].map(([label, count]) => (
                    <FilterOption
                      key={label}
                      label={label}
                      count={count}
                      checked={filters.experience.includes(label)}
                      onChange={() =>
                        handleFilterChange("experience", label)
                      }
                    />
                  ))}
                </FilterSection>

                <FilterSection title="Workplace">
                  {[
                    ["On-site", "72"],
                    ["Hybrid", "18"],
                    ["Remote", "30"],
                  ].map(([label, count]) => (
                    <FilterOption
                      key={label}
                      label={label}
                      count={count}
                      checked={filters.workplace.includes(label)}
                      onChange={() =>
                        handleFilterChange("workplace", label)
                      }
                    />
                  ))}
                </FilterSection>
              </div>
            </aside>

            {/* CENTER CONTENT */}
            <section className="min-w-0 lg:pr-2">
              {/* SEARCH */}
              <section className="mb-4 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_8px_30px_rgba(24,24,27,0.035)] sm:p-5 lg:sticky lg:top-28 lg:z-20">
                <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3 transition-all focus-within:border-[#93C5FD] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563EB]/10">
                    <Search size={17} className="shrink-0 text-[#2563EB]" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Job title, keyword, or company"
                      className="w-full min-w-0 bg-transparent text-[12px] text-[#18181B] outline-none placeholder:text-[#A1A1AA]"
                    />
                  </div>

                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3 transition-all focus-within:border-[#93C5FD] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563EB]/10">
                    <MapPin size={17} className="shrink-0 text-[#2563EB]" />
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="City or location"
                      className="w-full min-w-0 bg-transparent text-[12px] text-[#18181B] outline-none placeholder:text-[#A1A1AA]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowMobileFilters(false)}
                    className="group flex items-center justify-center gap-3 rounded-xl bg-[#18181B] px-5 py-3 text-[12px] font-semibold text-white shadow-[0_8px_20px_rgba(24,24,27,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2563EB]"
                  >
                    <Search size={15} />
                    Search Jobs
                    <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 px-1 text-[10px]">
                  <span className="font-medium text-[#A1A1AA]">Popular searches:</span>
                  {["Frontend Developer", "PHP Developer", "UI/UX Designer", "Software Developer"].map((keyword) => (
                    <button
                      key={keyword}
                      type="button"
                      onClick={() => setSearch(keyword)}
                      className="rounded-full border border-transparent px-2.5 py-1 text-[#52525B] transition hover:border-[#DBEAFE] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                    >
                      {keyword}
                    </button>
                  ))}
                </div>
              </section>

              {/* MOBILE FILTER BUTTON */}
              <div className="mb-5 lg:hidden">
                <button
                  type="button"
                  onClick={() =>
                    setShowMobileFilters(!showMobileFilters)
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white py-3 text-[12px] font-semibold text-[#18181B] transition hover:border-[#93C5FD] hover:text-[#2563EB]"
                >
                  <SlidersHorizontal size={15} className="text-[#2563EB]" />
                  {showMobileFilters ? "Close Filters" : "Show Filters"}
                  {activeFilterCount > 0 && (
                    <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[9px] text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>

              {/* RESULTS HEADER */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-[#71717A]">
                  Showing{" "}
                  <span className="font-semibold text-[#2563EB]">
                    {filteredJobs.length}
                  </span>{" "}
                  opportunities
                </p>

                <span className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1.5 text-[9px] font-medium text-[#71717A]">
                  Updated recently
                </span>
              </div>

              {/* ACTIVE FILTERS */}
              {activeFilterCount > 0 && (
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  {Object.entries(filters)
                    .filter(
                      ([key, value]) =>
                        Array.isArray(value) && value.length > 0,
                    )
                    .flatMap(([category, values]) =>
                      values.map((value) => (
                        <span
                          key={`${category}-${value}`}
                          className="flex items-center gap-2 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] py-1.5 pl-3 pr-2 text-[10px] font-medium text-[#2563EB]"
                        >
                          {value}

                          <button
                            type="button"
                            onClick={() =>
                              handleFilterChange(category, value)
                            }
                            aria-label={`Remove ${value} filter`}
                            className="rounded-full transition hover:bg-[#DBEAFE]"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      )),
                    )}

                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-2 text-[10px] font-semibold text-[#71717A] transition hover:text-[#2563EB]"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* JOB LIST */}
              {filteredJobs.length > 0 ? (
                <div className="space-y-4">
                  {filteredJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-20 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
                    <Search size={24} strokeWidth={1.5} />
                  </div>

                  <h3 className="mt-5 text-[16px] font-semibold text-[#18181B]">
                    No jobs found
                  </h3>

                  <p className="mx-auto mt-2 max-w-xs text-[12px] leading-6 text-[#71717A]">
                    We couldn't find opportunities matching your current
                    search. Try adjusting your keywords or filters.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setLocation("");
                      clearAllFilters();
                    }}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#2563EB]"
                  >
                    Clear search and filters
                    <X size={13} />
                  </button>
                </div>
              )}
            </section>

            {/* RIGHT SIDEBAR */}
            <div className="scrollbar-hide hidden lg:sticky lg:top-28 lg:block lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain">
              <RightSidebar />
            </div>
          </div>

          {/* MOBILE RECOMMENDATIONS */}
          <div className="mt-10 lg:hidden">
            <RightSidebar />
          </div>
        </div>
      </main>
    </div>
  );
}
