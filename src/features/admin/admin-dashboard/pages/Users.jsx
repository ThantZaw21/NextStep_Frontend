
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
} from "lucide-react";

const mockUsers = [
  {
    id: 1,
    name: "Aung Aung",
    email: "aungaung@gmail.com",
    role: "Job Seeker",
    joined: "2026-11-20",
    status: "Active",
    location: "Yangon, Myanmar",
  },
  {
    id: 2,
    name: "Su Su",
    email: "susu@gmail.com",
    role: "Job Seeker",
    joined: "2026-11-19",
    status: "Active",
    location: "Mandalay, Myanmar",
  },
  {
    id: 3,
    name: "Kyaw Kyaw",
    email: "kyawkyaw@gmail.com",
    role: "Recruiter",
    joined: "2026-11-18",
    status: "Active",
    location: "Yangon, Myanmar",
  },
  {
    id: 4,
    name: "Ei Ei",
    email: "eiei@gmail.com",
    role: "Job Seeker",
    joined: "2026-11-17",
    status: "Suspended",
    location: "Naypyidaw, Myanmar",
  },
  {
    id: 5,
    name: "Min Min",
    email: "minmin@gmail.com",
    role: "Recruiter",
    joined: "2026-11-15",
    status: "Active",
    location: "Yangon, Myanmar",
  },
  {
    id: 6,
    name: "Thiri",
    email: "thiri@gmail.com",
    role: "Job Seeker",
    joined: "2026-11-12",
    status: "Active",
    location: "Bago, Myanmar",
  },
  {
    id: 7,
    name: "Htet Htet",
    email: "htethtet@gmail.com",
    role: "Job Seeker",
    joined: "2026-11-10",
    status: "Suspended",
    location: "Yangon, Myanmar",
  },
  {
    id: 8,
    name: "Zaw Zaw",
    email: "zawzaw@gmail.com",
    role: "Recruiter",
    joined: "2026-11-08",
    status: "Active",
    location: "Mandalay, Myanmar",
  },
];

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

function StatItem({ label, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-[#F59E42]/50">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-500">{label}</p>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#181818]">
            {value}
          </h3>
          <p className="mt-1 text-xs text-zinc-400">{description}</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F59E42]/10 text-[#F59E42]">
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function RoleBadge({ role }) {
  const isRecruiter = role === "Recruiter";

  return (
    <span
      className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-medium ${
        isRecruiter
          ? "bg-[#F59E42]/10 text-[#A65D12]"
          : "bg-zinc-100 text-zinc-700"
      }`}
    >
      {role}
    </span>
  );
}

function StatusBadge({ status }) {
  const active = status === "Active";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-red-50 text-red-600"
      }`}
    >
      {active ? <CircleCheck size={14} /> : <CircleX size={14} />}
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

  const stats = useMemo(() => {
    return {
      total: users.length,
      jobSeekers: users.filter((user) => user.role === "Job Seeker").length,
      recruiters: users.filter((user) => user.role === "Recruiter").length,
      suspended: users.filter((user) => user.status === "Suspended").length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        roleFilter === "All" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / itemsPerPage)
  );

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleToggleStatus = (userId) => {
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === userId
          ? {
              ...user,
              status:
                user.status === "Active" ? "Suspended" : "Active",
            }
          : user
      )
    );

    setSelectedUser(null);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleRoleChange = (value) => {
    setRoleFilter(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#181818]">
            Users
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage user accounts and monitor platform membership.
          </p>
        </div>

        <div className="text-sm text-zinc-500">
          <span className="font-medium text-[#181818]">
            {filteredUsers.length}
          </span>{" "}
          users found
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatItem
          label="Total Users"
          value={stats.total}
          icon={UsersIcon}
          description="All registered accounts"
        />

        <StatItem
          label="Job Seekers"
          value={stats.jobSeekers}
          icon={UserRound}
          description="Candidate accounts"
        />

        <StatItem
          label="Recruiters"
          value={stats.recruiters}
          icon={ShieldCheck}
          description="Recruiter accounts"
        />

        <StatItem
          label="Suspended"
          value={stats.suspended}
          icon={Ban}
          description="Restricted accounts"
        />
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="h-12 w-full rounded-xl border border-zinc-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#F59E42] focus:ring-2 focus:ring-[#F59E42]/10"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={roleFilter}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="h-12 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
            >
              <option value="All">All Roles</option>
              <option value="Job Seeker">Job Seeker</option>
              <option value="Recruiter">Recruiter</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="h-12 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="border-b border-zinc-200 bg-zinc-50/80">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  User
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Role
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Joined
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Status
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {paginatedUsers.map((user) => (
                <tr
                  key={user.id}
                  className="transition hover:bg-zinc-50/70"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F59E42]/10 text-sm font-semibold text-[#181818]">
                        {user.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>

                      <div>
                        <p className="font-medium text-[#181818]">
                          {user.name}
                        </p>
                        <p className="mt-1 text-sm text-zinc-500">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <RoleBadge role={user.role} />
                  </td>

                  <td className="px-6 py-4 text-sm text-zinc-500">
                    {formatDate(user.joined)}
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge status={user.status} />
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedUser(user)}
                        title="View user"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:border-[#F59E42] hover:bg-[#F59E42]/10 hover:text-[#181818]"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        onClick={() => handleToggleStatus(user.id)}
                        title={
                          user.status === "Active"
                            ? "Suspend user"
                            : "Activate user"
                        }
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                          user.status === "Active"
                            ? "border-zinc-200 text-zinc-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            : "border-zinc-200 text-zinc-500 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
                        }`}
                      >
                        {user.status === "Active" ? (
                          <Ban size={16} />
                        ) : (
                          <CircleCheck size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                      <UsersIcon size={22} />
                    </div>

                    <p className="mt-4 font-medium text-[#181818]">
                      No users found
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredUsers.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-zinc-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">
              Showing{" "}
              <span className="font-medium text-[#181818]">
                {(currentPage - 1) * itemsPerPage + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium text-[#181818]">
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredUsers.length
                )}
              </span>{" "}
              of{" "}
              <span className="font-medium text-[#181818]">
                {filteredUsers.length}
              </span>{" "}
              users
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-[#181818] px-3 text-sm font-medium text-white">
                {currentPage}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[#181818]">
                  User Details
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Account information
                </p>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-[#181818]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Profile */}
            <div className="px-6 py-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F59E42]/10 text-xl font-semibold text-[#181818]">
                  {selectedUser.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-[#181818]">
                    {selectedUser.name}
                  </h3>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <RoleBadge role={selectedUser.role} />
                    <StatusBadge status={selectedUser.status} />
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Mail size={18} className="mt-0.5 text-zinc-400" />
                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Email Address
                    </p>
                    <p className="mt-1 text-sm text-[#181818]">
                      {selectedUser.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 text-zinc-400" />
                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Location
                    </p>
                    <p className="mt-1 text-sm text-[#181818]">
                      {selectedUser.location}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar size={18} className="mt-0.5 text-zinc-400" />
                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Registration Date
                    </p>
                    <p className="mt-1 text-sm text-[#181818]">
                      {formatDate(selectedUser.joined)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col gap-3 border-t border-zinc-200 bg-zinc-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
              >
                Close
              </button>

              <button
                onClick={() => handleToggleStatus(selectedUser.id)}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  selectedUser.status === "Active"
                    ? "bg-[#181818] text-white hover:bg-zinc-800"
                    : "bg-[#F59E42] text-[#181818] hover:bg-[#e68b2e]"
                }`}
              >
                {selectedUser.status === "Active"
                  ? "Suspend Account"
                  : "Activate Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
