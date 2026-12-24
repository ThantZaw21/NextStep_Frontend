import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  Clock3,
  LoaderCircle,
  MapPin,
  Search,
  X,
} from "lucide-react";
import axiosClient from "../../../../services/axios";

const PAGE_SIZE = 10;
const API_PAGE_SIZE = 20;

const getJobLink = (link) =>
  typeof link === "string" && /^https?:\/\//i.test(link) ? link : null;

const getPlainSnippet = (snippet) => {
  const decoder = document.createElement("textarea");
  decoder.innerHTML = String(snippet).replace(/<[^>]*>/g, " ");

  return decoder.value.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
};

const sortByLatest = (items) =>
  [...items].sort((first, second) => {
    const firstDate = Date.parse(first.updated ?? "");
    const secondDate = Date.parse(second.updated ?? "");
    const firstTimestamp = Number.isNaN(firstDate) ? 0 : firstDate;
    const secondTimestamp = Number.isNaN(secondDate) ? 0 : secondDate;

    return secondTimestamp - firstTimestamp;
  });

export default function GlobalJobs() {
  const [keywords, setKeywords] = useState("");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);
  const [latestResults, setLatestResults] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const initialSearchStarted = useRef(false);
  const jobPagesCache = useRef(new Map());
  const activeSearch = useRef({
    keywords: "jobs",
    location: "",
    latestFirst: true,
  });

  const searchJobs = useCallback(
    async (
      requestedKeywords,
      requestedLocation,
      requestedPage = 1,
      latestFirst = false,
    ) => {
      const searchKeywords = requestedKeywords.trim();

      if (!searchKeywords) {
        setError("Enter a job title or keyword to search.");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const searchLocation = requestedLocation.trim();
        const pagesPerApiPage = API_PAGE_SIZE / PAGE_SIZE;
        const apiPage = Math.ceil(requestedPage / pagesPerApiPage);
        const cacheKey = JSON.stringify([
          searchKeywords,
          searchLocation,
          apiPage,
          latestFirst,
        ]);
        let cachedPage = jobPagesCache.current.get(cacheKey);

        if (!cachedPage) {
          const response = await axiosClient.post("/v1/global-jobs/search", {
            keywords: searchKeywords,
            location: searchLocation,
            page: apiPage,
          });
          const result = response?.data ?? response;

          if (!Array.isArray(result?.jobs)) {
            throw new Error(
              "The global job search returned an invalid response.",
            );
          }

          cachedPage = {
            jobs: latestFirst ? sortByLatest(result.jobs) : result.jobs,
            totalCount: Number(result.totalCount) || 0,
          };
          jobPagesCache.current.set(cacheKey, cachedPage);
        }

        const pageOffset =
          ((requestedPage - 1) % pagesPerApiPage) * PAGE_SIZE;
        setJobs(cachedPage.jobs.slice(pageOffset, pageOffset + PAGE_SIZE));
        setTotalCount(cachedPage.totalCount);
        setPage(requestedPage);
        setHasSearched(true);
        setLatestResults(latestFirst);
        activeSearch.current = {
          keywords: searchKeywords,
          location: searchLocation,
          latestFirst,
        };
      } catch (requestError) {
        setJobs([]);
        setTotalCount(0);
        setError(
          requestError.message ||
            "Unable to search global jobs. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (initialSearchStarted.current) return;

    initialSearchStarted.current = true;
    searchJobs("jobs", "", 1, true);
  }, [searchJobs]);

  useEffect(() => {
    const pageRoot = document.documentElement;
    pageRoot.classList.add("scrollbar-hide");

    return () => {
      pageRoot.classList.remove("scrollbar-hide");
    };
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    jobPagesCache.current.clear();
    const searchKeywords = keywords.trim();
    searchJobs(searchKeywords || "jobs", location, 1, !searchKeywords);
  };

  const clearSearch = () => {
    setKeywords("");
    setLocation("");
    jobPagesCache.current.clear();
    searchJobs("jobs", "", 1, true);
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <main className="min-h-screen bg-[#FAFAFA] px-4 pb-16 pt-28 text-[#18181B] sm:px-6">
      <div className="mx-auto max-w-5xl">
        <section className="overflow-hidden rounded-3xl border border-[#E5E5E5] bg-white shadow-[0_4px_24px_rgba(24,24,27,0.035)]">
          <div className="bg-gradient-to-br from-[#1936B8] to-[#334FCB] px-6 py-6 text-white sm:px-9 sm:py-7">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
              <BriefcaseBusiness size={14} />
              Worldwide opportunities
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Explore global jobs
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/80">
              Search opportunities from employers and job boards around the
              world.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5">
              <BriefcaseBusiness size={16} />
              <span className="text-xs font-medium text-white/80">
                Total jobs
              </span>
              <span className="text-sm font-bold tabular-nums">
                {loading && !hasSearched
                  ? "Loading..."
                  : totalCount.toLocaleString()}
              </span>
            </div>
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="mt-4 grid gap-3 rounded-2xl border border-[#E5E5E5] bg-white p-3 shadow-[0_4px_20px_rgba(24,24,27,0.05)] sm:grid-cols-[1fr_1fr_auto] sm:p-4"
        >
          <label className="flex h-11 min-w-0 items-center gap-3 rounded-xl border border-[#E4E4E7] px-3.5 focus-within:border-[#1936B8] focus-within:ring-2 focus-within:ring-[#1936B8]/10">
            <Search size={17} className="shrink-0 text-[#71717A]" />
            <input
              value={keywords}
              onChange={(event) => setKeywords(event.target.value)}
              placeholder="Job title or keyword"
              aria-label="Job title or keyword"
              maxLength={255}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#A1A1AA]"
            />
            {(keywords || location) && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                title="Clear search"
                className="shrink-0 rounded-full p-1 text-[#A1A1AA] transition hover:bg-[#F4F4F5] hover:text-[#1936B8]"
              >
                <X size={15} />
              </button>
            )}
          </label>

          <label className="flex h-11 min-w-0 items-center gap-3 rounded-xl border border-[#E4E4E7] px-3.5 focus-within:border-[#1936B8] focus-within:ring-2 focus-within:ring-[#1936B8]/10">
            <MapPin size={17} className="shrink-0 text-[#71717A]" />
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Location (anywhere)"
              aria-label="Job location"
              maxLength={255}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#A1A1AA]"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-6 text-sm font-semibold text-white transition hover:bg-[#142B91] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Search size={17} />
            )}
            Search jobs
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {loading && !hasSearched && (
          <div className="mt-8 flex items-center justify-center gap-2 rounded-2xl border border-[#E5E5E5] bg-white py-12 text-sm text-[#71717A]">
            <LoaderCircle
              size={17}
              className="animate-spin text-[#1936B8]"
            />
            Loading global jobs...
          </div>
        )}

        {hasSearched && !error && (
          <section className="mt-8">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  {latestResults ? "Latest global jobs" : "Global search results"}
                </h2>
              </div>
              {totalPages > 1 && (
                <p className="text-xs text-[#71717A]">
                  Page {page} of {totalPages}
                </p>
              )}
            </div>

            {jobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D4D4D8] bg-white px-6 py-12 text-center text-sm text-[#71717A]">
                No global jobs matched your search. Try different keywords or
                location.
              </div>
            ) : (
              <div className="space-y-3">
                {jobs.map((job, index) => {
                  const link = getJobLink(job.link);
                  const title = job.title || "Untitled job";
                  const company = job.company || job.source;
                  const snippet = job.snippet
                    ? getPlainSnippet(job.snippet)
                    : "";

                  return (
                    <article
                      key={job.id ?? `${title}-${index}`}
                      className="rounded-2xl border border-[#E5E5E5] bg-white p-5 transition hover:border-[#1936B8]/30 hover:shadow-[0_8px_24px_rgba(24,24,27,0.06)] sm:p-6"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row">
                        <div className="min-w-0">
                          <h3 className="text-base font-semibold text-[#18181B]">
                            {link ? (
                              <a
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-[#1936B8]"
                              >
                                {title}
                              </a>
                            ) : (
                              title
                            )}
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#71717A]">
                            {company && (
                              <span className="inline-flex items-center gap-1.5">
                                <Building2 size={14} />
                                {company}
                              </span>
                            )}
                            {job.location && (
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin size={14} />
                                {job.location}
                              </span>
                            )}
                            {job.updated && (
                              <span className="inline-flex items-center gap-1.5">
                                <Clock3 size={14} />
                                {job.updated}
                              </span>
                            )}
                          </div>

                          {snippet && (
                            <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#52525B]">
                              {snippet}
                            </p>
                          )}

                          {(job.salary || job.type) && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {[job.salary, job.type].filter(Boolean).map(
                                (detail) => (
                                  <span
                                    key={detail}
                                    className="rounded-full bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-medium text-[#52525B]"
                                  >
                                    {detail}
                                  </span>
                                ),
                              )}
                            </div>
                          )}
                        </div>

                        {link && (
                          <a
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${title}`}
                            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-[#E4E4E7] px-3 text-xs font-semibold text-[#1936B8] transition hover:bg-[#EEF2FF]"
                          >
                            View job
                            <ArrowUpRight size={14} />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={loading || page <= 1}
                  onClick={() =>
                    searchJobs(
                      activeSearch.current.keywords,
                      activeSearch.current.location,
                      page - 1,
                      activeSearch.current.latestFirst,
                    )
                  }
                  className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-2 text-sm font-medium text-[#52525B] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={loading || page >= totalPages}
                  onClick={() =>
                    searchJobs(
                      activeSearch.current.keywords,
                      activeSearch.current.location,
                      page + 1,
                      activeSearch.current.latestFirst,
                    )
                  }
                  className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-2 text-sm font-medium text-[#52525B] transition hover:border-[#1936B8] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </section>
        )}

      </div>
    </main>
  );
}
