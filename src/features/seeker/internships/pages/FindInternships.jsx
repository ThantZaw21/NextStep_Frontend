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
  GraduationCap,
  Sparkles,
  X,
  Check,
  RotateCcw,
  ChevronDown,
  Filter,
  LoaderCircle,
  CalendarDays,
  Wallet,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

/* =====================================================
   HELPERS
===================================================== */

const normalizeFilterValue = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const getLabel = (value) => {
  if (value == null) return "";

  if (Array.isArray(value)) {
    return value.map(getLabel).filter(Boolean).join(" ");
  }

  if (typeof value === "object") {
    return (
      value.name ||
      value.title ||
      value.label ||
      value.value ||
      ""
    ).toString();
  }

  return String(value).trim();
};

const matchesAnyLabel = (value, selectedValues) => {
  const normalizedValue = normalizeFilterValue(getLabel(value));

  return selectedValues.some(
    (selected) => normalizeFilterValue(selected) === normalizedValue,
  );
};

const durationInMonths = (value) => {
  const normalized = normalizeFilterValue(getLabel(value));

  const match = normalized.match(/\b(\d+(?:\.\d+)?)\s*(?:months?|mos?)\b/);

  if (match) return Number(match[1]);

  const numberOnly = normalized.match(/^\d+(?:\.\d+)?$/);

  return numberOnly ? Number(numberOnly[0]) : null;
};

const matchesDuration = (value, selectedValues) => {
  const months = durationInMonths(value);

  return selectedValues.some((selected) => {
    const selectedMonths = durationInMonths(selected);
    return selectedMonths != null && selectedMonths === months;
  });
};

const matchesEducation = (value, selectedValues) => {
  const normalized = normalizeFilterValue(getLabel(value));

  if (!normalized) return false;

  return selectedValues.some((selected) => {
    const option = normalizeFilterValue(selected);

    switch (option) {
      case "undergraduate":
        return (
          normalized.includes("undergraduate") ||
          normalized.includes("undergrad") ||
          normalized.includes("bachelor")
        );

      case "final year student":
        return (
          normalized.includes("final year") || normalized.includes("finalyear")
        );

      case "fresh graduated":
        return (
          normalized.includes("fresh graduate") ||
          normalized.includes("fresh graduated") ||
          normalized.includes("recent graduate") ||
          normalized.includes("recent graduated")
        );

      default:
        return normalized.includes(option);
    }
  });
};

const isInternship = (job) => {
  const type = normalizeFilterValue(
    getLabel(job.job_type) || getLabel(job.jobType) || getLabel(job.type),
  );

  return type.includes("intern");
};

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const getPostedLabel = (date) => {
  if (!date) return "Recently posted";

  const postedDate = new Date(date);

  if (Number.isNaN(postedDate.getTime())) {
    return "Recently posted";
  }

  const days = Math.floor(
    (Date.now() - postedDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;

  return postedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

/* =====================================================
   STIPEND DISPLAY
===================================================== */

function getPaymentDetails(internship) {
  const salary = internship.salary;

  if (salary) {
    if (salary.type === "Negotiable") {
      return {
        label: "Stipend",
        amount: "Negotiable",
      };
    }

    if (salary.type === "Unpaid") {
      return {
        label: "Compensation",
        amount: "Unpaid",
      };
    }

    if (salary.minimum == null && salary.maximum == null) {
      return {
        label: salary.period || "Stipend",
        amount: "Not specified",
      };
    }

    const formatAmount = (amount) =>
      `${Number(amount).toLocaleString("en-US")} ${salary.currency || ""}`.trim();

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
      label: salary.period || "Stipend",
      amount,
    };
  }

  // Fallback for APIs returning payment fields directly.
  if (internship.payment_type === "Unpaid") {
    return {
      label: "Compensation",
      amount: "Unpaid",
    };
  }

  if (internship.payment_type === "Negotiable") {
    return {
      label: "Stipend",
      amount: "Negotiable",
    };
  }

  const minimum = internship.payment_min;
  const maximum = internship.payment_max;

  if (minimum == null && maximum == null) {
    return {
      label: "Stipend",
      amount: "Not specified",
    };
  }

  const currency = internship.currency || "MMK";
  const period = internship.payment_period || "Stipend";

  const formatAmount = (amount) =>
    `${Number(amount).toLocaleString("en-US")} ${currency}`;

  let amount;

  if (
    minimum != null &&
    maximum != null &&
    Number(minimum) !== Number(maximum)
  ) {
    amount = `${formatAmount(minimum)} - ${formatAmount(maximum)}`;
  } else {
    amount = formatAmount(minimum ?? maximum);
  }

  return {
    label: period,
    amount,
  };
}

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
    description: "Explore your preferred field",
    options: [
      "Mobile Development",
      "Web Development",
      "Data Science",
      "Cybersecurity",
    ],
  },
  {
    key: "workplace",
    title: "Workplace",
    description: "Choose your work arrangement",
    options: ["On-site", "Hybrid", "Remote"],
  },
  {
    key: "duration",
    title: "Duration",
    description: "How long can you commit?",
    options: ["3 Months", "4 Months", "6 Months"],
  },
  {
    key: "education",
    title: "Education Level",
    description: "Find suitable opportunities",
    options: ["Undergraduate", "Final Year Student", "Fresh Graduated"],
  },
];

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
   FILTER SECTION
===================================================== */

function FilterSection({ title, description, options, selected, onToggle }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <section className="border-b border-[#E8E8EA] py-6 last:border-0">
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
          onClick={() => setExpanded((previous) => !previous)}
          aria-label={`Toggle ${title}`}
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

      <div
        className={`grid transition-all duration-300 ease-in-out ${
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="mt-5 space-y-1">
            {options.map((option) => {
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
                  <span
                    className={`flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-md border transition-all duration-200 ${
                      checked
                        ? "border-[#F97316] bg-[#F97316] text-white"
                        : "border-[#D4D4D8] bg-white group-hover:border-[#F97316]"
                    }`}
                  >
                    {checked && <Check size={13} strokeWidth={3} />}
                  </span>

                  <span
                    className={`flex-1 text-[14px] transition-colors ${
                      checked
                        ? "font-semibold text-[#C2410C]"
                        : "font-medium text-[#3F3F46] group-hover:text-[#18181B]"
                    }`}
                  >
                    {option}
                  </span>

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

      {!expanded && selected.length > 0 && (
        <p className="mt-3 text-[13px] font-medium text-[#EA580C]">
          {selected.length} filter
          {selected.length > 1 ? "s" : ""} selected
        </p>
      )}
    </section>
  );
}

/* =====================================================
   INTERNSHIP CARD
===================================================== */

function InternshipCard({ internship }) {
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();

  const payment = getPaymentDetails(internship);

  const skills = Array.isArray(internship.skills)
    ? internship.skills.map((skill) => getLabel(skill)).filter(Boolean)
    : [];

  return (
    <article className="group rounded-2xl border border-[#E4E4E7] bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FED7AA] hover:shadow-[0_12px_35px_rgba(24,24,27,0.055)] sm:p-6">
      {/* HEADER */}

      <div className="flex items-start gap-4">
        <CompanyLogo company={internship.company} logo={internship.logo} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] font-medium text-[#71717A]">
              {internship.company}
            </p>

            {internship.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-1 text-[10px] font-bold text-[#EA580C]">
                <Sparkles size={10} />
                Featured
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-[18px] font-bold leading-snug tracking-tight text-[#18181B] transition-colors group-hover:text-[#EA580C]">
            {internship.title}
          </h3>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-[#71717A]">
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-[#F97316]" />
              {internship.location || "Location not specified"}
            </span>

            <span className="flex items-center gap-1.5">
              <Clock3 size={13} />
              {internship.workplace || "Not specified"}
            </span>

            <span className="flex items-center gap-1.5">
              <CalendarDays size={13} />
              {internship.duration || "Duration not specified"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSaved((previous) => !previous)}
          aria-label={saved ? "Unsave internship" : "Save internship"}
          aria-pressed={saved}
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

      {/* DESCRIPTION */}

      <p className="mt-5 line-clamp-2 text-[14px] leading-6 text-[#71717A]">
        {internship.description ||
          internship.requirements ||
          "No description available."}
      </p>

      {/* SKILLS */}

      {skills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-[11px] font-medium text-[#52525B]"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* FOOTER */}

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[#F1F1F2] pt-5">
        <div>
          <p className="text-[11px] font-medium text-[#A1A1AA]">
            {payment.label}
          </p>

          <p className="mt-1 flex items-center gap-1.5 text-[15px] font-bold tracking-tight text-[#18181B]">
            <Wallet size={14} className="text-[#F97316]" />
            {payment.amount}
          </p>

          <p className="mt-1.5 text-[11px] text-[#A1A1AA]">
            Apply before {formatDate(internship.application_deadline)}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate(`/jobs/${internship.id}`, {
              state: { job: internship },
            })
          }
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
   LOADING SKELETON
===================================================== */

function InternshipSkeleton() {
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
   MAIN FIND INTERNSHIPS PAGE
===================================================== */

export default function FindInternships() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const [currentTime, setCurrentTime] = useState(() => Date.now());

  const hasLoaded = useRef(false);

  /* =====================================================
     FETCH INTERNSHIPS
  ===================================================== */

  const fetchInternships = useCallback(async () => {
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

      const firstData = firstResponse.data;

      const internshipsData = Array.isArray(firstData)
        ? [...firstData]
        : [...(firstData.data || [])];

      const lastPage = Number(firstData.meta?.last_page || 1);

      for (let page = 2; page <= lastPage; page += 1) {
        const response = await axiosClient.get("/v1/jobs", {
          params: { ...params, page },
        });

        const pageData = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];

        internshipsData.push(...pageData);
      }

      // Keep only records identified as internships.
      const internshipData = internshipsData
        .filter(isInternship)
        .map((internship) => ({
          ...internship,

          companyId: internship.company?.id,

          company: internship.company?.name || "Unknown Company",

          logo:
            internship.company?.logo || internship.company?.logo_url || null,

          workplace: getLabel(internship.work_type) || "Not specified",

          duration:
            getLabel(internship.internship_duration) ||
            getLabel(internship.duration) ||
            getLabel(internship.internship_duration_months) ||
            getLabel(internship.duration_months) ||
            "Not specified",

          category:
            getLabel(internship.category) ||
            getLabel(internship.job_category) ||
            "Uncategorized",

          education:
            getLabel(internship.student_eligibility) ||
            getLabel(internship.education_level) ||
            getLabel(internship.eligibility) ||
            getLabel(internship.qualification) ||
            getLabel(internship.qualifications) ||
            "",

          skills: Array.isArray(internship.skills) ? internship.skills : [],

          posted: getPostedLabel(internship.created_at),

          featured: Boolean(internship.featured),
        }));

      setCurrentTime(Date.now());
      setInternships(internshipData);
    } catch (err) {
      console.error("Failed to fetch internships:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load internships. Please try again.",
      );
    } finally {
      hasLoaded.current = true;
      setLoading(false);
      setSearching(false);
    }
  }, [search, location]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchInternships();
    }, 350);

    return () => window.clearTimeout(timer);
  }, [fetchInternships]);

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
    filters.category.length +
    filters.workplace.length +
    filters.duration.length +
    filters.education.length +
    (filters.datePosted !== "Any time" ? 1 : 0);

  /* =====================================================
     CLIENT-SIDE FILTERING AND SORTING
  ===================================================== */

  const filteredInternships = useMemo(() => {
    let result = internships.filter((internship) => {
      const matchesCategory =
        filters.category.length === 0 ||
        matchesAnyLabel(internship.category, filters.category);

      const matchesWorkplace =
        filters.workplace.length === 0 ||
        matchesAnyLabel(internship.work_type, filters.workplace);

      const durationMatches =
        filters.duration.length === 0 ||
        matchesDuration(internship.duration, filters.duration);

      const educationMatches =
        filters.education.length === 0 ||
        matchesEducation(internship.education, filters.education);

      const postedAt = internship.created_at
        ? new Date(internship.created_at)
        : null;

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
        matchesCategory &&
        matchesWorkplace &&
        durationMatches &&
        educationMatches &&
        matchesDate
      );
    });

    if (filters.sortBy === "Oldest") {
      result.sort(
        (first, second) =>
          new Date(first.created_at || 0) - new Date(second.created_at || 0),
      );
    } else {
      result.sort(
        (first, second) =>
          new Date(second.created_at || 0) - new Date(first.created_at || 0),
      );
    }

    return result;
  }, [
    internships,
    currentTime,
    filters.category,
    filters.workplace,
    filters.duration,
    filters.education,
    filters.datePosted,
    filters.sortBy,
  ]);

  /* =====================================================
     FILTER SIDEBAR
  ===================================================== */

  const filterContent = (
    <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_4px_24px_rgba(24,24,27,0.035)]">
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

        {/* DATE POSTED */}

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
              onChange={(event) =>
                handleSelectChange("datePosted", event.target.value)
              }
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
                <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FB923C]">
                  <GraduationCap size={15} />
                  Internship opportunities
                </div>

                <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-[40px]">
                  Start your journey.
                  <br />
                  <span className="text-[#F97316]">Build your future.</span>
                </h1>

                <p className="mt-4 max-w-lg text-[13px] leading-6 text-zinc-300 sm:text-[14px]">
                  Discover meaningful internships, gain practical experience,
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

              <div className="relative min-h-[220px] md:min-h-full">
                <img
                  src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85"
                  alt="Professionals collaborating in a workplace"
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
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Internship title, skill, or company"
                    className="w-full min-w-0 bg-transparent text-[14px] font-medium text-[#18181B] outline-none placeholder:font-normal placeholder:text-[#A1A1AA]"
                  />
                </div>

                <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5 transition focus-within:border-[#F97316] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#F97316]/10">
                  <MapPin size={16} className="shrink-0 text-[#F97316]" />

                  <input
                    type="text"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="City or location"
                    className="w-full min-w-0 bg-transparent text-[14px] font-medium text-[#18181B] outline-none placeholder:font-normal placeholder:text-[#A1A1AA]"
                  />
                </div>

                <button
                  type="button"
                  onClick={fetchInternships}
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

            {/* INTERNSHIP RESULTS */}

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
                        onChange={(event) =>
                          handleSelectChange("sortBy", event.target.value)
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

              {/* RESULTS CONTAINER */}

              <div className="min-h-[560px]">
                {loading ? (
                  <div className="space-y-5">
                    <InternshipSkeleton />
                    <InternshipSkeleton />
                  </div>
                ) : error && internships.length === 0 ? (
                  <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-red-200 bg-white px-6 text-center">
                    <p className="text-sm text-red-600">{error}</p>

                    <button
                      type="button"
                      onClick={fetchInternships}
                      className="mt-4 rounded-lg bg-[#18181B] px-4 py-2 text-sm text-white transition hover:bg-[#F97316]"
                    >
                      Try again
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {searching && (
                      <div className="flex items-center gap-2 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-4 py-3 text-[12px] font-medium text-[#EA580C]">
                        <LoaderCircle size={14} className="animate-spin" />
                        Updating internships...
                      </div>
                    )}

                    {error && internships.length > 0 && (
                      <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12px] text-red-600">
                        {error}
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
                      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-[#E4E4E7] bg-white px-6 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F97316]">
                          <GraduationCap size={25} strokeWidth={1.5} />
                        </div>

                        <h3 className="mt-5 text-[18px] font-semibold text-[#18181B]">
                          No internships found
                        </h3>

                        <p className="mx-auto mt-2 max-w-xs text-[13px] leading-6 text-[#71717A]">
                          We couldn't find internships matching your current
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
