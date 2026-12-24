import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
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

  if (matchedKeywords === keywords.length) {
    score += 15;
  }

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
        className={`flex h-9 w-full items-center justify-between gap-2 rounded-xl border px-2.5 text-left transition ${
          open || selectedCount > 0
            ? "border-[#1936B8]/50 bg-white shadow-sm ring-2 ring-[#1936B8]/[0.05]"
            : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA] hover:bg-[#FAFAFA]"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Icon size={14} className="shrink-0 text-[#71717A]" />

          <span className="truncate text-xs font-medium text-[#27272A]">
            {title}
          </span>

          {selectedCount > 0 && (
            <span className="flex h-[17px] min-w-[17px] shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] px-1 text-[9px] font-semibold text-[#1936B8]">
              {selectedCount}
            </span>
          )}
        </span>

        <ChevronDown
          size={13}
          className={`shrink-0 text-[#71717A] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-[calc(100%+7px)] z-[70] w-full min-w-[205px] rounded-xl border border-[#E4E4E7] bg-white p-2 shadow-[0_10px_30px_rgba(0,0,0,0.10)]">
          <div className="flex items-center justify-between border-b border-[#F0F0F0] px-2.5 py-2">
            <span className="text-xs font-semibold text-[#18181B]">
              {title}
            </span>

            {selectedCount > 0 && (
              <span className="text-[10px] font-semibold text-[#1936B8]">
                {selectedCount} selected
              </span>
            )}
          </div>

          <div className="space-y-0.5 py-1.5">
            {options.map((option) => {
              const selected = selectedValues.includes(option);

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onToggle(option)}
                  className={`flex min-h-[37px] w-full items-center justify-between gap-3 rounded-lg px-2.5 text-left transition ${
                    selected
                      ? "bg-[#EEF2FF] text-[#1936B8]"
                      : "text-[#52525B] hover:bg-[#F8F9FC]"
                  }`}
                >
                  <span className="text-xs font-medium">{option}</span>

                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition ${
                      selected
                        ? "border-[#1936B8] bg-[#1936B8] text-white"
                        : "border-[#D4D4D8] bg-white"
                    }`}
                  >
                    {selected && <Check size={11} />}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedCount > 0 && (
            <div className="border-t border-[#F0F0F0] px-1 pt-1.5">
              <button
                type="button"
                onClick={() => selectedValues.forEach(onToggle)}
                className="w-full rounded-lg py-1.5 text-[11px] font-medium text-[#71717A] transition hover:bg-[#F8F9FC] hover:text-[#1936B8]"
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
        className={`flex h-9 w-full items-center justify-between gap-2 rounded-xl border px-2.5 transition ${
          open || value !== "Any time"
            ? "border-[#1936B8]/50 bg-white shadow-sm ring-2 ring-[#1936B8]/[0.05]"
            : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA] hover:bg-[#FAFAFA]"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <CalendarDays size={14} className="shrink-0 text-[#71717A]" />

          <span className="truncate text-xs font-medium text-[#27272A]">
            {value === "Any time" ? "Date Posted" : value}
          </span>
        </span>

        <ChevronDown
          size={13}
          className={`shrink-0 text-[#71717A] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+7px)] z-[70] w-full min-w-[175px] rounded-xl border border-[#E4E4E7] bg-white p-2 shadow-[0_10px_30px_rgba(0,0,0,0.10)]">
          <div className="border-b border-[#F0F0F0] px-2.5 py-2">
            <span className="text-xs font-semibold text-[#18181B]">
              Date Posted
            </span>
          </div>

          <div className="space-y-0.5 py-1.5">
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
                  className={`flex min-h-[37px] w-full items-center justify-between rounded-lg px-2.5 text-left transition ${
                    selected
                      ? "bg-[#EEF2FF] text-[#1936B8]"
                      : "text-[#52525B] hover:bg-[#F8F9FC]"
                  }`}
                >
                  <span className="text-xs font-medium">{option}</span>

                  {selected && <Check size={14} className="text-[#1936B8]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// SALARY RANGE FILTER
// --------------------------------------------------

function SalaryRangeFilter({
  minimum,
  maximum,
  onMinimumChange,
  onMaximumChange,
}) {
  const hasInvalidRange =
    minimum !== "" && maximum !== "" && Number(minimum) > Number(maximum);

  return (
    <div className="min-w-0 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 transition focus-within:border-[#1936B8]/50">
      <div className="flex items-center gap-1.5">
        <div className="flex w-full min-w-0 items-center gap-1">
          <span className="text-[10px] text-[#71717A]">$</span>
          <input
            type="number"
            min="0"
            step="any"
            aria-label="Minimum salary"
            placeholder="Min"
            value={minimum}
            onChange={(event) => onMinimumChange(event.target.value)}
            className="h-6 w-full min-w-0 rounded-md border border-[#E4E4E7] px-1.5 text-[10px] text-[#27272A] outline-none focus:border-[#1936B8]"
          />
        </div>

        <span className="text-[10px] text-[#A1A1AA]">-</span>

        <input
          type="number"
          min="0"
          step="any"
          aria-label="Maximum salary"
          placeholder="Max"
          value={maximum}
          onChange={(event) => onMaximumChange(event.target.value)}
          className="h-6 w-full min-w-0 rounded-md border border-[#E4E4E7] px-1.5 text-[10px] text-[#27272A] outline-none focus:border-[#1936B8]"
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
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const pageRoot = document.documentElement;
    pageRoot.classList.add("scrollbar-hide");

    return () => {
      pageRoot.classList.remove("scrollbar-hide");
    };
  }, []);

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);

  const initialSearch =
    searchParams.get("search") || searchParams.get("keyword") || "";
  const initialLocation = searchParams.get("location") || "";

  const [keyword, setKeyword] = useState(initialSearch.trim());
  const [searchText, setSearchText] = useState(initialSearch);
  const [location, setLocation] = useState(initialLocation);

  useEffect(() => {
    const nextSearch =
      searchParams.get("search") || searchParams.get("keyword") || "";
    const nextLocation = searchParams.get("location") || "";

    setSearchText(nextSearch);
    setKeyword(nextSearch.trim());
    setLocation(nextLocation);
  }, [searchParams]);

  const [filters, setFilters] = useState(initialFilters);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const searchTimer = useRef(null);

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
          <LoaderCircle size={30} className="animate-spin text-[#1936B8]" />

          <p className="text-sm font-medium text-[#71717A]">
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
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9FC] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-500">
            <BriefcaseBusiness size={24} />
          </div>

          <h2 className="text-lg font-semibold text-[#18181B]">
            Something went wrong
          </h2>

          <p className="mt-2 text-sm text-[#71717A]">{error}</p>

          <button
            onClick={fetchJobs}
            className="mt-5 rounded-lg bg-[#1936B8] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#142D91]"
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
    <div className="min-h-screen overflow-x-clip bg-[#FAFAFA] pb-12 pt-5 lg:h-screen lg:overflow-hidden lg:pb-0">
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:flex lg:h-full lg:flex-col lg:px-1">
        {/* ==========================================
            SEARCH & FILTER PANEL - FULL WIDTH
        ========================================== */}

        <div className="sticky top-15 z-40 mb-5 rounded-2xl border border-[#E4E4E7] bg-white p-3.5 shadow-[0_6px_22px_rgba(24,24,27,0.05)] lg:flex-none">
          {/* SEARCH INPUTS AND FILTERS */}

          <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap">
            <div className="flex h-10 w-full min-w-0 items-center gap-2.5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 transition focus-within:border-[#1936B8]/50 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1936B8]/10 sm:w-[calc(50%-0.25rem)] xl:flex-1">
              <Search size={15} className="shrink-0 text-[#71717A]" />

              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Job title or keyword"
                className="w-full min-w-0 bg-transparent text-[13px] text-[#18181B] outline-none placeholder:text-[#A1A1AA]"
              />

              {searchText && (
                <button
                  type="button"
                  onClick={() => setSearchText("")}
                  className="shrink-0 rounded-full p-1 text-[#A1A1AA] transition hover:bg-[#F0F0F0] hover:text-[#1936B8]"
                  aria-label="Clear keyword"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex h-10 w-full min-w-0 items-center gap-2.5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 transition focus-within:border-[#1936B8]/50 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1936B8]/10 sm:w-[calc(50%-0.25rem)] xl:flex-1">
              <MapPin size={15} className="shrink-0 text-[#71717A]" />

              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="City or location"
                className="w-full min-w-0 bg-transparent text-[13px] text-[#18181B] outline-none placeholder:text-[#A1A1AA]"
              />

              {location && (
                <button
                  type="button"
                  onClick={() => setLocation("")}
                  className="shrink-0 rounded-full p-1 text-[#A1A1AA] transition hover:bg-[#F0F0F0] hover:text-[#1936B8]"
                  aria-label="Clear location"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-2">
              <SlidersHorizontal size={14} className="text-[#71717A]" />

              <span className="text-xs font-semibold text-[#52525B]">
                Filters
              </span>

              {activeFilterCount > 0 && (
                <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#EEF2FF] px-1 text-[10px] font-semibold text-[#1936B8]">
                  {activeFilterCount}
                </span>
              )}
            </div>

            {filterGroups.map((group) => (
              <div
                key={group.key}
                className={`w-full min-w-0 sm:w-[calc(50%-0.25rem)] ${
                  group.key === "workplace" ? "xl:flex-[0.7]" : "xl:flex-1"
                }`}
              >
                <FilterDropdown
                  title={group.title}
                  options={group.options}
                  selectedValues={filters[group.key]}
                  onToggle={(value) => toggleFilter(group.key, value)}
                  icon={group.icon}
                />
              </div>
            ))}

            <div className="w-full min-w-0 sm:w-[calc(50%-0.25rem)] xl:flex-[0.75]">
              <DatePostedDropdown
                value={filters.datePosted}
                onChange={(value) =>
                  setFilters((previous) => ({
                    ...previous,
                    datePosted: value,
                  }))
                }
              />
            </div>

            <div className="w-full min-w-0 sm:w-[calc(50%-0.25rem)] xl:flex-[1.5]">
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

            {(hasSearch || hasActiveFilters) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent px-2.5 text-xs font-medium text-[#52525B] transition hover:border-[#E4E4E7] hover:bg-[#FAFAFA] hover:text-[#18181B]"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            )}

            {activeFilterCount > 0 && (
              <button
                type="button"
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
                className="shrink-0 text-[10px] font-semibold text-[#71717A] transition hover:text-[#1936B8]"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* ACTIVE FILTER CHIPS */}

          {hasActiveFilters && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E4E4E7] pt-2.5">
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
                  className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#F8F9FC] px-2 py-1 text-[9px] font-medium text-[#52525B]"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ==========================================
            TWO COLUMN JOB CONTENT
        ========================================== */}

        <div className="grid grid-cols-1 mt-6 items-start gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:grid-rows-1 lg:items-stretch xl:gap-6">
          {/* ==========================================
              LEFT SIDE: JOB LISTINGS
          ========================================== */}

          <section className="scrollbar-hide min-w-0 lg:col-span-6 lg:h-full lg:min-h-0 lg:overscroll-contain lg:overflow-y-auto">
            {/* JOB RESULTS HEADER */}

            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-[#18181B]">
                  Available Jobs
                </h2>

                <p className="mt-1 text-xs text-[#71717A]">
                  Showing {filteredJobs.length}{" "}
                  {filteredJobs.length === 1 ? "opportunity" : "opportunities"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#71717A]">Sort by</span>

                <div className="relative">
                  <select
                    value={filters.sortBy}
                    onChange={(event) =>
                      setFilters((previous) => ({
                        ...previous,
                        sortBy: event.target.value,
                      }))
                    }
                    className="h-9 appearance-none rounded-lg border border-[#E4E4E7] bg-white py-2 pl-3 pr-8 text-xs font-medium text-[#27272A] outline-none transition focus:border-[#1936B8]"
                  >
                    <option value="Newest">Newest</option>
                    <option value="Oldest">Oldest</option>
                  </select>

                  <ChevronDown
                    size={13}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A]"
                  />
                </div>
              </div>
            </div>

            {/* JOB LISTING CARDS */}

            <div className="overflow-hidden">
              <div className="space-y-3">
                <AnimatePresence mode="popLayout" initial={false}>
                  {filteredJobs.length > 0 ? (
                    filteredJobs.map((job) => {
                      const selected = String(selectedJobId) === String(job.id);

                      const description = getJobDescription(job);
                      const logo = getLogo(job);
                      const salary = getSalary(job);

                      return (
                        <motion.button
                          key={job.id}
                          type="button"
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: "easeOut" }}
                          onClick={() => handleSelectJob(job)}
                          className={`group w-full rounded-xl border bg-white p-4 text-left transition duration-200 hover:border-[#1936B8]/40 hover:shadow-[0_5px_18px_rgba(24,24,27,0.06)] ${
                            selected
                              ? "border-[#1936B8] shadow-[0_0_0_1px_rgba(25,54,184,0.08)]"
                              : "border-[#E4E4E7] shadow-[0_1px_3px_rgba(0,0,0,0.025)]"
                          }`}
                        >
                          {/* CARD HEADER */}

                          <div className="flex items-start gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#F8F9FC]">
                              {logo ? (
                                <img
                                  src={logo}
                                  alt={getCompanyName(job)}
                                  className="h-full w-full object-contain p-1.5"
                                />
                              ) : (
                                <Building2
                                  size={20}
                                  strokeWidth={1.7}
                                  className="text-[#1936B8]"
                                />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <h3 className="line-clamp-2 text-[14px] font-semibold leading-5 text-[#18181B] transition group-hover:text-[#1936B8]">
                                {job.title || "Untitled Position"}
                              </h3>

                              <p className="mt-1 truncate text-xs font-medium text-[#71717A]">
                                {getCompanyName(job)}
                              </p>
                            </div>

                            {selected && (
                              <span className="hidden shrink-0 items-center gap-1 rounded-md bg-[#EEF2FF] px-2 py-1 text-[9px] font-semibold text-[#1936B8] sm:inline-flex">
                                <Check size={11} />
                                Selected
                              </span>
                            )}
                          </div>

                          {/* JOB METADATA */}

                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#71717A]">
                            <span className="flex items-center gap-1.5">
                              <MapPin
                                size={13}
                                className="shrink-0 text-[#A1A1AA]"
                              />
                              {getLocation(job)}
                            </span>

                            <span className="flex items-center gap-1.5">
                              <BriefcaseBusiness
                                size={13}
                                className="shrink-0 text-[#A1A1AA]"
                              />
                              {getJobType(job)}
                            </span>

                            <span className="flex items-center gap-1.5">
                              <Clock3
                                size={13}
                                className="shrink-0 text-[#A1A1AA]"
                              />
                              {getExperience(job)}
                            </span>
                          </div>

                          {/* DESCRIPTION */}

                          {description && (
                            <p className="mt-3 line-clamp-2 text-xs leading-5 text-[#71717A]">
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
                                  className="rounded-md bg-[#F4F4F5] px-2.5 py-1 text-[10px] font-medium text-[#52525B]"
                                >
                                  {value}
                                </span>
                              ))}
                          </div>

                          {/* CARD FOOTER */}

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0F0F0] pt-3">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                              <span className="flex items-center gap-1.5 text-[10px] font-medium text-[#A1A1AA]">
                                <CalendarDays size={12} />
                                {formatPostedDate(job)}
                              </span>

                              {salary && (
                                <span className="text-xs font-semibold text-[#1936B8]">
                                  {salary}
                                </span>
                              )}
                            </div>

                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1936B8] transition">
                              View details
                              <ChevronRight size={14} />
                            </span>
                          </div>
                        </motion.button>
                      );
                    })
                  ) : (
                    <motion.div
                      key="empty-results"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="rounded-xl border border-[#E4E4E7] bg-white px-5 py-14 text-center"
                    >
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#1936B8]">
                        <Search size={22} />
                      </div>

                      <h3 className="mt-4 text-sm font-semibold text-[#18181B]">
                        No jobs found
                      </h3>

                      <p className="mx-auto mt-2 max-w-xs text-xs leading-6 text-[#71717A]">
                        We couldn't find jobs matching your search. Try
                        adjusting your keywords or filters.
                      </p>

                      <button
                        onClick={resetFilters}
                        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#EEF2FF] px-4 py-2.5 text-xs font-semibold text-[#1936B8] transition hover:bg-[#E0E7FF]"
                      >
                        <RotateCcw size={13} />
                        Clear search and filters
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* ==========================================
              RIGHT SIDE: SELECTED JOB DETAILS
          ========================================== */}

          <section className="scrollbar-hide hidden min-w-0 lg:col-span-6 lg:block lg:h-full lg:min-h-0 lg:overscroll-contain lg:overflow-y-auto">
            {selectedJobId ? (
              <JobDetails
                key={selectedJobId}
                jobId={selectedJobId}
                embedded={true}
              />
            ) : (
              <div className="flex min-h-[500px] items-center justify-center rounded-xl border border-[#E4E4E7] bg-white p-8 text-center">
                <div>
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#1936B8]">
                    <BriefcaseBusiness size={23} />
                  </div>

                  <h3 className="mt-4 text-sm font-semibold text-[#18181B]">
                    Select a job to explore
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-[#71717A]">
                    Choose a job from the listings to view its full details
                    here.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
