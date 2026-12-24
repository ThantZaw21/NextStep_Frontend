import { useEffect, useMemo, useState } from "react";
import api from "../../../../services/axios";
import StatusBadge from "../../../../components/common/StatusBadge";

import {
  ArrowRight,
  BriefcaseBusiness,
  Bookmark,
  Target,
  FileText,
  MapPin,
  Clock3,
  CheckCircle2,
  Hourglass,
  XCircle,
} from "lucide-react";

// Convert API values into readable text.
function getDisplayValue(value, fallback = "Not specified") {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (value && typeof value === "object" && !Array.isArray(value)) {
    const possibleValues = [
      value.name,
      value.title,
      value.label,
      value.company_name,
      value.city,
      value.formatted,
      value.description,
    ];

    const result = possibleValues.find(
      (item) => typeof item === "string" || typeof item === "number",
    );

    return result !== undefined ? String(result) : fallback;
  }

  return fallback;
}

// Extract company name from a job or application.
function getCompanyName(item) {
  return getDisplayValue(
    item?.job?.company?.name ||
      item?.company?.name ||
      item?.company_name ||
      item?.job?.company ||
      item?.company,
    "Company",
  );
}

function getCompanyLogo(item) {
  const company = item?.job?.company || item?.company;
  const image =
    company?.logo_url ||
    company?.logo ||
    company?.profile_photo_url ||
    company?.profile_image_url ||
    company?.image_url ||
    company?.image?.url;

  if (typeof image === "string") return image;

  return image?.url || null;
}

// Extract job title from a job or application.
function getJobTitle(item) {
  return getDisplayValue(
    item?.job?.title || item?.position || item?.job_title || item?.title,
    "Job position",
  );
}
//counting how many percent match

function getJobsFromResponse(response) {
  const payload = response?.data?.data ?? response?.data ?? response;

  if (Array.isArray(payload)) return payload;

  return Array.isArray(payload?.data) ? payload.data : [];
}

function getLastPage(response) {
  const payload = response?.data?.data ?? response?.data ?? response;

  return Number(payload?.meta?.last_page ?? payload?.last_page ?? 1);
}

function collectSearchText(value) {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(collectSearchText).join(" ");
  }

  if (value && typeof value === "object") {
    return Object.values(value).map(collectSearchText).join(" ");
  }

  return "";
}

function normalizeRecommendationText(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9+#.]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

const recommendationStopWords = new Set([
  "a",
  "an",
  "and",
  "for",
  "in",
  "of",
  "or",
  "the",
  "to",
  "with",
]);

function containsPhrase(field, phrase) {
  return ` ${field} `.includes(` ${phrase} `);
}

function getJobInterestMatch(job, interests) {
  const category = normalizeRecommendationText(job.category);
  const title = normalizeRecommendationText(job.title);
  const details = normalizeRecommendationText(
    collectSearchText([
      job.description,
      job.qualifications,
      job.job_requirements,
      job.responsibilities,
    ]),
  );

  let score = 0;
  let matchedInterestCount = 0;

  interests.forEach((interest) => {
    const phrase = normalizeRecommendationText(interest);

    if (!phrase) return;

    let interestScore = 0;

    if (containsPhrase(category, phrase)) interestScore += 12;
    if (containsPhrase(title, phrase)) interestScore += 8;
    if (containsPhrase(details, phrase)) interestScore += 3;

    const tokens = phrase
      .split(" ")
      .filter(
        (token) =>
          token.length > 1 && !recommendationStopWords.has(token),
      );

    tokens.forEach((token) => {
      if (containsPhrase(category, token)) {
        interestScore += 4;
      } else if (containsPhrase(title, token)) {
        interestScore += 3;
      } else if (containsPhrase(details, token)) {
        interestScore += 1;
      }
    });

    if (interestScore > 0) {
      score += interestScore;
      matchedInterestCount += 1;
    }
  });

  return {
    score,
    matchPercent: interests.length
      ? Math.round((matchedInterestCount / interests.length) * 100)
      : 0,
  };
}

function getJobSalary(job) {
  const salary = job?.salary;

  if (!salary || typeof salary !== "object") {
    return getDisplayValue(salary, "Negotiable");
  }

  const minimum = salary.minimum;
  const maximum = salary.maximum;

  if (minimum == null && maximum == null) return "Negotiable";

  const formatAmount = (amount) => Number(amount).toLocaleString();
  const amount =
    minimum != null && maximum != null
      ? `${formatAmount(minimum)} - ${formatAmount(maximum)}`
      : formatAmount(minimum ?? maximum);
  const currency = salary.currency ? `${salary.currency} ` : "";
  const period = salary.period ? ` / ${salary.period}` : "";

  return `${currency}${amount}${period}`;
}

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-[22px] border border-[#E5E5E5] bg-white p-5 transition-all duration-200 hover:border-[#1936B8]/20 hover:shadow-[0_8px_24px_-18px_rgba(24,24,27,0.2)]">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm font-medium text-[#71717A]">{title}</p>

        <div className="rounded-xl bg-[#1936B8]/[0.07] p-2.5">
          <Icon size={19} className="text-[#1936B8]" />
        </div>
      </div>

      <h3 className="text-3xl font-semibold tracking-tight text-[#18181B]">
        {value}
      </h3>

      <p className="mt-1 text-xs text-[#A1A1AA]">{description}</p>
    </div>
  );
}

function SectionHeading({ title, action, onClick }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-lg font-semibold tracking-tight text-[#18181B]">
        {title}
      </h2>

      {action && (
        <button
          onClick={onClick}
          className="flex items-center gap-1 text-sm font-semibold text-[#1936B8] transition hover:text-[#142B91]"
        >
          {action}
          <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

function EmptyState({
  message,
  description = "Your activity will appear here.",
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[22px] border border-[#E5E5E5] bg-white px-5 py-12 text-center">
      <div className="mb-3 rounded-full bg-[#1936B8]/[0.07] p-4">
        <BriefcaseBusiness size={24} className="text-[#1936B8]" />
      </div>

      <p className="font-medium text-[#18181B]">{message}</p>

      <p className="mt-1 text-sm text-[#A1A1AA]">{description}</p>
    </div>
  );
}

export default function Overview({
  user = { name: "Thant" },
  savedJobs = [],
  loadingSavedJobs = false,
  onNavigate = () => {},
  onSaveJob = () => {},
  onApplyJob = () => {},
}) {
  const [applications, setApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [careerInterests, setCareerInterests] = useState([]);
  const [loadingCareerInterests, setLoadingCareerInterests] = useState(true);
  const [careerInterestsError, setCareerInterestsError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchPublishedJobs = async () => {
      try {
        const response = await api.get("/v1/jobs", {
          params: { page: 1 },
        });

        const allJobs = getJobsFromResponse(response);
        const lastPage = getLastPage(response);

        if (lastPage > 1) {
          const remainingResponses = await Promise.all(
            Array.from({ length: lastPage - 1 }, (_, index) =>
              api.get("/v1/jobs", {
                params: { page: index + 2 },
              }),
            ),
          );

          remainingResponses.forEach((pageResponse) => {
            allJobs.push(...getJobsFromResponse(pageResponse));
          });
        }

        if (active) {
          setJobs(allJobs);
        }
      } catch (error) {
        console.error("Failed to fetch recommended jobs:", error);

        if (active) {
          setJobsError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load recommended jobs.",
          );
        }
      } finally {
        if (active) setLoadingJobs(false);
      }
    };

    fetchPublishedJobs();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const fetchCareerInterests = async () => {
      try {
        const response = await api.get("/v1/profile/career-interests");
        const payload =
          response?.data?.data ?? response?.data ?? response;
        const selectedInterests = Array.isArray(payload)
          ? payload
          : payload?.interests ?? [];
        const customInterests = Array.isArray(payload?.custom_interests)
          ? payload.custom_interests
          : [];
        const interestNames = [...selectedInterests, ...customInterests]
          .map((interest) =>
            typeof interest === "string"
              ? interest
              : interest?.name || interest?.label || "",
          )
          .map((interest) => interest.trim())
          .filter(Boolean);

        if (active) {
          setCareerInterests([...new Set(interestNames)]);
        }
      } catch (error) {
        console.error("Failed to fetch career interests:", error);

        if (active) {
          setCareerInterestsError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load your career interests.",
          );
        }
      } finally {
        if (active) setLoadingCareerInterests(false);
      }
    };

    fetchCareerInterests();

    return () => {
      active = false;
    };
  }, []);

  // Fetch the logged-in user's applications from Laravel.
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get("/v1/applications/my-applications");

        const applicationData = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.applications)
            ? response.applications
            : [];

        setApplications(applicationData);
      } catch (error) {
        console.error("Failed to fetch applications:", error);
        setApplications([]);
      } finally {
        setLoadingApplications(false);
      }
    };

    fetchApplications();
  }, []);

  // Normalize saved jobs into a Set of actual job IDs.
  const savedJobIds = useMemo(() => {
    if (savedJobs instanceof Set) {
      return new Set(
        [...savedJobs]
          .map(Number)
          .filter((id) => Number.isFinite(id) && id > 0),
      );
    }

    if (!Array.isArray(savedJobs)) {
      return new Set();
    }

    return new Set(
      savedJobs
        .map((saved) => {
          if (typeof saved === "number" || typeof saved === "string") {
            return Number(saved);
          }

          return Number(saved?.job_id ?? saved?.job?.id ?? saved?.id);
        })
        .filter((id) => Number.isFinite(id) && id > 0),
    );
  }, [savedJobs]);

  // Normalize application statuses before calculating statistics.
  const getStatus = (status) =>
    getDisplayValue(status, "submitted").toLowerCase().replaceAll("_", " ");

  const shortlistedCount = applications.filter(
    (application) => getStatus(application.status) === "shortlisted",
  ).length;

  const rejectedCount = applications.filter(
    (application) => getStatus(application.status) === "rejected",
  ).length;

  const submittedCount = applications.filter((application) =>
    ["submitted", "under review"].includes(getStatus(application.status)),
  ).length;

  const savedCount = savedJobIds.size;

  // Get the three most recent applications.
  const recentApplications = [...applications]
    .sort(
      (a, b) =>
        new Date(b.applied_at || b.created_at || 0) -
        new Date(a.applied_at || a.created_at || 0),
    )
    .slice(0, 3);

  const recommendedJobs = useMemo(() => {
    if (careerInterests.length === 0) return [];

    return jobs
      .map((job) => ({
        ...job,
        recommendation: getJobInterestMatch(job, careerInterests),
      }))
      .filter((job) => job.recommendation.matchPercent > 0)
      .sort(
        (a, b) =>
          b.recommendation.score - a.recommendation.score ||
          new Date(b.created_at || 0) - new Date(a.created_at || 0),
      )
      .slice(0, 3);
  }, [careerInterests, jobs]);

  return (
    <div className="space-y-7">
      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#18181B] sm:text-[36px]">
            Hi, {user?.name?.split(" ")[0] || "there"}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#71717A] sm:text-base">
            Track your applications, discover opportunities, and take the next
            step in your career.
          </p>
        </div>

        <button
          onClick={() => onNavigate("browse")}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#181818] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#142B91]"
        >
          Find jobs
          <ArrowRight size={16} />
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Applications"
          value={loadingApplications ? "..." : applications.length}
          description="Total jobs applied"
          icon={FileText}
        />

        <StatCard
          title="Saved Jobs"
          value={loadingSavedJobs ? "..." : savedCount}
          description="Jobs saved for later"
          icon={Bookmark}
        />

        <StatCard
          title="Shortlisted"
          value={loadingApplications ? "..." : shortlistedCount}
          description="Applications shortlisted"
          icon={CheckCircle2}
        />

        <StatCard
          title="Rejected"
          value={loadingApplications ? "..." : rejectedCount}
          description="Applications not selected"
          icon={XCircle}
        />
{/* 
        <StatCard
          title="Applications in Progress"
          value={loadingApplications ? "..." : submittedCount}
          description="Awaiting employer response"
          icon={Hourglass}
        /> */}
      </section>

      {/* Recent Applications */}
      <section>
        <SectionHeading
          title="Recent Applications"
          action="View all"
          onClick={() => onNavigate("applications")}
        />

        {loadingApplications ? (
          <div className="rounded-[22px] border border-[#E5E5E5] bg-white px-5 py-12 text-center text-sm text-[#71717A]">
            Loading applications...
          </div>
        ) : recentApplications.length > 0 ? (
          <div className="overflow-hidden rounded-[22px] border border-[#E5E5E5] bg-white">
            {recentApplications.map((application, index) => {
              const company = getCompanyName(application);
              const companyLogo = getCompanyLogo(application);
              const position = getJobTitle(application);

              const appliedDate =
                application.applied_at ||
                application.created_at ||
                application.date;

              return (
                <div
                  key={application.id}
                  className={`flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center ${
                    index !== recentApplications.length - 1
                      ? "border-b border-[#F0F0F0]"
                      : ""
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1936B8]/[0.07] font-semibold text-[#1936B8]">
                      {company.charAt(0).toUpperCase()}
                      {companyLogo && (
                        <img
                          src={companyLogo}
                          alt={`${company} logo`}
                          className="absolute h-11 w-11 rounded-xl bg-white object-contain"
                          onError={(event) => event.currentTarget.remove()}
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-[#18181B]">
                        {position}
                      </h3>

                      <p className="mt-1 text-sm text-[#71717A]">{company}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <span className="text-xs text-[#A1A1AA]">
                      {appliedDate
                        ? new Date(appliedDate).toLocaleDateString()
                        : "Recently applied"}
                    </span>

                    <StatusBadge status={application.status} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState message="No applications yet" />
        )}
      </section>

      {/* Recommended Jobs */}
      <section>
        <SectionHeading
          title="Recommended Jobs"
          action={careerInterests.length > 0 ? "Explore jobs" : "Set interests"}
          onClick={() =>
            onNavigate(careerInterests.length > 0 ? "browse" : "profile")
          }
        />

        {loadingJobs || loadingCareerInterests ? (
          <div className="rounded-[22px] border border-[#E5E5E5] bg-white px-5 py-12 text-center text-sm text-[#71717A]">
            Loading recommended jobs...
          </div>
        ) : jobsError || careerInterestsError ? (
          <EmptyState message={jobsError || careerInterestsError} />
        ) : careerInterests.length === 0 ? (
          <EmptyState
            message="Add career interests in your profile to get personalized recommendations."
            description="Choose job categories or add custom interests in your profile."
          />
        ) : recommendedJobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {recommendedJobs.map((job) => {
              const jobId = Number(job.id);
              const isSaved = savedJobIds.has(jobId);

              const company = getCompanyName(job);
              const companyLogo = getCompanyLogo(job);
              const position = getJobTitle(job);

              const location = getDisplayValue(
                job.location,
                "Location not specified",
              );

              const employmentType = getDisplayValue(
                job.type || job.employment_type,
                "Full-time",
              );

              const salary = getJobSalary(job);
              const match = job.recommendation.matchPercent;

              return (
                <div
                  key={job.id}
                  className="rounded-[22px] border border-[#E5E5E5] bg-white p-5 transition-all duration-200 hover:border-[#1936B8]/20 hover:shadow-[0_8px_24px_-18px_rgba(24,24,27,0.2)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1936B8]/[0.07] text-lg font-semibold text-[#1936B8]">
                        {company.charAt(0).toUpperCase()}
                        {companyLogo && (
                          <img
                            src={companyLogo}
                            alt={`${company} logo`}
                            className="absolute h-12 w-12 rounded-xl bg-white object-contain"
                            onError={(event) => event.currentTarget.remove()}
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#18181B]">
                          {position}
                        </h3>

                        <p className="mt-1 truncate text-sm text-[#71717A]">
                          {company}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onSaveJob(jobId)}
                      title={isSaved ? "Remove saved job" : "Save job"}
                      className={`rounded-full p-2 transition ${
                        isSaved
                          ? "bg-[#1936B8]/[0.08] text-[#1936B8]"
                          : "bg-[#F4F4F5] text-[#71717A] hover:bg-[#1936B8]/[0.07] hover:text-[#1936B8]"
                      }`}
                    >
                      <Bookmark
                        size={17}
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#71717A]">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {location}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock3 size={14} />
                      {employmentType}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F0F0F0] pt-4">
                    <div>
                      <p className="text-sm font-medium text-[#18181B]">
                        {salary}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#1936B8]">
                        <Target size={13} />
                        {match}% match
                      </p>
                    </div>

                    <button
                      onClick={() => onApplyJob(job)}
                      className="rounded-full bg-[#1936B8] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#142B91]"
                    >
                      View job
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            message="No published jobs match your career interests yet."
            description="Try broader interests or explore all published jobs."
          />
        )}
      </section>
    </div>
  );
}
