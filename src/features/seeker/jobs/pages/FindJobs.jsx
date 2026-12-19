import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../../services/axios";
import JobDetails from "./JobDetails";

import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock3,
  Building2,
  ChevronDown,
  LoaderCircle,
  RotateCcw,
  X,
  SlidersHorizontal,
  CalendarDays,
  Check,
  Sparkles,
  ChevronRight,
} from "lucide-react";

// --------------------------------------------------
// FILTER CONFIGURATION
// --------------------------------------------------

const initialFilters = {
  jobType: [],
  experience: [],
  workplace: [],
  salaryMin: "",
  salaryMax: "",
  datePosted: "Any time",
  sortBy: "Newest",
};

const filterGroups = [
  {
    key: "jobType",
    title: "Employment Type",
    options: ["Full-time", "Part-time", "Contract"],
    icon: BriefcaseBusiness,
  },
  {
    key: "experience",
    title: "Experience Level",
    options: ["Entry Level", "Junior Level", "Mid Level", "Senior Level"],
    icon: Sparkles,
  },
  {
    key: "workplace",
    title: "Workplace",
    options: ["On-site", "Hybrid", "Remote"],
    icon: Building2,
  },
];

const dateOptions = ["Any time", "24 hours", "7 days", "30 days"];

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

const getJobsFromResponse = (response) => {
  const payload = response?.data?.data ?? response?.data ?? response;

  if (Array.isArray(payload)) return payload;

  return payload?.data ?? payload?.jobs ?? [];
};

const getLastPage = (response) => {
  const payload = response?.data?.data ?? response?.data ?? response;

  return Number(payload?.meta?.last_page ?? payload?.last_page ?? 1);
};

const normalizeValue = (value) => {
  if (!value) return "";

  if (typeof value === "object") {
    return String(value.label ?? value.name ?? value.value ?? "").toLowerCase();
  }

  return String(value).toLowerCase();
};

const matchesAnyLabel = (value, selectedValues) => {
  if (!selectedValues.length) return true;

  const normalized = normalizeValue(value);

  return selectedValues.some((item) => normalized === item.toLowerCase());
};

const getPostedDate = (job) => {
  const date = new Date(job.created_at ?? job.posted_at);

  return Number.isNaN(date.getTime()) ? null : date;
};

const isRegularJob = (job) => {
  const type = normalizeValue(job.job_type ?? job.jobType);

  return !type.includes("internship");
};

const getCompanyName = (job) =>
  job.company?.name ?? job.company_name ?? "Company";

const getJobDescription = (job) => {
  const description =
    job.description ?? job.job_description ?? job.summary ?? "";

  if (typeof description === "string") {
    return description;
  }

  if (typeof description === "object") {
    return description.text ?? description.content ?? "";
  }

  return "";
};

// --------------------------------------------------
// SMART JOB SEARCH HELPERS
// --------------------------------------------------

const normalizeSearchText = (value) =>
  String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9+#.]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");

const tokenizeSearch = (value) =>
  normalizeSearchText(value)
    .split(" ")
    .filter((word) => word.length > 0);

// Collect readable text from strings, arrays, and objects.
const collectSearchText = (value) => {
  if (!value) return "";

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(collectSearchText).join(" ");
  }

  if (typeof value === "object") {
    return Object.values(value).map(collectSearchText).join(" ");
  }

  return "";
};

// Extract searchable fields from a job.

const getJobSearchFields = (job) => ({
  title: normalizeSearchText(job.title),

  skills: normalizeSearchText(
    collectSearchText(
      job.skills ?? job.required_skills ?? job.job_skills ?? job.technologies,
    ),
  ),

  category: normalizeSearchText(
    collectSearchText(job.category ?? job.job_category),
  ),
});

// --------------------------------------------------
// JOB RELEVANCE SCORING
// --------------------------------------------------

const calculateJobRelevance = (job, searchQuery) => {
  const keywords = tokenizeSearch(searchQuery);

  if (!keywords.length) return 0;

  const fields = getJobSearchFields(job);
  const weights = {
    title: 10,
    skills: 8,
    category: 5,
  };

  let score = 0;
  let matchedKeywords = 0;

  keywords.forEach((keyword) => {
    let keywordMatched = false;

    Object.entries(fields).forEach(([field, content]) => {
      if (!content) return;

      const words = tokenizeSearch(content);
      const exactMatch = content === keyword;
      const startsWithMatch = words.some((word) => word.startsWith(keyword));
      const containsMatch = words.some((word) => word.includes(keyword));

      if (exactMatch) {
        score += weights[field] * 3;
        keywordMatched = true;
      } else if (startsWithMatch) {
        score += weights[field] * 2;
        keywordMatched = true;
      } else if (containsMatch) {
        score += weights[field];
        keywordMatched = true;
      }
    });

    if (keywordMatched) {
      matchedKeywords++;
    }
  });

  // Reward jobs matching all search keywords.
  if (matchedKeywords === keywords.length) {
    score += 15;
  }

  // Additional reward for an exact full-title match.
  if (fields.title === normalizeSearchText(searchQuery)) {
    score += 50;
  }

  return score;
};

const getLocation = (job) => {
  if (typeof job.location === "string") {
    return job.location;
  }

  return (
    job.location?.name ??
    job.city?.name ??
    job.location_name ??
    "Location not specified"
  );
};

const getJobType = (job) =>
  job.employment_type?.label ??
  job.employmentType?.label ??
  job.employment_type?.name ??
  job.employment_type ??
  job.job_type?.label ??
  job.jobType?.label ??
  job.job_type ??
  "Not specified";

const getExperience = (job) =>
  job.experience_level?.label ??
  job.experienceLevel?.label ??
  job.experience_level?.name ??
  job.experience_level ??
  "Not specified";

const getWorkplace = (job) =>
  job.work_type?.label ??
  job.workType?.label ??
  job.work_type?.name ??
  job.work_type ??
  "Not specified";

const getLogo = (job) =>
  job.company?.logo_url ?? job.company?.logo ?? job.company_logo ?? null;

const getSalary = (job) => {
  const salary = job.salary;

  if (!salary) return null;

  if (typeof salary === "string") return salary;

  const min = salary.minimum;
  const max = salary.maximum;
  const currency = salary.currency || "MMK";
  const period = salary.period;

  if (salary.type?.toLowerCase() === "unpaid") return "Unpaid";
  if (salary.type?.toLowerCase() === "negotiable") return "Negotiable";

  if (min == null && max == null) return null;

  const formatAmount = (value) => Number(value).toLocaleString("en-US");

  let amount;

  if (min != null && max != null) {
    amount =
      Number(min) === Number(max)
        ? formatAmount(min)
        : `${formatAmount(min)} - ${formatAmount(max)}`;
  } else if (min != null) {
    amount = `From ${formatAmount(min)}`;
  } else {
    amount = `Up to ${formatAmount(max)}`;
  }

  return `${amount} ${currency}${period ? ` / ${period}` : ""}`;
};

const getActiveFilterCount = (filters) =>
  filters.jobType.length +
  filters.experience.length +
  filters.workplace.length +
  (filters.salaryMin !== "" || filters.salaryMax !== "" ? 1 : 0) +
  (filters.datePosted !== "Any time" ? 1 : 0);

const getSalaryBounds = (job) => {
  const salary = job.salary;
  if (!salary || typeof salary !== "object") return null;

  const paymentType = String(salary.type || "").toLowerCase();
  if (paymentType === "unpaid" || paymentType === "negotiable") return null;

  const minimum = salary.minimum == null ? null : Number(salary.minimum);
  const maximum = salary.maximum == null ? null : Number(salary.maximum);
  const validMinimum = Number.isFinite(minimum) ? minimum : null;
  const validMaximum = Number.isFinite(maximum) ? maximum : null;

  return validMinimum == null && validMaximum == null
    ? null
    : { minimum: validMinimum, maximum: validMaximum };
};

const formatSalaryFilterLabel = (minimum, maximum) => {
  if (minimum !== "" && maximum !== "") {
    return `Salary: ${Number(minimum).toLocaleString()} - ${Number(
      maximum,
    ).toLocaleString()}`;
  }

  if (minimum !== "") {
    return `Salary: ${Number(minimum).toLocaleString()}+`;
  }

  return `Salary: Up to ${Number(maximum).toLocaleString()}`;
};

const formatPostedDate = (job) => {
  const date = getPostedDate(job);

  if (!date) return "Recently posted";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// --------------------------------------------------
// DROPDOWN FILTER COMPONENT
// --------------------------------------------------

function FilterDropdown({
  title,
  options,
  selectedValues,
  onToggle,
  icon: Icon,
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedCount = selectedValues.length;

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 text-left transition ${
          open || selectedCount > 0
            ? "border-[#BDB3FF] bg-[#F8F7FF]"
            : "border-[#E4E1FA] bg-white hover:border-[#BDB3FF]"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Icon size={15} className="shrink-0 text-[#6D5EF8]" />

          <span className="truncate text-xs font-semibold text-[#272343]">
            {title}
          </span>

          {selectedCount > 0 && (
            <span className="flex h-[19px] min-w-[19px] shrink-0 items-center justify-center rounded-md bg-[#6D5EF8] px-1 text-[10px] font-bold text-white">
              {selectedCount}
            </span>
          )}
        </span>

        <ChevronDown
          size={14}
          className={`shrink-0 text-[#77738F] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-full min-w-[210px] rounded-2xl border border-[#E4E1FA] bg-white p-2 shadow-[0_12px_35px_rgba(15,11,46,0.12)]">
          <div className="flex items-center justify-between border-b border-[#F0EEF8] px-3 py-2.5">
            <span className="text-xs font-bold text-[#0F0B2E]">{title}</span>

            {selectedCount > 0 && (
              <span className="text-[10px] font-semibold text-[#6D5EF8]">
                {selectedCount} selected
              </span>
            )}
          </div>

          <div className="space-y-1 py-2">
            {options.map((option) => {
              const selected = selectedValues.includes(option);

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onToggle(option)}
                  className={`flex min-h-[42px] w-full items-center justify-between gap-3 rounded-xl px-3 text-left transition ${
                    selected
                      ? "bg-[#F0EEFF] text-[#5B4BE0]"
                      : "text-[#625D7D] hover:bg-[#F8F7FF]"
                  }`}
                >
                  <span className="text-xs font-medium">{option}</span>

                  <span
                    className={`flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[5px] border transition ${
                      selected
                        ? "border-[#6D5EF8] bg-[#6D5EF8] text-white"
                        : "border-[#D8D4EA] bg-white"
                    }`}
                  >
                    {selected && <Check size={12} />}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedCount > 0 && (
            <div className="border-t border-[#F0EEF8] px-2 pt-2">
              <button
                type="button"
                onClick={() => selectedValues.forEach(onToggle)}
                className="w-full rounded-lg py-2 text-xs font-semibold text-[#77738F] transition hover:bg-[#F8F7FF] hover:text-[#5B4BE0]"
              >
                Clear selection
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// DATE POSTED DROPDOWN
// --------------------------------------------------

function DatePostedDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 transition ${
          open || value !== "Any time"
            ? "border-[#BDB3FF] bg-[#F8F7FF]"
            : "border-[#E4E1FA] bg-white hover:border-[#BDB3FF]"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <CalendarDays size={15} className="shrink-0 text-[#6D5EF8]" />

          <span className="truncate text-xs font-semibold text-[#272343]">
            {value === "Any time" ? "Date Posted" : value}
          </span>
        </span>

        <ChevronDown
          size={14}
          className={`shrink-0 text-[#77738F] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-full min-w-[190px] rounded-2xl border border-[#E4E1FA] bg-white p-2 shadow-[0_12px_35px_rgba(15,11,46,0.12)]">
          <div className="border-b border-[#F0EEF8] px-3 py-2.5">
            <span className="text-xs font-bold text-[#0F0B2E]">
              Date Posted
            </span>
          </div>

          <div className="space-y-1 py-2">
            {dateOptions.map((option) => {
              const selected = value === option;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  className={`flex min-h-[42px] w-full items-center justify-between rounded-xl px-3 text-left transition ${
                    selected
                      ? "bg-[#F0EEFF] text-[#5B4BE0]"
                      : "text-[#625D7D] hover:bg-[#F8F7FF]"
                  }`}
                >
                  <span className="text-xs font-medium">{option}</span>

                  {selected && <Check size={15} className="text-[#6D5EF8]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function SalaryRangeFilter({
  minimum,
  maximum,
  onMinimumChange,
  onMaximumChange,
}) {
  const hasInvalidRange =
    minimum !== "" && maximum !== "" && Number(minimum) > Number(maximum);

  return (
    <div className="min-w-0 rounded-xl border border-[#E4E1FA] bg-white px-2.5 py-1.5 transition focus-within:border-[#BDB3FF]">
      <p className="mb-1 text-[10px] font-semibold text-[#272343]">
        Salary Range
      </p>
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          min="0"
          step="any"
          aria-label="Minimum salary"
          placeholder="Min"
          value={minimum}
          onChange={(event) => onMinimumChange(event.target.value)}
          className="h-7 w-full min-w-0 rounded-md border border-[#E4E1FA] px-1.5 text-[10px] text-[#272343] outline-none focus:border-[#8F82FF]"
        />
        <span className="text-[10px] text-[#9691AA]">-</span>
        <input
          type="number"
          min="0"
          step="any"
          aria-label="Maximum salary"
          placeholder="Max"
          value={maximum}
          onChange={(event) => onMaximumChange(event.target.value)}
          className="h-7 w-full min-w-0 rounded-md border border-[#E4E1FA] px-1.5 text-[10px] text-[#272343] outline-none focus:border-[#8F82FF]"
        />
      </div>
      {hasInvalidRange && (
        <p className="mt-1 text-[9px] text-red-600">
          Minimum must not exceed maximum.
        </p>
      )}
    </div>
  );
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function FindJobs() {
  const navigate = useNavigate();

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);

  const [keyword, setKeyword] = useState("");
  const [searchText, setSearchText] = useState("");
  const [location, setLocation] = useState("");

  const [filters, setFilters] = useState(initialFilters);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showSearchPanel, setShowSearchPanel] = useState(true);

  const searchTimer = useRef(null);
  const lastScrollY = useRef(
    typeof window !== "undefined" ? window.scrollY : 0,
  );

  // --------------------------------------------------
  // FETCH ALL JOB PAGES
  // --------------------------------------------------

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const firstResponse = await axiosClient.get("/v1/jobs", {
        params: { page: 1 },
      });

      const lastPage = getLastPage(firstResponse);

      let allJobs = getJobsFromResponse(firstResponse);

      if (lastPage > 1) {
        const remainingRequests = [];

        for (let page = 2; page <= lastPage; page++) {
          remainingRequests.push(
            axiosClient.get("/v1/jobs", {
              params: { page },
            }),
          );
        }

        const remainingResponses = await Promise.all(remainingRequests);

        remainingResponses.forEach((response) => {
          allJobs = [...allJobs, ...getJobsFromResponse(response)];
        });
      }

      const regularJobs = allJobs.filter(isRegularJob);

      setJobs(regularJobs);

      setSelectedJobId((currentId) => {
        if (
          currentId &&
          regularJobs.some((job) => String(job.id) === String(currentId))
        ) {
          return currentId;
        }

        return regularJobs[0]?.id ?? null;
      });
    } catch (requestError) {
      console.error("Failed to fetch jobs:", requestError);

      setError(
        requestError?.response?.data?.message ??
          "Unable to load jobs. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // --------------------------------------------------
  // DEBOUNCED KEYWORD SEARCH
  // --------------------------------------------------

  useEffect(() => {
    searchTimer.current = setTimeout(() => {
      setKeyword(searchText.trim());
    }, 350);

    return () => clearTimeout(searchTimer.current);
  }, [searchText]);

  // --------------------------------------------------
  // SEARCH PANEL SCROLL BEHAVIOR
  // Hide when scrolling DOWN.
  // Show when scrolling UP.
  // --------------------------------------------------

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const previousScrollY = lastScrollY.current;
      const difference = currentScrollY - previousScrollY;

      // Always show the search panel near the top.
      if (currentScrollY <= 100) {
        setShowSearchPanel(true);
      } else if (difference > 5) {
        // Scrolling down: hide the search panel.
        setShowSearchPanel(false);
      } else if (difference < -5) {
        // Scrolling up: show the search panel.
        setShowSearchPanel(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // --------------------------------------------------
  // FILTER HANDLERS
  // --------------------------------------------------

  const toggleFilter = useCallback((group, value) => {
    setFilters((previous) => {
      const currentValues = previous[group];

      const updatedValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];

      return {
        ...previous,
        [group]: updatedValues,
      };
    });
  }, []);

  const resetFilters = () => {
    setFilters(initialFilters);
    setSearchText("");
    setKeyword("");
    setLocation("");
  };

  // --------------------------------------------------
  // FILTER AND SORT JOBS
  // --------------------------------------------------

  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    if (keyword) {
      const searchKeywords = tokenizeSearch(keyword);

      result = result.filter((job) => {
        const fields = getJobSearchFields(job);
        const searchableText = Object.values(fields).join(" ");

        // Every keyword must match somewhere in the job.
        return searchKeywords.every((word) =>
          searchableText
            .split(" ")
            .some((fieldWord) => fieldWord.includes(word)),
        );
      });
    }

    if (location.trim()) {
      const searchLocation = location.trim().toLowerCase();

      result = result.filter((job) =>
        getLocation(job).toLowerCase().includes(searchLocation),
      );
    }

    result = result.filter((job) =>
      matchesAnyLabel(getJobType(job), filters.jobType),
    );

    result = result.filter((job) =>
      matchesAnyLabel(getExperience(job), filters.experience),
    );

    result = result.filter((job) =>
      matchesAnyLabel(getWorkplace(job), filters.workplace),
    );

    if (filters.salaryMin !== "" || filters.salaryMax !== "") {
      const minimum =
        filters.salaryMin === "" ? null : Number(filters.salaryMin);
      const maximum =
        filters.salaryMax === "" ? null : Number(filters.salaryMax);

      result = result.filter((job) => {
        const salary = getSalaryBounds(job);
        if (!salary) return false;

        const jobMinimum = salary.minimum ?? Number.NEGATIVE_INFINITY;
        const jobMaximum = salary.maximum ?? Number.POSITIVE_INFINITY;

        return (
          (minimum == null || jobMaximum >= minimum) &&
          (maximum == null || jobMinimum <= maximum)
        );
      });
    }

    if (filters.datePosted !== "Any time") {
      const days = {
        "24 hours": 1,
        "7 days": 7,
        "30 days": 30,
      }[filters.datePosted];

      if (days) {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);

        result = result.filter((job) => {
          const postedDate = getPostedDate(job);

          return postedDate && postedDate >= cutoff;
        });
      }
    }

    if (filters.sortBy === "Relevance" && keyword) {
      result.sort(
        (a, b) =>
          calculateJobRelevance(b, keyword) - calculateJobRelevance(a, keyword),
      );
    } else if (filters.sortBy === "Newest") {
      result.sort(
        (a, b) =>
          (getPostedDate(b)?.getTime() ?? 0) -
          (getPostedDate(a)?.getTime() ?? 0),
      );
    } else if (filters.sortBy === "Oldest") {
      result.sort(
        (a, b) =>
          (getPostedDate(a)?.getTime() ?? 0) -
          (getPostedDate(b)?.getTime() ?? 0),
      );
    }

    return result;
  }, [jobs, keyword, location, filters]);

  // --------------------------------------------------
  // KEEP SELECTED JOB VALID
  // --------------------------------------------------

  useEffect(() => {
    if (!filteredJobs.length) {
      setSelectedJobId(null);
      return;
    }

    const selectedExists = filteredJobs.some(
      (job) => String(job.id) === String(selectedJobId),
    );

    if (!selectedExists) {
      setSelectedJobId(filteredJobs[0].id);
    }
  }, [filteredJobs, selectedJobId]);

  // --------------------------------------------------
  // SELECT JOB
  // --------------------------------------------------

  const handleSelectJob = (job) => {
    setSelectedJobId(job.id);

    if (window.matchMedia("(max-width: 1023px)").matches) {
      navigate(`/jobs/${job.id}`, {
        state: { job },
      });
    }
  };

  // --------------------------------------------------
  // ACTIVE FILTERS
  // --------------------------------------------------

  const activeFilterCount = getActiveFilterCount(filters);

  const hasSearch = Boolean(searchText.trim()) || Boolean(location.trim());

  const hasActiveFilters = activeFilterCount > 0;
  const salaryRangeLabel =
    filters.salaryMin !== "" || filters.salaryMax !== ""
      ? formatSalaryFilterLabel(filters.salaryMin, filters.salaryMax)
      : "";

  // --------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle size={34} className="animate-spin text-[#6D5EF8]" />

          <p className="text-sm font-medium text-[#77738F]">
            Finding opportunities for you...
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // ERROR STATE
  // --------------------------------------------------

  if (error && !jobs.length) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F4FF] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <BriefcaseBusiness size={26} />
          </div>

          <h2 className="text-xl font-bold text-[#0F0B2E]">
            Something went wrong
          </h2>

          <p className="mt-2 text-sm text-[#77738F]">{error}</p>

          <button
            onClick={fetchJobs}
            className="mt-5 rounded-xl bg-[#6D5EF8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5B4BE0]"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // MAIN LAYOUT
  // --------------------------------------------------

  return (
    <div className="min-h-screen pt-5 overflow-x-clip bg-[#FAFAFA] pb-12">
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-1">
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 xl:gap-6">
          {/* ==========================================
              LEFT SIDE: SEARCH + JOB LISTINGS
          ========================================== */}

          <section className="min-w-0 mt-18 lg:col-span-6">
            {/* SEARCH AND FILTER PANEL */}

            <div
              className={`sticky top-28 z-50 rounded-xl border border-[#E4E4E7] bg-white p-3 shadow-[0_4px_20px_rgba(24,24,27,0.08)] transition-all duration-300 ease-in-out sm:p-3.5 ${
                showSearchPanel
                  ? "translate-y-0 opacity-100"
                  : "-translate-y-[120%] pointer-events-none opacity-0"
              }`}
            >
              {/* PANEL HEADER */}

              <div className="mb-2.5 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    {/* <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#1936B8]">
                      <Search size={14} />
                    </div> */}

                    <h2 className="text-xs font-bold text-[#18181B]">
                      Search Jobs
                    </h2>
                  </div>

                  <p className="mt-1.5 text-[10px] text-[#71717A]">
                    Find opportunities by title, keyword, or location.
                  </p>
                </div>

                {(hasSearch || hasActiveFilters) && (
                  <button
                    onClick={resetFilters}
                    className="flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-[10px] font-semibold text-[#1936B8] transition hover:bg-[#EEF2FF]"
                  >
                    <RotateCcw size={11} />
                    Reset
                  </button>
                )}
              </div>

              {/* SEARCH INPUTS */}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-2.5 transition focus-within:border-[#1936B8] focus-within:ring-2 focus-within:ring-[#1936B8]/10">
                  <Search size={14} className="shrink-0 text-[#71717A]" />

                  <input
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Job title or keyword"
                    className="w-full min-w-0 bg-transparent text-xs text-[#18181B] outline-none placeholder:text-[#A1A1AA]"
                  />

                  {searchText && (
                    <button
                      type="button"
                      onClick={() => setSearchText("")}
                      className="shrink-0 text-[#A1A1AA] transition hover:text-[#1936B8]"
                      aria-label="Clear keyword"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                <div className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-2.5 transition focus-within:border-[#1936B8] focus-within:ring-2 focus-within:ring-[#1936B8]/10">
                  <MapPin size={14} className="shrink-0 text-[#71717A]" />

                  <input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="City or location"
                    className="w-full min-w-0 bg-transparent text-xs text-[#18181B] outline-none placeholder:text-[#A1A1AA]"
                  />

                  {location && (
                    <button
                      type="button"
                      onClick={() => setLocation("")}
                      className="shrink-0 text-[#A1A1AA] transition hover:text-[#1936B8]"
                      aria-label="Clear location"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>

              {/* FILTER DROPDOWNS */}

              <div className="mt-2.5 border-t border-[#E8EAF0] pt-2.5">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <SlidersHorizontal size={13} className="text-[#1936B8]" />

                    <h3 className="text-[10px] font-bold text-[#27272A]">
                      Refine Results
                    </h3>

                    {activeFilterCount > 0 && (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded bg-[#EEF2FF] px-1 text-[9px] font-bold text-[#1936B8]">
                        {activeFilterCount}
                      </span>
                    )}
                  </div>

                  {activeFilterCount > 0 && (
                    <button
                      onClick={() =>
                        setFilters((previous) => ({
                          ...previous,
                          jobType: [],
                          experience: [],
                          workplace: [],
                          salaryMin: "",
                          salaryMax: "",
                          datePosted: "Any time",
                        }))
                      }
                      className="text-[9px] font-semibold text-[#71717A] transition hover:text-[#1936B8]"
                    >
                      Clear filters
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5 xl:grid-cols-4">
                  {filterGroups.map((group) => (
                    <FilterDropdown
                      key={group.key}
                      title={group.title}
                      options={group.options}
                      selectedValues={filters[group.key]}
                      onToggle={(value) => toggleFilter(group.key, value)}
                      icon={group.icon}
                    />
                  ))}

                  <DatePostedDropdown
                    value={filters.datePosted}
                    onChange={(value) =>
                      setFilters((previous) => ({
                        ...previous,
                        datePosted: value,
                      }))
                    }
                  />

                  <SalaryRangeFilter
                    minimum={filters.salaryMin}
                    maximum={filters.salaryMax}
                    onMinimumChange={(salaryMin) =>
                      setFilters((previous) => ({
                        ...previous,
                        salaryMin,
                      }))
                    }
                    onMaximumChange={(salaryMax) =>
                      setFilters((previous) => ({
                        ...previous,
                        salaryMax,
                      }))
                    }
                  />
                </div>
              </div>

              {/* ACTIVE FILTER CHIPS */}

              {hasActiveFilters && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#E8EAF0] pt-2">
                  <span className="mr-1 text-[9px] font-semibold uppercase tracking-wide text-[#A1A1AA]">
                    Active:
                  </span>

                  {[
                    ...filters.jobType,
                    ...filters.experience,
                    ...filters.workplace,
                    ...(filters.datePosted !== "Any time"
                      ? [filters.datePosted]
                      : []),
                    ...(salaryRangeLabel ? [salaryRangeLabel] : []),
                  ].map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-1 text-[9px] font-medium text-[#1936B8]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* JOB RESULTS HEADER */}

            <div className="mb-3 mt-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0F0B2E]">
                  Available Jobs
                </h2>

                <p className="mt-1 text-xs text-[#77738F]">
                  Showing {filteredJobs.length}{" "}
                  {filteredJobs.length === 1 ? "opportunity" : "opportunities"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#77738F]">Sort by</span>

                <div className="relative">
                  <select
                    value={filters.sortBy}
                    onChange={(event) =>
                      setFilters((previous) => ({
                        ...previous,
                        sortBy: event.target.value,
                      }))
                    }
                    className="h-10 appearance-none rounded-xl border border-[#E4E1FA] bg-white py-2 pl-3 pr-8 text-xs font-semibold text-[#272343] outline-none transition focus:border-[#6D5EF8]"
                  >
                    <option value="Newest">Newest</option>
                    <option value="Oldest">Oldest</option>
                    <option value="Relevance">Relevance</option>
                  </select>

                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#77738F]"
                  />
                </div>
              </div>
            </div>

            {/* JOB LISTING CARDS */}

            <div className="overflow-hidden">
              <div className="space-y-3">
                {filteredJobs.length > 0 ? (
                  filteredJobs.map((job) => {
                    const selected = String(selectedJobId) === String(job.id);

                    const description = getJobDescription(job);
                    const logo = getLogo(job);
                    const salary = getSalary(job);

                    return (
                      <button
                        key={job.id}
                        type="button"
                        onClick={() => handleSelectJob(job)}
                        className={`group w-full rounded-2xl border bg-white p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#B9B0FF] hover:shadow-[0_8px_25px_rgba(15,11,46,0.07)] ${
                          selected
                            ? "border-[#8F82FF] shadow-[0_0_0_1px_rgba(109,94,248,0.13),0_4px_15px_rgba(15,11,46,0.04)]"
                            : "border-[#E4E1FA] shadow-[0_2px_10px_rgba(15,11,46,0.025)]"
                        }`}
                      >
                        {/* CARD HEADER */}

                        <div className="flex items-start gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EAE8F7] bg-[#F8F7FF]">
                            {logo ? (
                              <img
                                src={logo}
                                alt={getCompanyName(job)}
                                className="h-full w-full object-contain p-1.5"
                              />
                            ) : (
                              <Building2 size={22} className="text-[#8A7DF2]" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="line-clamp-2 text-[14px] font-bold leading-5 text-[#0F0B2E] transition group-hover:text-[#5B4BE0] sm:text-[15px]">
                              {job.title || "Untitled Position"}
                            </h3>

                            <p className="mt-1 truncate text-xs font-medium text-[#77738F]">
                              {getCompanyName(job)}
                            </p>
                          </div>

                          {selected && (
                            <span className="hidden shrink-0 items-center gap-1 rounded-lg bg-[#EEEBFF] px-2 py-1.5 text-[10px] font-bold text-[#5B4BE0] sm:inline-flex">
                              <Check size={12} />
                              Selected
                            </span>
                          )}
                        </div>

                        {/* JOB METADATA */}

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#77738F]">
                          <span className="flex items-center gap-1.5">
                            <MapPin
                              size={13}
                              className="shrink-0 text-[#8A82AC]"
                            />
                            {getLocation(job)}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <BriefcaseBusiness
                              size={13}
                              className="shrink-0 text-[#8A82AC]"
                            />
                            {getJobType(job)}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Clock3
                              size={13}
                              className="shrink-0 text-[#8A82AC]"
                            />
                            {getExperience(job)}
                          </span>
                        </div>

                        {/* DESCRIPTION */}

                        {description && (
                          <p className="mt-3 line-clamp-2 text-xs leading-5 text-[#77738F]">
                            {description}
                          </p>
                        )}

                        {/* CARD TAGS */}

                        <div className="mt-3 flex flex-wrap gap-2">
                          {[getWorkplace(job), getExperience(job)]
                            .filter(
                              (value) => value && value !== "Not specified",
                            )
                            .map((value, index) => (
                              <span
                                key={`${value}-${index}`}
                                className="rounded-lg bg-[#F5F4FF] px-2.5 py-1 text-[10px] font-semibold text-[#625D7D]"
                              >
                                {value}
                              </span>
                            ))}
                        </div>

                        {/* CARD FOOTER */}

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EEF8] pt-3">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#9691AA]">
                              <CalendarDays size={12} />
                              {formatPostedDate(job)}
                            </span>

                            {salary && (
                              <span className="text-xs font-bold text-[#5B4BE0]">
                                {salary}
                              </span>
                            )}
                          </div>

                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6D5EF8] transition group-hover:gap-2">
                            View details
                            <ChevronRight size={14} />
                          </span>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="rounded-2xl border border-[#E4E1FA] bg-white px-5 py-14 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F4FF] text-[#8A7DF2]">
                      <Search size={25} />
                    </div>

                    <h3 className="mt-4 text-base font-bold text-[#0F0B2E]">
                      No jobs found
                    </h3>

                    <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#77738F]">
                      We couldn't find jobs matching your search. Try adjusting
                      your keywords or filters.
                    </p>

                    <button
                      onClick={resetFilters}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#EEEBFF] px-4 py-2.5 text-xs font-bold text-[#5B4BE0] transition hover:bg-[#E4DFFF]"
                    >
                      <RotateCcw size={13} />
                      Clear search and filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ==========================================
              RIGHT SIDE: SELECTED JOB DETAILS
          ========================================== */}

          <section className="hidden min-w-0 self-stretch lg:col-span-6 lg:block">
            {/* STICKY PANEL
                The parent grid uses items-stretch.
                This section can now stretch to the height
                of the job listings, allowing sticky to work.
            */}

            <div className="sticky top-24 h-[calc(100vh-7rem)]">
              {/* ONLY THIS INNER CONTAINER SCROLLS */}

              <div className="h-full overflow-y-auto overscroll-contain rounded-2xl">
                {selectedJobId ? (
                  <JobDetails
                    key={selectedJobId}
                    jobId={selectedJobId}
                    embedded={true}
                  />
                ) : (
                  <div className="flex min-h-[500px] items-center justify-center rounded-2xl border border-[#E4E1FA] bg-white p-8 text-center">
                    <div>
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEEBFF] text-[#8A7DF2]">
                        <BriefcaseBusiness size={27} />
                      </div>

                      <h3 className="mt-4 font-bold text-[#0F0B2E]">
                        Select a job to explore
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-[#77738F]">
                        Choose a job from the listings to view its full details
                        here.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
