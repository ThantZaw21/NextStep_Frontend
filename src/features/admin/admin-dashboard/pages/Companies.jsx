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
  ChevronDown,
  Ban,
  CheckCircle2,
  Mail,
  Phone,
  Globe,
  CalendarDays,
  Hash,
  Users,
} from "lucide-react";

function Companies() {
  const [companiesData, setCompaniesData] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [search, setSearch] = useState("");
  const [industryFilter, setIndustryFilter] = useState("All");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingCompanyId, setUpdatingCompanyId] = useState(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const pageSize = 5;

  // Fetch companies
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosClient.get("/v1/admin/companies");

        // Support both wrapped and direct Laravel response structures.
        const responseBody = response.data;
        const payload = responseBody?.data ?? responseBody;

        if (!Array.isArray(payload?.companies)) {
          console.error("Unexpected companies API response:", responseBody);
          throw new Error(
            "The companies API returned an unexpected response. Check the browser console.",
          );
        }

        setCompaniesData(payload.companies);
        setStatistics(payload.statistics ?? {});
      } catch (err) {
        console.error("Failed to fetch companies:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load companies.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  // Format dates
  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Check company account status
  const isCompanyActive = (company) =>
    company?.is_active === true ||
    company?.is_active === 1 ||
    company?.is_active === "1";

  // Format company location
  const getLocation = (company) => {
    const address = company?.address;

    if (!address) return "Location not provided";

    const city =
      typeof address.city === "object" ? address.city?.name : address.city;

    const region =
      typeof address.region === "object"
        ? address.region?.name
        : address.region;

    const country =
      typeof address.country === "object"
        ? address.country?.name
        : address.country;

    const location = [city, region, country].filter(Boolean);

    return location.length ? location.join(", ") : "Location not provided";
  };

  // Suspend or activate company
  const handleToggleCompanyStatus = async (company) => {
    const nextStatus = !isCompanyActive(company);
    const action = nextStatus ? "activate" : "suspend";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${company.name}?`,
    );

    if (!confirmed) return;

    try {
      setUpdatingCompanyId(company.id);
      setActionError("");

      const response = await axiosClient.patch(
        `/v1/admin/companies/${company.id}/status`,
        {
          is_active: nextStatus,
        },
      );

      // Only treat an explicit unsuccessful API response as an error.
      if (response.data?.success === false) {
        throw new Error(
          response.data?.message || "Failed to update company status.",
        );
      }

      // Update company list.
      setCompaniesData((previous) =>
        previous.map((item) =>
          item.id === company.id ? { ...item, is_active: nextStatus } : item,
        ),
      );

      // Update selected company in the details modal.
      setSelectedCompany((previous) =>
        previous?.id === company.id
          ? { ...previous, is_active: nextStatus }
          : previous,
      );
    } catch (err) {
      console.error("Failed to update company status:", err);

      setActionError(
        err.response?.data?.message ||
          err.message ||
          `Failed to ${action} company.`,
      );
    } finally {
      setUpdatingCompanyId(null);
    }
  };

  // Search and industry filter
  const filteredCompanies = useMemo(() => {
    return companiesData.filter((company) => {
      const searchTerm = search.toLowerCase().trim();

      const matchesSearch =
        company.name?.toLowerCase().includes(searchTerm) ||
        company.email?.toLowerCase().includes(searchTerm) ||
        company.industry?.toLowerCase().includes(searchTerm);

      const matchesIndustry =
        industryFilter === "All" || company.industry === industryFilter;

      return matchesSearch && matchesIndustry;
    });
  }, [companiesData, search, industryFilter]);

  // Get available industries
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

  // Keep current page within available pages.
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Statistics
  const stats = [
    {
      label: "Total Companies",
      value: statistics?.total_companies ?? companiesData.length,
      icon: Building2,
      accent: "#1936B8",
      background: "#EEF1FF",
    },
    {
      label: "Information Technology",
      value: statistics?.information_technology ?? 0,
      icon: BriefcaseBusiness,
      accent: "#0F766E",
      background: "#E8F5F2",
    },
    {
      label: "Software Development",
      value: statistics?.software_development ?? 0,
      icon: Code2,
      accent: "#7C3AED",
      background: "#F2ECFF",
    },
    {
      label: "Other Industries",
      value: statistics?.other_industries ?? 0,
      icon: Layers3,
      accent: "#B7791F",
      background: "#FBF3E5",
    },
  ];

  // Loading state
  if (loading) {
    return (
      <div className="mx-auto max-w-[1600px] animate-pulse space-y-6 pb-8">
        <div className="space-y-2">
          <div className="h-3 w-32 rounded bg-slate-200" />
          <div className="h-7 w-48 rounded bg-slate-200" />
          <div className="h-3 w-64 rounded bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-[125px] rounded-2xl border border-slate-100 bg-white"
            />
          ))}
        </div>

        <div className="h-[430px] rounded-2xl border border-slate-100 bg-white" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-5">
        <p className="text-sm font-semibold text-red-700">
          Unable to load companies
        </p>
        <p className="mt-2 text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 pb-8 text-[#18181B]">
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}
      <div>
        <p className="mb-1.5 text-[11px] font-medium text-[#A1A1AA]">
          Administration / Companies
        </p>

        <h1 className="text-[25px] font-bold tracking-[-0.8px] text-[#18181B]">
          Companies
        </h1>

        <p className="mt-1 text-[12px] text-[#85858F]">
          Manage and monitor companies registered on NextStep.
        </p>
      </div>

      {/* =====================================================
          STATISTICS
      ===================================================== */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="group relative overflow-hidden rounded-2xl border border-[#EAEAF0] bg-white p-5 transition-all duration-200 hover:border-[#D9DCE8] hover:shadow-[0_5px_18px_rgba(24,24,27,0.045)]"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-medium text-[#85858F]">
                  {stat.label}
                </p>

                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: stat.background,
                    color: stat.accent,
                  }}
                >
                  <Icon size={17} strokeWidth={1.9} />
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between">
                <h2 className="text-[27px] font-bold tracking-[-1px] text-[#18181B]">
                  {Number(stat.value).toLocaleString()}
                </h2>

                <div
                  className="mb-1 h-[3px] w-10 rounded-full opacity-70"
                  style={{ backgroundColor: stat.accent }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* =====================================================
          ACTION ERROR
      ===================================================== */}
      {actionError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[12px] text-red-600">
          <span>{actionError}</span>

          <button
            type="button"
            onClick={() => setActionError("")}
            className="rounded-md p-1 transition hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* =====================================================
          COMPANIES TABLE
      ===================================================== */}
      <section className="overflow-hidden rounded-2xl border border-[#EAEAF0] bg-white">
        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#EEEEF1] px-5 py-5 lg:flex-row lg:items-center lg:px-6">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF1FF] text-[#1936B8]">
                <Building2 size={17} />
              </div>

              <div>
                <h2 className="text-[14px] font-bold tracking-[-0.3px] text-[#18181B]">
                  Registered Companies
                </h2>

                <p className="mt-0.5 text-[11px] text-[#9999A3]">
                  View and manage company accounts.
                </p>
              </div>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search companies..."
                className="h-10 w-full rounded-xl border border-[#E8E8ED] bg-[#FAFAFB] pl-10 pr-4 text-[11px] text-[#27272A] outline-none transition placeholder:text-[#A1A1AA] focus:border-[#1936B8] focus:bg-white focus:ring-2 focus:ring-[#1936B8]/10 sm:w-[220px]"
              />
            </div>

            {/* Industry Filter */}
            <div className="relative">
              <select
                value={industryFilter}
                onChange={(e) => {
                  setIndustryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-10 w-full appearance-none rounded-xl border border-[#E8E8ED] bg-[#FAFAFB] pl-3.5 pr-10 text-[11px] font-medium text-[#52525B] outline-none transition focus:border-[#1936B8] focus:bg-white focus:ring-2 focus:ring-[#1936B8]/10 sm:w-[180px]"
              >
                <option value="All">All Industries</option>

                {industries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
              />
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            {/* Table Head */}
            <thead>
              <tr className="bg-[#FAFAFB] text-[9px] font-bold uppercase tracking-[1px] text-[#A1A1AA]">
                <th className="px-6 py-3.5">Company</th>
                <th className="px-5 py-3.5">Industry</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">Joined Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-[#F0F0F2]">
              {paginatedCompanies.length > 0 ? (
                paginatedCompanies.map((company) => {
                  const active = isCompanyActive(company);

                  return (
                    <tr
                      key={company.id}
                      className="transition-colors hover:bg-[#FAFAFC]"
                    >
                      {/* Company */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EEEEF1] bg-[#F7F7F9] text-[12px] font-bold text-[#1936B8]">
                            {company.name?.charAt(0)?.toUpperCase() ?? "C"}

                            {company.logo_url && (
                              <img
                                src={company.logo_url}
                                alt={`${company.name || "Company"} logo`}
                                onError={(event) =>
                                  event.currentTarget.remove()
                                }
                                className="absolute inset-0 h-full w-full bg-white object-contain p-1"
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold text-[#27272A]">
                              {company.name || "Unnamed Company"}
                            </p>

                            <p className="mt-1 truncate text-[10px] text-[#A1A1AA]">
                              {company.email || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Industry */}
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-[#F4F4F5] px-2.5 py-1.5 text-[10px] font-medium text-[#52525B]">
                          {company.industry || "—"}
                        </span>
                      </td>

                      {/* Location */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 text-[10px] text-[#71717A]">
                          <MapPin
                            size={13}
                            className="shrink-0 text-[#A1A1AA]"
                          />

                          <span>{getLocation(company)}</span>
                        </div>
                      </td>

                      {/* Joined Date */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 text-[10px] text-[#71717A]">
                          <CalendarDays size={13} className="text-[#A1A1AA]" />

                          {formatDate(company.created_at)}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold ${
                            active
                              ? "bg-[#EAF7F0] text-[#16804A]"
                              : "bg-[#FEF0F0] text-[#D14343]"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              active ? "bg-[#22A06B]" : "bg-[#E05252]"
                            }`}
                          />

                          {active ? "Active" : "Suspended"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCompany(company)}
                            title="View company details"
                            aria-label={`View ${company.name || "company"} details`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAF0] text-[#71717A] transition hover:border-[#1936B8]/20 hover:bg-[#EEF1FF] hover:text-[#1936B8]"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleCompanyStatus(company)}
                            disabled={updatingCompanyId === company.id}
                            className={`inline-flex h-8 min-w-[88px] items-center justify-center gap-1.5 rounded-lg px-3 text-[10px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              active
                                ? "border border-[#F5DADA] bg-white text-[#D14343] hover:bg-[#FEF0F0]"
                                : "border border-[#D5EBDD] bg-white text-[#16804A] hover:bg-[#EAF7F0]"
                            }`}
                          >
                            {updatingCompanyId === company.id ? (
                              "Updating..."
                            ) : active ? (
                              <>
                                <Ban size={12} />
                                Suspend
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={12} />
                                Activate
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF1FF] text-[#1936B8]">
                      <Building2 size={21} />
                    </div>

                    <p className="mt-3 text-[12px] font-semibold text-[#27272A]">
                      No companies found
                    </p>

                    <p className="mt-1 text-[10px] text-[#A1A1AA]">
                      {companiesData.length === 0
                        ? "The API returned an empty companies list."
                        : "Try changing your search or industry filter."}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* =====================================================
            PAGINATION
        ===================================================== */}
        <div className="flex flex-col gap-3 border-t border-[#EEEEF1] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-[10px] text-[#A1A1AA]">
            Showing{" "}
            <span className="font-semibold text-[#52525B]">
              {filteredCompanies.length === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}
              {" - "}
              {Math.min(currentPage * pageSize, filteredCompanies.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#52525B]">
              {filteredCompanies.length}
            </span>{" "}
            companies
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              aria-label="Previous page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAF0] text-[#71717A] transition hover:border-[#1936B8]/20 hover:bg-[#EEF1FF] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
            </button>

            <span className="min-w-[60px] text-center text-[10px] font-semibold text-[#52525B]">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) => Math.min(page + 1, totalPages))
              }
              aria-label="Next page"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAF0] text-[#71717A] transition hover:border-[#1936B8]/20 hover:bg-[#EEF1FF] hover:text-[#1936B8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================
          COMPANY DETAILS MODAL
      ===================================================== */}
      {selectedCompany && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#18181B]/40 p-4 backdrop-blur-[3px]"
          onClick={() => setSelectedCompany(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-[540px] overflow-y-auto rounded-2xl border border-[#EAEAF0] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.16)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#EEEEF1] px-6 py-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EEEEF1] bg-[#F7F7F9] text-sm font-bold text-[#1936B8]">
                  {selectedCompany.name?.charAt(0)?.toUpperCase() ?? "C"}

                  {selectedCompany.logo_url && (
                    <img
                      src={selectedCompany.logo_url}
                      alt={`${selectedCompany.name || "Company"} logo`}
                      onError={(event) => event.currentTarget.remove()}
                      className="absolute inset-0 h-full w-full bg-white object-contain p-1"
                    />
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-[15px] font-bold tracking-[-0.3px] text-[#18181B]">
                    {selectedCompany.name || "Unnamed Company"}
                  </h3>

                  <p className="mt-1 text-[11px] text-[#9999A3]">
                    Company account information
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#9999A3] transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
                aria-label="Close details"
              >
                <X size={17} />
              </button>
            </div>

            {/* Company Summary */}
            <div className="px-6 py-5">
              <div className="mb-5 flex items-center justify-between rounded-xl border border-[#EEEEF1] bg-[#FAFAFB] px-4 py-3">
                <div>
                  <p className="text-[10px] text-[#9999A3]">Account status</p>

                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isCompanyActive(selectedCompany)
                          ? "bg-[#22A06B]"
                          : "bg-[#E05252]"
                      }`}
                    />

                    <span
                      className={`text-[11px] font-semibold ${
                        isCompanyActive(selectedCompany)
                          ? "text-[#16804A]"
                          : "text-[#D14343]"
                      }`}
                    >
                      {isCompanyActive(selectedCompany)
                        ? "Active"
                        : "Suspended"}
                    </span>
                  </div>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF1FF] text-[#1936B8]">
                  <Building2 size={17} />
                </div>
              </div>

              {/* Company Details */}
              <div className="mb-3">
                <h4 className="text-[11px] font-bold uppercase tracking-[0.8px] text-[#A1A1AA]">
                  Company details
                </h4>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Email */}
                <div className="rounded-xl border border-[#EEEEF1] p-3.5">
                  <div className="flex items-center gap-2 text-[#9999A3]">
                    <Mail size={14} />
                    <span className="text-[10px]">Email address</span>
                  </div>

                  <p className="mt-2 break-all text-[11px] font-semibold text-[#27272A]">
                    {selectedCompany.email || "—"}
                  </p>
                </div>

                {/* Phone */}
                <div className="rounded-xl border border-[#EEEEF1] p-3.5">
                  <div className="flex items-center gap-2 text-[#9999A3]">
                    <Phone size={14} />
                    <span className="text-[10px]">Phone number</span>
                  </div>

                  <p className="mt-2 break-words text-[11px] font-semibold text-[#27272A]">
                    {selectedCompany.phone || "—"}
                  </p>
                </div>

                {/* Industry */}
                <div className="rounded-xl border border-[#EEEEF1] p-3.5">
                  <div className="flex items-center gap-2 text-[#9999A3]">
                    <BriefcaseBusiness size={14} />
                    <span className="text-[10px]">Industry</span>
                  </div>

                  <p className="mt-2 text-[11px] font-semibold text-[#27272A]">
                    {selectedCompany.industry || "—"}
                  </p>
                </div>

                {/* Location */}
                <div className="rounded-xl border border-[#EEEEF1] p-3.5">
                  <div className="flex items-center gap-2 text-[#9999A3]">
                    <MapPin size={14} />
                    <span className="text-[10px]">Location</span>
                  </div>

                  <p className="mt-2 text-[11px] font-semibold text-[#27272A]">
                    {getLocation(selectedCompany)}
                  </p>
                </div>

                {/* Company Size */}
                <div className="rounded-xl border border-[#EEEEF1] p-3.5">
                  <div className="flex items-center gap-2 text-[#9999A3]">
                    <Users size={14} />
                    <span className="text-[10px]">Company size</span>
                  </div>

                  <p className="mt-2 text-[11px] font-semibold text-[#27272A]">
                    {selectedCompany.company_size || "—"}
                  </p>
                </div>

                {/* Registration Number */}
                <div className="rounded-xl border border-[#EEEEF1] p-3.5">
                  <div className="flex items-center gap-2 text-[#9999A3]">
                    <Hash size={14} />
                    <span className="text-[10px]">Registration number</span>
                  </div>

                  <p className="mt-2 text-[11px] font-semibold text-[#27272A]">
                    {selectedCompany.registration_number || "—"}
                  </p>
                </div>

                {/* Founded Year */}
                <div className="rounded-xl border border-[#EEEEF1] p-3.5">
                  <div className="flex items-center gap-2 text-[#9999A3]">
                    <CalendarDays size={14} />
                    <span className="text-[10px]">Founded year</span>
                  </div>

                  <p className="mt-2 text-[11px] font-semibold text-[#27272A]">
                    {selectedCompany.founded_year || "—"}
                  </p>
                </div>

                {/* Website */}
                <div className="rounded-xl border border-[#EEEEF1] p-3.5">
                  <div className="flex items-center gap-2 text-[#9999A3]">
                    <Globe size={14} />
                    <span className="text-[10px]">Website</span>
                  </div>

                  {selectedCompany.website ? (
                    <a
                      href={
                        selectedCompany.website.startsWith("http")
                          ? selectedCompany.website
                          : `https://${selectedCompany.website}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 block break-all text-[11px] font-semibold text-[#1936B8] hover:underline"
                    >
                      {selectedCompany.website}
                    </a>
                  ) : (
                    <p className="mt-2 text-[11px] font-semibold text-[#27272A]">
                      —
                    </p>
                  )}
                </div>
              </div>

              {/* Registration Date */}
              <div className="mt-3 flex items-center justify-between gap-4 rounded-xl border border-[#EEEEF1] px-4 py-3.5">
                <div className="flex items-center gap-2 text-[#9999A3]">
                  <CalendarDays size={14} />
                  <span className="text-[10px]">Registration date</span>
                </div>

                <span className="text-[11px] font-semibold text-[#27272A]">
                  {formatDate(selectedCompany.created_at)}
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col-reverse gap-2 border-t border-[#EEEEF1] bg-[#FAFAFB] px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-2.5 text-[11px] font-semibold text-[#52525B] transition hover:bg-[#F4F4F5]"
              >
                Close
              </button>

              <button
                type="button"
                disabled={updatingCompanyId === selectedCompany.id}
                onClick={() => handleToggleCompanyStatus(selectedCompany)}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  isCompanyActive(selectedCompany)
                    ? "bg-[#D14343] text-white hover:bg-[#B83232]"
                    : "bg-[#16804A] text-white hover:bg-[#116B3D]"
                }`}
              >
                {updatingCompanyId === selectedCompany.id ? (
                  "Updating..."
                ) : isCompanyActive(selectedCompany) ? (
                  <>
                    <Ban size={13} />
                    Suspend Company
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={13} />
                    Activate Company
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Companies;
