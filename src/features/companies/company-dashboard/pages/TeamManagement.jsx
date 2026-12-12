import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import companyService from "../../../../services/api/companyService";
import companyInvitationService from "../../../../services/api/companyInvitationService";

import {
  Search,
  Plus,
  Users,
  UserCheck,
  Clock,
  Mail,
  ShieldCheck,
  BriefcaseBusiness,
  X,
  ChevronDown,
  Building2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
} from "lucide-react";

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
};

const avatarColors = [
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-pink-100 text-pink-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
];

const getResponseData = (response) => {
  const body = response?.data ?? response;
  return body?.data ?? body;
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

const getInitials = (firstName, lastName) => {
  return (
    `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase() ||
    "?"
  );
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function TeamManagement({
  companyId,
  companyLoading,
  companyError,
}) {
  const [members, setMembers] = useState([]);
  const [invitations, setInvitations] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All members");

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Recruiter");

  const [isInviting, setIsInviting] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState("");
  const [inviteError, setInviteError] = useState("");

  const [removingRecruiterId, setRemovingRecruiterId] = useState(null);
  const profilePhotoUrls = useRef([]);

  // Fetch company recruiters and pending invitations.
  const fetchTeamData = useCallback(async () => {
    if (!companyId) return;

    try {
      profilePhotoUrls.current.forEach(URL.revokeObjectURL);
      profilePhotoUrls.current = [];
      setIsLoading(true);
      setLoadError("");

      const [recruiterResponse, invitationResponse] = await Promise.all([
        companyService.getCompanyRecruiters(companyId),
        companyInvitationService.getPendingInvitations(companyId),
      ]);

      const recruiterData = getResponseData(recruiterResponse);
      const invitationData = getResponseData(invitationResponse);

      const recruiterList = Array.isArray(recruiterData)
        ? recruiterData
        : recruiterData?.recruiters || [];

      const invitationList = Array.isArray(invitationData)
        ? invitationData
        : invitationData?.invitations || [];

      const formattedMembers = recruiterList.map((recruiter, index) => ({
        id: recruiter.id,
        name: `${recruiter.first_name || ""} ${
          recruiter.last_name || ""
        }`.trim(),
        email: recruiter.email,
        role: "Recruiter",
        status: "Active",
        joinedAt: formatDate(recruiter.pivot?.created_at),
        initials: getInitials(recruiter.first_name, recruiter.last_name),
        color: avatarColors[index % avatarColors.length],
        profilePhoto: null,
        type: "member",
      }));

      const membersWithPhotos = await Promise.all(
        formattedMembers.map(async (member) => {
          try {
            const photoResponse = await companyService.getCompanyRecruiterPhoto(
              companyId,
              member.id,
            );
            const photoBlob =
              photoResponse instanceof Blob ? photoResponse : photoResponse?.data;

            if (!photoBlob?.type?.startsWith("image/")) {
              return member;
            }

            const profilePhoto = URL.createObjectURL(photoBlob);
            profilePhotoUrls.current.push(profilePhoto);

            return { ...member, profilePhoto };
          } catch {
            return member;
          }
        }),
      );

      const formattedInvitations = invitationList.map((invitation) => ({
        id: invitation.id,
        name: invitation.email,
        email: invitation.email,
        role: "Recruiter",
        status: "Pending",
        joinedAt: formatDate(invitation.created_at),
        expiresAt: invitation.expires_at,
        initials: invitation.email?.charAt(0).toUpperCase() || "?",
        color: "bg-amber-100 text-amber-700",
        type: "invitation",
      }));

      setMembers(membersWithPhotos);
      setInvitations(formattedInvitations);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [companyId]);

  // Remove a recruiter from the company.
  const handleRemoveRecruiter = async (recruiterId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this recruiter from your company?",
    );

    if (!confirmed) return;

    try {
      setRemovingRecruiterId(recruiterId);

      await companyService.removeRecruiter(companyId, recruiterId);

      await fetchTeamData();

      window.alert("Recruiter removed successfully.");
    } catch (error) {
      console.error("Failed to remove recruiter:", error);

      window.alert(
        getErrorMessage(error) ||
          "Unable to remove recruiter. Please try again.",
      );
    } finally {
      setRemovingRecruiterId(null);
    }
  };

  // Load data when the selected company changes.
  useEffect(() => {
    if (!companyLoading && companyId) {
      fetchTeamData();
    }

    return () => {
      profilePhotoUrls.current.forEach(URL.revokeObjectURL);
      profilePhotoUrls.current = [];
    };
  }, [companyId, companyLoading, fetchTeamData]);

  // Combine members and invitations for searching and filtering.
  const allTeamRecords = useMemo(
    () => [...members, ...invitations],
    [members, invitations],
  );

  const activeCount = members.length;
  const pendingCount = invitations.length;

  const filteredMembers = useMemo(() => {
    return allTeamRecords.filter((member) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        (member.name || "").toLowerCase().includes(searchTerm) ||
        (member.email || "").toLowerCase().includes(searchTerm);

      const matchesFilter =
        activeFilter === "All members" || member.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [allTeamRecords, search, activeFilter]);

  // Send a recruiter invitation.
  const handleInvite = async (e) => {
    e.preventDefault();

    setInviteSuccess("");
    setInviteError("");

    const email = inviteEmail.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteError("Please enter a valid email address.");
      return;
    }

    const emailExists = allTeamRecords.some(
      (member) => member.email?.toLowerCase() === email,
    );

    if (emailExists) {
      setInviteError(
        "This email already belongs to a team member or has a pending invitation.",
      );
      return;
    }

    if (companyLoading) {
      setInviteError("Please wait while company information is loading.");
      return;
    }

    if (companyError || !companyId) {
      setInviteError(companyError || "Company information is unavailable.");
      return;
    }

    try {
      setIsInviting(true);

      const response = await companyInvitationService.inviteRecruiter(
        companyId,
        email,
      );

      const responseData = getResponseData(response);

      setInviteSuccess(
        responseData?.message ||
          response?.data?.message ||
          "Recruiter invitation sent successfully.",
      );

      setInviteEmail("");

      await fetchTeamData();
    } catch (error) {
      setInviteError(getErrorMessage(error));
    } finally {
      setIsInviting(false);
    }
  };

  const openInviteModal = () => {
    setInviteSuccess("");
    setInviteError("");
    setInviteEmail("");
    setInviteRole("Recruiter");
    setShowInviteModal(true);
  };

  const closeInviteModal = () => {
    if (isInviting) return;

    setShowInviteModal(false);
    setInviteSuccess("");
    setInviteError("");
    setInviteEmail("");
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
            onClick={openInviteModal}
            disabled={!companyId || companyLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#18181B] text-white rounded-xl text-sm font-semibold hover:bg-[#27272A] transition disabled:opacity-50"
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
            description="Currently active recruiters"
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
                  View your recruiters and pending invitations.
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
                  </select>

                  <ChevronDown
                    size={15}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="py-16 text-center">
              <Loader2
                size={28}
                className="mx-auto text-zinc-400 animate-spin mb-3"
              />
              <p className="text-sm text-zinc-500">Loading team members...</p>
            </div>
          )}

          {/* Error State */}
          {!isLoading && loadError && (
            <div className="py-12 px-5 text-center">
              <AlertCircle size={28} className="mx-auto text-red-500 mb-3" />
              <p className="text-sm font-semibold text-zinc-700">
                Unable to load team information
              </p>
              <p className="text-xs text-red-500 mt-2">{loadError}</p>
              <button
                onClick={fetchTeamData}
                className="mt-4 px-4 py-2 bg-[#18181B] text-white rounded-lg text-xs font-semibold"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Team Records */}
          {!isLoading && !loadError && (
            <>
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
                        Invited / Joined
                      </th>
                      <th className="px-6 py-4 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-zinc-100">
                    {filteredMembers.map((member) => (
                      <tr
                        key={`${member.type}-${member.id}`}
                        className="hover:bg-zinc-50/60 transition"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 overflow-hidden rounded-full flex items-center justify-center text-xs font-bold ${member.color}`}
                            >
                              {member.profilePhoto ? (
                                <img
                                  src={member.profilePhoto}
                                  alt={`${member.name}'s profile`}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                member.initials
                              )}
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-[#18181B]">
                                {member.name}
                              </p>
                              <p className="text-xs text-zinc-400 mt-1">
                                {member.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600">
                            {member.type === "member" ? (
                              <BriefcaseBusiness size={14} />
                            ) : (
                              <Mail size={14} />
                            )}
                            {member.role}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${statusStyles[member.status]}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {member.status}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-xs text-zinc-500">
                          {member.joinedAt}
                        </td>

                        <td className="px-6 py-4 text-right">
                          {member.type === "member" && (
                            <button
                              type="button"
                              onClick={() => handleRemoveRecruiter(member.id)}
                              disabled={removingRecruiterId === member.id}
                              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {removingRecruiterId === member.id ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <Trash2 size={15} />
                              )}
                              {removingRecruiterId === member.id
                                ? "Removing..."
                                : "Remove"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}

                    {filteredMembers.length === 0 && (
                      <tr>
                        <td colSpan="5" className="py-16 text-center">
                          <Users
                            size={28}
                            className="mx-auto text-zinc-300 mb-3"
                          />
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
                  <div key={`${member.type}-${member.id}`} className="p-4">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 shrink-0 overflow-hidden rounded-full flex items-center justify-center text-xs font-bold ${member.color}`}
                      >
                        {member.profilePhoto ? (
                          <img
                            src={member.profilePhoto}
                            alt={`${member.name}'s profile`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          member.initials
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#18181B] truncate">
                          {member.name}
                        </p>

                        <p className="text-xs text-zinc-400 truncate mt-1">
                          {member.email}
                        </p>

                        <div className="flex items-center flex-wrap gap-2 mt-3">
                          <span className="text-xs text-zinc-500">
                            {member.role}
                          </span>

                          <span
                            className={`px-2 py-1 rounded-full text-[10px] font-semibold ${statusStyles[member.status]}`}
                          >
                            {member.status}
                          </span>
                        </div>

                        <p className="text-[11px] text-zinc-400 mt-2">
                          Invited / Joined: {member.joinedAt}
                        </p>

                        {member.type === "member" && (
                          <button
                            type="button"
                            onClick={() => handleRemoveRecruiter(member.id)}
                            disabled={removingRecruiterId === member.id}
                            className="inline-flex items-center gap-2 mt-3 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {removingRecruiterId === member.id ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Trash2 size={15} />
                            )}
                            {removingRecruiterId === member.id
                              ? "Removing..."
                              : "Remove recruiter"}
                          </button>
                        )}
                      </div>
                    </div>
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
                  Showing {filteredMembers.length} of {allTeamRecords.length}{" "}
                  records
                </p>
                <span className="text-xs text-zinc-400">Company workspace</span>
              </div>
            </>
          )}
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
                Company owners can manage workspace settings and team members.
                Recruiters can manage recruitment activities according to their
                assigned permissions.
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
                onClick={closeInviteModal}
                disabled={isInviting}
                className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500 disabled:opacity-50"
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
                    disabled={isInviting || !!inviteSuccess}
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
                  disabled={isInviting || !!inviteSuccess}
                  className="w-full px-4 py-3 border border-zinc-200 rounded-lg text-sm bg-white outline-none focus:border-[#2563EB]"
                >
                  <option value="Recruiter">Recruiter</option>
                </select>

                <p className="text-[11px] text-zinc-400 mt-2">
                  Recruiters can manage recruitment activities within the
                  company workspace. Only the company owner can manage team
                  members.
                </p>
              </div>

              {/* Success Message */}
              {inviteSuccess && (
                <div
                  role="status"
                  className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"
                >
                  <CheckCircle2
                    size={18}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />

                  <div>
                    <p className="text-sm font-semibold text-emerald-800">
                      Invitation sent successfully
                    </p>
                    <p className="mt-1 text-xs leading-5 text-emerald-700">
                      {inviteSuccess}
                    </p>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {inviteError && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
                >
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <p className="text-xs leading-5 text-red-700">
                    {inviteError}
                  </p>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeInviteModal}
                  disabled={isInviting}
                  className="flex-1 py-3 border border-zinc-200 rounded-lg text-sm font-semibold text-zinc-600 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isInviting || !!inviteSuccess}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 bg-[#18181B] text-white rounded-lg text-sm font-semibold hover:bg-[#27272A] transition disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isInviting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Sending...
                    </>
                  ) : inviteSuccess ? (
                    <>
                      <CheckCircle2 size={16} />
                      Invitation Sent
                    </>
                  ) : (
                    "Send Invitation"
                  )}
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

      <h3 className="text-2xl font-bold text-[#18181B] mt-3">{value}</h3>

      <p className="text-[11px] text-zinc-400 mt-1">{description}</p>
    </div>
  );
}
