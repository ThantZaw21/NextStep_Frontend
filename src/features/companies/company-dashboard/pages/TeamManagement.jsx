import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import companyService from "../../../../services/api/companyService";
import companyInvitationService from "../../../../services/api/companyInvitationService";
import Toast from "../../../../components/common/Toast";

import {
  Search,
  Plus,
  Users,
  UserCheck,
  ChevronRight,
  Clock,
  Mail,
  ShieldCheck,
  BriefcaseBusiness,
  X,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  MoreHorizontal,
  RotateCw,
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

const getInvitationMenuPosition = (button) => {
  const rect = button.getBoundingClientRect();
  const menuWidth = 176;
  const menuHeight = 84;
  const margin = 8;
  const left = Math.max(
    margin,
    Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - margin),
  );
  const top =
    rect.bottom + menuHeight + margin > window.innerHeight
      ? Math.max(margin, rect.top - menuHeight - margin)
      : rect.bottom + 4;

  return { top, left };
};

function InvitationActions({ busy, onResend, onCancel }) {
  const [open, setOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const updatePosition = () => {
      if (buttonRef.current) {
        setMenuPosition(getInvitationMenuPosition(buttonRef.current));
      }
    };
    const closeOnOutsideClick = (event) => {
      if (
        !buttonRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    updatePosition();
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open]);

  return (
    <div className="relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Invitation actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          if (!open && buttonRef.current) {
            setMenuPosition(getInvitationMenuPosition(buttonRef.current));
          }
          setOpen((value) => !value);
        }}
        disabled={busy}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 disabled:opacity-50"
      >
        {busy ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <MoreHorizontal size={18} />
        )}
      </button>

      {open &&
        menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            className="fixed z-[100] w-44 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg"
            style={{ top: menuPosition.top, left: menuPosition.left }}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onResend();
              }}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              <RotateCw size={14} />
              Resend invitation
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onCancel();
              }}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium text-red-600 transition hover:bg-red-50"
            >
              <X size={14} />
              Cancel invitation
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}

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
  const [invitationAction, setInvitationAction] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [isConfirmingAction, setIsConfirmingAction] = useState(false);
  const [toast, setToast] = useState(null);
  const profilePhotoUrls = useRef([]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return undefined;

    const timeoutId = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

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
              photoResponse instanceof Blob
                ? photoResponse
                : photoResponse?.data;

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
    try {
      setIsConfirmingAction(true);
      setRemovingRecruiterId(recruiterId);

      await companyService.removeRecruiter(companyId, recruiterId);

      await fetchTeamData();

      setConfirmAction(null);
      showToast("Recruiter removed successfully.");
    } catch (error) {
      console.error("Failed to remove recruiter:", error);
      showToast(
        getErrorMessage(error) ||
          "Unable to remove recruiter. Please try again.",
        "error",
      );
    } finally {
      setRemovingRecruiterId(null);
      setIsConfirmingAction(false);
    }
  };

  const handleResendInvitation = async (invitationId) => {
    try {
      setInvitationAction({ id: invitationId, type: "resend" });
      await companyInvitationService.resendInvitation(companyId, invitationId);
      await fetchTeamData();
      showToast("Recruiter invitation resent successfully.");
    } catch (error) {
      console.error("Failed to resend recruiter invitation:", error);
      showToast(getErrorMessage(error), "error");
    } finally {
      setInvitationAction(null);
    }
  };

  const handleCancelInvitation = async (invitationId) => {
    try {
      setIsConfirmingAction(true);
      setInvitationAction({ id: invitationId, type: "cancel" });
      await companyInvitationService.cancelInvitation(companyId, invitationId);
      await fetchTeamData();
      setConfirmAction(null);
      showToast("Recruiter invitation cancelled successfully.");
    } catch (error) {
      console.error("Failed to cancel recruiter invitation:", error);
      showToast(getErrorMessage(error), "error");
    } finally {
      setInvitationAction(null);
      setIsConfirmingAction(false);
    }
  };

  const handleConfirmAction = () => {
    if (!confirmAction || isConfirmingAction) return;

    if (confirmAction.type === "remove") {
      handleRemoveRecruiter(confirmAction.id);
    } else {
      handleCancelInvitation(confirmAction.id);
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
    <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-8">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {confirmAction && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
          onClick={() => !isConfirmingAction && setConfirmAction(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="team-action-title"
            aria-describedby="team-action-description"
            className="w-full max-w-sm rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
              {confirmAction.type === "remove" ? (
                <Trash2 size={20} className="text-red-600" />
              ) : (
                <X size={20} className="text-red-600" />
              )}
            </div>

            <h2
              id="team-action-title"
              className="text-lg font-bold text-[#18181B]"
            >
              {confirmAction.type === "remove"
                ? "Remove recruiter?"
                : "Cancel invitation?"}
            </h2>
            <p
              id="team-action-description"
              className="mt-2 text-sm leading-6 text-[#71717A]"
            >
              {confirmAction.type === "remove" ? (
                <>
                  Remove{" "}
                  <span className="font-semibold text-[#18181B]">
                    {confirmAction.name}
                  </span>{" "}
                  from your company? They will lose access to the company
                  workspace.
                </>
              ) : (
                <>
                  Cancel the recruiter invitation sent to{" "}
                  <span className="font-semibold text-[#18181B]">
                    {confirmAction.email}
                  </span>
                  ? The invitation link will no longer work.
                </>
              )}
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isConfirmingAction}
                onClick={() => setConfirmAction(null)}
                className="rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-xs font-semibold text-[#52525B] transition hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Keep
              </button>
              <button
                type="button"
                disabled={isConfirmingAction}
                onClick={handleConfirmAction}
                className="inline-flex min-w-[142px] items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isConfirmingAction && (
                  <Loader2 size={14} className="animate-spin" />
                )}
                {isConfirmingAction
                  ? "Please wait..."
                  : confirmAction.type === "remove"
                    ? "Remove recruiter"
                    : "Cancel invitation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-zinc-400">
            <span>Workspace</span>
            <ChevronRight size={13} className="text-zinc-300" />
            <span className="text-zinc-600">Team Management</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-[27px]">
              Manage Your Team
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={openInviteModal}
          disabled={companyLoading || !!companyError || !companyId}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1936B8] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142C96] focus:outline-none focus:ring-2 focus:ring-[#1936B8]/20 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
          Invite Team Member
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
      <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
        {/* Table Header */}
        <div className="border-b border-zinc-100 px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#18181B]">Team Members</h2>
              <p className="mt-1 text-xs text-zinc-400">
                View your recruiters and pending invitations.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative min-w-0 sm:w-64">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search members..."
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-4 text-sm text-zinc-700 outline-none transition placeholder:text-zinc-400 focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10"
                />
              </div>

              <div className="relative sm:w-40">
                <select
                  value={activeFilter}
                  onChange={(e) => setActiveFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-zinc-200 bg-white px-3 pr-9 text-sm text-zinc-600 outline-none transition focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10"
                >
                  <option>All members</option>
                  <option>Active</option>
                  <option>Pending</option>
                </select>

                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="divide-y divide-zinc-100">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center gap-4 px-5 py-5 sm:px-6"
              >
                {/* Avatar */}
                <div className="h-11 w-11 shrink-0 rounded-full bg-zinc-200" />

                {/* Member Information */}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-4 w-36 max-w-full rounded bg-zinc-200" />
                  <div className="h-3 w-48 max-w-full rounded bg-zinc-100" />
                </div>

                {/* Role */}
                <div className="hidden w-24 sm:block">
                  <div className="h-6 w-20 rounded-full bg-zinc-100" />
                </div>

                {/* Joined Date */}
                <div className="hidden w-28 space-y-2 md:block">
                  <div className="h-3 w-16 rounded bg-zinc-100" />
                  <div className="h-3 w-24 rounded bg-zinc-200" />
                </div>

                {/* Actions */}
                <div className="h-8 w-8 shrink-0 rounded-lg bg-zinc-100" />
              </div>
            ))}
          </div>
        )}
        {/* Error State */}
        {!isLoading && loadError && (
          <div className="px-5 py-12 text-center">
            <AlertCircle size={26} className="mx-auto mb-3 text-red-500" />

            <p className="text-sm font-semibold text-zinc-700">
              Unable to load team information
            </p>

            <p className="mt-2 text-xs text-red-500">{loadError}</p>

            <button
              type="button"
              onClick={fetchTeamData}
              className="mt-4 rounded-lg bg-[#1936B8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#142C96]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Team Records */}
        {!isLoading && !loadError && (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-zinc-100 bg-[#FAFAFA]">
                    <th className="whitespace-nowrap px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 sm:px-6">
                      Member
                    </th>

                    <th className="whitespace-nowrap px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 sm:px-6">
                      Role
                    </th>

                    <th className="whitespace-nowrap px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 sm:px-6">
                      Status
                    </th>

                    <th className="whitespace-nowrap px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 sm:px-6">
                      Invited / Joined
                    </th>

                    <th className="whitespace-nowrap px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-zinc-400 sm:px-6">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-zinc-100">
                  {filteredMembers.map((member) => (
                    <tr
                      key={`${member.type}-${member.id}`}
                      className="transition hover:bg-zinc-50/70"
                    >
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold ${member.color}`}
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

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#18181B]">
                              {member.name}
                            </p>

                            <p className="mt-0.5 truncate text-xs text-zinc-400">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 sm:px-6">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600">
                          {member.type === "member" ? (
                            <BriefcaseBusiness size={14} />
                          ) : (
                            <Mail size={14} />
                          )}
                          {member.role}
                        </span>
                      </td>

                      <td className="px-5 py-4 sm:px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[member.status]}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {member.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-zinc-500 sm:px-6">
                        {member.joinedAt}
                      </td>

                      <td className="px-5 py-4 text-right sm:px-6">
                        {member.type === "invitation" ? (
                          <InvitationActions
                            busy={invitationAction?.id === member.id}
                            onResend={() => handleResendInvitation(member.id)}
                            onCancel={() =>
                              setConfirmAction({
                                type: "cancel",
                                id: member.id,
                                email: member.email,
                              })
                            }
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                type: "remove",
                                id: member.id,
                                name: member.name,
                              })
                            }
                            disabled={removingRecruiterId === member.id}
                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {removingRecruiterId === member.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Trash2 size={14} />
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
                      <td colSpan="5" className="px-5 py-16 text-center">
                        <Users
                          size={26}
                          className="mx-auto mb-3 text-zinc-300"
                        />

                        <p className="text-sm font-semibold text-zinc-600">
                          No team members found
                        </p>

                        <p className="mt-1 text-xs text-zinc-400">
                          Try another search or filter.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <div className="divide-y divide-zinc-100 md:hidden">
              {filteredMembers.map((member) => (
                <div key={`${member.type}-${member.id}`} className="px-5 py-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold ${member.color}`}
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
                      <p className="truncate text-sm font-semibold text-[#18181B]">
                        {member.name}
                      </p>

                      <p className="mt-0.5 truncate text-xs text-zinc-400">
                        {member.email}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-zinc-500">
                          {member.role}
                        </span>

                        <span
                          className={`rounded-full px-2 py-1 text-[10px] font-semibold ${statusStyles[member.status]}`}
                        >
                          {member.status}
                        </span>
                      </div>

                      <p className="mt-2 text-[11px] text-zinc-400">
                        Invited / Joined: {member.joinedAt}
                      </p>

                      {member.type === "invitation" ? (
                        <div className="mt-2">
                          <InvitationActions
                            busy={invitationAction?.id === member.id}
                            onResend={() => handleResendInvitation(member.id)}
                            onCancel={() =>
                              setConfirmAction({
                                type: "cancel",
                                id: member.id,
                                email: member.email,
                              })
                            }
                          />
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              type: "remove",
                              id: member.id,
                              name: member.name,
                            })
                          }
                          disabled={removingRecruiterId === member.id}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {removingRecruiterId === member.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Trash2 size={14} />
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
                <div className="px-5 py-12 text-center">
                  <Users size={26} className="mx-auto mb-3 text-zinc-300" />

                  <p className="text-sm font-semibold text-zinc-600">
                    No team members found
                  </p>

                  <p className="mt-1 text-xs text-zinc-400">
                    Try another search or filter.
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-col gap-1.5 border-t border-zinc-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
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
      <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white">
            <ShieldCheck size={17} className="text-[#1936B8]" />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#18181B]">
              Team access and permissions
            </h3>

            <p className="mt-1 text-xs leading-5 text-zinc-500">
              Company owners can manage workspace settings and team members.
              Recruiters can manage recruitment activities according to their
              assigned permissions.
            </p>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-bold text-[#18181B]">
                  Invite team member
                </h2>

                <p className="mt-1 text-xs text-zinc-400">
                  Add someone to your company workspace.
                </p>
              </div>

              <button
                type="button"
                onClick={closeInviteModal}
                disabled={isInviting}
                aria-label="Close invitation modal"
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleInvite} className="p-5 sm:p-6">
              <div className="mb-5">
                <label className="mb-2 block text-xs font-semibold text-zinc-600">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />

                  <input
                    type="email"
                    required
                    disabled={isInviting || !!inviteSuccess}
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="h-11 w-full rounded-lg border border-zinc-200 pl-10 pr-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10 disabled:bg-zinc-50"
                  />
                </div>
              </div>

              <div className="mb-5">
                <label className="mb-2 block text-xs font-semibold text-zinc-600">
                  Assign Role
                </label>

                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  disabled={isInviting || !!inviteSuccess}
                  className="h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-700 outline-none transition focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10 disabled:bg-zinc-50"
                >
                  <option value="Recruiter">Recruiter</option>
                </select>

                <p className="mt-2 text-[11px] leading-5 text-zinc-400">
                  Recruiters can manage recruitment activities within the
                  company workspace. Only the company owner can manage team
                  members.
                </p>
              </div>

              {/* Success Message */}
              {inviteSuccess && (
                <div
                  role="status"
                  className="mb-5 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3"
                >
                  <CheckCircle2
                    size={17}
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
                  className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3"
                >
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <p className="text-xs leading-5 text-red-700">
                    {inviteError}
                  </p>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={closeInviteModal}
                  disabled={isInviting}
                  className="flex-1 rounded-lg border border-zinc-200 py-2.5 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isInviting || !!inviteSuccess}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1936B8] py-2.5 text-sm font-semibold text-white transition hover:bg-[#142C96] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isInviting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Sending...
                    </>
                  ) : inviteSuccess ? (
                    <>
                      <CheckCircle2 size={15} />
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
    <div className="rounded-xl border border-[#E4E4E7] bg-white px-5 py-4 transition-colors hover:border-zinc-300 sm:px-6">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-zinc-500">{title}</p>

        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F4F4F5]">
          <Icon size={17} className="text-zinc-600" />
        </div>
      </div>

      <h3 className="mt-2.5 text-2xl font-bold tracking-tight text-[#18181B]">
        {value}
      </h3>

      <p className="mt-1 text-[11px] text-zinc-400">{description}</p>
    </div>
  );
}
