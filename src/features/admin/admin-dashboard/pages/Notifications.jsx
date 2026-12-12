import { useMemo, useState, useEffect } from "react";
import {
  Search,
  Bell,
  Send,
  Clock,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  Users,
  Calendar,
  CircleCheck,
  Megaphone,
  FileText,
  Plus,
  Pencil,
  Filter,
  Save,
  SlidersHorizontal,
} from "lucide-react";

const mockNotifications = [
  {
    id: 1,
    title: "Platform Maintenance Notice",
    message:
      "NextStep will undergo scheduled maintenance this weekend. Some platform services may be temporarily unavailable during the maintenance period.",
    audience: "All Users",
    type: "Announcement",
    createdAt: "2026-11-29",
    scheduledAt: "",
    status: "Sent",
  },
  {
    id: 2,
    title: "Company Verification Update",
    message:
      "Your company verification process has been updated. Please review the latest verification requirements.",
    audience: "Recruiters",
    type: "System",
    createdAt: "2026-11-28",
    scheduledAt: "",
    status: "Sent",
  },
  {
    id: 3,
    title: "New Career Development Resources",
    message:
      "New career development resources are now available for job seekers. Explore the latest guides and learning materials.",
    audience: "Job Seekers",
    type: "Announcement",
    createdAt: "2026-11-27",
    scheduledAt: "",
    status: "Sent",
  },
  {
    id: 4,
    title: "Recruiter Guidelines",
    message:
      "Please review the updated recruitment guidelines before posting new job opportunities.",
    audience: "Recruiters",
    type: "Announcement",
    createdAt: "2026-11-29",
    scheduledAt: "2026-12-05T10:00",
    status: "Scheduled",
  },
  {
    id: 5,
    title: "Internship Opportunities",
    message:
      "Explore new internship opportunities available on NextStep and start building your professional experience.",
    audience: "Job Seekers",
    type: "Announcement",
    createdAt: "2026-11-29",
    scheduledAt: "",
    status: "Draft",
  },
  {
    id: 6,
    title: "Account Security Reminder",
    message:
      "Please ensure your account information is up to date and use a secure password to protect your account.",
    audience: "All Users",
    type: "System",
    createdAt: "2026-11-26",
    scheduledAt: "",
    status: "Sent",
  },
];

const emptyForm = {
  title: "",
  message: "",
  audience: "All Users",
  type: "Announcement",
  scheduledAt: "",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
};

const formatDateTime = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getLocalDateTime = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
};

function StatCard({ label, value, icon: Icon, description, color }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="group rounded-[22px] border border-[#EAEAF2] bg-white p-5 shadow-[0_3px_15px_rgba(30,30,60,0.025)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(30,30,60,0.07)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[#77798B]">{label}</p>

          <h3 className="mt-3 text-[27px] font-semibold tracking-tight text-[#202033]">
            {value}
          </h3>

          <p className="mt-1 text-xs text-[#A1A2B1]">{description}</p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${
            colors[color] || colors.indigo
          }`}
        >
          <Icon size={20} strokeWidth={1.8} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Sent: "bg-emerald-50 text-emerald-700",
    Scheduled: "bg-indigo-50 text-indigo-600",
    Draft: "bg-[#F1F1F6] text-[#77798B]",
  };

  const dots = {
    Sent: "bg-emerald-500",
    Scheduled: "bg-indigo-500",
    Draft: "bg-[#A1A2B1]",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ${
        styles[status] || styles.Draft
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          dots[status] || dots.Draft
        }`}
      />
      {status}
    </span>
  );
}

function TypeBadge({ type }) {
  const isAnnouncement = type === "Announcement";
  const Icon = isAnnouncement ? Megaphone : Bell;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
        isAnnouncement
          ? "bg-indigo-50 text-indigo-600"
          : "bg-violet-50 text-violet-600"
      }`}
    >
      <Icon size={13} />
      {type}
    </span>
  );
}

function AudienceBadge({ audience }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-[#686A7D]">
      <Users size={15} className="text-[#A1A2B1]" />
      {audience}
    </span>
  );
}

function IconButton({ onClick, title, children, variant = "default" }) {
  const variants = {
    default:
      "border-[#EAEAF2] text-[#77798B] hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600",
    success:
      "border-[#EAEAF2] text-[#77798B] hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600",
    danger:
      "border-[#EAEAF2] text-[#77798B] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 ${variants[variant]}`}
    >
      {children}
    </button>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-[13px] font-semibold text-[#343548]">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputClass =
  "h-11 w-full rounded-xl border border-[#E9E9F0] bg-white px-4 text-sm text-[#343548] outline-none transition placeholder:text-[#A1A2B1] focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50";

const selectClass =
  "h-11 w-full rounded-xl border border-[#E9E9F0] bg-white px-4 text-sm text-[#686A7D] outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50";

export default function Notifications() {
  const [notifications, setNotifications] = useState(mockNotifications);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [audienceFilter, setAudienceFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [modalMode, setModalMode] = useState(null);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const itemsPerPage = 5;

  // Statistics
  const stats = useMemo(() => {
    return {
      total: notifications.length,
      sent: notifications.filter((item) => item.status === "Sent").length,
      scheduled: notifications.filter(
        (item) => item.status === "Scheduled"
      ).length,
      drafts: notifications.filter((item) => item.status === "Draft").length,
    };
  }, [notifications]);

  // Search and filters
  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        notification.title.toLowerCase().includes(searchValue) ||
        notification.message.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || notification.status === statusFilter;

      const matchesType =
        typeFilter === "All" || notification.type === typeFilter;

      const matchesAudience =
        audienceFilter === "All" ||
        notification.audience === audienceFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesAudience
      );
    });
  }, [
    notifications,
    search,
    statusFilter,
    typeFilter,
    audienceFilter,
  ]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredNotifications.length / itemsPerPage)
  );

  const paginatedNotifications = filteredNotifications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Keep current page within valid range
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const resetPage = () => setCurrentPage(1);

  // Open create modal
  const handleCreate = () => {
    setFormData(emptyForm);
    setSelectedNotification(null);
    setModalMode("create");
  };

  // Open edit modal
  const handleEdit = (notification) => {
    if (!["Draft", "Scheduled"].includes(notification.status)) return;

    setSelectedNotification(notification);

    setFormData({
      title: notification.title,
      message: notification.message,
      audience: notification.audience,
      type: notification.type,
      scheduledAt: notification.scheduledAt || "",
    });

    setModalMode("edit");
  };

  // View details
  const handleView = (notification) => {
    setSelectedNotification(notification);
    setModalMode("view");
  };

  // Close modal
  const closeModal = () => {
    setModalMode(null);
    setSelectedNotification(null);
    setFormData(emptyForm);
  };

  // Save notification
  const handleSave = (action) => {
    if (!formData.title.trim() || !formData.message.trim()) return;

    let newStatus = "Draft";
    let schedule = "";

    if (action === "send") {
      newStatus = "Sent";
    } else if (action === "schedule") {
      if (!formData.scheduledAt) return;

      newStatus = "Scheduled";
      schedule = formData.scheduledAt;
    }

    const notificationData = {
      ...formData,
      title: formData.title.trim(),
      message: formData.message.trim(),
      scheduledAt: schedule,
      status: newStatus,
    };

    if (modalMode === "edit" && selectedNotification) {
      setNotifications((prev) =>
        prev.map((item) =>
          item.id === selectedNotification.id
            ? {
                ...item,
                ...notificationData,
              }
            : item
        )
      );
    } else {
      setNotifications((prev) => [
        {
          id: Date.now(),
          ...notificationData,
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ]);
    }

    closeModal();
    resetPage();
  };

  // Send a saved draft immediately
  const handleSendNow = (notification) => {
    if (notification.status !== "Draft") return;

    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notification.id
          ? {
              ...item,
              status: "Sent",
              scheduledAt: "",
            }
          : item
      )
    );
  };

  // Cancel scheduled notification
  const handleCancelSchedule = (notification) => {
    if (notification.status !== "Scheduled") return;

    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notification.id
          ? {
              ...item,
              status: "Draft",
              scheduledAt: "",
            }
          : item
      )
    );
  };

  // Delete drafts only
  const handleDelete = (notification) => {
    if (notification.status !== "Draft") return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this draft?"
    );

    if (!confirmed) return;

    setNotifications((prev) =>
      prev.filter((item) => item.id !== notification.id)
    );

    if (selectedNotification?.id === notification.id) {
      closeModal();
    }

    resetPage();
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#A1A2B1]">
            <span>Administration</span>
            <span>/</span>
            <span className="text-indigo-600">Notifications</span>
          </div>

          <h1 className="text-[26px] font-semibold tracking-tight text-[#202033]">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-[#858698]">
            Create, manage and distribute platform notifications.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_5px_14px_rgba(79,70,229,0.18)] transition hover:bg-indigo-700 hover:shadow-[0_7px_18px_rgba(79,70,229,0.25)]"
        >
          <Plus size={17} />
          Create Notification
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Notifications"
          value={stats.total}
          icon={Bell}
          color="indigo"
          description="All notification records"
        />

        <StatCard
          label="Sent"
          value={stats.sent}
          icon={Send}
          color="emerald"
          description="Delivered notifications"
        />

        <StatCard
          label="Scheduled"
          value={stats.scheduled}
          icon={Clock}
          color="violet"
          description="Upcoming notifications"
        />

        <StatCard
          label="Drafts"
          value={stats.drafts}
          icon={FileText}
          color="amber"
          description="Unpublished notifications"
        />
      </div>

      {/* Notifications Table Section */}
      <div className="overflow-hidden rounded-[22px] border border-[#EAEAF2] bg-white shadow-[0_3px_15px_rgba(30,30,60,0.025)]">
        {/* Section Header */}
        <div className="flex flex-col gap-3 border-b border-[#F0F0F5] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#202033]">
              All Notifications
            </h2>
            <p className="mt-1 text-xs text-[#A1A2B1]">
              Manage and monitor your platform communications.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#EAEAF2] bg-[#FAFAFC] px-3 py-2 text-xs font-medium text-[#77798B]">
            <Bell size={14} className="text-indigo-500" />
            {filteredNotifications.length} notifications found
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4 border-b border-[#F0F0F5] p-5">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A2B1]"
            />

            <input
              type="text"
              placeholder="Search notification title or message..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
              className="h-11 w-full rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] pl-11 pr-4 text-sm text-[#343548] outline-none transition placeholder:text-[#A1A2B1] focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex items-center gap-2 text-xs font-medium text-[#A1A2B1]">
              <SlidersHorizontal size={15} />
              Filters
            </div>

            <select
              value={audienceFilter}
              onChange={(e) => {
                setAudienceFilter(e.target.value);
                resetPage();
              }}
              className="h-10 min-w-[155px] rounded-xl border border-[#E9E9F0] bg-white px-3 text-sm text-[#686A7D] outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              <option value="All">All Audiences</option>
              <option value="All Users">All Users</option>
              <option value="Job Seekers">Job Seekers</option>
              <option value="Recruiters">Recruiters</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                resetPage();
              }}
              className="h-10 min-w-[145px] rounded-xl border border-[#E9E9F0] bg-white px-3 text-sm text-[#686A7D] outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              <option value="All">All Types</option>
              <option value="Announcement">Announcement</option>
              <option value="System">System</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                resetPage();
              }}
              className="h-10 min-w-[140px] rounded-xl border border-[#E9E9F0] bg-white px-3 text-sm text-[#686A7D] outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
            >
              <option value="All">All Status</option>
              <option value="Sent">Sent</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="border-b border-[#EEEEF4] bg-[#FAFAFC]">
              <tr>
                {[
                  "Notification",
                  "Audience",
                  "Type",
                  "Created",
                  "Schedule",
                  "Status",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-6 py-4 text-[10px] font-semibold uppercase tracking-[1.1px] text-[#9293A3]"
                  >
                    {heading}
                  </th>
                ))}

                <th className="px-6 py-4 text-right text-[10px] font-semibold uppercase tracking-[1.1px] text-[#9293A3]">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F1F1F5]">
              {paginatedNotifications.map((notification) => (
                <tr
                  key={notification.id}
                  className="transition-colors duration-150 hover:bg-[#FAFAFD]"
                >
                  {/* Notification */}
                  <td className="px-6 py-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-indigo-50 text-indigo-600">
                        {notification.type === "Announcement" ? (
                          <Megaphone size={18} strokeWidth={1.8} />
                        ) : (
                          <Bell size={18} strokeWidth={1.8} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#303145]">
                          {notification.title}
                        </p>

                        <p className="mt-1 line-clamp-2 max-w-[340px] text-xs leading-5 text-[#9293A3]">
                          {notification.message}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Audience */}
                  <td className="px-6 py-4">
                    <AudienceBadge audience={notification.audience} />
                  </td>

                  {/* Type */}
                  <td className="px-6 py-4">
                    <TypeBadge type={notification.type} />
                  </td>

                  {/* Created */}
                  <td className="px-6 py-4 text-xs font-medium text-[#77798B]">
                    {formatDate(notification.createdAt)}
                  </td>

                  {/* Schedule */}
                  <td className="px-6 py-4 text-xs text-[#77798B]">
                    {notification.scheduledAt ? (
                      <div className="flex items-center gap-2">
                        <Calendar
                          size={14}
                          className="text-[#A1A2B1]"
                        />
                        {formatDateTime(notification.scheduledAt)}
                      </div>
                    ) : (
                      <span className="text-[#C0C0CA]">—</span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <StatusBadge status={notification.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <IconButton
                        title="View details"
                        onClick={() => handleView(notification)}
                      >
                        <Eye size={16} />
                      </IconButton>

                      {(notification.status === "Draft" ||
                        notification.status === "Scheduled") && (
                        <IconButton
                          title="Edit notification"
                          onClick={() => handleEdit(notification)}
                        >
                          <Pencil size={15} />
                        </IconButton>
                      )}

                      {notification.status === "Draft" && (
                        <IconButton
                          title="Send now"
                          variant="success"
                          onClick={() => handleSendNow(notification)}
                        >
                          <Send size={15} />
                        </IconButton>
                      )}

                      {notification.status === "Scheduled" && (
                        <IconButton
                          title="Cancel schedule"
                          onClick={() =>
                            handleCancelSchedule(notification)
                          }
                        >
                          <Clock size={15} />
                        </IconButton>
                      )}

                      {notification.status === "Draft" && (
                        <IconButton
                          title="Delete draft"
                          variant="danger"
                          onClick={() => handleDelete(notification)}
                        >
                          <Trash2 size={15} />
                        </IconButton>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty State */}
              {paginatedNotifications.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
                      <Bell size={23} strokeWidth={1.7} />
                    </div>

                    <p className="mt-4 text-sm font-semibold text-[#303145]">
                      No notifications found
                    </p>

                    <p className="mt-1 text-xs text-[#A1A2B1]">
                      Try adjusting your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredNotifications.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-[#F0F0F5] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#9293A3]">
              Showing{" "}
              <span className="font-semibold text-[#303145]">
                {(currentPage - 1) * itemsPerPage + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-[#303145]">
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredNotifications.length
                )}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#303145]">
                {filteredNotifications.length}
              </span>{" "}
              notifications
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white shadow-[0_3px_8px_rgba(79,70,229,0.2)]">
                {currentPage}
              </span>

              <span className="px-1 text-xs text-[#A1A2B1]">
                of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {(modalMode === "create" || modalMode === "edit") && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17172B]/35 p-4 backdrop-blur-[3px]"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-form-title"
            className="w-full max-w-[620px] overflow-hidden rounded-[24px] border border-white/70 bg-white shadow-[0_25px_80px_rgba(20,20,50,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#F0F0F5] px-6 py-5">
              <div>
                <h2
                  id="notification-form-title"
                  className="text-lg font-semibold text-[#202033]"
                >
                  {modalMode === "edit"
                    ? "Edit Notification"
                    : "Create Notification"}
                </h2>

                <p className="mt-1 text-xs text-[#999AA8]">
                  Compose and distribute a platform notification.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#9293A3] transition hover:bg-[#F4F4F8] hover:text-[#303145]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-6">
              <FormField label="Notification Title">
                <input
                  type="text"
                  maxLength={255}
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  placeholder="Enter notification title"
                  className={inputClass}
                />
              </FormField>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Target Audience">
                  <select
                    value={formData.audience}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        audience: e.target.value,
                      }))
                    }
                    className={selectClass}
                  >
                    <option value="All Users">All Users</option>
                    <option value="Job Seekers">Job Seekers</option>
                    <option value="Recruiters">Recruiters</option>
                  </select>
                </FormField>

                <FormField label="Notification Type">
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        type: e.target.value,
                      }))
                    }
                    className={selectClass}
                  >
                    <option value="Announcement">Announcement</option>
                    <option value="System">System</option>
                  </select>
                </FormField>
              </div>

              <FormField label="Message">
                <textarea
                  rows={5}
                  value={formData.message}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      message: e.target.value,
                    }))
                  }
                  placeholder="Write your notification message..."
                  className="w-full resize-none rounded-xl border border-[#E9E9F0] bg-white px-4 py-3 text-sm leading-6 text-[#343548] outline-none transition placeholder:text-[#A1A2B1] focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                />
              </FormField>

              <FormField label="Schedule Date & Time">
                <div className="relative">
                  <Calendar
                    size={16}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A2B1]"
                  />

                  <input
                    type="datetime-local"
                    value={formData.scheduledAt}
                    min={getLocalDateTime()}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        scheduledAt: e.target.value,
                      }))
                    }
                    className={`${inputClass} pl-11`}
                  />
                </div>

                <p className="mt-2 text-xs leading-5 text-[#A1A2B1]">
                  Leave empty to send immediately or save as a draft.
                </p>
              </FormField>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col gap-2 border-t border-[#F0F0F5] bg-[#FCFCFE] px-6 py-4 sm:flex-row sm:flex-wrap sm:justify-end">
              <button
                type="button"
                onClick={() => handleSave("draft")}
                disabled={
                  !formData.title.trim() || !formData.message.trim()
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E5ED] bg-white px-4 py-2.5 text-sm font-semibold text-[#55566B] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Save size={15} />
                Save Draft
              </button>

              {formData.scheduledAt ? (
                <button
                  type="button"
                  onClick={() => handleSave("schedule")}
                  disabled={
                    !formData.title.trim() || !formData.message.trim()
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Clock size={15} />
                  Schedule
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSave("send")}
                  disabled={
                    !formData.title.trim() || !formData.message.trim()
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={15} />
                  Send Now
                </button>
              )}

              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#858698] transition hover:bg-[#F1F1F6] hover:text-[#303145]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {modalMode === "view" && selectedNotification && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17172B]/35 p-4 backdrop-blur-[3px]"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-details-title"
            className="w-full max-w-[540px] overflow-hidden rounded-[24px] border border-white/70 bg-white shadow-[0_25px_80px_rgba(20,20,50,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#F0F0F5] px-6 py-5">
              <div>
                <h2
                  id="notification-details-title"
                  className="text-lg font-semibold text-[#202033]"
                >
                  Notification Details
                </h2>

                <p className="mt-1 text-xs text-[#999AA8]">
                  Notification #{selectedNotification.id}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#9293A3] transition hover:bg-[#F4F4F8] hover:text-[#303145]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-6 px-6 py-6">
              {/* Notification Heading */}
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[17px] bg-indigo-50 text-indigo-600">
                  {selectedNotification.type === "Announcement" ? (
                    <Megaphone size={24} strokeWidth={1.8} />
                  ) : (
                    <Bell size={24} strokeWidth={1.8} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold leading-6 text-[#303145]">
                    {selectedNotification.title}
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <TypeBadge type={selectedNotification.type} />
                    <StatusBadge status={selectedNotification.status} />
                  </div>
                </div>
              </div>

              {/* Information */}
              <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#EEEEF4] bg-[#FAFAFC] p-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-500 shadow-sm">
                    <Users size={16} />
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[#A1A2B1]">
                      Target Audience
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#303145]">
                      {selectedNotification.audience}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-500 shadow-sm">
                    <Calendar size={16} />
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-[#A1A2B1]">
                      Created Date
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#303145]">
                      {formatDate(selectedNotification.createdAt)}
                    </p>
                  </div>
                </div>

                {selectedNotification.scheduledAt && (
                  <div className="flex items-start gap-3 sm:col-span-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-500 shadow-sm">
                      <Clock size={16} />
                    </div>

                    <div>
                      <p className="text-[11px] font-medium text-[#A1A2B1]">
                        Scheduled Date
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#303145]">
                        {formatDateTime(selectedNotification.scheduledAt)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Message */}
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <FileText size={15} className="text-indigo-500" />
                  <p className="text-xs font-semibold text-[#55566B]">
                    Notification Message
                  </p>
                </div>

                <div className="rounded-xl border border-[#EEEEF4] bg-[#FAFAFC] p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#686A7D]">
                    {selectedNotification.message}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col gap-2 border-t border-[#F0F0F5] bg-[#FCFCFE] px-6 py-4 sm:flex-row sm:flex-wrap sm:justify-end">
              {(selectedNotification.status === "Draft" ||
                selectedNotification.status === "Scheduled") && (
                <button
                  type="button"
                  onClick={() => handleEdit(selectedNotification)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5E5ED] bg-white px-4 py-2.5 text-sm font-semibold text-[#55566B] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                >
                  <Pencil size={15} />
                  Edit
                </button>
              )}

              {selectedNotification.status === "Draft" && (
                <button
                  type="button"
                  onClick={() => {
                    handleSendNow(selectedNotification);
                    closeModal();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  <Send size={15} />
                  Send Now
                </button>
              )}

              {selectedNotification.status === "Scheduled" && (
                <button
                  type="button"
                  onClick={() => {
                    handleCancelSchedule(selectedNotification);
                    closeModal();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-100"
                >
                  <Clock size={15} />
                  Cancel Schedule
                </button>
              )}

              {selectedNotification.status === "Draft" && (
                <button
                  type="button"
                  onClick={() => handleDelete(selectedNotification)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
                >
                  <Trash2 size={15} />
                  Delete Draft
                </button>
              )}

              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#858698] transition hover:bg-[#F1F1F6] hover:text-[#303145]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}