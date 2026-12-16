import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  SlidersHorizontal,
  RefreshCw,
} from "lucide-react";

import axiosClient from "../../../../services/axios";

// Format registration date.
const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Convert database role names into readable labels.
const formatRole = (role) => {
  const roleLabels = {
    job_seeker: "Job Seeker",
    recruiter: "Recruiter",
    "super-admin": "Super Admin",
    "user-administrator": "User Administrator",
    "role-administrator": "Role Administrator",
    "permission-administrator": "Permission Administrator",
    owner: "Owner",
  };

  return (
    roleLabels[role] ||
    role.replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
  );
};

// Generate user initials.
const getInitials = (name) => {
  if (!name) return "U";

  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

// Convert API user data into the format used by this page.
const transformUser = (user) => {
  const name =
    [user.first_name, user.middle_name, user.last_name]
      .filter(Boolean)
      .join(" ") || "Unnamed User";

  const displayRole = user.display_role || "No Role";
  const isActive =
    user.is_active === true || user.is_active === 1 || user.is_active === "1";

  return {
    id: user.id,
    name,
    email: user.email,
    displayRole,
    joined: user.created_at,
    is_active: isActive,
    status: isActive ? "Active" : "Suspended",
  };
};

function StatCard({ label, value, icon: Icon, description, accent }) {
  return (
    <div className="group rounded-[22px] border border-[#EAEAF2] bg-white p-5 shadow-[0_3px_15px_rgba(30,30,60,0.025)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(30,30,60,0.07)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#77798B]">{label}</p>

          <h3 className="mt-3 text-[28px] font-bold tracking-tight text-[#202033]">
            {Number(value || 0).toLocaleString()}
          </h3>

          <p className="mt-1 text-xs text-[#A1A2B1]">{description}</p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${accent}`}
        >
          <Icon size={20} strokeWidth={1.9} />
        </div>
      </div>
    </div>
  );
}

function RoleBadge({ role }) {
  const normalizedRole = role.toLowerCase();
  const isRecruiter = normalizedRole.includes("recruiter");
  const isAdmin = normalizedRole.includes("admin");
  const isOwner = normalizedRole.includes("owner");

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-semibold ${
        isAdmin
          ? "bg-violet-50 text-violet-600"
          : isOwner
            ? "bg-amber-50 text-amber-700"
            : isRecruiter
              ? "bg-indigo-50 text-indigo-600"
              : "bg-[#F1F1F6] text-[#66677A]"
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
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
        active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-red-500"
        }`}
      />
      {status}
    </span>
  );
}

export default function Users() {
  const [users, setUsers] = useState([]);
  const [statistics, setStatistics] = useState({
    total_users: 0,
    job_seekers: 0,
    recruiters: 0,
    suspended_users: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const profilePhotoUrls = useRef([]);
  const isMounted = useRef(false);
  const itemsPerPage = 5;

  // Retrieve users from the Laravel API.
  const fetchUsers = useCallback(async () => {
    const response = await axiosClient.get("/v1/admin/users");

    const userRecords = response.data?.users || [];
    const userStatistics = response.data?.statistics || {};
    const photoUrls = [];

    const usersWithPhotos = await Promise.all(
      userRecords.map(async (record) => {
        const user = transformUser(record);

        try {
          const response = await axiosClient.get(
            `/v1/admin/users/${user.id}/photo`,
            { responseType: "blob" },
          );
          const photoBlob =
            response instanceof Blob ? response : response?.data;

          if (!photoBlob?.type?.startsWith("image/")) {
            return user;
          }

          const profilePhoto = URL.createObjectURL(photoBlob);
          photoUrls.push(profilePhoto);

          return { ...user, profilePhoto };
        } catch {
          return user;
        }
      }),
    );

    return { users: usersWithPhotos, statistics: userStatistics, photoUrls };
  }, []);

  const handleFetchedUsers = useCallback(({ users, statistics, photoUrls }) => {
    profilePhotoUrls.current.forEach(URL.revokeObjectURL);
    profilePhotoUrls.current = photoUrls;
    setUsers(users);
    setStatistics(statistics);
  }, []);

  const handleUserFetchError = useCallback((err) => {
    console.error("Failed to retrieve users:", err);
    setError(err.message || "Unable to load users. Please try again.");
  }, []);

  useEffect(() => {
    let active = true;
    isMounted.current = true;

    fetchUsers()
      .then((result) => {
        if (active) {
          handleFetchedUsers(result);
        } else {
          result.photoUrls.forEach(URL.revokeObjectURL);
        }
      })
      .catch((err) => {
        if (active) {
          handleUserFetchError(err);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      isMounted.current = false;
      profilePhotoUrls.current.forEach(URL.revokeObjectURL);
      profilePhotoUrls.current = [];
    };
  }, [fetchUsers, handleFetchedUsers, handleUserFetchError]);

  const retryFetchUsers = () => {
    setLoading(true);
    setError("");
    fetchUsers()
      .then((result) => {
        if (isMounted.current) {
          handleFetchedUsers(result);
        } else {
          result.photoUrls.forEach(URL.revokeObjectURL);
        }
      })
      .catch((err) => {
        if (isMounted.current) {
          handleUserFetchError(err);
        }
      })
      .finally(() => {
        if (isMounted.current) {
          setLoading(false);
        }
      });
  };

  const handleToggleUserStatus = async (user) => {
    const nextIsActive = !user.is_active;
    const action = nextIsActive ? "activate" : "suspend";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${user.name}'s account?`,
      )
    ) {
      return;
    }

    try {
      setUpdatingUserId(user.id);
      setActionError("");

      const response = await axiosClient.patch(
        `/v1/admin/users/${user.id}/status`,
        { is_active: nextIsActive },
      );

      if (!response?.success) {
        throw new Error(response?.message || "Failed to update user status.");
      }

      const responseUser = response.data?.user;
      const isActive =
        responseUser?.is_active === undefined
          ? nextIsActive
          : responseUser.is_active === true ||
            responseUser.is_active === 1 ||
            responseUser.is_active === "1";
      const status = isActive ? "Active" : "Suspended";

      setUsers((previous) =>
        previous.map((item) =>
          item.id === user.id ? { ...item, is_active: isActive, status } : item,
        ),
      );
      setSelectedUser((previous) =>
        previous?.id === user.id
          ? { ...previous, is_active: isActive, status }
          : previous,
      );
      setStatistics((previous) => ({
        ...previous,
        suspended_users: Math.max(
          0,
          previous.suspended_users +
            (user.is_active === isActive ? 0 : isActive ? -1 : 1),
        ),
      }));
    } catch (err) {
      console.error("Failed to update user status:", err);
      setActionError(err.message || `Failed to ${action} the user account.`);
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Get all available roles from the returned user records.
  const availableRoles = useMemo(() => {
    return [...new Set(users.map((user) => user.displayRole))].sort();
  }, [users]);

  // Filter users.
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const query = search.toLowerCase();

      const matchesSearch =
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query);

      const matchesRole =
        roleFilter === "All" || user.displayRole === roleFilter;

      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  // Pagination.
  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / itemsPerPage),
  );

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // Reset pagination when filters change.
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
          <span>
            <strong className="text-[#202033]">{filteredUsers.length}</strong>{" "}
            users found
          </span>
        </div>
      </div>

      {actionError && !selectedUser && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {actionError}
        </p>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Users"
          value={statistics.total_users}
          description="All registered accounts"
          icon={UsersIcon}
          accent="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          label="Job Seekers"
          value={statistics.job_seekers}
          description="Candidate accounts"
          icon={UserRound}
          accent="bg-sky-50 text-sky-600"
        />

        <StatCard
          label="Recruiters"
          value={statistics.recruiters}
          description="Recruiter accounts"
          icon={ShieldCheck}
          accent="bg-violet-50 text-violet-600"
        />

        <StatCard
          label="Suspended"
          value={statistics.suspended_users}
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
            <h2 className="text-[16px] font-bold text-[#202033]">All Users</h2>

            <p className="mt-1 text-xs text-[#9697A6]">
              Browse, search and manage registered members.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {/* Search */}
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

            {/* Role filter */}
            <div className="relative">
              <SlidersHorizontal
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9293A2]"
              />

              <select
                value={roleFilter}
                onChange={(e) =>
                  handleFilterChange(setRoleFilter, e.target.value)
                }
                className="h-11 w-full appearance-none rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] pl-10 pr-9 text-[13px] text-[#55566A] outline-none transition focus:border-indigo-300 sm:w-[165px]"
              >
                <option value="All">All Roles</option>

                {availableRoles.map((role) => (
                  <option key={role} value={role}>
                    {formatRole(role)}
                  </option>
                ))}
              </select>
            </div>

            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) =>
                handleFilterChange(setStatusFilter, e.target.value)
              }
              className="h-11 rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] px-3 text-[13px] text-[#55566A] outline-none transition focus:border-indigo-300 sm:w-[135px]"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw size={25} className="animate-spin text-indigo-500" />
            <p className="mt-3 text-sm text-[#898A9B]">Loading users...</p>
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="text-sm font-semibold text-red-600">
              Failed to load users
            </p>

            <p className="mt-2 text-xs text-[#898A9B]">{error}</p>

            <button
              type="button"
              onClick={retryFetchUsers}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Users table */}
        {!loading && !error && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead>
                  <tr className="bg-[#FAFAFC]">
                    {["USER", "ROLE", "JOINED DATE", "STATUS", "ACTIONS"].map(
                      (heading) => (
                        <th
                          key={heading}
                          className={`px-6 py-4 text-[10px] font-bold tracking-[1.1px] text-[#9697A6] ${
                            heading === "ACTIONS" ? "text-right" : ""
                          }`}
                        >
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F1F1F5]">
                  {paginatedUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-[#FAFAFD]"
                    >
                      {/* User information */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-[12px] font-bold text-indigo-600">
                            {getInitials(user.name)}
                            {user.profilePhoto && (
                              <img
                                src={user.profilePhoto}
                                alt={`${user.name}'s profile`}
                                onError={(event) => event.currentTarget.remove()}
                                className="absolute inset-0 h-full w-full object-cover"
                              />
                            )}
                          </div>

                          <div>
                            <p className="text-[13px] font-semibold text-[#303044]">
                              {user.name}
                            </p>

                            <p className="mt-1 text-xs text-[#999AA8]">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* User roles */}
                      <td className="px-6 py-4">
                        <div className="flex max-w-[250px] flex-wrap gap-1.5">
                          <RoleBadge role={user.displayRole} />
                        </div>
                      </td>

                      {/* Registration date */}
                      <td className="px-6 py-4 text-[12px] text-[#77798B]">
                        {formatDate(user.joined)}
                      </td>

                      {/* Account status */}
                      <td className="px-6 py-4">
                        <StatusBadge status={user.status} />
                      </td>

                      {/* Actions */}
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
                            onClick={() => handleToggleUserStatus(user)}
                            disabled={updatingUserId === user.id}
                            title={
                              user.is_active
                                ? "Suspend user account"
                                : "Activate user account"
                            }
                            aria-label={`${user.is_active ? "Suspend" : "Activate"} ${user.name}`}
                            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              user.is_active
                                ? "border-red-100 text-red-500 hover:bg-red-50"
                                : "border-emerald-100 text-emerald-600 hover:bg-emerald-50"
                            }`}
                          >
                            {updatingUserId === user.id ? (
                              <>
                                <RefreshCw
                                  size={15}
                                  className="animate-spin"
                                />
                                Updating...
                              </>
                            ) : user.is_active ? (
                              <>
                                <Ban size={15} />
                                Suspend
                              </>
                            ) : (
                              <>
                                <ShieldCheck size={15} />
                                Activate
                              </>
                            )}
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

                        <p className="mt-4 text-sm font-semibold text-[#303044]">
                          No users found
                        </p>

                        <p className="mt-1 text-xs text-[#999AA8]">
                          Try adjusting your search or filters.
                        </p>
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
                  Showing{" "}
                  <strong className="text-[#444558]">
                    {(currentPage - 1) * itemsPerPage + 1}–
                    {Math.min(currentPage * itemsPerPage, filteredUsers.length)}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-[#444558]">
                    {filteredUsers.length}
                  </strong>{" "}
                  users
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:bg-[#F5F5FA] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm shadow-indigo-200">
                    {currentPage}
                  </span>

                  <span className="px-1 text-xs text-[#9697A6]">
                    of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage((page) => Math.min(totalPages, page + 1))
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:bg-[#F5F5FA] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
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
            {/* Modal heading */}
            <div className="flex items-center justify-between border-b border-[#F0F0F5] px-6 py-5">
              <div>
                <h2 className="text-[17px] font-bold text-[#202033]">
                  User Details
                </h2>

                <p className="mt-1 text-xs text-[#999AA8]">
                  Account information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#999AA8] transition hover:bg-[#F3F3F8] hover:text-[#303044]"
              >
                <X size={18} />
              </button>
            </div>

            {/* User information */}
            <div className="px-6 py-6">
              <div className="flex items-center gap-4">
                <div className="relative flex h-[58px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-indigo-50 text-lg font-bold text-indigo-600">
                  {getInitials(selectedUser.name)}
                  {selectedUser.profilePhoto && (
                    <img
                      src={selectedUser.profilePhoto}
                      alt={`${selectedUser.name}'s profile`}
                      onError={(event) => event.currentTarget.remove()}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="text-[17px] font-bold text-[#202033]">
                    {selectedUser.name}
                  </h3>

                  <p className="mt-1 text-xs text-[#999AA8]">
                    {selectedUser.email}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <RoleBadge role={selectedUser.displayRole} />

                    <StatusBadge status={selectedUser.status} />
                  </div>
                </div>
              </div>

              {/* Account details */}
              <div className="mt-7 space-y-5 rounded-2xl bg-[#FAFAFC] p-5">
                <div className="flex items-center gap-3">
                  <Mail size={17} className="text-indigo-500" />

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">
                      Email Address
                    </p>

                    <p className="mt-1 break-all text-[13px] font-medium text-[#414256]">
                      {selectedUser.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar size={17} className="text-indigo-500" />

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">
                      Registration Date
                    </p>

                    <p className="mt-1 text-[13px] font-medium text-[#414256]">
                      {formatDate(selectedUser.joined)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <UsersIcon size={17} className="text-indigo-500" />

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">
                      User ID
                    </p>

                    <p className="mt-1 text-[13px] font-medium text-[#414256]">
                      #{selectedUser.id}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="border-t border-[#F0F0F5] bg-[#FCFCFE] px-6 py-4">
              {actionError && (
                <p role="alert" className="mb-3 text-sm text-red-600">
                  {actionError}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  disabled={updatingUserId === selectedUser.id}
                  onClick={() => handleToggleUserStatus(selectedUser)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    selectedUser.is_active
                      ? "border border-red-200 bg-white text-red-600 hover:bg-red-50"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  {updatingUserId === selectedUser.id ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : selectedUser.is_active ? (
                    <Ban size={15} />
                  ) : (
                    <ShieldCheck size={15} />
                  )}
                  {updatingUserId === selectedUser.id
                    ? "Updating..."
                    : selectedUser.is_active
                      ? "Suspend Account"
                      : "Activate Account"}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="rounded-xl border border-[#E8E8F0] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#696A7C] transition hover:bg-[#F7F7FA]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
