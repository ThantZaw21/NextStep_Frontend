
import { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  Bookmark,
  ArrowUpRight,
  SlidersHorizontal,
  Building2,
  Clock3,
  GraduationCap,
  Sparkles,
  X,
  Check,
  RotateCcw,
  ChevronDown,
  Filter,
  CalendarDays,
  Wallet,
} from "lucide-react";

/* =====================================================
   SAMPLE INTERNSHIP DATA
===================================================== */

// Illustrative lookup IDs:
// Payment types: 1 = Fixed, 2 = Negotiable, 3 = Unpaid
// Payment periods: 1 = Hourly, 2 = Daily, 3 = Weekly,
//                  4 = Monthly, 5 = Yearly, 6 = One-time

const internships = [
  {
    id: 1,
    company_id: 1,
    created_by: 2,
    title: "Frontend Developer Intern",
    job_type_id: 2,
    category_id: 1,
    assigned_recruiter_id: null,
    description:
      "Learn to build modern web applications using React and JavaScript while working with an experienced development team.",
    requirements:
      "Basic knowledge of HTML, CSS, JavaScript and React. Willingness to learn and work collaboratively.",
    location: "Yangon",
    employment_type_id: 3,
    work_type_id: 2,
    experience_level_id: 1,
    vacancies: 2,
    payment_min: 300000,
    payment_max: 300000,
    payment_type_id: 1,
    payment_period_id: 4,
    currency: "MMK",
    internship_duration: "3 Months",
    application_deadline: "2026-12-15",
    status_id: 1,
    created_at: "2026-11-27 09:00:00",
    updated_at: "2026-11-27 09:00:00",

    logo: "https://cdn.simpleicons.org/google/4285F4",
    workplace: "Hybrid",
    duration: "3 Months",
    stipend: "300,000 MMK / month",
    posted: "1 day ago",
    date: 1,
    deadline: "December 15, 2026",
    skills: ["React", "JavaScript", "Tailwind CSS"],
    category: "Web Development",
    education: "Undergraduate",
    featured: true,
  },
  {
    id: 2,
    company_id: 2,
    created_by: 3,
    title: "Laravel Backend Intern",
    job_type_id: 2,
    category_id: 1,
    assigned_recruiter_id: null,
    description:
      "Work with PHP, Laravel, and MySQL to develop REST APIs and contribute to real-world backend projects.",
    requirements:
      "Basic knowledge of PHP, SQL and object-oriented programming. Familiarity with Laravel is an advantage.",
    location: "Yangon",
    employment_type_id: 3,
    work_type_id: 1,
    experience_level_id: 1,
    vacancies: 2,
    payment_min: 250000,
    payment_max: 250000,
    payment_type_id: 1,
    payment_period_id: 4,
    currency: "MMK",
    internship_duration: "4 Months",
    application_deadline: "2026-12-20",
    status_id: 1,
    created_at: "2026-11-26 09:00:00",
    updated_at: "2026-11-26 09:00:00",

    logo: "https://cdn.simpleicons.org/microsoft/5E5E5E",
    workplace: "On-site",
    duration: "4 Months",
    stipend: "250,000 MMK / month",
    posted: "2 days ago",
    date: 2,
    deadline: "December 20, 2026",
    skills: ["PHP", "Laravel", "MySQL"],
    category: "Web Development",
    education: "Undergraduate",
  },
  {
    id: 3,
    company_id: 3,
    created_by: 4,
    title: "UI/UX Design Intern",
    job_type_id: 2,
    category_id: 2,
    assigned_recruiter_id: null,
    description:
      "Assist the design team in creating user-friendly interfaces, wireframes, prototypes, and design systems.",
    requirements:
      "Basic understanding of UI/UX design principles, visual design and usability. Familiarity with Figma is preferred.",
    location: "Mandalay",
    employment_type_id: 3,
    work_type_id: 3,
    experience_level_id: 1,
    vacancies: 1,
    payment_min: null,
    payment_max: null,
    payment_type_id: 2,
    payment_period_id: null,
    currency: "MMK",
    internship_duration: "3 Months",
    application_deadline: "2026-12-25",
    status_id: 1,
    created_at: "2026-11-25 09:00:00",
    updated_at: "2026-11-25 09:00:00",

    logo: "https://cdn.simpleicons.org/figma/F24E1E",
    workplace: "Remote",
    duration: "3 Months",
    stipend: "Negotiable",
    posted: "3 days ago",
    date: 3,
    deadline: "December 25, 2026",
    skills: ["Figma", "UI Design", "Prototyping"],
    category: "UI/UX Design",
    education: "Undergraduate",
  },
  {
    id: 4,
    company_id: 4,
    created_by: 5,
    title: "Software Engineering Intern",
    job_type_id: 2,
    category_id: 3,
    assigned_recruiter_id: null,
    description:
      "Join a collaborative engineering team and gain practical experience in software development and problem-solving.",
    requirements:
      "Basic programming knowledge, understanding of software development concepts and willingness to work in a team.",
    location: "Yangon",
    employment_type_id: 3,
    work_type_id: 1,
    experience_level_id: 1,
    vacancies: 3,
    payment_min: 350000,
    payment_max: 350000,
    payment_type_id: 1,
    payment_period_id: 4,
    currency: "MMK",
    internship_duration: "6 Months",
    application_deadline: "2027-01-05",
    status_id: 1,
    created_at: "2026-11-23 09:00:00",
    updated_at: "2026-11-23 09:00:00",

    logo: "https://cdn.simpleicons.org/github/181717",
    workplace: "On-site",
    duration: "6 Months",
    stipend: "350,000 MMK / month",
    posted: "5 days ago",
    date: 5,
    deadline: "January 5, 2027",
    skills: ["PHP", "JavaScript", "Git"],
    category: "Software Engineering",
    education: "Final Year Student",
  },
  {
    id: 5,
    company_id: 5,
    created_by: 6,
    title: "Junior Data Analyst Intern",
    job_type_id: 2,
    category_id: 4,
    assigned_recruiter_id: null,
    description:
      "Support data analysis tasks, prepare reports, and learn how to extract useful insights from business data.",
    requirements:
      "Basic knowledge of Excel, SQL or Python and an interest in data analysis and reporting.",
    location: "Yangon",
    employment_type_id: 3,
    work_type_id: 2,
    experience_level_id: 1,
    vacancies: 2,
    payment_min: 50000,
    payment_max: 50000,
    payment_type_id: 1,
    payment_period_id: 3,
    currency: "MMK",
    internship_duration: "3 Months",
    application_deadline: "2027-01-10",
    status_id: 1,
    created_at: "2026-11-21 09:00:00",
    updated_at: "2026-11-21 09:00:00",

    logo: "https://cdn.simpleicons.org/python/3776AB",
    workplace: "Hybrid",
    duration: "3 Months",
    stipend: "50,000 MMK / week",
    posted: "1 week ago",
    date: 7,
    deadline: "January 10, 2027",
    skills: ["Python", "Excel", "SQL"],
    category: "Data Science",
    education: "Undergraduate",
  },
  {
    id: 6,
    company_id: 6,
    created_by: 7,
    title: "Cybersecurity Intern",
    job_type_id: 2,
    category_id: 5,
    assigned_recruiter_id: null,
    description:
      "Assist with security assessments, monitoring, documentation, and basic vulnerability analysis.",
    requirements:
      "Basic understanding of networking, Linux operating systems and cybersecurity fundamentals.",
    location: "Yangon",
    employment_type_id: 3,
    work_type_id: 1,
    experience_level_id: 1,
    vacancies: 1,
    payment_min: null,
    payment_max: null,
    payment_type_id: 3,
    payment_period_id: null,
    currency: null,
    internship_duration: "3 Months",
    application_deadline: "2027-01-15",
    status_id: 1,
    created_at: "2026-11-14 09:00:00",
    updated_at: "2026-11-14 09:00:00",

    logo: "https://cdn.simpleicons.org/cisco/1BA0D7",
    workplace: "On-site",
    duration: "3 Months",
    stipend: "Unpaid",
    posted: "2 weeks ago",
    date: 14,
    deadline: "January 15, 2027",
    skills: ["Networking", "Linux", "Security"],
    category: "Cybersecurity",
    education: "Undergraduate",
  },
];

/* =====================================================
   FILTER CONFIGURATION
===================================================== */

const initialFilters = {
  category: [],
  workplace: [],
  duration: [],
  education: [],
  datePosted: "Any time",
  sortBy: "Newest",
};

const filterGroups = [
  {
    key: "category",
    title: "Internship Category",
    options: [
      "Web Development",
      "UI/UX Design",
      "Software Engineering",
      "Data Science",
      "Cybersecurity",
    ],
  },
  {
    key: "workplace",
    title: "Workplace",
    options: ["On-site", "Hybrid", "Remote"],
  },
  {
    key: "duration",
    title: "Duration",
    options: ["3 Months", "4 Months", "6 Months"],
  },
  {
    key: "education",
    title: "Education Level",
    options: ["Undergraduate", "Final Year Student"],
  },
];

/* =====================================================
   COMPANY LOGO
===================================================== */

function CompanyLogo({ company, logo }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
      {!imageError && logo ? (
        <img
          src={logo}
          alt={`${company} logo`}
          className="h-full w-full object-contain p-2.5"
          onError={() => setImageError(true)}
        />
      ) : (
        <Building2 size={23} className="text-[#F97316]" />
      )}
    </div>
  );
}

/* =====================================================
   FILTER SECTION
===================================================== */

function FilterSection({ title, options, selected, onToggle }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="border-b border-[#F1F1F2] py-5 last:border-0">
      <button
        type="button"
        onClick={() => setExpanded((previous) => !previous)}
        className="flex w-full items-center justify-between"
      >
        <span className="text-[14px] font-bold text-[#18181B]">{title}</span>

        <ChevronDown
          size={15}
          className={`text-[#A1A1AA] transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="mt-4 space-y-3">
          {options.map((option) => {
            const checked = selected.includes(option);

            return (
              <button
                key={option}
                type="button"
                onClick={() => onToggle(option)}
                className="group flex w-full items-center justify-between text-left"
              >
                <span
                  className={`text-[13px] transition ${
                    checked
                      ? "font-semibold text-[#EA580C]"
                      : "text-[#71717A] group-hover:text-[#18181B]"
                  }`}
                >
                  {option}
                </span>

                <span
                  className={`flex h-[17px] w-[17px] items-center justify-center rounded border transition ${
                    checked
                      ? "border-[#F97316] bg-[#F97316] text-white"
                      : "border-[#D4D4D8] bg-white group-hover:border-[#F97316]"
                  }`}
                >
                  {checked && <Check size={11} />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =====================================================
   INTERNSHIP CARD
===================================================== */

function InternshipCard({ internship }) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="group rounded-2xl border border-[#E4E4E7] bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FED7AA] hover:shadow-[0_12px_35px_rgba(24,24,27,0.055)] sm:p-6">
      {/* Header */}

      <div className="flex items-start gap-4">
        <CompanyLogo company={internship.company} logo={internship.logo} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[12px] font-medium text-[#71717A]">
              {internship.company}
            </p>

            {internship.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-1 text-[10px] font-bold text-[#EA580C]">
                <Sparkles size={10} />
                Featured
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-[18px] font-bold leading-snug tracking-tight text-[#18181B] transition-colors group-hover:text-[#EA580C] sm:text-[18px]">
            {internship.title}
          </h3>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-[#71717A]">
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-[#F97316]" />
              {internship.location}
            </span>

            <span className="flex items-center gap-1.5">
              <Clock3 size={13} />
              {internship.workplace}
            </span>

            <span className="flex items-center gap-1.5">
              <CalendarDays size={13} />
              {internship.duration}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSaved((previous) => !previous)}
          aria-label={saved ? "Unsave internship" : "Save internship"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all ${
            saved
              ? "border-[#FED7AA] bg-[#FFF7ED] text-[#F97316]"
              : "border-[#E4E4E7] text-[#A1A1AA] hover:border-[#FED7AA] hover:bg-[#FFF7ED] hover:text-[#F97316]"
          }`}
        >
          <Bookmark
            size={17}
            strokeWidth={1.8}
            fill={saved ? "currentColor" : "none"}
          />
        </button>
      </div>

      {/* Description */}

      <p className="mt-5 text-[13px] leading-6 text-[#71717A]">
        {internship.description}
      </p>

      {/* Skills */}

      <div className="mt-4 flex flex-wrap gap-2">
        {internship.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-[11px] font-medium text-[#52525B]"
          >
            {skill}
          </span>
        ))}
      </div>

      {/* Footer */}

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[#F1F1F2] pt-5">
        <div>
          <p className="text-[11px] font-medium text-[#A1A1AA]">
            Payment
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-[14px] font-bold tracking-tight text-[#18181B]">
            <Wallet size={14} className="text-[#F97316]" />
            {internship.stipend}
          </p>

          <p className="mt-1.5 text-[11px] text-[#A1A1AA]">
            Apply before {internship.deadline}
          </p>
        </div>

        <button
          type="button"
          className="group/button inline-flex items-center gap-2 rounded-full bg-[#18181B] py-2 pl-5 pr-2 text-[12px] font-semibold text-white transition-all duration-300 hover:bg-[#F97316]"
        >
          View Details
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F97316] transition-all duration-300 group-hover/button:rotate-45 group-hover/button:bg-white group-hover/button:text-[#F97316]">
            <ArrowUpRight size={14} />
          </span>
        </button>
      </div>
    </article>
  );
}

/* =====================================================
   MAIN FIND INTERNSHIPS PAGE
===================================================== */

export default function FindInternships() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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

  const clearAllFilters = () => {
    setFilters(initialFilters);
  };

  const activeFilterCount =
    filters.category.length +
    filters.workplace.length +
    filters.duration.length +
    filters.education.length +
    (filters.datePosted !== "Any time" ? 1 : 0);

  const filteredInternships = useMemo(() => {
    let result = [...internships];

    const keyword = search.trim().toLowerCase();
    const city = location.trim().toLowerCase();

    if (keyword) {
      result = result.filter((internship) =>
        [
          internship.title,
          internship.company,
          internship.description,
          internship.category,
          ...internship.skills,
        ]
          .join(" ")
          .toLowerCase()
          .includes(keyword),
      );
    }

    if (city) {
      result = result.filter((internship) =>
        internship.location.toLowerCase().includes(city),
      );
    }

    if (filters.category.length) {
      result = result.filter((internship) =>
        filters.category.includes(internship.category),
      );
    }

    if (filters.workplace.length) {
      result = result.filter((internship) =>
        filters.workplace.includes(internship.workplace),
      );
    }

    if (filters.duration.length) {
      result = result.filter((internship) =>
        filters.duration.includes(internship.duration),
      );
    }

    if (filters.education.length) {
      result = result.filter((internship) =>
        filters.education.includes(internship.education),
      );
    }

    if (filters.datePosted !== "Any time") {
      const days = {
        "24 hours": 1,
        "7 days": 7,
        "30 days": 30,
      }[filters.datePosted];

      result = result.filter((internship) => internship.date <= days);
    }

    if (filters.sortBy === "Newest") {
      result.sort((a, b) => a.date - b.date);
    } else if (filters.sortBy === "Oldest") {
      result.sort((a, b) => b.date - a.date);
    }

    return result;
  }, [search, location, filters]);

  /* =====================================================
     SIDEBAR CONTENT
  ===================================================== */

  const filterContent = (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF7ED] text-[#F97316]">
            <SlidersHorizontal size={15} />
          </div>

          <h2 className="text-[14px] font-bold text-[#18181B]">Filters</h2>
        </div>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[13px] font-semibold text-[#F97316] hover:text-[#EA580C]"
          >
            Clear all
          </button>
        )}
      </div>

      {filterGroups.map((group) => (
        <FilterSection
          key={group.key}
          title={group.title}
          options={group.options}
          selected={filters[group.key]}
          onToggle={(value) => handleFilterChange(group.key, value)}
        />
      ))}

      <div className="border-b border-[#F1F1F2] py-5">
        <label
          htmlFor="internshipDatePosted"
          className="mb-3 block text-[13px] font-bold text-[#18181B]"
        >
          Date Posted
        </label>

        <div className="relative">
          <select
            id="internshipDatePosted"
            value={filters.datePosted}
            onChange={(e) => handleSelectChange("datePosted", e.target.value)}
            className="w-full appearance-none rounded-xl border border-[#E4E4E7] bg-white px-3 py-2.5 pr-9 text-[13px] text-[#52525B] outline-none transition focus:border-[#F97316]"
          >
            <option value="Any time">Any time</option>
            <option value="24 hours">Last 24 hours</option>
            <option value="7 days">Last 7 days</option>
            <option value="30 days">Last 30 days</option>
          </select>

          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
          />
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] py-2.5 text-[13px] font-semibold text-[#52525B] transition hover:border-[#FED7AA] hover:bg-[#FFF7ED] hover:text-[#EA580C]"
        >
          <RotateCcw size={13} />
          Reset filters
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAFAFA] font-sans text-[#18181B]">
      <main className="mx-auto w-full max-w-7xl px-5 pb-20 pt-28 sm:px-7 lg:px-1">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-6">
          <div className="min-w-0">
            {/* INTERNSHIP HERO BANNER */}

            <section className="relative mb-8 grid min-h-[260px] overflow-hidden rounded-3xl bg-[#18181B] md:grid-cols-[1.1fr_0.9fr]">
              {/* LEFT: TEXT CONTENT */}

              <div className="relative z-10 flex flex-col justify-center px-7 py-9 sm:px-10 lg:px-12">
                <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-white sm:text-[40px]">
                  Start your journey.
                  <br />
                  <span className="text-[#F97316]">Build your future.</span>
                </h1>

                <p className="mt-4 max-w-lg text-[13px] leading-6 text-zinc-300 sm:text-[14px]">
                  Discover internship opportunities, gain practical experience,
                  develop your skills, and take the first step toward your
                  professional career.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-medium text-white">
                    <span className="mr-2 text-[#FB923C]">✦</span>
                    Real-world experience
                  </span>

                  <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-medium text-white">
                    <span className="mr-2 text-[#FB923C]">✦</span>
                    Career growth
                  </span>
                </div>
              </div>

              {/* RIGHT: IMAGE */}

              <div className="relative min-h-[220px] md:min-h-full">
                <img
                  src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85"
                  alt="Young professionals collaborating in a workplace"
                  className="absolute inset-0 h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-r from-[#18181B] via-[#18181B]/30 to-transparent md:bg-gradient-to-r" />
                <div className="absolute inset-0 bg-[#18181B]/10" />
              </div>
            </section>

            <section className="sticky top-[100px] z-40 mb-6 rounded-2xl border border-[#E4E4E7] bg-white p-3 shadow-[0_6px_24px_rgba(24,24,27,0.06)] sm:p-4">
              <div className="grid gap-2.5 md:grid-cols-[1fr_0.8fr_auto]">
                <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5 transition focus-within:border-[#F97316] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#F97316]/10">
                  <Search size={16} className="shrink-0 text-[#F97316]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Internship title, skill, or company"
                    className="w-full min-w-0 bg-transparent text-[14px] font-medium text-[#18181B] outline-none placeholder:font-normal placeholder:text-[#A1A1AA]"
                  />
                </div>

                <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5 transition focus-within:border-[#F97316] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#F97316]/10">
                  <MapPin size={16} className="shrink-0 text-[#F97316]" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City or location"
                    className="w-full min-w-0 bg-transparent text-[14px] font-medium text-[#18181B] outline-none placeholder:font-normal placeholder:text-[#A1A1AA]"
                  />
                </div>

                <button
                  type="button"
                  className="group flex items-center justify-center gap-2 rounded-xl bg-[#F97316] px-5 py-2.5 text-[14px]  text-white transition-all hover:bg-[#EA580C]"
                >
                  <Search size={15} />
                  Search
                </button>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 px-1 text-[11px]">
                <span className="font-semibold tracking-wide text-[#A1A1AA]">
                  POPULAR
                </span>
                {[
                  "Web Development",
                  "PHP",
                  "UI/UX Design",
                  "Software Engineering",
                ].map((keyword) => (
                  <button
                    key={keyword}
                    type="button"
                    onClick={() => setSearch(keyword)}
                    className="rounded-full px-2.5 py-1 font-medium text-[#71717A] transition hover:bg-[#FFF7ED] hover:text-[#EA580C]"
                  >
                    {keyword}
                  </button>
                ))}
              </div>
            </section>

            <section className="min-w-0">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[17px] font-bold tracking-tight text-[#18181B] sm:text-[18px]">
                    Available internships
                  </h2>
                  <p className="mt-1 text-[12px] text-[#71717A]">
                    Showing{" "}
                    <span className="font-bold text-[#F97316]">
                      {filteredInternships.length}
                    </span>{" "}
                    {filteredInternships.length === 1
                      ? "internship"
                      : "internships"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setMobileFiltersOpen((previous) => !previous)
                    }
                    className="relative flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-[12px] font-semibold text-[#52525B] transition hover:border-[#FED7AA] hover:text-[#EA580C] lg:hidden"
                  >
                    <Filter size={14} />
                    Filters
                    {activeFilterCount > 0 && (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F97316] px-1 text-[10px] text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="hidden text-[11px] text-[#A1A1AA] sm:inline">
                      Sort:
                    </span>
                    <div className="relative">
                      <select
                        value={filters.sortBy}
                        onChange={(e) =>
                          handleSelectChange("sortBy", e.target.value)
                        }
                        className="cursor-pointer appearance-none rounded-xl border border-[#E4E4E7] bg-white py-2.5 pl-3.5 pr-8 text-[12px] font-semibold text-[#18181B] outline-none transition focus:border-[#F97316]"
                      >
                        <option value="Newest">Newest first</option>
                        <option value="Oldest">Oldest first</option>
                      </select>
                      <ChevronDown
                        size={13}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {mobileFiltersOpen && (
                <div className="mb-5 lg:hidden">{filterContent}</div>
              )}

              {activeFilterCount > 0 && (
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  {filterGroups.flatMap((group) =>
                    filters[group.key].map((value) => (
                      <button
                        key={`${group.key}-${value}`}
                        type="button"
                        onClick={() => handleFilterChange(group.key, value)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-3 py-1.5 text-[11px] font-medium text-[#EA580C]"
                      >
                        {value}
                        <X size={11} />
                      </button>
                    )),
                  )}
                  {filters.datePosted !== "Any time" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectChange("datePosted", "Any time")
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-3 py-1.5 text-[11px] font-medium text-[#EA580C]"
                    >
                      {filters.datePosted}
                      <X size={11} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-[11px] font-semibold text-[#71717A] hover:text-[#F97316]"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {filteredInternships.length > 0 ? (
                <div className="grid grid-cols-1 gap-5">
                  {filteredInternships.map((internship) => (
                    <InternshipCard
                      key={internship.id}
                      internship={internship}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-[#E4E4E7] bg-white px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F97316]">
                    <GraduationCap size={25} strokeWidth={1.5} />
                  </div>
                  <h3 className="mt-5 text-[18px] font-semibold text-[#18181B]">
                    No internships found
                  </h3>
                  <p className="mx-auto mt-2 max-w-xs text-[13px] leading-6 text-[#71717A]">
                    We couldn't find internships matching your current search.
                    Try changing your keywords or filters.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setLocation("");
                      clearAllFilters();
                    }}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#18181B] px-5 py-2.5 text-[12px] font-semibold text-white transition hover:bg-[#F97316]"
                  >
                    Clear search and filters
                    <X size={13} />
                  </button>
                </div>
              )}
            </section>
          </div>

          <aside className="hidden min-w-0 lg:sticky lg:top-[100px] lg:block lg:h-[calc(100vh-116px)]">
            <div className="h-full overflow-y-auto overscroll-contain rounded-2xl [scrollbar-width:thin] [scrollbar-color:#D4D4D8_transparent]">
              {filterContent}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
