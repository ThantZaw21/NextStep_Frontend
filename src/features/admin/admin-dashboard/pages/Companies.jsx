
import { useMemo, useState } from "react";
import {
  Search,
  Building2,
  Users,
  CheckCircle2,
  Clock,
  Ban,
  Eye,
  MoreHorizontal,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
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
  },
];

const statusStyles = {
  Active: "bg-zinc-100 text-[#181818]",
  Pending: "bg-orange-50 text-orange-700",
  Suspended: "bg-red-50 text-red-600",
};

function Companies() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 5;

  const filteredCompanies = useMemo(() => {
    return companiesData.filter((company) => {
      const matchesSearch =
        company.name.toLowerCase().includes(search.toLowerCase()) ||
        company.email.toLowerCase().includes(search.toLowerCase());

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
    },
    {
      label: "Active Companies",
      value: companiesData.filter((c) => c.status === "Active").length,
      icon: CheckCircle2,
    },
    {
      label: "Pending Companies",
      value: companiesData.filter((c) => c.status === "Pending").length,
      icon: Clock,
    },
    {
      label: "Suspended Companies",
      value: companiesData.filter((c) => c.status === "Suspended").length,
      icon: Ban,
    },
  ];

  const handleFilterChange = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#181818] sm:text-3xl">
            Companies
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage and monitor companies registered on NextStep.
          </p>
        </div>

        <button
          type="button"
          className="flex w-fit items-center gap-2 rounded-xl bg-[#181818] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-700"
        >
          <Plus size={17} />
          Add Company
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-zinc-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-500">
                  {stat.label}
                </p>

                <div className="rounded-lg bg-orange-50 p-2.5 text-[#F59E42]">
                  <Icon size={19} />
                </div>
              </div>

              <h2 className="mt-3 text-2xl font-bold text-[#181818]">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Company Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        {/* Search and Filters */}
        <div className="flex flex-col gap-4 border-b border-zinc-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-[#181818]">
              Registered Companies
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              View and manage all registered company accounts.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search companies..."
                className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#F59E42] sm:w-[240px]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-zinc-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                <th className="px-5 py-4">Company</th>
                <th className="px-5 py-4">Industry</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Joined Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {paginatedCompanies.length > 0 ? (
                paginatedCompanies.map((company) => (
                  <tr
                    key={company.id}
                    className="transition hover:bg-zinc-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xs font-bold text-[#181818]">
                          {company.initials}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#181818]">
                            {company.name}
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-500">
                            {company.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-zinc-600">
                      {company.industry}
                    </td>

                    <td className="px-5 py-4 text-sm text-zinc-600">
                      {company.location}
                    </td>

                    <td className="px-5 py-4 text-sm text-zinc-500">
                      {company.joined}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[company.status]}`}
                      >
                        {company.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCompany(company)}
                        aria-label={`View ${company.name}`}
                        className="rounded-lg p-2 text-zinc-400 transition hover:bg-orange-50 hover:text-[#181818]"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-12 text-center text-sm text-zinc-500"
                  >
                    No companies found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-zinc-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-zinc-500">
            Showing{" "}
            {filteredCompanies.length === 0
              ? 0
              : (currentPage - 1) * pageSize + 1}
            {" - "}
            {Math.min(currentPage * pageSize, filteredCompanies.length)} of{" "}
            {filteredCompanies.length} companies
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="rounded-lg border border-zinc-200 p-2 text-zinc-600 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="px-2 text-sm font-medium text-[#181818]">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="rounded-lg border border-zinc-200 p-2 text-zinc-600 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Company Details Modal */}
      {selectedCompany && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedCompany(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 font-bold text-[#181818]">
                  {selectedCompany.initials}
                </div>

                <div>
                  <h3 className="font-bold text-[#181818]">
                    {selectedCompany.name}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Company details
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100"
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {[
                ["Email", selectedCompany.email],
                ["Industry", selectedCompany.industry],
                ["Location", selectedCompany.location],
                ["Employees", selectedCompany.employees],
                ["Joined Date", selectedCompany.joined],
                ["Account Status", selectedCompany.status],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-zinc-100 pb-3"
                >
                  <span className="text-sm text-zinc-500">{label}</span>
                  <span className="text-right text-sm font-medium text-[#181818]">
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSelectedCompany(null)}
              className="mt-6 w-full rounded-xl bg-[#181818] py-3 text-sm font-semibold text-white transition hover:bg-zinc-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Companies;
