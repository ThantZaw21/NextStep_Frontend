import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  ArrowUpRight,
  X,
  Users,
  ChevronDown,
  Building2,
} from "lucide-react";
import axiosClient from "../../../services/axios";

const ALL = "All";

const COVERS = [
  "from-[#0F1B4C] via-[#1936B8] to-[#5278E8]",
  "from-[#18181B] via-[#30394D] to-[#59677F]",
  "from-[#1936B8] via-[#4166D5] to-[#91A9F5]",
  "from-[#10233F] via-[#1D426D] to-[#4385B9]",
];

const getLocation = (address) =>
  [
    address?.township?.name,
    address?.district?.name,
    address?.state?.name,
    address?.country?.name,
  ]
    .filter(Boolean)
    .join(", ");

const toCompany = (c) => ({
  id: c.id,
  name: c.name || "Unnamed company",
  industry: c.industry || "Other",
  location: getLocation(c.address),
  size: c.company_size,
  founded: c.founded_year,
  description: c.description || "",
  logo: c.logo || c.logo_url || null,
});

function Logo({ company }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/80 bg-white/90 shadow-[0_8px_24px_-10px_rgba(15,23,42,0.3)] backdrop-blur-xl">
      {company.logo && !failed ? (
        <img
          src={company.logo}
          alt={`${company.name} logo`}
          onError={() => setFailed(true)}
          className="h-full w-full object-contain p-2.5"
        />
      ) : (
        <span className="text-2xl font-semibold tracking-tight text-[#1936B8]">
          {company.name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function CompanyCard({ company }) {
  const [failed, setFailed] = useState(false);

  return (
    <li>
      <Link
        to={`/companies/${company.id}`}
        className="group relative block overflow-hidden rounded-[26px] border border-white/90 bg-white/75 p-5 shadow-[0_12px_35px_-18px_rgba(15,23,42,0.22)] backdrop-blur-2xl transition-all duration-500 hover:-translate-y-1.5 hover:border-[#1936B8]/25 hover:shadow-[0_25px_55px_-20px_rgba(25,54,184,0.24)]"
      >
        {/* Glass reflections */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[#1936B8]/[0.07] blur-3xl transition-all duration-500 group-hover:bg-[#1936B8]/[0.14]" />
        <div className="pointer-events-none absolute -left-16 bottom-0 h-36 w-36 rounded-full bg-sky-300/10 blur-3xl" />

        {/* Header */}
        <div className="relative flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="relative flex h-[68px] w-[68px] items-center justify-center rounded-[20px] border border-white bg-gradient-to-br from-white via-white to-slate-100 shadow-[0_8px_22px_-10px_rgba(15,23,42,0.3)]">
              <div className="absolute inset-0 rounded-[20px] bg-gradient-to-br from-white/80 to-transparent" />
              {company.logo && !failed ? (
                <img
                  src={company.logo}
                  alt={`${company.name} logo`}
                  onError={() => setFailed(true)}
                  className="relative h-full w-full rounded-[20px] object-contain p-3"
                />
              ) : (
                <span className="relative text-2xl font-bold text-[#1936B8]">
                  {company.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="min-w-0 pt-1">
              <h3 className="max-w-[190px] truncate text-[17px] font-bold tracking-tight text-[#18181B] transition-colors group-hover:text-[#1936B8]">
                {company.name}
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {company.industry}
              </p>
              {company.founded && (
                <p className="mt-1 text-[10px] font-medium tracking-wide text-slate-400">
                  ESTABLISHED {company.founded}
                </p>
              )}
            </div>
          </div>

          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200/70 bg-white/70 text-slate-400 shadow-sm backdrop-blur-xl transition-all duration-300 group-hover:rotate-45 group-hover:border-[#1936B8] group-hover:bg-[#1936B8] group-hover:text-white">
            <ArrowUpRight size={17} />
          </span>
        </div>

        {/* Description */}
        <div className="relative mt-7">
          <div className="mb-3 h-px w-full bg-gradient-to-r from-[#1936B8]/25 via-slate-200/70 to-transparent" />

          <p className="line-clamp-3 min-h-[60px] text-[13px] leading-[1.8] text-slate-600">
            {company.description ||
              "Discover this company and explore its career opportunities."}
          </p>
        </div>

        {/* Bottom details */}
        <div className="relative mt-6 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white bg-white/80 text-[#1936B8] shadow-sm">
              <MapPin size={14} />
            </span>
            <span className="truncate text-xs font-medium text-slate-500">
              {company.location || "Location not listed"}
            </span>
          </div>

          {company.size && (
            <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-white bg-white/75 px-3 py-2 text-[11px] font-semibold text-slate-600 shadow-sm">
              <Users size={13} className="text-[#1936B8]" />
              {company.size}
            </span>
          )}
        </div>

        {/* Bottom accent */}
        <div className="absolute bottom-0 left-0 h-[3px] w-0 bg-gradient-to-r from-[#1936B8] to-blue-300 transition-all duration-500 group-hover:w-full" />
      </Link>
    </li>
  );
}

function CardSkeleton() {
  return (
    <li className="animate-pulse overflow-hidden rounded-[24px] border border-white bg-white/70 shadow-sm">
      <div className="h-[104px] bg-slate-200/80" />
      <div className="px-5 pb-5 sm:px-6">
        <div className="-mt-9 h-[68px] w-[68px] rounded-2xl border-4 border-white bg-slate-200" />
        <div className="mt-5 h-4 w-1/2 rounded bg-slate-200" />
        <div className="mt-2 h-3 w-1/3 rounded bg-slate-200" />
        <div className="mt-5 h-3 w-full rounded bg-slate-200" />
        <div className="mt-2 h-3 w-4/5 rounded bg-slate-200" />
        <div className="mt-7 h-3 w-2/3 rounded bg-slate-200" />
      </div>
    </li>
  );
}

function Select({ label, value, onChange, children }) {
  return (
    <label className="relative block min-w-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full cursor-pointer appearance-none rounded-xl border border-transparent bg-transparent pl-4 pr-10 text-sm font-medium text-slate-600 outline-none transition hover:bg-white/60 focus-visible:border-[#1936B8]/20 focus-visible:bg-white/80 focus-visible:ring-2 focus-visible:ring-[#1936B8]/15"
      >
        {children}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
      />
    </label>
  );
}

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState(ALL);
  const [location, setLocation] = useState(ALL);
  const [sortBy, setSortBy] = useState("name");

  useEffect(() => {
    const pageRoot = document.documentElement;
    pageRoot.classList.add("scrollbar-hide");

    return () => {
      pageRoot.classList.remove("scrollbar-hide");
    };
  }, []);

  const fetchCompanies = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosClient.get("/v1/public/companies");
      const payload = response?.data ?? response;
      const records =
        payload?.companies ?? payload?.data?.companies ?? payload?.data ?? [];
      const list = Array.isArray(records) ? records : records?.data;

      setCompanies(Array.isArray(list) ? list.map(toCompany) : []);
    } catch (e) {
      setError(
        e.response?.data?.message ||
          e.message ||
          "Please check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const industries = useMemo(
    () => [...new Set(companies.map((c) => c.industry))].sort(),
    [companies],
  );

  const locations = useMemo(
    () => [...new Set(companies.map((c) => c.location).filter(Boolean))].sort(),
    [companies],
  );

  const results = useMemo(() => {
    const term = search.trim().toLowerCase();

    return companies
      .filter(
        (c) =>
          (industry === ALL || c.industry === industry) &&
          (location === ALL || c.location === location) &&
          `${c.name} ${c.industry} ${c.description}`
            .toLowerCase()
            .includes(term),
      )
      .sort((a, b) =>
        sortBy === "newest"
          ? (b.founded || 0) - (a.founded || 0)
          : a.name.localeCompare(b.name),
      );
  }, [companies, search, industry, location, sortBy]);

  const filtered = search !== "" || industry !== ALL || location !== ALL;

  const clearFilters = () => {
    setSearch("");
    setIndustry(ALL);
    setLocation(ALL);
  };

  return (
    <main className="min-h-screen bg-[#F6F7FB] bg-[radial-gradient(ellipse_at_12%_5%,rgba(25,54,184,0.07),transparent_32%),radial-gradient(ellipse_at_90%_35%,rgba(120,150,255,0.08),transparent_30%)] pb-20 text-[#18181B]">
      <header className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6 sm:pt-32">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#1936B8]">
              Company directory
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Discover companies.
            </h1>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Find the teams, people, and opportunities worth exploring.
            </p>
          </div>

          <Link
            to="/company/register"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/90 bg-white/70 px-5 py-3 text-sm font-semibold text-[#18181B] shadow-[0_6px_24px_-14px_rgba(15,23,42,0.3)] backdrop-blur-xl transition hover:border-[#1936B8]/20 hover:bg-white hover:text-[#1936B8]"
          >
            Register your company
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Liquid glass search and filter toolbar */}
        <div className="grid gap-1 rounded-2xl border border-white/90 bg-white/65 p-2 shadow-[0_12px_40px_-20px_rgba(15,23,42,0.2)] backdrop-blur-2xl md:grid-cols-[minmax(0,1fr)_230px_190px] md:divide-x md:divide-slate-200/60">
          <label className="relative block min-w-0">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#1936B8]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies or industries..."
              aria-label="Search companies"
              className="h-12 w-full rounded-xl bg-transparent pl-12 pr-4 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus-visible:bg-white/70 focus-visible:ring-2 focus-visible:ring-[#1936B8]/15"
            />
          </label>

          <Select label="Location" value={location} onChange={setLocation}>
            <option value={ALL}>All locations</option>
            {locations.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>

          <Select label="Sort companies" value={sortBy} onChange={setSortBy}>
            <option value="name">Name, A to Z</option>
            <option value="newest">Newest founded</option>
          </Select>
        </div>

        {/* Industry filters */}
        <div className="mt-7 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <span className="mr-2 shrink-0 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Industry
          </span>

          {[ALL, ...industries].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setIndustry(name)}
              aria-pressed={industry === name}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1936B8] ${
                industry === name
                  ? "border-[#1936B8] bg-[#1936B8] text-white shadow-[0_4px_14px_-5px_rgba(25,54,184,0.65)]"
                  : "border-white/90 bg-white/60 text-slate-600 shadow-sm backdrop-blur-lg hover:border-[#1936B8]/25 hover:bg-white hover:text-[#1936B8]"
              }`}
            >
              {name === ALL ? "All industries" : name}
            </button>
          ))}
        </div>

        {/* Results heading */}
        <div className="mb-5 mt-7 flex min-h-7 items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Building2 size={17} className="text-[#1936B8]" />
            <p
              className="text-sm font-semibold text-slate-800"
              aria-live="polite"
            >
              {loading
                ? "Loading companies..."
                : `${results.length} ${results.length === 1 ? "company" : "companies"} found`}
            </p>
          </div>

          {filtered && (
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#1936B8] transition hover:bg-white/80"
            >
              <X size={14} />
              Clear filters
            </button>
          )}
        </div>

        {error ? (
          <div className="rounded-2xl border border-white/90 bg-white/65 px-6 py-14 text-center shadow-sm backdrop-blur-xl">
            <Building2 size={30} className="mx-auto text-slate-300" />
            <p className="mt-4 font-semibold text-slate-800">
              Companies didn’t load
            </p>
            <p className="mt-2 text-sm text-slate-500">{error}</p>
            <button
              type="button"
              onClick={fetchCompanies}
              className="mt-5 rounded-full bg-[#1936B8] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#1936B8]/20 transition hover:bg-[#142C98]"
            >
              Try again
            </button>
          </div>
        ) : !loading && results.length === 0 ? (
          <div className="rounded-2xl border border-white/90 bg-white/65 px-6 py-14 text-center shadow-sm backdrop-blur-xl">
            <Search size={28} className="mx-auto text-slate-300" />
            <p className="mt-4 font-semibold text-slate-800">
              {filtered
                ? "No companies match your filters"
                : "No companies listed yet"}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {filtered
                ? "Try changing your search or selected filters."
                : "Companies will appear here when they register."}
            </p>
            {filtered && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 text-sm font-semibold text-[#1936B8] hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? [1, 2, 3, 4, 5, 6].map((i) => <CardSkeleton key={i} />)
              : results.map((company) => (
                  <CompanyCard key={company.id} company={company} />
                ))}
          </ul>
        )}
      </section>
    </main>
  );
}
