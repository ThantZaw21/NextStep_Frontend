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
  X,
  Check,
  RotateCcw,
  ChevronDown,
  Filter,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

/* =====================================================
   PAYMENT LOOKUP IDs

   IMPORTANT:
   Make sure these IDs match your actual database
   payment_types and payment_periods lookup tables.
===================================================== */

const PAYMENT_TYPE = {
  PAID: 1,
  NEGOTIABLE: 2,
  UNPAID: 3,
};

const PAYMENT_PERIOD = {
  HOURLY: 1,
  DAILY: 2,
  WEEKLY: 3,
  MONTHLY: 4,
  YEARLY: 5,
  ONE_TIME: 6,
};

/* =====================================================
   PAYMENT DISPLAY HELPER
===================================================== */

function getPaymentDetails(job) {
  if (job.paymentTypeId === PAYMENT_TYPE.NEGOTIABLE) {
    return {
      label: "Salary",
      amount: "Negotiable",
    };
  }

  if (job.paymentTypeId === PAYMENT_TYPE.UNPAID) {
    return {
      label: "Compensation",
      amount: "Unpaid",
    };
  }

  const periodLabels = {
    [PAYMENT_PERIOD.HOURLY]: "Hourly",
    [PAYMENT_PERIOD.DAILY]: "Daily",
    [PAYMENT_PERIOD.WEEKLY]: "Weekly",
    [PAYMENT_PERIOD.MONTHLY]: "Monthly",
    [PAYMENT_PERIOD.YEARLY]: "Yearly",
    [PAYMENT_PERIOD.ONE_TIME]: "One-time payment",
  };

  const period = periodLabels[job.paymentPeriodId] || "Salary";

  if (job.paymentMin == null && job.paymentMax == null) {
    return {
      label: period,
      amount: "Salary not specified",
    };
  }

  const formatAmount = (amount) =>
    `${Number(amount).toLocaleString("en-US")} ${job.currency}`;

  let amount;

  if (
    job.paymentMin != null &&
    job.paymentMax != null &&
    job.paymentMin !== job.paymentMax
  ) {
    amount = `${formatAmount(job.paymentMin)} - ${formatAmount(job.paymentMax)}`;
  } else {
    amount = formatAmount(job.paymentMin ?? job.paymentMax);
  }

  return {
    label: period,
    amount,
  };
}

/* =====================================================
   SAMPLE JOB DATA
   Based on the jobs database table
===================================================== */

const jobs = [
  {
    id: 1,
    companyId: 12,
    company: "Tech Solutions Myanmar",
    logo: "https://cdn.simpleicons.org/google/4285F4",
    createdBy: 5,
    title: "Frontend Developer",
    jobType: "Public Job",
    categoryId: 1,
    category: "Web Development",
    assignedRecruiterId: null,
    description:
      "We are looking for a passionate Frontend Developer to build modern, responsive web applications and deliver excellent user experiences.",
    requirements:
      "Experience with React, JavaScript, HTML, CSS and responsive web development.",
    location: "Yangon",
    employmentTypeId: 1,
    type: "Full-time",
    workTypeId: 2,
    workplace: "Hybrid",
    experienceLevelId: 2,
    experience: "Junior Level",
    vacancies: 2,
    paymentMin: 500000,
    paymentMax: 700000,
    paymentTypeId: PAYMENT_TYPE.PAID,
    paymentPeriodId: PAYMENT_PERIOD.MONTHLY,
    currency: "MMK",
    internshipDuration: null,
    applicationDeadline: "2026-12-30",
    statusId: 1,
    status: "Published",
    createdAt: "2026-11-26T08:30:00",
    updatedAt: "2026-11-26T08:30:00",
    posted: "2 days ago",
    date: 2,
    skills: ["React", "JavaScript", "Tailwind CSS"],
  },
  {
    id: 2,
    companyId: 13,
    company: "Digital Innovation Co.",
    logo: "https://cdn.simpleicons.org/microsoft/5E5E5E",
    createdBy: 6,
    title: "Laravel Backend Developer",
    jobType: "Public Job",
    categoryId: 1,
    category: "Web Development",
    assignedRecruiterId: null,
    description:
      "Join our development team to design and develop scalable backend systems, REST APIs, and database-driven applications.",
    requirements:
      "Knowledge of PHP, Laravel, MySQL, REST APIs and database design.",
    location: "Yangon",
    employmentTypeId: 1,
    type: "Full-time",
    workTypeId: 1,
    workplace: "On-site",
    experienceLevelId: 2,
    experience: "Junior Level",
    vacancies: 1,
    paymentMin: 450000,
    paymentMax: 650000,
    paymentTypeId: PAYMENT_TYPE.PAID,
    paymentPeriodId: PAYMENT_PERIOD.MONTHLY,
    currency: "MMK",
    internshipDuration: null,
    applicationDeadline: "2026-12-28",
    statusId: 1,
    status: "Published",
    createdAt: "2026-11-25T08:30:00",
    updatedAt: "2026-11-25T08:30:00",
    posted: "3 days ago",
    date: 3,
    skills: ["PHP", "Laravel", "MySQL"],
  },
  {
    id: 3,
    companyId: 14,
    company: "Creative Web Studio",
    logo: "https://cdn.simpleicons.org/figma/F24E1E",
    createdBy: 7,
    title: "Junior Web Developer",
    jobType: "Public Job",
    categoryId: 1,
    category: "Web Development",
    assignedRecruiterId: null,
    description:
      "An opportunity for a motivated junior developer to work on real-world websites and collaborate with an experienced development team.",
    requirements:
      "Basic knowledge of HTML, CSS, JavaScript and web development fundamentals.",
    location: "Mandalay",
    employmentTypeId: 1,
    type: "Full-time",
    workTypeId: 3,
    workplace: "Remote",
    experienceLevelId: 1,
    experience: "Entry Level",
    vacancies: 3,
    paymentMin: null,
    paymentMax: null,
    paymentTypeId: PAYMENT_TYPE.NEGOTIABLE,
    paymentPeriodId: null,
    currency: "MMK",
    internshipDuration: null,
    applicationDeadline: "2027-01-05",
    statusId: 1,
    status: "Published",
    createdAt: "2026-11-23T08:30:00",
    updatedAt: "2026-11-23T08:30:00",
    posted: "5 days ago",
    date: 5,
    skills: ["HTML", "CSS", "JavaScript"],
  },
  {
    id: 4,
    companyId: 15,
    company: "Myanmar Digital Group",
    logo: "https://cdn.simpleicons.org/github/181717",
    createdBy: 8,
    title: "Software Developer Intern",
    jobType: "Public Job",
    categoryId: 1,
    category: "Web Development",
    assignedRecruiterId: null,
    description:
      "Learn and contribute to real software projects while working alongside developers in a collaborative environment.",
    requirements:
      "Basic PHP, MySQL and Git knowledge. Willingness to learn and collaborate.",
    location: "Yangon",
    employmentTypeId: 3,
    type: "Internship",
    workTypeId: 1,
    workplace: "On-site",
    experienceLevelId: 1,
    experience: "Entry Level",
    vacancies: 2,
    paymentMin: 300000,
    paymentMax: 300000,
    paymentTypeId: PAYMENT_TYPE.PAID,
    paymentPeriodId: PAYMENT_PERIOD.WEEKLY,
    currency: "MMK",
    internshipDuration: "3 months",
    applicationDeadline: "2026-12-25",
    statusId: 1,
    status: "Published",
    createdAt: "2026-11-21T08:30:00",
    updatedAt: "2026-11-21T08:30:00",
    posted: "1 week ago",
    date: 7,
    skills: ["PHP", "MySQL", "Git"],
  },
];

/* =====================================================
   FILTER CONFIGURATION
===================================================== */

const initialFilters = {
  jobType: [],
  experience: [],
  workplace: [],
  datePosted: "Any time",
  sortBy: "Newest",
};

const filterGroups = [
  {
    key: "jobType",
    title: "Job Type",
    options: ["Full-time", "Part-time", "Internship", "Contract"],
  },
  {
    key: "experience",
    title: "Experience Level",
    options: ["Entry Level", "Junior Level", "Mid Level", "Senior Level"],
  },
  {
    key: "workplace",
    title: "Workplace",
    options: ["On-site", "Hybrid", "Remote"],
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
   SIDEBAR FILTER GROUP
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
                  className={`text-[14px] transition ${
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
   JOB CARD
===================================================== */

function JobCard({ job }) {
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();
  const payment = getPaymentDetails(job);

  return (
    <article className="group rounded-2xl border border-[#E4E4E7] bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FED7AA] hover:shadow-[0_12px_35px_rgba(24,24,27,0.055)] sm:p-6">
      <div className="flex items-start gap-4">
        <CompanyLogo company={job.company} logo={job.logo} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[14px] font-medium text-[#71717A]">
              {job.company}
            </p>

            {job.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-1 text-[10px] font-bold text-[#EA580C]">
                <Sparkles size={10} />
                Featured
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-[18px] font-bold leading-snug tracking-tight text-[#18181B] transition-colors group-hover:text-[#EA580C] sm:text-[18px]">
            {job.title}
          </h3>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-[#71717A]">
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-[#F97316]" />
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
          onClick={() => setSaved((previous) => !previous)}
          aria-label={saved ? "Unsave job" : "Save job"}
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

      <p className="mt-5 text-[14px] leading-6 text-[#71717A]">
        {job.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {job.skills.map((skill) => (
          <span
            key={skill}
            className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-[11px] font-medium text-[#52525B]"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[#F1F1F2] pt-5">
        <div>
          <p className="text-[11px] font-medium text-[#A1A1AA]">
            {payment.label}
          </p>

          <p className="mt-1 text-[15px] font-bold tracking-tight text-[#18181B]">
            {payment.amount}
          </p>

          <p className="mt-1.5 text-[11px] text-[#A1A1AA]">
            Posted {job.posted}
          </p>
        </div>

        <button
          type="button"
          className="group/button inline-flex items-center gap-2 rounded-full bg-[#18181B] py-2 pl-5 pr-2 text-[12px] font-semibold text-white transition-all duration-300 hover:bg-[#F97316]"
          onClick={() =>
            navigate(`/jobs/${job.id}`, {
              state: { job },
            })
          }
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
   MAIN FIND JOBS PAGE
===================================================== */

export default function FindJobs() {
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
    filters.jobType.length +
    filters.experience.length +
    filters.workplace.length +
    (filters.datePosted !== "Any time" ? 1 : 0);

  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    const keyword = search.trim().toLowerCase();
    const city = location.trim().toLowerCase();

    if (keyword) {
      result = result.filter((job) =>
        [job.title, job.company, job.description, ...job.skills]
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
      result = result.filter((job) => filters.jobType.includes(job.type));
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

          <h2 className="text-[18px] font-bold text-[#18181B]">Filters</h2>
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

      <FilterSection
        title="Job Type"
        options={filterGroups[0].options}
        selected={filters.jobType}
        onToggle={(value) => handleFilterChange("jobType", value)}
      />

      <FilterSection
        title="Experience Level"
        options={filterGroups[1].options}
        selected={filters.experience}
        onToggle={(value) => handleFilterChange("experience", value)}
      />

      <FilterSection
        title="Workplace"
        options={filterGroups[2].options}
        selected={filters.workplace}
        onToggle={(value) => handleFilterChange("workplace", value)}
      />

      <div className="border-b border-[#F1F1F2] py-5">
        <label
          htmlFor="datePosted"
          className="mb-3 block text-[15px] font-bold text-[#18181B]"
        >
          Date Posted
        </label>

        <div className="relative">
          <select
            id="datePosted"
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
            <section className="relative mb-8 grid min-h-[260px] overflow-hidden rounded-3xl bg-[#18181B] md:grid-cols-[1.1fr_0.9fr]">
              <div className="relative z-10 flex flex-col justify-center px-7 py-9 sm:px-10 lg:px-12">
                <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-white sm:text-[40px]">
                  Find your next
                  <br />
                  <span className="text-[#F97316]">opportunity.</span>
                </h1>

                <p className="mt-4 max-w-lg text-[13px] leading-6 text-zinc-300 sm:text-[14px]">
                  Explore exciting job opportunities, connect with great
                  companies, showcase your skills, and take the next step in
                  your career.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-medium text-white">
                    <span className="mr-2 text-[#FB923C]">✦</span>
                    Find your ideal job
                  </span>

                  <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-medium text-white">
                    <span className="mr-2 text-[#FB923C]">✦</span>
                    Grow your career
                  </span>
                </div>
              </div>

              <div className="relative min-h-[220px] md:min-h-full">
                <img
                  src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85"
                  alt="Professionals collaborating in a modern workplace"
                  className="absolute inset-0 h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-r from-[#18181B] via-[#18181B]/30 to-transparent" />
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
                    placeholder="Job title, keyword, or company"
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
                  className="group flex items-center justify-center gap-2 rounded-xl bg-[#F97316] px-5 py-2.5 text-[14px] text-white transition-all hover:bg-[#EA580C]"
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
                  "Frontend Developer",
                  "PHP Developer",
                  "UI/UX Designer",
                  "Software Developer",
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
                    Available opportunities
                  </h2>

                  <p className="mt-1 text-[12px] text-[#71717A]">
                    Showing{" "}
                    <span className="font-bold text-[#F97316]">
                      {filteredJobs.length}
                    </span>{" "}
                    {filteredJobs.length === 1 ? "job" : "jobs"}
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
                        <option value="Relevance">Relevance</option>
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

              {filteredJobs.length > 0 ? (
                <div className="grid grid-cols-1 gap-5">
                  {filteredJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-[#E4E4E7] bg-white px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F97316]">
                    <Search size={24} strokeWidth={1.5} />
                  </div>

                  <h3 className="mt-5 text-[18px] font-semibold text-[#18181B]">
                    No jobs found
                  </h3>

                  <p className="mx-auto mt-2 max-w-xs text-[13px] leading-6 text-[#71717A]">
                    We couldn't find opportunities matching your current search.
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
