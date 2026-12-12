
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../../../services/axios";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  Building2,
  Users,
  SlidersHorizontal,
  X,
  Globe,
  BadgeCheck,
  ChevronDown,
} from "lucide-react";

const getCompanyLocation = (address) =>
  [address?.township?.name, address?.district?.name, address?.state?.name, address?.country?.name]
    .filter(Boolean)
    .join(", ") || "Location not specified";
const CompanyLogo = ({ company, large = false }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-zinc-100 bg-white ${
        large ? "h-16 w-16" : "h-14 w-14"
      }`}
    >
      {!imageError && company.logo ? (
        <img
          src={company.logo}
          alt={`${company.name} logo`}
          className="h-full w-full object-contain p-2"
          onError={() => setImageError(true)}
        />
      ) : (
        <Building2
          size={large ? 28 : 24}
          className="text-[#F97316]"
        />
      )}
    </div>
  );
};

function CompanyCard({ company }) {
  return (
    <article className="group flex h-full flex-col rounded-[24px] border border-zinc-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-[0_16px_40px_rgba(24,24,27,0.06)] sm:p-6">
      {/* Company Header */}
      <div className="flex items-start justify-between gap-3">
        <CompanyLogo company={company} />

        {company.featured && (
          <span className="rounded-full bg-[#FFF7ED] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#EA580C]">
            Featured
          </span>
        )}
      </div>

      {/* Company Information */}
      <div className="mt-5 flex-1">
        <h3 className="text-lg font-semibold tracking-tight text-[#18181B] transition group-hover:text-[#EA580C]">
          {company.name}
        </h3>

        <p className="mt-1 text-xs font-medium text-zinc-500">
          {company.category}
        </p>

        <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-500">
          {company.description}
        </p>

        {/* Details */}
        <div className="mt-5 space-y-3">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <MapPin size={15} className="shrink-0 text-zinc-400" />
            {company.location}
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Users size={15} className="shrink-0 text-zinc-400" />
            {company.employees} employees
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4">
        <p className="text-xs text-zinc-500">
          {company.founded_year ? `Established ${company.founded_year}` : "Company profile"}
        </p>

        <Link
          to={`/companies/${company.id}`}
          className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#F97316]"
        >
          View Profile
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </article>
  );
}

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Industries");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");
  const [sortBy, setSortBy] = useState("Most Openings");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchCompanies = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await axiosClient.get("/v1/public/companies");
        const payload =
          response?.companies ??
          response?.data?.companies ??
          response?.data?.data?.companies ??
          response?.data;
        const records = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];

        if (active) {
          setCompanies(records.map((company) => ({
            ...company,
            category: company.industry || "Other",
            location: getCompanyLocation(company.address),
            employees: company.company_size || "Not specified",
            openings: 0,
            description: company.description || "More company information coming soon.",
            logo: company.logo || company.logo_url || null,
            featured: false,
          })));
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError.message || "Unable to load companies. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchCompanies();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => ["All Industries", ...new Set(companies.map((company) => company.category).filter(Boolean))],
    [companies],
  );

  const locations = useMemo(
    () => ["All Locations", ...new Set(companies.map((company) => company.location).filter(Boolean))],
    [companies],
  );

  const filteredCompanies = useMemo(() => {
    let result = companies.filter((company) => {
      const matchesSearch =
        company.name.toLowerCase().includes(search.toLowerCase()) ||
        company.category.toLowerCase().includes(search.toLowerCase()) ||
        company.description.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "All Industries" ||
        company.category === selectedCategory;

      const matchesLocation =
        selectedLocation === "All Locations" ||
        company.location === selectedLocation;

      return matchesSearch && matchesCategory && matchesLocation;
    });

    if (sortBy === "Most Openings") {
      result.sort((a, b) => b.openings - a.openings);
    } else if (sortBy === "Company Name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [companies, search, selectedCategory, selectedLocation, sortBy]);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("All Industries");
    setSelectedLocation("All Locations");
    setSortBy("Most Openings");
  };

  const hasActiveFilters =
    search !== "" ||
    selectedCategory !== "All Industries" ||
    selectedLocation !== "All Locations";

  return (
    <main className="min-h-screen bg-[#FAFAFA] pb-20 pt-28 sm:pt-32">

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-5 sm:px-7 lg:px-1">
        <div className="relative overflow-hidden rounded-[32px] bg-[#18181B] px-6 py-12 sm:px-10 sm:py-16 lg:px-14">
          {/* Decorative Background */}
          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-8 -top-20 h-56 w-56 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-[#F97316]/10 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-orange-300">
              <Building2 size={15} />
              Discover organizations
            </div>

            <h1 className="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Find the right company
              <span className="text-[#F97316]"> for your future.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-zinc-400 sm:text-base">
              Explore organizations, learn about their work culture,
              and discover career opportunities that match your ambitions.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <div>
                <p className="text-2xl font-semibold text-white">
                  {companies.length}+
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  Companies listed
                </p>
              </div>

            </div>
          </div>

          {/* Decorative Icon */}
          <div className="pointer-events-none absolute bottom-8 right-10 hidden h-44 w-44 items-center justify-center rounded-[40px] border border-white/10 bg-white/[0.04] lg:flex">
            <Building2
              size={90}
              strokeWidth={0.8}
              className="text-[#F97316]/80"
            />
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="sticky top-[100px] z-40 mx-auto mt-10 max-w-7xl px-5 sm:px-7 lg:px-1">
        <div className="rounded-[24px] border border-zinc-200 bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row">
            {/* Search */}
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search companies or industries..."
                className="h-12 w-full rounded-xl border border-zinc-200 bg-[#FAFAFA] pl-11 pr-4 text-sm text-[#18181B] outline-none transition placeholder:text-zinc-400 focus:border-[#F97316] focus:bg-white focus:ring-4 focus:ring-orange-500/10"
              />
            </div>

            {/* Location */}
            <div className="relative lg:w-56">
              <MapPin
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
              />

              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="h-12 w-full appearance-none rounded-xl border border-zinc-200 bg-[#FAFAFA] pl-11 pr-10 text-sm text-zinc-600 outline-none transition focus:border-[#F97316]"
              >
                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400"
              />
            </div>

            {/* Mobile Filter Button */}
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-zinc-200 px-5 text-sm font-medium text-zinc-700 transition hover:bg-[#FFF7ED] hover:text-[#EA580C] lg:hidden"
            >
              <SlidersHorizontal size={17} />
              Filters
            </button>
          </div>

          {/* Category Filters */}
          <div
            className={`mt-4 flex flex-wrap gap-2 ${
              showFilters ? "flex" : "hidden lg:flex"
            }`}
          >
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                  selectedCategory === category
                    ? "bg-[#18181B] text-white"
                    : "bg-[#F4F4F5] text-zinc-600 hover:bg-[#FFF7ED] hover:text-[#EA580C]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Company Results */}
      <section className="mx-auto mt-10 max-w-7xl px-5 sm:px-7 lg:px-1">

        {/* Results Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#18181B]">
              Explore companies
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Showing {filteredCompanies.length} companies
            </p>
          </div>

          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center gap-1 text-xs font-medium text-zinc-500 transition hover:text-[#EA580C]"
              >
                <X size={14} />
                Clear filters
              </button>
            )}

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-10 appearance-none rounded-xl border border-zinc-200 bg-white pl-4 pr-9 text-xs font-medium text-zinc-600 outline-none focus:border-[#F97316]"
              >
                <option>Most Openings</option>
                <option>Company Name</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
            </div>
          </div>
        </div>

        {/* Company Grid */}
        {loading ? (
          <div className="rounded-[24px] border border-zinc-200 bg-white px-6 py-16 text-center text-sm text-zinc-500">
            Loading companies...
          </div>
        ) : error ? (
          <div className="rounded-[24px] border border-red-200 bg-white px-6 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-full bg-[#18181B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#F97316]"
            >
              Try again
            </button>
          </div>
        ) : filteredCompanies.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredCompanies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>
        ) : (
          <div className="rounded-[24px] border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#F97316]">
              <Building2 size={28} />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-[#18181B]">
              No companies found
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-full bg-[#18181B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#F97316]"
            >
              Clear all filters
            </button>
          </div>
        )}
      </section>

      {/* Employer CTA */}
      <section className="mx-auto mt-20 max-w-7xl px-5 sm:px-7 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-orange-100 bg-[#FFF7ED] p-7 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
              For employers
            </span>

            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#18181B] sm:text-3xl">
              Build your team with NextStep.
            </h2>

            <p className="mt-3 text-sm leading-7 text-zinc-600">
              Connect with talented candidates, publish opportunities,
              and find the right people for your organization.
            </p>
          </div>

          <Link
            to="/company/register"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#18181B] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#F97316]"
          >
            Register your company
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}
