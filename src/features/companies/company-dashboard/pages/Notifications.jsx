
import { useMemo, useState } from "react";
import {
  Bell,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  FileText,
  Check,
  CheckCheck,
  Trash2,
  MoreHorizontal,
  Search,
  Settings,
  X,
  Mail,
  Clock,
  ExternalLink,
} from "lucide-react";

const initialNotifications = [
  {
    id: 1,
    type: "application",
    title: "New application received",
    message:
      "A new candidate has applied for the Senior React Developer position.",
    time: "10 minutes ago",
    date: "Today",
    unread: true,
    icon: FileText,
    color: "blue",
  },
  {
    id: 2,
    type: "candidate",
    title: "Candidate forwarded",
    message:
      "NextStep has forwarded a screened candidate for your Software Engineer position.",
    time: "35 minutes ago",
    date: "Today",
    unread: true,
    icon: Users,
    color: "purple",
  },
  {
    id: 3,
    type: "interview",
    title: "Interview scheduled",
    message:
      "An interview has been scheduled for the UI/UX Designer position.",
    time: "2 hours ago",
    date: "Today",
    unread: true,
    icon: CalendarDays,
    color: "emerald",
  },
  {
    id: 4,
    type: "job",
    title: "Job posting approved",
    message:
      "Your Full Stack Developer job posting has been reviewed and approved.",
    time: "5 hours ago",
    date: "Today",
    unread: false,
    icon: BriefcaseBusiness,
    color: "blue",
  },
  {
    id: 5,
    type: "application",
    title: "Application status updated",
    message:
      "A candidate's application status has been updated by the NextStep team.",
    time: "Yesterday",
    date: "Yesterday",
    unread: false,
    icon: CheckCircle2,
    color: "emerald",
  },
  {
    id: 6,
    type: "system",
    title: "Company profile reminder",
    message:
      "Complete your company profile to help candidates learn more about your organization.",
    time: "Yesterday",
    date: "Yesterday",
    unread: false,
    icon: AlertCircle,
    color: "amber",
  },
  {
    id: 7,
    type: "team",
    title: "Team invitation accepted",
    message:
      "A team member has accepted your company workspace invitation.",
    time: "Nov 28, 2026",
    date: "Earlier",
    unread: false,
    icon: Users,
    color: "purple",
  },
  {
    id: 8,
    type: "job",
    title: "Job posting submitted",
    message:
      "Your Backend Developer job posting has been submitted for review.",
    time: "Nov 27, 2026",
    date: "Earlier",
    unread: false,
    icon: BriefcaseBusiness,
    color: "blue",
  },
];

const filters = [
  "All",
  "Unread",
  "Applications",
  "Candidates",
  "Jobs",
  "Interviews",
  "Team",
  "System",
];

const iconStyles = {
  blue: "bg-blue-50 text-blue-600",
  purple: "bg-purple-50 text-purple-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
};

const filterTypes = {
  Applications: "application",
  Candidates: "candidate",
  Jobs: "job",
  Interviews: "interview",
  Team: "team",
  System: "system",
};

export default function Notifications() {
  const [notifications, setNotifications] = useState(
    initialNotifications
  );
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [openMenu, setOpenMenu] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  const unreadCount = notifications.filter(
    (item) => item.unread
  ).length;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Unread" && item.unread) ||
        item.type === filterTypes[activeFilter];

      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.message.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [notifications, activeFilter, search]);

  const groupedNotifications = ["Today", "Yesterday", "Earlier"]
    .map((date) => ({
      date,
      items: filteredNotifications.filter(
        (item) => item.date === date
      ),
    }))
    .filter((group) => group.items.length > 0);

  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, unread: false } : item
      )
    );
    setOpenMenu(null);
  };

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((item) => ({ ...item, unread: false }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((current) =>
      current.filter((item) => item.id !== id)
    );
    setOpenMenu(null);
  };

  const clearAllRead = () => {
    setNotifications((current) =>
      current.filter((item) => item.unread)
    );
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
              <Bell size={14} />
              <span>Company Dashboard</span>
              <span>/</span>
              <span className="text-zinc-600">Notifications</span>
            </div>

            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-[28px] font-bold text-[#18181B] tracking-tight">
                Notifications
              </h1>

              {unreadCount > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold">
                  {unreadCount} new
                </span>
              )}
            </div>

            <p className="text-sm text-zinc-500 mt-2">
              Stay updated on applications, jobs, candidates, and your company activity.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 border border-zinc-200 bg-white rounded-lg text-sm font-medium text-zinc-600 hover:bg-zinc-50 transition"
            >
              <Settings size={16} />
              Preferences
            </button>

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#18181B] text-white rounded-lg text-sm font-semibold hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <CheckCheck size={16} />
              Mark all read
            </button>
          </div>
        </div>

        {/* Preferences Panel */}
        {showSettings && (
          <div className="bg-white border border-zinc-200 rounded-xl p-5 mb-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-sm font-bold text-[#18181B]">
                  Notification Preferences
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Manage how you receive company notifications.
                </p>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="p-2 hover:bg-zinc-100 rounded-lg"
              >
                <X size={17} />
              </button>
            </div>

            <div className="divide-y divide-zinc-100">
              {[
                "Application updates",
                "Candidate forwarding",
                "Interview reminders",
                "Job posting updates",
                "Team activity",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between py-3"
                >
                  <span className="text-sm text-zinc-600">{item}</span>
                  <span className="text-xs text-emerald-600 font-medium">
                    Enabled
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs text-zinc-400 mt-3">
              These are display-only preferences until notification settings
              are connected to the backend.
            </p>
          </div>
        )}

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
          <SummaryCard
            icon={Bell}
            title="Total Notifications"
            value={notifications.length}
          />
          <SummaryCard
            icon={Mail}
            title="Unread Notifications"
            value={unreadCount}
          />
          <SummaryCard
            icon={CheckCircle2}
            title="Read Notifications"
            value={notifications.length - unreadCount}
          />
        </div>

        {/* Notification Container */}
        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">

          {/* Filters */}
          <div className="p-5 border-b border-zinc-100">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#18181B]">
                    Recent Activity
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Your latest company notifications.
                  </p>
                </div>

                <button
                  onClick={clearAllRead}
                  disabled={notifications.every((item) => item.unread)}
                  className="text-xs font-semibold text-zinc-500 hover:text-red-600 disabled:opacity-40 transition"
                >
                  Clear read notifications
                </button>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {filters.map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setActiveFilter(filter)}
                      className={`whitespace-nowrap px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                        activeFilter === filter
                          ? "bg-[#18181B] text-white"
                          : "text-zinc-500 hover:bg-zinc-100"
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                <div className="relative shrink-0">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search notifications..."
                    className="w-full lg:w-64 pl-9 pr-4 py-2.5 border border-zinc-200 rounded-lg text-xs outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Notification List */}
          <div>
            {groupedNotifications.length > 0 ? (
              groupedNotifications.map((group) => (
                <div key={group.date}>
                  <div className="px-5 md:px-6 py-3 bg-zinc-50/70 border-b border-zinc-100">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      {group.date}
                    </p>
                  </div>

                  <div className="divide-y divide-zinc-100">
                    {group.items.map((item) => {
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.id}
                          className={`relative px-5 md:px-6 py-5 flex gap-4 transition hover:bg-zinc-50/70 ${
                            item.unread ? "bg-blue-50/20" : "bg-white"
                          }`}
                        >
                          {/* Unread Indicator */}
                          <div className="w-1 shrink-0 flex items-center">
                            {item.unread && (
                              <span className="w-1 h-10 rounded-full bg-[#2563EB]" />
                            )}
                          </div>

                          {/* Icon */}
                          <div
                            className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${iconStyles[item.color]}`}
                          >
                            <Icon size={19} />
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <h3
                                  className={`text-sm truncate ${
                                    item.unread
                                      ? "font-bold text-[#18181B]"
                                      : "font-semibold text-zinc-700"
                                  }`}
                                >
                                  {item.title}
                                </h3>

                                {item.unread && (
                                  <span className="w-1.5 h-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                                )}
                              </div>

                              <span className="text-[11px] text-zinc-400 shrink-0">
                                {item.time}
                              </span>
                            </div>

                            <p className="text-xs text-zinc-500 leading-5 mt-1.5 max-w-3xl">
                              {item.message}
                            </p>

                            <div className="flex items-center gap-3 mt-3">
                              {item.unread ? (
                                <button
                                  onClick={() => markAsRead(item.id)}
                                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2563EB] hover:underline"
                                >
                                  <Check size={13} />
                                  Mark as read
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                                  <CheckCheck size={13} />
                                  Read
                                </span>
                              )}
                            </div>
                          </div>

                          {/* More Actions */}
                          <div className="relative shrink-0">
                            <button
                              onClick={() =>
                                setOpenMenu(
                                  openMenu === item.id ? null : item.id
                                )
                              }
                              className="p-2 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition"
                            >
                              <MoreHorizontal size={19} />
                            </button>

                            {openMenu === item.id && (
                              <div className="absolute right-0 top-10 z-20 w-44 bg-white border border-zinc-200 rounded-xl shadow-lg py-1">
                                {item.unread && (
                                  <button
                                    onClick={() => markAsRead(item.id)}
                                    className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-zinc-600 hover:bg-zinc-50"
                                  >
                                    <Check size={14} />
                                    Mark as read
                                  </button>
                                )}

                                <button
                                  onClick={() =>
                                    deleteNotification(item.id)
                                  }
                                  className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 size={14} />
                                  Delete notification
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-20 px-5 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-zinc-100 flex items-center justify-center mb-4">
                  <Bell size={25} className="text-zinc-400" />
                </div>

                <h3 className="text-sm font-bold text-[#18181B]">
                  No notifications found
                </h3>

                <p className="text-xs text-zinc-400 mt-2">
                  There are no notifications matching your search or filter.
                </p>

                <button
                  onClick={() => {
                    setActiveFilter("All");
                    setSearch("");
                  }}
                  className="text-xs font-semibold text-[#2563EB] mt-4 hover:underline"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 md:px-6 py-4 border-t border-zinc-100">
            <p className="text-xs text-zinc-400">
              Showing {filteredNotifications.length} of{" "}
              {notifications.length} notifications
            </p>
          </div>
        </div>

        {/* Footer Information */}
        <div className="flex items-center gap-2 mt-5 text-xs text-zinc-400">
          <Clock size={14} />
          Notifications help you keep track of your company's recruitment activity.
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ icon: Icon, title, value }) {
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
    </div>
  );
}
