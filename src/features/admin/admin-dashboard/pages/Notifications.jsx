
import { useMemo, useState } from "react";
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
  MoreHorizontal,
  Filter,
  Mail,
  Save,
  Radio,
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

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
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

function StatusBadge({ status }) {
  const styles = {
    Sent: "bg-emerald-50 text-emerald-700",
    Scheduled: "bg-[#F59E42]/10 text-[#A65D12]",
    Draft: "bg-zinc-100 text-zinc-600",
  };

  const icons = {
    Sent: CircleCheck,
    Scheduled: Clock,
    Draft: FileText,
  };

  const Icon = icons[status] || FileText;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
        styles[status] || styles.Draft
      }`}
    >
      <Icon size={14} />
      {status}
    </span>
  );
}

function TypeBadge({ type }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700">
      {type === "Announcement" ? (
        <Megaphone size={14} />
      ) : (
        <Bell size={14} />
      )}
      {type}
    </span>
  );
}

function AudienceBadge({ audience }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-zinc-600">
      <Users size={15} className="text-zinc-400" />
      {audience}
    </span>
  );
}

const emptyForm = {
  title: "",
  message: "",
  audience: "All Users",
  type: "Announcement",
  scheduledAt: "",
};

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
      const searchValue = search.toLowerCase();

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
  }, [notifications, search, statusFilter, typeFilter, audienceFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredNotifications.length / itemsPerPage)
  );

  const paginatedNotifications = filteredNotifications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset pagination when filtering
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

    const now = new Date().toISOString().slice(0, 10);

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
      createdAt: now,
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
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#181818]">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Create, manage and distribute platform notifications.
          </p>
        </div>

        <button
          onClick={handleCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#181818] px-4 py-3 text-sm font-medium text-white transition hover:bg-zinc-800"
        >
          <Plus size={17} />
          Create Notification
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatItem
          label="Total Notifications"
          value={stats.total}
          icon={Bell}
          description="All notification records"
        />

        <StatItem
          label="Sent"
          value={stats.sent}
          icon={Send}
          description="Delivered notifications"
        />

        <StatItem
          label="Scheduled"
          value={stats.scheduled}
          icon={Clock}
          description="Upcoming notifications"
        />

        <StatItem
          label="Drafts"
          value={stats.drafts}
          icon={FileText}
          description="Unpublished notifications"
        />
      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <input
              type="text"
              placeholder="Search notification title or message..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
              className="h-12 w-full rounded-xl border border-zinc-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#F59E42] focus:ring-2 focus:ring-[#F59E42]/10"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <select
              value={audienceFilter}
              onChange={(e) => {
                setAudienceFilter(e.target.value);
                resetPage();
              }}
              className="h-11 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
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
              className="h-11 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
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
              className="h-11 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
            >
              <option value="All">All Status</option>
              <option value="Sent">Sent</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead className="border-b border-zinc-200 bg-zinc-50/80">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Notification
                </th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Audience
                </th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Type
                </th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Created
                </th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Schedule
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
              {paginatedNotifications.map((notification) => (
                <tr
                  key={notification.id}
                  className="transition hover:bg-zinc-50/70"
                >
                  {/* Notification */}
                  <td className="px-6 py-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F59E42]/10 text-[#F59E42]">
                        {notification.type === "Announcement" ? (
                          <Megaphone size={19} />
                        ) : (
                          <Bell size={19} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#181818]">
                          {notification.title}
                        </p>
                        <p className="mt-1 line-clamp-2 max-w-[350px] text-sm text-zinc-500">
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
                  <td className="px-6 py-4 text-sm text-zinc-500">
                    {formatDate(notification.createdAt)}
                  </td>

                  {/* Schedule */}
                  <td className="px-6 py-4 text-sm text-zinc-500">
                    {notification.scheduledAt
                      ? formatDateTime(notification.scheduledAt)
                      : "—"}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <StatusBadge status={notification.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleView(notification)}
                        title="View details"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:border-[#F59E42] hover:bg-[#F59E42]/10 hover:text-[#181818]"
                      >
                        <Eye size={16} />
                      </button>

                      {(notification.status === "Draft" ||
                        notification.status === "Scheduled") && (
                        <button
                          onClick={() => handleEdit(notification)}
                          title="Edit notification"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:border-[#F59E42] hover:bg-[#F59E42]/10"
                        >
                          <Pencil size={16} />
                        </button>
                      )}

                      {notification.status === "Draft" && (
                        <button
                          onClick={() => handleSendNow(notification)}
                          title="Send now"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                          <Send size={16} />
                        </button>
                      )}

                      {notification.status === "Scheduled" && (
                        <button
                          onClick={() =>
                            handleCancelSchedule(notification)
                          }
                          title="Cancel schedule"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:border-[#F59E42] hover:bg-[#F59E42]/10"
                        >
                          <Clock size={16} />
                        </button>
                      )}

                      {notification.status === "Draft" && (
                        <button
                          onClick={() => handleDelete(notification)}
                          title="Delete draft"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty state */}
              {paginatedNotifications.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                      <Bell size={22} />
                    </div>

                    <p className="mt-4 font-medium text-[#181818]">
                      No notifications found
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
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
                  filteredNotifications.length
                )}
              </span>{" "}
              of{" "}
              <span className="font-medium text-[#181818]">
                {filteredNotifications.length}
              </span>{" "}
              notifications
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

      {/* Create / Edit Modal */}
      {(modalMode === "create" || modalMode === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[#181818]">
                  {modalMode === "edit"
                    ? "Edit Notification"
                    : "Create Notification"}
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Compose and distribute a platform notification.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <div className="max-h-[75vh] space-y-5 overflow-y-auto px-6 py-6">
              {/* Title */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#181818]">
                  Notification Title
                </label>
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
                  className="h-11 w-full rounded-xl border border-zinc-200 px-4 text-sm outline-none transition focus:border-[#F59E42] focus:ring-2 focus:ring-[#F59E42]/10"
                />
              </div>

              {/* Audience and type */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#181818]">
                    Target Audience
                  </label>
                  <select
                    value={formData.audience}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        audience: e.target.value,
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none focus:border-[#F59E42]"
                  >
                    <option value="All Users">All Users</option>
                    <option value="Job Seekers">Job Seekers</option>
                    <option value="Recruiters">Recruiters</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#181818]">
                    Notification Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        type: e.target.value,
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none focus:border-[#F59E42]"
                  >
                    <option value="Announcement">Announcement</option>
                    <option value="System">System</option>
                  </select>
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#181818]">
                  Message
                </label>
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
                  className="w-full resize-none rounded-xl border border-zinc-200 px-4 py-3 text-sm leading-6 outline-none transition focus:border-[#F59E42] focus:ring-2 focus:ring-[#F59E42]/10"
                />
              </div>

              {/* Schedule */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#181818]">
                  Schedule Date & Time
                  <span className="ml-2 font-normal text-zinc-400">
                    (Optional)
                  </span>
                </label>

                <input
                  type="datetime-local"
                  value={formData.scheduledAt}
                  min={new Date().toISOString().slice(0, 16)}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      scheduledAt: e.target.value,
                    }))
                  }
                  className="h-11 w-full rounded-xl border border-zinc-200 px-4 text-sm outline-none transition focus:border-[#F59E42]"
                />

                <p className="mt-2 text-xs text-zinc-400">
                  Leave empty if you want to send immediately or save
                  as a draft.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col gap-2 border-t border-zinc-200 bg-zinc-50 px-6 py-4 sm:flex-row sm:flex-wrap sm:justify-end">
              <button
                onClick={() => handleSave("draft")}
                disabled={!formData.title.trim() || !formData.message.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-[#181818] transition hover:bg-zinc-100 disabled:opacity-40"
              >
                <Save size={16} />
                Save Draft
              </button>

              {formData.scheduledAt ? (
                <button
                  onClick={() => handleSave("schedule")}
                  disabled={!formData.title.trim() || !formData.message.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F59E42] px-4 py-2.5 text-sm font-medium text-[#181818] transition hover:bg-[#e98c2f] disabled:opacity-40"
                >
                  <Clock size={16} />
                  Schedule
                </button>
              ) : (
                <button
                  onClick={() => handleSave("send")}
                  disabled={!formData.title.trim() || !formData.message.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#181818] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-40"
                >
                  <Send size={16} />
                  Send Now
                </button>
              )}

              <button
                onClick={closeModal}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-zinc-500 transition hover:bg-zinc-100"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[#181818]">
                  Notification Details
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Notification #{selectedNotification.id}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content */}
            <div className="space-y-6 px-6 py-6">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F59E42]/10 text-[#F59E42]">
                  {selectedNotification.type === "Announcement" ? (
                    <Megaphone size={24} />
                  ) : (
                    <Bell size={24} />
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-[#181818]">
                    {selectedNotification.title}
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <TypeBadge type={selectedNotification.type} />
                    <StatusBadge status={selectedNotification.status} />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Users size={18} className="mt-0.5 text-zinc-400" />
                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Target Audience
                    </p>
                    <p className="mt-1 text-sm text-[#181818]">
                      {selectedNotification.audience}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar size={18} className="mt-0.5 text-zinc-400" />
                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Created Date
                    </p>
                    <p className="mt-1 text-sm text-[#181818]">
                      {formatDate(selectedNotification.createdAt)}
                    </p>
                  </div>
                </div>

                {selectedNotification.scheduledAt && (
                  <div className="flex items-start gap-3">
                    <Clock size={18} className="mt-0.5 text-zinc-400" />
                    <div>
                      <p className="text-xs font-medium text-zinc-400">
                        Scheduled Date
                      </p>
                      <p className="mt-1 text-sm text-[#181818]">
                        {formatDateTime(selectedNotification.scheduledAt)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Message */}
              <div>
                <p className="text-xs font-medium text-zinc-400">Message</p>
                <div className="mt-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-sm leading-6 text-zinc-600">
                    {selectedNotification.message}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col gap-2 border-t border-zinc-200 bg-zinc-50 px-6 py-4 sm:flex-row sm:flex-wrap sm:justify-end">
              {(selectedNotification.status === "Draft" ||
                selectedNotification.status === "Scheduled") && (
                <button
                  onClick={() => handleEdit(selectedNotification)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-[#181818] transition hover:bg-zinc-100"
                >
                  <Pencil size={16} />
                  Edit
                </button>
              )}

              {selectedNotification.status === "Draft" && (
                <button
                  onClick={() => {
                    handleSendNow(selectedNotification);
                    closeModal();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#181818] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800"
                >
                  <Send size={16} />
                  Send Now
                </button>
              )}

              {selectedNotification.status === "Scheduled" && (
                <button
                  onClick={() => {
                    handleCancelSchedule(selectedNotification);
                    closeModal();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F59E42] px-4 py-2.5 text-sm font-medium text-[#181818] transition hover:bg-[#e98c2f]"
                >
                  <Clock size={16} />
                  Cancel Schedule
                </button>
              )}

              {selectedNotification.status === "Draft" && (
                <button
                  onClick={() => handleDelete(selectedNotification)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
                >
                  <Trash2 size={16} />
                  Delete Draft
                </button>
              )}

              <button
                onClick={closeModal}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-zinc-500 transition hover:bg-zinc-100"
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
