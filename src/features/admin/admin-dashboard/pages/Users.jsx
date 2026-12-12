
import { useMemo, useState } from "react";
import {
  Search,
  Users as UsersIcon,
  UserRound,
  ShieldCheck,
  Ban,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Mail,
  Calendar,
  MapPin,
  CircleCheck,
  CircleX,
  SlidersHorizontal,
  UserPlus,
} from "lucide-react";

const mockUsers = [
  { id: 1, name: "Aung Aung", email: "aungaung@gmail.com", role: "Job Seeker", joined: "2026-11-20", status: "Active", location: "Yangon, Myanmar" },
  { id: 2, name: "Su Su", email: "susu@gmail.com", role: "Job Seeker", joined: "2026-11-19", status: "Active", location: "Mandalay, Myanmar" },
  { id: 3, name: "Kyaw Kyaw", email: "kyawkyaw@gmail.com", role: "Recruiter", joined: "2026-11-18", status: "Active", location: "Yangon, Myanmar" },
  { id: 4, name: "Ei Ei", email: "eiei@gmail.com", role: "Job Seeker", joined: "2026-11-17", status: "Suspended", location: "Naypyidaw, Myanmar" },
  { id: 5, name: "Min Min", email: "minmin@gmail.com", role: "Recruiter", joined: "2026-11-15", status: "Active", location: "Yangon, Myanmar" },
  { id: 6, name: "Thiri", email: "thiri@gmail.com", role: "Job Seeker", joined: "2026-11-12", status: "Active", location: "Bago, Myanmar" },
  { id: 7, name: "Htet Htet", email: "htethtet@gmail.com", role: "Job Seeker", joined: "2026-11-10", status: "Suspended", location: "Yangon, Myanmar" },
  { id: 8, name: "Zaw Zaw", email: "zawzaw@gmail.com", role: "Recruiter", joined: "2026-11-08", status: "Active", location: "Mandalay, Myanmar" },
];

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const getInitials = (name) =>
  name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

function StatCard({ label, value, icon: Icon, description, accent }) {
  return (
    <div className="group rounded-[22px] border border-[#EAEAF2] bg-white p-5 shadow-[0_3px_15px_rgba(30,30,60,0.025)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(30,30,60,0.07)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#77798B]">{label}</p>
          <h3 className="mt-3 text-[28px] font-bold tracking-tight text-[#202033]">
            {value.toLocaleString()}
          </h3>
          <p className="mt-1 text-xs text-[#A1A2B1]">{description}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${accent}`}>
          <Icon size={20} strokeWidth={1.9} />
        </div>
      </div>
    </div>
  );
}

function RoleBadge({ role }) {
  const recruiter = role === "Recruiter";

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-semibold ${
      recruiter
        ? "bg-indigo-50 text-indigo-600"
        : "bg-[#F1F1F6] text-[#66677A]"
    }`}>
      {role}
    </span>
  );
}

function StatusBadge({ status }) {
  const active = status === "Active";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
      active
        ? "bg-emerald-50 text-emerald-700"
        : "bg-red-50 text-red-600"
    }`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-red-500"}`} />
      {status}
    </span>
  );
}

export default function Users() {
  const [users, setUsers] = useState(mockUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  const stats = useMemo(() => ({
    total: users.length,
    jobSeekers: users.filter((user) => user.role === "Job Seeker").length,
    recruiters: users.filter((user) => user.role === "Recruiter").length,
    suspended: users.filter((user) => user.status === "Suspended").length,
  }), [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const query = search.toLowerCase();

      const matchesSearch =
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query);

      const matchesRole = roleFilter === "All" || user.role === roleFilter;
      const matchesStatus = statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleToggleStatus = (userId) => {
    setUsers((previous) =>
      previous.map((user) =>
        user.id === userId
          ? { ...user, status: user.status === "Active" ? "Suspended" : "Active" }
          : user
      )
    );
    setSelectedUser(null);
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[1.8px] text-indigo-500">
            Administration / Users
          </p>
          <h1 className="text-[28px] font-bold tracking-tight text-[#202033]">
            User Management
          </h1>
          <p className="mt-1.5 text-sm text-[#898A9B]">
            Manage user accounts and monitor your platform community.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#EAEAF2] bg-white px-4 py-2.5 text-sm text-[#77798B] shadow-sm">
          <UsersIcon size={16} className="text-indigo-500" />
          <span><strong className="text-[#202033]">{filteredUsers.length}</strong> users found</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Users"
          value={stats.total}
          description="All registered accounts"
          icon={UsersIcon}
          accent="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          label="Job Seekers"
          value={stats.jobSeekers}
          description="Candidate accounts"
          icon={UserRound}
          accent="bg-sky-50 text-sky-600"
        />
        <StatCard
          label="Recruiters"
          value={stats.recruiters}
          description="Recruiter accounts"
          icon={ShieldCheck}
          accent="bg-violet-50 text-violet-600"
        />
        <StatCard
          label="Suspended"
          value={stats.suspended}
          description="Restricted accounts"
          icon={Ban}
          accent="bg-rose-50 text-rose-600"
        />
      </div>

      {/* Main users section */}
      <section className="overflow-hidden rounded-[22px] border border-[#EAEAF2] bg-white shadow-[0_3px_15px_rgba(30,30,60,0.025)]">

        {/* Section heading and filters */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#F0F0F5] px-5 py-5 lg:flex-row lg:items-center lg:px-6">
          <div>
            <h2 className="text-[16px] font-bold text-[#202033]">
              All Users
            </h2>
            <p className="mt-1 text-xs text-[#9697A6]">
              Browse, search and manage registered members.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 sm:w-[250px]">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A2A3B1]"
              />
              <input
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={(e) => handleFilterChange(setSearch, e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] pl-10 pr-4 text-[13px] text-[#303044] outline-none transition placeholder:text-[#A5A6B3] focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9293A2]" />
              <select
                value={roleFilter}
                onChange={(e) => handleFilterChange(setRoleFilter, e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] pl-10 pr-9 text-[13px] text-[#55566A] outline-none transition focus:border-indigo-300 sm:w-[145px]"
              >
                <option value="All">All Roles</option>
                <option value="Job Seeker">Job Seeker</option>
                <option value="Recruiter">Recruiter</option>
              </select>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => handleFilterChange(setStatusFilter, e.target.value)}
              className="h-11 rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] px-3 text-[13px] text-[#55566A] outline-none transition focus:border-indigo-300 sm:w-[135px]"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        {/* Users table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead>
              <tr className="bg-[#FAFAFC]">
                {["USER", "ROLE", "JOINED DATE", "STATUS", "ACTIONS"].map((heading) => (
                  <th
                    key={heading}
                    className={`px-6 py-4 text-[10px] font-bold tracking-[1.1px] text-[#9697A6] ${
                      heading === "ACTIONS" ? "text-right" : ""
                    }`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F1F1F5]">
              {paginatedUsers.map((user) => (
                <tr key={user.id} className="transition-colors hover:bg-[#FAFAFD]">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[12px] font-bold text-indigo-600">
                        {getInitials(user.name)}
                      </div>
                      <div>
                        <p className="text-[13px] font-semibold text-[#303044]">{user.name}</p>
                        <p className="mt-1 text-xs text-[#999AA8]">{user.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <RoleBadge role={user.role} />
                  </td>

                  <td className="px-6 py-4 text-[12px] text-[#77798B]">
                    {formatDate(user.joined)}
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge status={user.status} />
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(user)}
                        title="View user"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#858698] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleStatus(user.id)}
                        title={user.status === "Active" ? "Suspend user" : "Activate user"}
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] transition ${
                          user.status === "Active"
                            ? "text-[#9293A2] hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            : "text-[#9293A2] hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
                        }`}
                      >
                        {user.status === "Active" ? <Ban size={15} /> : <CircleCheck size={16} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2F2F8] text-[#A0A1B0]">
                      <UsersIcon size={21} />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-[#303044]">No users found</p>
                    <p className="mt-1 text-xs text-[#999AA8]">Try adjusting your search or filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredUsers.length > 0 && (
          <div className="flex flex-col justify-between gap-3 border-t border-[#F0F0F5] px-6 py-4 sm:flex-row sm:items-center">
            <p className="text-xs text-[#9697A6]">
              Showing <strong className="text-[#444558]">{(currentPage - 1) * itemsPerPage + 1}–{Math.min(currentPage * itemsPerPage, filteredUsers.length)}</strong> of{" "}
              <strong className="text-[#444558]">{filteredUsers.length}</strong> users
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:bg-[#F5F5FA] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm shadow-indigo-200">
                {currentPage}
              </span>

              <span className="px-1 text-xs text-[#9697A6]">of {totalPages}</span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:bg-[#F5F5FA] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* User details modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17172B]/35 p-4 backdrop-blur-[3px]"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-[460px] overflow-hidden rounded-[24px] border border-white/70 bg-white shadow-[0_25px_80px_rgba(20,20,50,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#F0F0F5] px-6 py-5">
              <div>
                <h2 className="text-[17px] font-bold text-[#202033]">User Details</h2>
                <p className="mt-1 text-xs text-[#999AA8]">Account information</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#999AA8] transition hover:bg-[#F3F3F8] hover:text-[#303044]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-6">
              <div className="flex items-center gap-4">
                <div className="flex h-[58px] w-[58px] items-center justify-center rounded-2xl bg-indigo-50 text-lg font-bold text-indigo-600">
                  {getInitials(selectedUser.name)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-[17px] font-bold text-[#202033]">{selectedUser.name}</h3>
                  <p className="mt-1 text-xs text-[#999AA8]">{selectedUser.email}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <RoleBadge role={selectedUser.role} />
                    <StatusBadge status={selectedUser.status} />
                  </div>
                </div>
              </div>

              <div className="mt-7 space-y-5 rounded-2xl bg-[#FAFAFC] p-5">
                <div className="flex items-center gap-3">
                  <Mail size={17} className="text-indigo-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">Email Address</p>
                    <p className="mt-1 text-[13px] font-medium text-[#414256]">{selectedUser.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin size={17} className="text-indigo-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">Location</p>
                    <p className="mt-1 text-[13px] font-medium text-[#414256]">{selectedUser.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar size={17} className="text-indigo-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">Registration Date</p>
                    <p className="mt-1 text-[13px] font-medium text-[#414256]">{formatDate(selectedUser.joined)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-[#F0F0F5] bg-[#FCFCFE] px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-xl border border-[#E8E8F0] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#696A7C] transition hover:bg-[#F7F7FA]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleToggleStatus(selectedUser.id)}
                className={`rounded-xl px-5 py-2.5 text-[13px] font-semibold text-white transition ${
                  selectedUser.status === "Active"
                    ? "bg-[#29293A] hover:bg-[#414154]"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {selectedUser.status === "Active" ? "Suspend Account" : "Activate Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
