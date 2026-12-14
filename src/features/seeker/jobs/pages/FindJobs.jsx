import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axiosClient from "../../../../services/axios";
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
  LoaderCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

/* =====================================================
   PAYMENT DISPLAY HELPER
===================================================== */

function getPaymentDetails(job) {
  const salary = job.salary;

  if (!salary) {
    return {
      label: "Salary",
      amount: "Not specified",
    };
  }

  if (salary.type === "Negotiable") {
    return { label: "Salary", amount: "Negotiable" };
  }

  if (salary.type === "Unpaid") {
    return { label: "Compensation", amount: "Unpaid" };
  }

  if (salary.minimum == null && salary.maximum == null) {
    return {
      label: salary.period || "Salary",
      amount: "Salary not specified",
    };
  }

  const formatAmount = (amount) =>
    `${Number(amount).toLocaleString("en-US")} ${salary.currency || ""}`;

  let amount;

  if (
    salary.minimum != null &&
    salary.maximum != null &&
    Number(salary.minimum) !== Number(salary.maximum)
  ) {
    amount = `${formatAmount(salary.minimum)} - ${formatAmount(salary.maximum)}`;
  } else {
    amount = formatAmount(salary.minimum ?? salary.maximum);
  }

  return {
    label: salary.period || "Salary",
    amount,
  };
}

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
    description: "Choose your employment type",
    options: ["Full-time", "Part-time", "Contract"],
  },
  {
    key: "experience",
    title: "Experience Level",
    description: "Select your experience",
    options: ["Entry Level", "Junior Level", "Mid Level", "Senior Level"],
  },
  {
    key: "workplace",
    title: "Workplace",
    description: "Choose your work arrangement",
    options: ["On-site", "Hybrid", "Remote"],
  },
];

const normalizeFilterValue = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const matchesAnyLabel = (value, selectedValues) => {
  const normalizedValue = normalizeFilterValue(value);

  return selectedValues.some(
    (selected) => normalizeFilterValue(selected) === normalizedValue,
  );
};

const isRegularJob = (job) => {
  const type = normalizeFilterValue(job.job_type || job.jobType || job.type);
  return type === "job";
};

/* =====================================================
   COMPANY LOGO
===================================================== */

function CompanyLogo({ company, logo }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA]">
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

function FilterSection({ title, description, options, selected, onToggle }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <section className="border-b border-[#E8E8EA] py-6 last:border-0">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-bold tracking-tight text-[#18181B]">
            {title}
          </h3>

          {description && (
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#888891]">
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E8E8EA] text-[#71717A] transition hover:border-[#F97316] hover:text-[#F97316]"
        >
          <ChevronDown
            size={17}
            className={`transition-transform duration-300 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {/* Options */}
      <div
        className={`grid transition-all duration-300 ease-in-out ${
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="mt-5 space-y-1">
            {options.map((option, index) => {
              const checked = selected.includes(option);

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onToggle(option)}
                  aria-pressed={checked}
                  className={`group flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-all duration-200 ${
                    checked ? "bg-[#FFF4EB]" : "hover:bg-[#F7F7F8]"
                  }`}
                >
                  {/* Selection marker */}
                  <span
                    className={`flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-md border transition-all duration-200 ${
                      checked
                        ? "border-[#F97316] bg-[#F97316] text-white"
                        : "border-[#D4D4D8] bg-white group-hover:border-[#F97316]"
                    }`}
                  >
                    {checked && <Check size={13} strokeWidth={3} />}
                  </span>

                  {/* Option name */}
                  <span
                    className={`flex-1 text-[14px] transition-colors ${
                      checked
                        ? "font-semibold text-[#C2410C]"
                        : "font-medium text-[#3F3F46] group-hover:text-[#18181B]"
                    }`}
                  >
                    {option}
                  </span>

                  {/* Selected indicator */}
                  {checked && (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                      Selected
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Collapsed selection summary */}
      {!expanded && selected.length > 0 && (
        <p className="mt-3 text-[13px] font-medium text-[#EA580C]">
          {selected.length} filter{selected.length > 1 ? "s" : ""} selected
        </p>
      )}
    </section>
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
            <p className="text-[13px] font-medium text-[#71717A]">
              {job.company}
            </p>

            {job.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-1 text-[10px] font-bold text-[#EA580C]">
                <Sparkles size={10} />
                Featured
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-[18px] font-bold leading-snug tracking-tight text-[#18181B] transition-colors group-hover:text-[#EA580C]">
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
      </div>

      <p className="mt-5 text-[14px] leading-6 text-[#71717A]">
        {job.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {(job.skills || []).map((skill) => (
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
   LOADING SKELETON
===================================================== */

function JobSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-[#E4E4E7] bg-white p-6">
      <div className="flex items-start gap-4">
        <div className="h-14 w-14 shrink-0 rounded-2xl bg-[#F1F1F2]" />

        <div className="flex-1 space-y-3 pt-1">
          <div className="h-3 w-32 rounded bg-[#F1F1F2]" />
          <div className="h-5 w-48 max-w-full rounded bg-[#F1F1F2]" />
          <div className="h-3 w-56 max-w-full rounded bg-[#F1F1F2]" />
        </div>
      </div>

      <div className="mt-6 space-y-2">
        <div className="h-3 w-full rounded bg-[#F1F1F2]" />
        <div className="h-3 w-4/5 rounded bg-[#F1F1F2]" />
      </div>

      <div className="mt-6 flex justify-between border-t border-[#F1F1F2] pt-5">
        <div className="space-y-2">
          <div className="h-3 w-16 rounded bg-[#F1F1F2]" />
          <div className="h-4 w-36 rounded bg-[#F1F1F2]" />
        </div>

        <div className="h-9 w-28 rounded-full bg-[#F1F1F2]" />
      </div>
    </div>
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

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const [currentTime, setCurrentTime] = useState(() => Date.now());

  // Prevent subsequent searches from replacing the existing job list.
  const hasLoaded = useRef(false);

  /* =====================================================
     FETCH JOBS
  ===================================================== */

  const fetchJobs = useCallback(async () => {
    try {
      if (!hasLoaded.current) {
        setLoading(true);
      } else {
        setSearching(true);
      }

      setError("");

      const params = { page: 1 };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (location.trim()) {
        params.location = location.trim();
      }

      const firstResponse = await axiosClient.get("/v1/jobs", {
        params,
      });

      const jobsData = Array.isArray(firstResponse.data)
        ? [...firstResponse.data]
        : [...(firstResponse.data.data || [])];

      const lastPage = Number(firstResponse.data.meta?.last_page || 1);

      for (let page = 2; page <= lastPage; page += 1) {
        const response = await axiosClient.get("/v1/jobs", {
          params: { ...params, page },
        });

        jobsData.push(...(response.data.data || []));
      }

      const jobData = jobsData.filter(isRegularJob).map((job) => ({
        ...job,
        companyId: job.company?.id,
        company: job.company?.name || "Unknown Company",
        logo: job.company?.logo_url || null,
        type:
          job.employment_type ||
          (normalizeFilterValue(job.job_type) !== "job"
            ? job.job_type
            : null) ||
          "Not specified",
        workplace: job.work_type || "Not specified",
        experience: job.experience_level || "Not specified",
        skills: [],
        posted: job.created_at
          ? new Date(job.created_at).toLocaleDateString()
          : "Recently",
        featured: false,
      }));

      setCurrentTime(Date.now());
      setJobs(jobData);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);

      setError(
        err.response?.data?.message || "Unable to load jobs. Please try again.",
      );
    } finally {
      hasLoaded.current = true;
      setLoading(false);
      setSearching(false);
    }
  }, [search, location]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchJobs();
    }, 350);

    return () => window.clearTimeout(timer);
  }, [fetchJobs]);

  /* =====================================================
     FILTER HANDLERS
  ===================================================== */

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

  /* =====================================================
     CLIENT-SIDE FILTERING AND SORTING
  ===================================================== */

  const filteredJobs = useMemo(() => {
    let result = jobs.filter((job) => {
      const jobTypes = [job.employment_type, job.job_type];

      const matchesJobType =
        filters.jobType.length === 0 ||
        filters.jobType.some((selected) =>
          jobTypes.some((type) => matchesAnyLabel(type, [selected])),
        );

      const matchesExperience =
        filters.experience.length === 0 ||
        matchesAnyLabel(job.experience_level, filters.experience);

      const matchesWorkplace =
        filters.workplace.length === 0 ||
        matchesAnyLabel(job.work_type, filters.workplace);

      const postedAt = job.created_at ? new Date(job.created_at) : null;

      const daysByFilter = {
        "24 hours": 1,
        "7 days": 7,
        "30 days": 30,
      };

      const maxAgeInDays = daysByFilter[filters.datePosted];

      const matchesDate =
        !maxAgeInDays ||
        (postedAt &&
          !Number.isNaN(postedAt.getTime()) &&
          postedAt >= currentTime - maxAgeInDays * 24 * 60 * 60 * 1000);

      return (
        matchesJobType && matchesExperience && matchesWorkplace && matchesDate
      );
    });

    if (filters.sortBy === "Oldest") {
      result.sort(
        (first, second) =>
          new Date(first.created_at || 0) - new Date(second.created_at || 0),
      );
    } else if (filters.sortBy === "Relevance" && search.trim()) {
      const term = normalizeFilterValue(search);

      const getRelevance = (job) => {
        const title = normalizeFilterValue(job.title);
        const company = normalizeFilterValue(job.company);
        const description = normalizeFilterValue(job.description);

        return (
          (title.includes(term) ? 3 : 0) +
          (company.includes(term) ? 2 : 0) +
          (description.includes(term) ? 1 : 0)
        );
      };

      result.sort(
        (first, second) =>
          getRelevance(second) - getRelevance(first) ||
          new Date(second.created_at || 0) - new Date(first.created_at || 0),
      );
    } else {
      result.sort(
        (first, second) =>
          new Date(second.created_at || 0) - new Date(first.created_at || 0),
      );
    }

    return result;
  }, [
    jobs,
    currentTime,
    search,
    filters.jobType,
    filters.experience,
    filters.workplace,
    filters.datePosted,
    filters.sortBy,
  ]);

  /* =====================================================
     SIDEBAR CONTENT
  ===================================================== */

  const filterContent = (
    <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_4px_24px_rgba(24,24,27,0.035)]">
      {/* Filter Header */}
      <div className="sticky top-0 z-10 border-b border-[#F1F1F2] bg-white px-5 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF7ED] text-[#F97316]">
              <SlidersHorizontal size={17} />
            </div>

            <div>
              <h2 className="text-[15px] font-bold tracking-tight text-[#18181B]">
                Filters
              </h2>

              <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                Refine your opportunities
              </p>
            </div>
          </div>

          {activeFilterCount > 0 && (
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#FFF0E5] px-2 text-[11px] font-bold text-[#EA580C]">
              {activeFilterCount}
            </span>
          )}
        </div>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] py-2.5 text-[12px] font-semibold text-[#EA580C] transition hover:bg-[#FFEDD5]"
          >
            <RotateCcw size={13} />
            Clear all filters
          </button>
        )}
      </div>

      {/* Filter Groups */}
      <div className="px-5">
        {filterGroups.map((group) => (
          <FilterSection
            key={group.key}
            title={group.title}
            description={group.description}
            options={group.options}
            selected={filters[group.key]}
            onToggle={(value) => handleFilterChange(group.key, value)}
          />
        ))}

        {/* Date Posted */}
        <div className="border-b border-[#F1F1F2] py-5">
          <div className="mb-3">
            <h3 className="text-[13px] font-bold text-[#18181B]">
              Date Posted
            </h3>

            <p className="mt-1 text-[11px] text-[#A1A1AA]">
              How recently was it published?
            </p>
          </div>

          <div className="relative">
            <select
              value={filters.datePosted}
              onChange={(e) => handleSelectChange("datePosted", e.target.value)}
              className="w-full cursor-pointer appearance-none rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-3 pr-9 text-[12px] font-medium text-[#52525B] outline-none transition hover:border-[#D4D4D8] focus:border-[#F97316] focus:bg-white focus:ring-2 focus:ring-[#F97316]/10"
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

        {/* Bottom Reset */}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="my-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-[12px] font-semibold text-[#71717A] transition hover:bg-[#FAFAFA] hover:text-[#EA580C]"
          >
            <RotateCcw size={13} />
            Reset filters
          </button>
        )}
      </div>
    </div>
  );

  /* =====================================================
     PAGE UI
  ===================================================== */

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAFAFA] font-sans text-[#18181B]">
      <main className="mx-auto w-full max-w-7xl px-5 pb-20 pt-28 sm:px-7 lg:px-1">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-7">
          {/* MAIN CONTENT */}
          <div className="min-w-0">
            {/* HERO */}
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

            {/* SEARCH BAR */}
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
                  onClick={fetchJobs}
                  disabled={searching}
                  className="group flex min-w-[110px] items-center justify-center gap-2 rounded-xl bg-[#F97316] px-5 py-2.5 text-[14px] font-semibold text-white transition-all hover:bg-[#EA580C] disabled:cursor-wait disabled:opacity-80"
                >
                  {searching ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Searching
                    </>
                  ) : (
                    <>
                      <Search size={15} />
                      Search
                    </>
                  )}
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

            {/* JOB RESULTS */}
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

              {/* MOBILE FILTERS */}
              {mobileFiltersOpen && (
                <div className="mb-5 lg:hidden">{filterContent}</div>
              )}

              {/* ACTIVE FILTER CHIPS */}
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

              {/* RESULTS CONTAINER: RESERVED SPACE */}
              <div className="min-h-[560px]">
                {/* INITIAL LOADING */}
                {loading ? (
                  <div className="space-y-5">
                    <JobSkeleton />
                    <JobSkeleton />
                  </div>
                ) : error && jobs.length === 0 ? (
                  <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-red-200 bg-white px-6 text-center">
                    <p className="text-sm text-red-600">{error}</p>

                    <button
                      type="button"
                      onClick={fetchJobs}
                      className="mt-4 rounded-lg bg-[#18181B] px-4 py-2 text-sm text-white transition hover:bg-[#F97316]"
                    >
                      Try again
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* SEARCH STATUS */}
                    {searching && (
                      <div className="flex items-center gap-2 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-4 py-3 text-[12px] font-medium text-[#EA580C]">
                        <LoaderCircle size={14} className="animate-spin" />
                        Updating opportunities...
                      </div>
                    )}

                    {/* ERROR NOTICE WITHOUT HIDING EXISTING RESULTS */}
                    {error && jobs.length > 0 && (
                      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12px] text-red-600">
                        {error}
                      </div>
                    )}

                    {filteredJobs.length > 0 ? (
                      <div className="grid grid-cols-1 gap-5">
                        {filteredJobs.map((job) => (
                          <JobCard key={job.id} job={job} />
                        ))}
                      </div>
                    ) : (
                      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-[#E4E4E7] bg-white px-6 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F97316]">
                          <Search size={24} strokeWidth={1.5} />
                        </div>

                        <h3 className="mt-5 text-[18px] font-semibold text-[#18181B]">
                          No jobs found
                        </h3>

                        <p className="mx-auto mt-2 max-w-xs text-[13px] leading-6 text-[#71717A]">
                          We couldn't find opportunities matching your current
                          search. Try changing your keywords or filters.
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
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* DESKTOP FILTER SIDEBAR */}
          <aside className="hidden min-w-0 lg:sticky lg:top-[100px] lg:block">
            <div className="max-h-[calc(100vh-120px)] overflow-y-auto overscroll-contain rounded-2xl [scrollbar-width:thin] [scrollbar-color:#D4D4D8_transparent]">
              {filterContent}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
