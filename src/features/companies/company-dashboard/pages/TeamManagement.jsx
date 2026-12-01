
import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  Clock,
  MoreHorizontal,
  Mail,
  ShieldCheck,
  BriefcaseBusiness,
  X,
  ChevronDown,
  Trash2,
  Pencil,
  Check,
  UserPlus,
  Building2,
} from "lucide-react";

const initialMembers = [
  {
    id: 1,
    name: "Thant Zaw",
    email: "thant@example.com",
    role: "Owner",
    status: "Active",
    joinedAt: "Nov 12, 2026",
    initials: "TZ",
    color: "bg-blue-100 text-blue-700",
  },
  {
    id: 2,
    name: "Aung Aung",
    email: "aung@example.com",
    role: "Recruiter",
    status: "Active",
    joinedAt: "Nov 15, 2026",
    initials: "AA",
    color: "bg-purple-100 text-purple-700",
  },
  {
    id: 3,
    name: "Su Su",
    email: "susu@example.com",
    role: "Recruiter",
    status: "Active",
    joinedAt: "Nov 18, 2026",
    initials: "SS",
    color: "bg-pink-100 text-pink-700",
  },
  {
    id: 4,
    name: "Kyaw Kyaw",
    email: "kyaw@example.com",
    role: "Recruiter",
    status: "Pending",
    joinedAt: "Nov 27, 2026",
    initials: "KK",
    color: "bg-amber-100 text-amber-700",
  },
  {
    id: 5,
    name: "May Thu",
    email: "maythu@example.com",
    role: "Recruiter",
    status: "Inactive",
    joinedAt: "Oct 21, 2026",
    initials: "MT",
    color: "bg-emerald-100 text-emerald-700",
  },
];

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Inactive: "bg-zinc-100 text-zinc-500",
};

export default function TeamManagement() {
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All members");
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Recruiter");
  const [editingRole, setEditingRole] = useState(null);

  const activeCount = members.filter(
    (member) => member.status === "Active"
  ).length;

  const pendingCount = members.filter(
    (member) => member.status === "Pending"
  ).length;

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchesSearch =
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All members" ||
        member.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [members, search, activeFilter]);

  const handleInvite = (e) => {
    e.preventDefault();

    const email = inviteEmail.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    if (members.some((member) => member.email.toLowerCase() === email)) {
      alert("This email is already in the team.");
      return;
    }

    const name = email.split("@")[0]
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());

    const initials = name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2);

    setMembers((current) => [
      ...current,
      {
        id: Date.now(),
        name,
        email,
        role: inviteRole,
        status: "Pending",
        joinedAt: "Invitation sent",
        initials,
        color: "bg-blue-100 text-blue-700",
      },
    ]);

    setInviteEmail("");
    setInviteRole("Recruiter");
    setShowInviteModal(false);
  };

  const handleRoleChange = (memberId, newRole) => {
    setMembers((current) =>
      current.map((member) =>
        member.id === memberId
          ? { ...member, role: newRole }
          : member
      )
    );

    setEditingRole(null);
    setOpenMenu(null);
  };

  const handleRemove = (member) => {
    if (member.role === "Owner") {
      alert("The company owner cannot be removed.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.name} from the team?`
    );

    if (!confirmed) return;

    setMembers((current) =>
      current.filter((item) => item.id !== member.id)
    );

    setOpenMenu(null);
  };

  const handleStatusChange = (member) => {
    if (member.role === "Owner") return;

    setMembers((current) =>
      current.map((item) =>
        item.id === member.id
          ? {
              ...item,
              status:
                item.status === "Inactive" ? "Active" : "Inactive",
            }
          : item
      )
    );

    setOpenMenu(null);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
              <Building2 size={14} />
              <span>Company Dashboard</span>
              <span>/</span>
              <span className="text-zinc-600">Team Management</span>
            </div>

            <h1 className="text-2xl md:text-[28px] font-bold text-[#18181B] tracking-tight">
              Team Management
            </h1>

            <p className="text-sm text-zinc-500 mt-2">
              Manage your company members and their workspace access.
            </p>
          </div>

          <button
            onClick={() => setShowInviteModal(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#18181B] text-white rounded-xl text-sm font-semibold hover:bg-[#27272A] transition"
          >
            <Plus size={17} />
            Invite Team Member
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            title="Total Members"
            value={members.length}
            icon={Users}
            description="People in your workspace"
          />

          <StatCard
            title="Active Members"
            value={activeCount}
            icon={UserCheck}
            description="Currently active accounts"
          />

          <StatCard
            title="Pending Invitations"
            value={pendingCount}
            icon={Clock}
            description="Waiting to accept invitation"
          />
        </div>

        {/* Team Table */}
        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">

          {/* Table Header */}
          <div className="p-5 md:p-6 border-b border-zinc-100">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-[#18181B]">
                  Team Members
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  View and manage everyone in your company.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search members..."
                    className="w-full sm:w-64 pl-9 pr-4 py-2.5 text-sm border border-zinc-200 rounded-lg outline-none focus:border-[#2563EB] transition"
                  />
                </div>

                <div className="relative">
                  <select
                    value={activeFilter}
                    onChange={(e) => setActiveFilter(e.target.value)}
                    className="appearance-none w-full sm:w-40 px-3 py-2.5 pr-9 text-sm border border-zinc-200 rounded-lg bg-white outline-none focus:border-[#2563EB]"
                  >
                    <option>All members</option>
                    <option>Active</option>
                    <option>Pending</option>
                    <option>Inactive</option>
                  </select>
                  <ChevronDown
                    size={15}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-zinc-50/80 border-b border-zinc-100">
                  <th className="px-6 py-4 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Member
                  </th>
                  <th className="px-6 py-4 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-4 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-4 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider text-right">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="hover:bg-zinc-50/60 transition"
                  >
                    {/* Member */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold ${member.color}`}
                        >
                          {member.initials}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#18181B]">
                            {member.name}
                            {member.role === "Owner" && (
                              <span className="ml-2 text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                                YOU
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-zinc-400 mt-1">
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-6 py-4">
                      {member.role === "Owner" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700">
                          <ShieldCheck size={15} className="text-[#2563EB]" />
                          Owner
                        </span>
                      ) : editingRole === member.id ? (
                        <select
                          autoFocus
                          value={member.role}
                          onChange={(e) =>
                            handleRoleChange(member.id, e.target.value)
                          }
                          onBlur={() => setEditingRole(null)}
                          className="border border-zinc-200 rounded-lg px-2 py-1.5 text-xs outline-none"
                        >
                          <option>Recruiter</option>
                        </select>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600">
                          <BriefcaseBusiness size={14} />
                          {member.role}
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${statusStyles[member.status]}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {member.status}
                      </span>
                    </td>

                    {/* Joined */}
                    <td className="px-6 py-4 text-xs text-zinc-500">
                      {member.joinedAt}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right relative">
                      <button
                        onClick={() =>
                          setOpenMenu(
                            openMenu === member.id ? null : member.id
                          )
                        }
                        className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 transition"
                      >
                        <MoreHorizontal size={19} />
                      </button>

                      {openMenu === member.id && (
                        <div className="absolute right-8 top-12 z-20 w-48 bg-white border border-zinc-200 rounded-xl shadow-lg py-1 text-left">
                          {member.role !== "Owner" && (
                            <>
                              <button
                                onClick={() => {
                                  setEditingRole(member.id);
                                  setOpenMenu(null);
                                }}
                                className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-zinc-600 hover:bg-zinc-50"
                              >
                                <Pencil size={14} />
                                Change role
                              </button>

                              <button
                                onClick={() => handleStatusChange(member)}
                                className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-zinc-600 hover:bg-zinc-50"
                              >
                                <UserCheck size={14} />
                                {member.status === "Inactive"
                                  ? "Activate member"
                                  : "Deactivate member"}
                              </button>

                              <div className="border-t border-zinc-100 my-1" />

                              <button
                                onClick={() => handleRemove(member)}
                                className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-red-600 hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                                Remove member
                              </button>
                            </>
                          )}
                          {member.role === "Owner" && (
                            <p className="px-4 py-3 text-xs text-zinc-400">
                              Company owner
                            </p>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredMembers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-16 text-center">
                      <Users size={28} className="mx-auto text-zinc-300 mb-3" />
                      <p className="text-sm font-semibold text-zinc-600">
                        No team members found
                      </p>
                      <p className="text-xs text-zinc-400 mt-1">
                        Try another search or filter.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile List */}
          <div className="md:hidden divide-y divide-zinc-100">
            {filteredMembers.map((member) => (
              <div key={member.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${member.color}`}
                    >
                      {member.initials}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#18181B] truncate">
                        {member.name}
                      </p>
                      <p className="text-xs text-zinc-400 truncate mt-1">
                        {member.email}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      setOpenMenu(openMenu === member.id ? null : member.id)
                    }
                    className="p-2 text-zinc-500 hover:bg-zinc-100 rounded-lg"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500">
                      {member.role}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-full text-[10px] font-semibold ${statusStyles[member.status]}`}
                    >
                      {member.status}
                    </span>
                  </div>
                  <span className="text-[11px] text-zinc-400">
                    {member.joinedAt}
                  </span>
                </div>

                {openMenu === member.id && member.role !== "Owner" && (
                  <div className="mt-3 border border-zinc-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => {
                        setEditingRole(member.id);
                        setSelectedMember(member);
                        setOpenMenu(null);
                      }}
                      className="w-full text-left px-3 py-2.5 text-xs hover:bg-zinc-50"
                    >
                      Change role
                    </button>
                    <button
                      onClick={() => handleStatusChange(member)}
                      className="w-full text-left px-3 py-2.5 text-xs hover:bg-zinc-50 border-t border-zinc-100"
                    >
                      {member.status === "Inactive"
                        ? "Activate member"
                        : "Deactivate member"}
                    </button>
                    <button
                      onClick={() => handleRemove(member)}
                      className="w-full text-left px-3 py-2.5 text-xs text-red-600 hover:bg-red-50 border-t border-zinc-100"
                    >
                      Remove member
                    </button>
                  </div>
                )}

                {editingRole === member.id && (
                  <div className="mt-3 flex items-center gap-2">
                    <select
                      value={member.role}
                      onChange={(e) =>
                        handleRoleChange(member.id, e.target.value)
                      }
                      className="flex-1 border border-zinc-200 rounded-lg px-3 py-2 text-xs"
                    >
                      <option>Recruiter</option>
                    </select>
                    <button
                      onClick={() => setEditingRole(null)}
                      className="p-2 rounded-lg bg-zinc-100"
                    >
                      <Check size={15} />
                    </button>
                  </div>
                )}
              </div>
            ))}

            {filteredMembers.length === 0 && (
              <div className="py-12 text-center">
                <Users size={28} className="mx-auto text-zinc-300 mb-3" />
                <p className="text-sm font-semibold text-zinc-600">
                  No team members found
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 md:px-6 py-4 border-t border-zinc-100 flex items-center justify-between">
            <p className="text-xs text-zinc-400">
              Showing {filteredMembers.length} of {members.length} members
            </p>
            <span className="text-xs text-zinc-400">
              Company workspace
            </span>
          </div>
        </div>

        {/* Permissions Information */}
        <div className="mt-6 bg-zinc-50 border border-zinc-200 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 shrink-0 rounded-lg bg-white border border-zinc-200 flex items-center justify-center">
              <ShieldCheck size={18} className="text-[#2563EB]" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#18181B]">
                Team access and permissions
              </h3>
              <p className="text-xs text-zinc-500 mt-1 leading-5">
                Company owners can manage workspace settings and team
                members. Recruiters can manage recruitment activities
                according to their assigned permissions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">

            <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#18181B]">
                  Invite team member
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Add someone to your company workspace.
                </p>
              </div>

              <button
                onClick={() => setShowInviteModal(false)}
                className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleInvite} className="p-6">
              <div className="mb-5">
                <label className="block text-xs font-semibold text-zinc-600 mb-2">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-4 py-3 border border-zinc-200 rounded-lg text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-xs font-semibold text-zinc-600 mb-2">
                  Assign Role
                </label>

                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-4 py-3 border border-zinc-200 rounded-lg text-sm bg-white outline-none focus:border-[#2563EB]"
                >
                  <option value="Recruiter">Recruiter</option>
                </select>

                <p className="text-[11px] text-zinc-400 mt-2">
                  Recruiters can manage recruitment activities within the
                  company workspace. Only the company owner can manage
                  team members.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="flex-1 py-3 border border-zinc-200 rounded-lg text-sm font-semibold text-zinc-600 hover:bg-zinc-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#18181B] text-white rounded-lg text-sm font-semibold hover:bg-[#27272A] transition"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="bg-white border border-zinc-200 rounded-xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-zinc-500">{title}</p>
        <div className="w-9 h-9 rounded-lg bg-zinc-50 flex items-center justify-center">
          <Icon size={18} className="text-zinc-500" />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-[#18181B] mt-3">
        {value}
      </h3>

      <p className="text-[11px] text-zinc-400 mt-1">
        {description}
      </p>
    </div>
  );
}
