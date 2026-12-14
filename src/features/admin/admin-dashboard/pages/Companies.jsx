import { useEffect, useMemo, useState } from "react";
import axiosClient from "../../../../services/axios";
import {
  Search,
  Building2,
  BriefcaseBusiness,
  Code2,
  Layers3,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  MapPin,
  CalendarDays,
  Users,
  ChevronDown,
} from "lucide-react";

function Companies() {
  const [companiesData, setCompaniesData] = useState([]);
  const [statistics, setStatistics] = useState(null);

  const [search, setSearch] = useState("");
  const [industryFilter, setIndustryFilter] = useState("All");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pageSize = 5;

  // Fetch companies from Laravel API
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await axiosClient.get("/v1/admin/companies");

        setCompaniesData(response.data.companies ?? []);
        setStatistics(response.data.statistics ?? {});
      } catch (err) {
        setError(err.message || "Failed to load companies.");
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  // Format registration date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Get company location
  const getLocation = (company) => {
    const address = company.address;

    if (!address) return "Location not provided";

    // Adjust these fields if your Address model uses different names.
    const location = [
      address.city?.name ?? address.city,
      address.region?.name ?? address.region,
      address.country?.name ?? address.country,
    ].filter(Boolean);

    return location.length > 0 ? location.join(", ") : "Location not provided";
  };

  // Search and industry filtering
  const filteredCompanies = useMemo(() => {
    return companiesData.filter((company) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        company.name?.toLowerCase().includes(searchTerm) ||
        company.email?.toLowerCase().includes(searchTerm) ||
        company.industry?.toLowerCase().includes(searchTerm);

      const matchesIndustry =
        industryFilter === "All" || company.industry === industryFilter;

      return matchesSearch && matchesIndustry;
    });
  }, [companiesData, search, industryFilter]);

  // Available industries
  const industries = useMemo(() => {
    return [
      ...new Set(
        companiesData.map((company) => company.industry).filter(Boolean),
      ),
    ].sort();
  }, [companiesData]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCompanies.length / pageSize),
  );

  const paginatedCompanies = filteredCompanies.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleIndustryChange = (value) => {
    setIndustryFilter(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages));
  };

  // Statistics from backend
  const stats = [
    {
      label: "Total Companies",
      value: statistics?.total_companies ?? 0,
      icon: Building2,
      color: "bg-[#EEF3F8] text-[#163A63]",
    },
    {
      label: "Information Technology",
      value: statistics?.information_technology ?? 0,
      icon: BriefcaseBusiness,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Software Development",
      value: statistics?.software_development ?? 0,
      icon: Code2,
      color: "bg-violet-50 text-violet-600",
    },
    {
      label: "Other Industries",
      value: statistics?.other_industries ?? 0,
      icon: Layers3,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  // Loading skeleton
  if (loading) {
    return (
      <div className="mx-auto max-w-[1600px] animate-pulse space-y-7 pb-8">
        <div className="space-y-3">
          <div className="h-3 w-40 rounded bg-slate-200" />
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="h-3 w-72 rounded bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="rounded-[20px] border border-slate-100 bg-white p-5"
            >
              <div className="h-10 w-10 rounded-xl bg-slate-200" />
              <div className="mt-6 h-3 w-32 rounded bg-slate-200" />
              <div className="mt-3 h-9 w-20 rounded bg-slate-200" />
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-[22px] border border-slate-100 bg-white">
          <div className="border-b border-slate-100 p-6">
            <div className="h-4 w-48 rounded bg-slate-200" />
          </div>

          <div className="space-y-6 p-6">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-40 rounded bg-slate-200" />
                  <div className="h-3 w-56 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-7 pb-8 text-[#20212B]">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-[12px] font-medium text-[#9999AB]">
            Administration / Companies
          </p>

          <h1 className="text-[27px] font-bold tracking-[-1px] text-[#20212B]">
            Companies
          </h1>

          <p className="mt-1.5 text-[13px] text-[#88889A]">
            Manage and monitor companies registered on NextStep.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className={`rounded-[20px] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                index === 0
                  ? "bg-[#0B1F3A] text-white shadow-[0_10px_25px_rgba(11,31,58,0.16)]"
                  : "border border-[#EDEDF4] bg-white shadow-[0_3px_12px_rgba(30,30,60,0.025)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <p
                  className={`text-[12px] font-medium ${
                    index === 0 ? "text-white/75" : "text-[#9292A3]"
                  }`}
                >
                  {stat.label}
                </p>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-[13px] ${
                    index === 0 ? "bg-white text-[#0B1F3A]" : stat.color
                  }`}
                >
                  <Icon size={19} strokeWidth={1.9} />
                </div>
              </div>

              <div className="mt-5">
                <h2 className="text-[30px] font-bold tracking-[-1px]">
                  {stat.value.toLocaleString()}
                </h2>
              </div>

              <p
                className={`mt-2 text-[10px] ${
                  index === 0 ? "text-white/65" : "text-[#A1A1B0]"
                }`}
              >
                Registered on NextStep
              </p>
            </div>
          );
        })}
      </div>

      {/* Companies Table */}
      <section className="overflow-hidden rounded-[22px] border border-[#EDEDF4] bg-white shadow-[0_3px_12px_rgba(30,30,60,0.025)]">
        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#F0F0F5] px-6 py-5 xl:flex-row xl:items-center">
          <div>
            <h2 className="text-[15px] font-bold text-[#242433]">
              Registered Companies
            </h2>

            <p className="mt-1 text-[11px] text-[#9999AA]">
              View and manage all registered company accounts.
            </p>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1B0]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search companies..."
                className="w-full rounded-[12px] border border-[#EAEAF2] bg-[#FAFAFD] py-3 pl-10 pr-4 text-[12px] text-[#343444] outline-none transition placeholder:text-[#AAAA B8] focus:border-[#163A63] focus:bg-white focus:ring-2 focus:ring-blue-100 sm:w-[230px]"
              />
            </div>

            <div className="relative">
              <select
                value={industryFilter}
                onChange={(e) => handleIndustryChange(e.target.value)}
                className="w-full appearance-none rounded-[12px] border border-[#EAEAF2] bg-[#FAFAFD] py-3 pl-4 pr-10 text-[12px] font-medium text-[#626274] outline-none transition focus:border-[#163A63] focus:ring-2 focus:ring-blue-100 sm:w-[210px]"
              >
                <option value="All">All Industries</option>
                {industries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9999AA]"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="bg-[#FAFAFD] text-[10px] font-semibold uppercase tracking-[1px] text-[#A0A0B0]">
                <th className="px-6 py-4">Company</th>
                <th className="px-5 py-4">Industry</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Joined Date</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F1F1F5]">
              {paginatedCompanies.length > 0 ? (
                paginatedCompanies.map((company) => (
                  <tr
                    key={company.id}
                    className="transition-colors hover:bg-[#FAFAFE]"
                  >
                    {/* Company */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#EEF3F8] text-[11px] font-bold text-[#163A63]">
                          {company.name?.charAt(0)?.toUpperCase() ?? "C"}
                        </div>

                        <div>
                          <p className="text-[12px] font-semibold text-[#343444]">
                            {company.name}
                          </p>

                          <p className="mt-1 text-[10px] text-[#A0A0AE]">
                            {company.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[11px] text-[#777789]">
                      {company.industry || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#777789]">
                        <MapPin size={13} className="text-[#A1A1B0]" />
                        {getLocation(company)}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[11px] text-[#888899]">
                      {formatDate(company.created_at)}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCompany(company)}
                        aria-label={`View ${company.name}`}
                        className="rounded-[9px] p-2 text-[#A3A3B2] transition hover:bg-[#EEF3F8] hover:text-[#163A63]"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#EEF3F8] text-[#163A63]">
                      <Building2 size={22} />
                    </div>

                    <p className="mt-3 text-[13px] font-semibold text-[#343444]">
                      No companies found
                    </p>

                    <p className="mt-1 text-[11px] text-[#9999AA]">
                      Try changing your search or industry filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-[#F0F0F5] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-[#9999AA]">
            Showing{" "}
            <span className="font-semibold text-[#555568]">
              {filteredCompanies.length === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}
              {" - "}
              {Math.min(currentPage * pageSize, filteredCompanies.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#555568]">
              {filteredCompanies.length}
            </span>{" "}
            companies
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="rounded-[10px] border border-[#EAEAF2] p-2 text-[#777789] transition hover:bg-[#EEF3F8] hover:text-[#163A63] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="min-w-[65px] text-center text-[11px] font-semibold text-[#555568]">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="rounded-[10px] border border-[#EAEAF2] p-2 text-[#777789] transition hover:bg-[#EEF3F8] hover:text-[#163A63] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Company Details Modal */}
      {selectedCompany && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17172B]/35 p-4 backdrop-blur-[3px]"
          onClick={() => setSelectedCompany(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-[22px] border border-white/60 bg-white shadow-[0_25px_80px_rgba(20,20,50,0.18)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#F0F0F5] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#EEF3F8] text-sm font-bold text-[#163A63]">
                  {selectedCompany.name?.charAt(0)?.toUpperCase() ?? "C"}
                </div>

                <div>
                  <h3 className="text-[15px] font-bold text-[#242433]">
                    {selectedCompany.name}
                  </h3>
                  <p className="mt-1 text-[11px] text-[#9999AA]">
                    Company information
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                className="rounded-[10px] p-2 text-[#9999AA] transition hover:bg-[#F3F3F8] hover:text-[#343444]"
                aria-label="Close details"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5">
              <div className="space-y-0">
                {[
                  { label: "Email Address", value: selectedCompany.email },
                  { label: "Phone Number", value: selectedCompany.phone },
                  { label: "Industry", value: selectedCompany.industry },
                  { label: "Location", value: getLocation(selectedCompany) },
                  {
                    label: "Company Size",
                    value: selectedCompany.company_size,
                  },
                  {
                    label: "Registration Number",
                    value: selectedCompany.registration_number,
                  },
                  {
                    label: "Founded Year",
                    value: selectedCompany.founded_year,
                  },
                  { label: "Website", value: selectedCompany.website },
                  {
                    label: "Registration Date",
                    value: formatDate(selectedCompany.created_at),
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 border-b border-[#F0F0F5] py-4 last:border-0"
                  >
                    <span className="text-[11px] text-[#9999AA]">
                      {item.label}
                    </span>

                    <span className="max-w-[65%] break-words text-right text-[11px] font-semibold text-[#424253]">
                      {item.value || "—"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-[#F0F0F5] bg-[#FAFAFD] px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                className="w-full rounded-[12px] bg-[#0B1F3A] py-3 text-[12px] font-semibold text-white transition hover:bg-[#163A63]"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Companies;
