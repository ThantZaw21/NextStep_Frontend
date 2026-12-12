
import { useMemo, useState } from "react";
import {
  Search,
  Building2,
  CheckCircle2,
  Clock,
  Ban,
  Eye,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
  MapPin,
  CalendarDays,
  Users,
  ChevronDown,
  ArrowUpRight,
} from "lucide-react";

const companiesData = [
  {
    id: 1,
    name: "TechVision Solutions",
    email: "hr@techvision.com",
    industry: "Information Technology",
    location: "Yangon, Myanmar",
    joined: "Nov 30, 2026",
    employees: "50-100",
    status: "Active",
    initials: "TV",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    id: 2,
    name: "Global Digital Co.",
    email: "contact@globaldigital.com",
    industry: "Software Development",
    location: "Yangon, Myanmar",
    joined: "Nov 28, 2026",
    employees: "100-250",
    status: "Active",
    initials: "GD",
    color: "bg-blue-50 text-blue-600",
  },
  {
    id: 3,
    name: "Creative Studio",
    email: "info@creativestudio.com",
    industry: "Design & Creative",
    location: "Mandalay, Myanmar",
    joined: "Nov 26, 2026",
    employees: "10-50",
    status: "Pending",
    initials: "CS",
    color: "bg-violet-50 text-violet-600",
  },
  {
    id: 4,
    name: "NextGen Technology",
    email: "admin@nextgen.com",
    industry: "Information Technology",
    location: "Yangon, Myanmar",
    joined: "Nov 24, 2026",
    employees: "50-100",
    status: "Suspended",
    initials: "NG",
    color: "bg-rose-50 text-rose-600",
  },
  {
    id: 5,
    name: "Digital Wave Myanmar",
    email: "hello@digitalwave.com",
    industry: "Marketing & Media",
    location: "Naypyidaw, Myanmar",
    joined: "Nov 22, 2026",
    employees: "10-50",
    status: "Active",
    initials: "DW",
    color: "bg-cyan-50 text-cyan-600",
  },
  {
    id: 6,
    name: "Future Tech Group",
    email: "info@futuretech.com",
    industry: "Software Development",
    location: "Mandalay, Myanmar",
    joined: "Nov 20, 2026",
    employees: "100-250",
    status: "Pending",
    initials: "FT",
    color: "bg-purple-50 text-purple-600",
  },
  {
    id: 7,
    name: "Smart Solutions",
    email: "contact@smartsolutions.com",
    industry: "Information Technology",
    location: "Yangon, Myanmar",
    joined: "Nov 18, 2026",
    employees: "50-100",
    status: "Active",
    initials: "SS",
    color: "bg-emerald-50 text-emerald-600",
  },
];

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-600",
  Pending: "bg-amber-50 text-amber-600",
  Suspended: "bg-rose-50 text-rose-600",
};

function Companies() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 5;

  const filteredCompanies = useMemo(() => {
    return companiesData.filter((company) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        company.name.toLowerCase().includes(searchTerm) ||
        company.email.toLowerCase().includes(searchTerm);

      const matchesStatus =
        statusFilter === "All" || company.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCompanies.length / pageSize)
  );

  const paginatedCompanies = filteredCompanies.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const stats = [
    {
      label: "Total Companies",
      value: companiesData.length,
      icon: Building2,
      color: "bg-[#F0F1FF] text-[#4B50E8]",
    },
    {
      label: "Active Companies",
      value: companiesData.filter((c) => c.status === "Active").length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending Companies",
      value: companiesData.filter((c) => c.status === "Pending").length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Suspended Companies",
      value: companiesData.filter((c) => c.status === "Suspended").length,
      icon: Ban,
      color: "bg-rose-50 text-rose-600",
    },
  ];

  const handleFilterChange = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages));
  };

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

        <button
          type="button"
          className="flex w-fit items-center gap-2 rounded-[12px] bg-[#4B50E8] px-5 py-3 text-[12px] font-semibold text-white shadow-[0_5px_14px_rgba(75,80,232,0.18)] transition hover:bg-[#393ED0]"
        >
          <Plus size={17} />
          Add Company
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className={`
                rounded-[20px] p-5 transition-all duration-300
                hover:-translate-y-1 hover:shadow-lg
                ${
                  index === 0
                    ? "bg-[#4B50E8] text-white shadow-[0_10px_25px_rgba(75,80,232,0.16)]"
                    : "border border-[#EDEDF4] bg-white shadow-[0_3px_12px_rgba(30,30,60,0.025)]"
                }
              `}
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
                    index === 0
                      ? "bg-white text-[#4B50E8]"
                      : stat.color
                  }`}
                >
                  <Icon size={19} strokeWidth={1.9} />
                </div>
              </div>

              <div className="mt-5 flex items-end justify-between">
                <h2 className="text-[30px] font-bold tracking-[-1px]">
                  {stat.value.toLocaleString()}
                </h2>

                {index === 0 && (
                  <span className="mb-1 text-[10px] font-medium text-white/70">
                    All registrations
                  </span>
                )}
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
                className="
                  w-full rounded-[12px] border border-[#EAEAF2]
                  bg-[#FAFAFD] py-3 pl-10 pr-4
                  text-[12px] text-[#343444] outline-none
                  transition placeholder:text-[#AAAA B8]
                  focus:border-[#7779ED] focus:bg-white
                  focus:ring-2 focus:ring-indigo-100
                  sm:w-[230px]
                "
              />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="
                  w-full appearance-none rounded-[12px]
                  border border-[#EAEAF2] bg-[#FAFAFD]
                  py-3 pl-4 pr-10 text-[12px] font-medium
                  text-[#626274] outline-none transition
                  focus:border-[#7779ED] focus:ring-2 focus:ring-indigo-100
                  sm:w-[155px]
                "
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Suspended">Suspended</option>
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
                <th className="px-5 py-4">Status</th>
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
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-[11px] font-bold ${company.color}`}
                        >
                          {company.initials}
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

                    {/* Industry */}
                    <td className="px-5 py-4 text-[11px] text-[#777789]">
                      {company.industry}
                    </td>

                    {/* Location */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#777789]">
                        <MapPin size={13} className="text-[#A1A1B0]" />
                        {company.location}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-5 py-4 text-[11px] text-[#888899]">
                      {company.joined}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`
                          inline-flex items-center gap-1.5 rounded-full
                          px-3 py-1.5 text-[10px] font-semibold
                          ${statusStyles[company.status]}
                        `}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {company.status}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCompany(company)}
                        aria-label={`View ${company.name}`}
                        className="rounded-[9px] p-2 text-[#A3A3B2] transition hover:bg-[#F0F0FF] hover:text-[#4B50E8]"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-16 text-center"
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#F1F2FF] text-[#7779ED]">
                      <Building2 size={22} />
                    </div>

                    <p className="mt-3 text-[13px] font-semibold text-[#343444]">
                      No companies found
                    </p>

                    <p className="mt-1 text-[11px] text-[#9999AA]">
                      Try changing your search or status filter.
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
              className="rounded-[10px] border border-[#EAEAF2] p-2 text-[#777789] transition hover:bg-[#F3F4FC] hover:text-[#4B50E8] disabled:cursor-not-allowed disabled:opacity-40"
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
              className="rounded-[10px] border border-[#EAEAF2] p-2 text-[#777789] transition hover:bg-[#F3F4FC] hover:text-[#4B50E8] disabled:cursor-not-allowed disabled:opacity-40"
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
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-[14px] text-sm font-bold ${selectedCompany.color}`}
                >
                  {selectedCompany.initials}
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
              <div className="mb-5 flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#9999AA]">
                  Account status
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold ${statusStyles[selectedCompany.status]}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {selectedCompany.status}
                </span>
              </div>

              <div className="space-y-0">
                {[
                  {
                    label: "Email Address",
                    value: selectedCompany.email,
                    icon: null,
                  },
                  {
                    label: "Industry",
                    value: selectedCompany.industry,
                    icon: null,
                  },
                  {
                    label: "Location",
                    value: selectedCompany.location,
                    icon: MapPin,
                  },
                  {
                    label: "Company Size",
                    value: selectedCompany.employees,
                    icon: Users,
                  },
                  {
                    label: "Registration Date",
                    value: selectedCompany.joined,
                    icon: CalendarDays,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 border-b border-[#F0F0F5] py-4 last:border-0"
                    >
                      <span className="text-[11px] text-[#9999AA]">
                        {item.label}
                      </span>

                      <span className="flex items-center gap-1.5 text-right text-[11px] font-semibold text-[#424253]">
                        {Icon && (
                          <Icon size={13} className="text-[#9999AA]" />
                        )}
                        {item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-[#F0F0F5] bg-[#FAFAFD] px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                className="w-full rounded-[12px] bg-[#4B50E8] py-3 text-[12px] font-semibold text-white transition hover:bg-[#393ED0]"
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
