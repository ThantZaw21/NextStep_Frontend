import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../../services/axios";
import JobDetails from "../../jobs/pages/JobDetails";
import {
  Search,
  MapPin,
  Bookmark,
  SlidersHorizontal,
  Building2,
  Clock3,
  GraduationCap,
  Sparkles,
  X,
  Check,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  LoaderCircle,
  CalendarDays,
} from "lucide-react";

// --------------------------------------------------
// FILTER CONFIGURATION
// --------------------------------------------------

const initialFilters = {
  category: [],
  workplace: [],
  duration: [],
  education: [],
  datePosted: "Any time",
  sortBy: "Newest",
};

const filterGroups = [
  // {
  //   key: "category",
  //   title: "Internship Category",
  //   options: [
  //     "Mobile Development",
  //     "Web Development",
  //     "Data Science",
  //     "Cybersecurity",
  //   ],
  //   icon: GraduationCap,
  // },
  {
    key: "workplace",
    title: "Workplace",
    options: ["On-site", "Hybrid", "Remote"],
    icon: Building2,
  },
  {
    key: "duration",
    title: "Duration",
    options: [
      "1 Month",
      "2 Month",
      "3 Months",
      "4 Months",
      "5 Month",
      "6 Months",
    ],
    icon: Clock3,
  },
  {
    key: "education",
    title: "Education Level",
    options: [
      "Undergraduate",
      "Final Year Student",
      "Fresh Graduated",
      "Graduated",
    ],
    icon: GraduationCap,
  },
];

const dateOptions = ["Any time", "24 hours", "7 days", "30 days"];

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

const getDataFromResponse = (response) => {
  const payload = response?.data?.data ?? response?.data ?? response;

  if (Array.isArray(payload)) return payload;

  return payload?.data ?? payload?.jobs ?? [];
};

const getLastPage = (response) => {
  const payload = response?.data?.data ?? response?.data ?? response;

  return Number(
    payload?.meta?.last_page ??
      response?.data?.meta?.last_page ??
      payload?.last_page ??
      1,
  );
};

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

const getPostedDate = (internship) => {
  const date = new Date(internship.created_at ?? internship.posted_at);

  return Number.isNaN(date.getTime()) ? null : date;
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

const getCompanyName = (internship) =>
  internship.company?.name ??
  internship.company_name ??
  internship.company ??
  "Unknown Company";

const getLocation = (internship) => {
  if (typeof internship.location === "string") {
    return internship.location;
  }

  return (
    internship.location?.name ??
    internship.city?.name ??
    internship.location_name ??
    "Location not specified"
  );
};

const getLogo = (internship) =>
  internship.company?.logo_url ??
  internship.company?.logo ??
  internship.company_logo ??
  internship.logo ??
  null;

const getDescription = (internship) => {
  const description =
    internship.description ??
    internship.requirements ??
    internship.job_description ??
    "";

  return typeof description === "string"
    ? description.replace(/<[^>]*>/g, "").trim()
    : "";
};

// --------------------------------------------------
// STIPEND DISPLAY
// --------------------------------------------------

function getPaymentDetails(internship) {
  const salary = internship.salary;
  const paymentStatus = String(
    internship.internship_payment_status ?? "",
  ).toLowerCase();
  const paymentType = String(salary?.type ?? internship.payment_type ?? "")
    .toLowerCase()
    .replaceAll("_", " ");

  if (paymentStatus === "unpaid" || paymentType === "unpaid") {
    return { label: "Compensation", amount: "Unpaid" };
  }

  if (salary) {
    if (paymentType === "negotiable") {
      return { label: "Stipend", amount: "Negotiable" };
    }

    if (salary.minimum == null && salary.maximum == null) {
      if (paymentStatus === "paid" || paymentType === "salary") {
        return { label: "Compensation", amount: "Paid" };
      }

      return {
        label: salary.period || "Stipend",
        amount: "Not specified",
      };
    }

    const formatAmount = (amount) =>
      `${Number(amount).toLocaleString("en-US")} ${
        salary.currency || ""
      }`.trim();

    let amount;

    if (
      salary.minimum != null &&
      salary.maximum != null &&
      Number(salary.minimum) !== Number(salary.maximum)
    ) {
      amount = `${formatAmount(salary.minimum)} - ${formatAmount(
        salary.maximum,
      )}`;
    } else {
      amount = formatAmount(salary.minimum ?? salary.maximum);
    }

    return {
      label: salary.period || "Stipend",
      amount,
    };
  }

  if (paymentType === "negotiable") {
    return { label: "Stipend", amount: "Negotiable" };
  }

  const minimum = internship.payment_min;
  const maximum = internship.payment_max;

  if (minimum == null && maximum == null) {
    if (paymentStatus === "paid" || paymentType === "salary") {
      return { label: "Compensation", amount: "Paid" };
    }

    return { label: "Stipend", amount: "Not specified" };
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

  return { label: period, amount };
}

// --------------------------------------------------
// FILTER HELPERS
// --------------------------------------------------

const getActiveFilterCount = (filters) =>
  filters.category.length +
  filters.workplace.length +
  filters.duration.length +
  filters.education.length +
  (filters.datePosted !== "Any time" ? 1 : 0);

const matchesWorkplace = (value, selectedValues) => {
  const workplace = normalizeFilterValue(getLabel(value));

  return selectedValues.some((selected) => {
    const option = normalizeFilterValue(selected);

    if (option === "on site") {
      return workplace.includes("on site") || workplace.includes("onsite");
    }

    if (option === "remote") {
      return workplace.includes("remote");
    }

    if (option === "hybrid") {
      return workplace.includes("hybrid");
    }

    return workplace === option;
  });
};

// --------------------------------------------------
// FILTER DROPDOWN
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

// --------------------------------------------------
// COMPANY LOGO
// --------------------------------------------------

function CompanyLogo({ company, logo }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EAE8F7] bg-[#F8F7FF]">
      {!imageError && logo ? (
        <img
          src={logo}
          alt={`${company} logo`}
          className="h-full w-full object-contain p-1.5"
          onError={() => setImageError(true)}
        />
      ) : (
        <Building2 size={22} className="text-[#8A7DF2]" />
      )}
    </div>
  );
}

// --------------------------------------------------
// INTERNSHIP SKELETON
// --------------------------------------------------

function InternshipSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-[#E4E1FA] bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-xl bg-[#F0EEF8]" />

        <div className="flex-1 space-y-2">
          <div className="h-3 w-28 rounded bg-[#F0EEF8]" />
          <div className="h-3 w-20 rounded bg-[#F0EEF8]" />
        </div>
      </div>

      <div className="mt-5 h-5 w-2/3 rounded bg-[#F0EEF8]" />

      <div className="mt-4 flex gap-2">
        <div className="h-7 w-28 rounded-lg bg-[#F0EEF8]" />
        <div className="h-7 w-24 rounded-lg bg-[#F0EEF8]" />
        <div className="h-7 w-20 rounded-lg bg-[#F0EEF8]" />
      </div>

      <div className="mt-5 space-y-2">
        <div className="h-3 w-full rounded bg-[#F0EEF8]" />
        <div className="h-3 w-4/5 rounded bg-[#F0EEF8]" />
      </div>

      <div className="mt-6 flex justify-between border-t border-[#F0EEF8] pt-4">
        <div className="space-y-2">
          <div className="h-3 w-16 rounded bg-[#F0EEF8]" />
          <div className="h-4 w-28 rounded bg-[#F0EEF8]" />
        </div>

        <div className="h-8 w-24 rounded-lg bg-[#F0EEF8]" />
      </div>
    </div>
  );
}

// --------------------------------------------------
// MAIN FIND INTERNSHIPS PAGE
// --------------------------------------------------

export default function FindInternships() {
  const navigate = useNavigate();

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [internships, setInternships] = useState([]);
  const [selectedInternshipId, setSelectedInternshipId] = useState(null);

  const [search, setSearch] = useState("");
  const [searchText, setSearchText] = useState("");
  const [location, setLocation] = useState("");

  const [filters, setFilters] = useState(initialFilters);

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const [showSearchPanel, setShowSearchPanel] = useState(true);

  const hasLoaded = useRef(false);
  const requestId = useRef(0);
  const searchTimer = useRef(null);

  const lastScrollY = useRef(
    typeof window !== "undefined" ? window.scrollY : 0,
  );

  // --------------------------------------------------
  // FETCH ALL INTERNSHIP PAGES
  // --------------------------------------------------

  const fetchInternships = useCallback(async () => {
    const currentRequestId = ++requestId.current;

    try {
      if (!hasLoaded.current) {
        setLoading(true);
      } else {
        setSearching(true);
      }

      setError("");

      // Send keyword and location filters to the Laravel API.
      const params = {
        page: 1,
        ...(search.trim() && { search: search.trim() }),
        ...(location.trim() && { location: location.trim() }),
      };

      const firstResponse = await axiosClient.get("/v1/jobs", {
        params,
      });

      let allInternships = getDataFromResponse(firstResponse);
      const lastPage = getLastPage(firstResponse);

      // Fetch all remaining pages.
      if (lastPage > 1) {
        const remainingRequests = [];

        for (let page = 2; page <= lastPage; page += 1) {
          remainingRequests.push(
            axiosClient.get("/v1/jobs", {
              params: { ...params, page },
            }),
          );
        }

        const remainingResponses = await Promise.all(remainingRequests);

        remainingResponses.forEach((response) => {
          allInternships = [
            ...allInternships,
            ...getDataFromResponse(response),
          ];
        });
      }

      if (currentRequestId !== requestId.current) return;

      const internshipData = allInternships
        .filter(isInternship)
        .map((internship) => ({
          ...internship,

          companyId: internship.company?.id,

          company: getCompanyName(internship),

          logo: getLogo(internship),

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

          posted: getPostedLabel(internship.created_at ?? internship.posted_at),

          featured: Boolean(internship.featured),
        }));

      setInternships(internshipData);

      setSelectedInternshipId((currentId) => {
        if (
          currentId &&
          internshipData.some(
            (internship) => String(internship.id) === String(currentId),
          )
        ) {
          return currentId;
        }

        return internshipData[0]?.id ?? null;
      });
    } catch (requestError) {
      if (currentRequestId !== requestId.current) return;

      console.error("Failed to fetch internships:", requestError);

      setError(
        requestError?.response?.data?.message ??
          "Unable to load internships. Please try again.",
      );
    } finally {
      if (currentRequestId === requestId.current) {
        hasLoaded.current = true;
        setLoading(false);
        setSearching(false);
      }
    }
  }, [search, location]);

  // --------------------------------------------------
  // DEBOUNCED SEARCH
  // --------------------------------------------------

  useEffect(() => {
    searchTimer.current = window.setTimeout(() => {
      setSearch(searchText.trim());
    }, 350);

    return () => {
      window.clearTimeout(searchTimer.current);
    };
  }, [searchText]);

  useEffect(() => {
    fetchInternships();
  }, [fetchInternships]);

  // --------------------------------------------------
  // SEARCH PANEL SCROLL BEHAVIOR
  // --------------------------------------------------

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const previousScrollY = lastScrollY.current;
      const difference = currentScrollY - previousScrollY;

      if (currentScrollY <= 100) {
        setShowSearchPanel(true);
      } else if (difference > 5) {
        setShowSearchPanel(false);
      } else if (difference < -5) {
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
    setSearch("");
    setLocation("");
  };

  // --------------------------------------------------
  // FILTER AND SORT INTERNSHIPS
  // --------------------------------------------------

  const filteredInternships = useMemo(() => {
    let result = [...internships];

    if (filters.category.length > 0) {
      result = result.filter((internship) =>
        matchesAnyLabel(internship.category, filters.category),
      );
    }

    if (filters.workplace.length > 0) {
      result = result.filter((internship) =>
        matchesWorkplace(internship.workplace, filters.workplace),
      );
    }

    if (filters.duration.length > 0) {
      result = result.filter((internship) =>
        matchesDuration(internship.duration, filters.duration),
      );
    }

    if (filters.education.length > 0) {
      result = result.filter((internship) =>
        matchesEducation(internship.education, filters.education),
      );
    }

    if (filters.datePosted !== "Any time") {
      const days = {
        "24 hours": 1,
        "7 days": 7,
        "30 days": 30,
      }[filters.datePosted];

      if (days) {
        const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

        result = result.filter((internship) => {
          const postedDate = getPostedDate(internship);

          return postedDate && postedDate.getTime() >= cutoff;
        });
      }
    }

    if (filters.sortBy === "Oldest") {
      result.sort(
        (first, second) =>
          (getPostedDate(first)?.getTime() ?? 0) -
          (getPostedDate(second)?.getTime() ?? 0),
      );
    } else {
      result.sort(
        (first, second) =>
          (getPostedDate(second)?.getTime() ?? 0) -
          (getPostedDate(first)?.getTime() ?? 0),
      );
    }

    return result;
  }, [internships, filters]);

  // --------------------------------------------------
  // KEEP SELECTED INTERNSHIP VALID
  // --------------------------------------------------

  useEffect(() => {
    if (!filteredInternships.length) {
      setSelectedInternshipId(null);
      return;
    }

    const selectedExists = filteredInternships.some(
      (internship) => String(internship.id) === String(selectedInternshipId),
    );

    if (!selectedExists) {
      setSelectedInternshipId(filteredInternships[0].id);
    }
  }, [filteredInternships, selectedInternshipId]);

  // --------------------------------------------------
  // SELECT INTERNSHIP
  // --------------------------------------------------

  const handleSelectInternship = (internship) => {
    setSelectedInternshipId(internship.id);

    if (window.matchMedia("(max-width: 1023px)").matches) {
      navigate(`/jobs/${internship.id}`, {
        state: { job: internship },
      });
    }
  };

  // --------------------------------------------------
  // ACTIVE FILTERS
  // --------------------------------------------------

  const activeFilterCount = getActiveFilterCount(filters);

  const hasSearch = Boolean(searchText.trim()) || Boolean(location.trim());

  const hasActiveFilters = activeFilterCount > 0;

  // --------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle size={34} className="animate-spin text-[#6D5EF8]" />

          <p className="text-sm font-medium text-[#77738F]">
            Finding internship opportunities for you...
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // ERROR STATE
  // --------------------------------------------------

  if (error && !internships.length) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F4FF] px-5">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
            <GraduationCap size={26} />
          </div>

          <h2 className="text-xl font-bold text-[#0F0B2E]">
            Something went wrong
          </h2>

          <p className="mt-2 text-sm text-[#77738F]">{error}</p>

          <button
            onClick={fetchInternships}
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
    <div className="min-h-screen overflow-x-clip bg-[#FAFAFA] pb-12">
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-1">
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 xl:gap-6">
          {/* ==========================================
              LEFT SIDE: SEARCH + INTERNSHIP LISTINGS
          ========================================== */}

          <section className="min-w-0 lg:col-span-6">
            {/* SEARCH AND FILTER PANEL */}

            <div
              className={`sticky top-29 z-20 rounded-xl border border-[#E4E4E7] bg-white p-3 shadow-[0_4px_20px_rgba(24,24,27,0.08)] transition-all duration-300 ease-in-out sm:p-3.5 ${
                showSearchPanel
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none -translate-y-[120%] opacity-0"
              }`}
            >
              {/* PANEL HEADER */}

              <div className="mb-2.5 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xs font-bold text-[#18181B]">
                    Search Internships
                  </h2>

                  <p className="mt-1 text-[10px] text-[#71717A]">
                    Find internships by title, description, company, or
                    location.
                  </p>
                </div>

                {(hasSearch || hasActiveFilters) && (
                  <button
                    onClick={resetFilters}
                    className="flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-[10px] font-semibold text-[#1936B8] transition hover:bg-[#F4F4F5]"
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
                    placeholder="Internship title or keyword"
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

              <div className="mt-2.5 border-t border-[#F4F4F5] pt-2.5">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <SlidersHorizontal size={13} className="text-[#1936B8]" />

                    <h3 className="text-[10px] font-bold text-[#27272A]">
                      Refine Results
                    </h3>

                    {activeFilterCount > 0 && (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded px-1 text-[9px] font-bold text-[#1936B8] bg-[#EEF2FF]">
                        {activeFilterCount}
                      </span>
                    )}
                  </div>

                  {activeFilterCount > 0 && (
                    <button
                      onClick={() =>
                        setFilters((previous) => ({
                          ...previous,
                          category: [],
                          workplace: [],
                          duration: [],
                          education: [],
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
                </div>
              </div>

              {/* ACTIVE FILTER CHIPS */}

              {hasActiveFilters && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#F4F4F5] pt-2">
                  <span className="mr-1 text-[9px] font-semibold uppercase tracking-wide text-[#A1A1AA]">
                    Active:
                  </span>

                  {[
                    ...filters.category,
                    ...filters.workplace,
                    ...filters.duration,
                    ...filters.education,
                    ...(filters.datePosted !== "Any time"
                      ? [filters.datePosted]
                      : []),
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

            {/* RESULTS HEADER */}

            <div className="mb-3 mt-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0F0B2E]">
                  Available Internships
                </h2>

                <p className="mt-1 text-xs text-[#77738F]">
                  Showing {filteredInternships.length}{" "}
                  {filteredInternships.length === 1
                    ? "opportunity"
                    : "opportunities"}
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
                  </select>

                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#77738F]"
                  />
                </div>
              </div>
            </div>

            {/* SEARCHING INDICATOR */}

            {searching && (
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-[#E4E1FA] bg-white px-4 py-3 text-[11px] font-medium text-[#5B4BE0]">
                <LoaderCircle size={14} className="animate-spin" />
                Updating internships...
              </div>
            )}

            {/* ERROR MESSAGE */}

            {error && internships.length > 0 && (
              <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[11px] text-red-600">
                {error}
              </div>
            )}

            {/* INTERNSHIP LIST */}

            <div className="space-y-3">
              {loading ? (
                <>
                  <InternshipSkeleton />
                  <InternshipSkeleton />
                  <InternshipSkeleton />
                </>
              ) : filteredInternships.length > 0 ? (
                filteredInternships.map((internship) => {
                  const selected =
                    String(selectedInternshipId) === String(internship.id);

                  const payment = getPaymentDetails(internship);

                  const skills = Array.isArray(internship.skills)
                    ? internship.skills
                        .map((skill) => getLabel(skill))
                        .filter(Boolean)
                    : [];

                  const description = getDescription(internship);

                  return (
                    <article
                      key={internship.id}
                      onClick={() => handleSelectInternship(internship)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleSelectInternship(internship);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className={`group w-full cursor-pointer break-words rounded-2xl border bg-white p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#B9B0FF] hover:shadow-[0_8px_25px_rgba(15,11,46,0.07)] ${
                        selected
                          ? "border-[#8F82FF] shadow-[0_0_0_1px_rgba(109,94,248,0.13),0_4px_15px_rgba(15,11,46,0.04)]"
                          : "border-[#E4E1FA] shadow-[0_2px_10px_rgba(15,11,46,0.025)]"
                      }`}
                    >
                      {/* CARD HEADER */}

                      <div className="flex items-start gap-3">
                        <CompanyLogo
                          company={internship.company}
                          logo={internship.logo}
                        />

                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-2 text-[14px] font-bold leading-5 text-[#0F0B2E] transition group-hover:text-[#5B4BE0] sm:text-[15px]">
                            {internship.title || "Untitled Internship"}
                          </h3>

                          <p className="mt-1 truncate text-xs font-medium text-[#77738F]">
                            {internship.company}
                          </p>

                          <p className="mt-1 flex items-center gap-1.5 text-[10px] text-[#9691AA]">
                            <CalendarDays size={12} />
                            Posted {internship.posted || "Recently"}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {internship.featured && (
                            <span className="hidden items-center gap-1 rounded-lg bg-[#EEEBFF] px-2 py-1.5 text-[10px] font-bold text-[#5B4BE0] sm:inline-flex">
                              <Sparkles size={11} />
                              Featured
                            </span>
                          )}

                          {selected && (
                            <span className="hidden shrink-0 items-center gap-1 rounded-lg bg-[#EEEBFF] px-2 py-1.5 text-[10px] font-bold text-[#5B4BE0] sm:inline-flex">
                              <Check size={12} />
                              Selected
                            </span>
                          )}

                          {/* <BookmarkButton internshipId={internship.id} /> */}
                        </div>
                      </div>

                      {/* INTERNSHIP METADATA */}

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#77738F]">
                        <span className="flex items-center gap-1.5">
                          <MapPin
                            size={13}
                            className="shrink-0 text-[#8A82AC]"
                          />
                          {getLocation(internship)}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Building2
                            size={13}
                            className="shrink-0 text-[#8A82AC]"
                          />
                          {internship.workplace}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Clock3
                            size={13}
                            className="shrink-0 text-[#8A82AC]"
                          />
                          {internship.duration}
                        </span>
                      </div>

                      {/* DESCRIPTION */}

                      {description && (
                        <p className="mt-3 line-clamp-2 text-xs leading-5 text-[#77738F]">
                          {description}
                        </p>
                      )}

                      {/* SKILLS */}

                      {skills.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {skills.slice(0, 4).map((skill, index) => (
                            <span
                              key={`${skill}-${index}`}
                              className="rounded-lg bg-[#F5F4FF] px-2.5 py-1 text-[10px] font-semibold text-[#625D7D]"
                            >
                              {skill}
                            </span>
                          ))}

                          {skills.length > 4 && (
                            <span className="rounded-lg bg-[#F5F4FF] px-2.5 py-1 text-[10px] font-semibold text-[#625D7D]">
                              +{skills.length - 4}
                            </span>
                          )}
                        </div>
                      )}

                      {/* CARD FOOTER */}

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EEF8] pt-3">
                        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
                          <div>
                            <p className="text-[10px] font-medium text-[#9691AA]">
                              {payment.label}
                            </p>

                            <p className="mt-0.5 text-xs font-bold text-[#5B4BE0]">
                              {payment.amount}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-medium text-[#9691AA]">
                              Application Deadline
                            </p>

                            <p className="mt-0.5 text-[10px] font-semibold text-[#77738F]">
                              {formatDate(internship.application_deadline)}
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#6D5EF8] transition group-hover:gap-2">
                          View details
                          <ChevronRight size={14} />
                        </span>
                      </div>
                    </article>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-[#E4E1FA] bg-white px-5 py-14 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEEBFF] text-[#8A7DF2]">
                    <GraduationCap size={25} />
                  </div>

                  <h3 className="mt-4 text-base font-bold text-[#0F0B2E]">
                    No internships found
                  </h3>

                  <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#77738F]">
                    We couldn't find internships matching your search. Try
                    adjusting your keywords or filters.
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
          </section>

          {/* ==========================================
              RIGHT SIDE: SELECTED INTERNSHIP DETAILS
          ========================================== */}

          <section className="hidden min-w-0 self-stretch lg:col-span-6 lg:block">
            <div className="sticky top-24 h-[calc(100vh-7rem)]">
              <div className="h-full min-w-0 overflow-y-auto overscroll-contain rounded-2xl break-words">
                {selectedInternshipId ? (
                  <JobDetails
                    key={selectedInternshipId}
                    jobId={selectedInternshipId}
                    embedded={true}
                  />
                ) : (
                  <div className="flex min-h-[500px] items-center justify-center rounded-2xl border border-[#E4E1FA] bg-white p-8 text-center">
                    <div>
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEEBFF] text-[#8A7DF2]">
                        <GraduationCap size={27} />
                      </div>

                      <h3 className="mt-4 font-bold text-[#0F0B2E]">
                        Select an internship to explore
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-[#77738F]">
                        Choose an internship from the listings to view its full
                        details here.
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

// --------------------------------------------------
// BOOKMARK BUTTON
// --------------------------------------------------

function BookmarkButton({ internshipId }) {
  const [saved, setSaved] = useState(false);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        setSaved((previous) => !previous);
      }}
      aria-label={saved ? "Unsave internship" : "Save internship"}
      aria-pressed={saved}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
        saved
          ? "border-[#BDB3FF] bg-[#F0EEFF] text-[#5B4BE0]"
          : "border-[#E4E1FA] bg-white text-[#9691AA] hover:border-[#BDB3FF] hover:bg-[#F8F7FF] hover:text-[#5B4BE0]"
      }`}
    >
      <Bookmark
        size={16}
        strokeWidth={1.8}
        fill={saved ? "currentColor" : "none"}
      />
    </button>
  );
}
