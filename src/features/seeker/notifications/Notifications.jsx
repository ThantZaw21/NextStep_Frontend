import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  BriefcaseBusiness,
  CheckCheck,
  CheckCircle2,
  Clock3,
  Mail,
  RefreshCw,
} from "lucide-react";
import PublicNavbar from "../../../components/sub_components/PublicNavbar";
import api from "../../../services/axios";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/v1/notifications");

      const payload = response?.data?.data;
      const notificationList = Array.isArray(payload) ? payload : payload?.data;
      setNotifications(
        Array.isArray(notificationList) ? notificationList : [],
      );
    } catch (err) {
      console.error("Failed to retrieve notifications:", err);
      setError("Unable to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.is_read).length,
    [notifications],
  );

  const filteredNotifications = useMemo(() => {
    if (activeFilter === "unread") {
      return notifications.filter((item) => !item.is_read);
    }

    return notifications;
  }, [notifications, activeFilter]);

  // Mark one notification as read.
  const handleMarkAsRead = async (notification) => {
    if (notification.is_read) return;

    try {
      await api.patch(`/v1/notifications/${notification.id}/read`);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id ? { ...item, is_read: true } : item,
        ),
      );

      // Tell the Navbar to refresh its unread notification count.
      window.dispatchEvent(new Event("notifications-updated"));
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  // Mark all notifications as read.
  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      await api.patch("/v1/notifications/read-all");

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, is_read: true })),
      );

      // Tell the Navbar to refresh its unread notification count.
      window.dispatchEvent(new Event("notifications-updated"));
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) return "";

    return notificationDate.toLocaleString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getNotificationIcon = (notification) => {
    const type = notification.notification_type?.value;

    switch (type) {
      case "candidate_contact":
        return BriefcaseBusiness;
      case "company_recruiter_invitation":
        return Mail;
      default:
        return Bell;
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6]">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        {/* Page heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#A1A1AA]">
            <span>Home</span>
            <span>/</span>
            <span className="text-[#52525B]">Notifications</span>
          </div>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
                Notifications
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-[#71717A]">
                Stay updated with your career activities and opportunities.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchNotifications}
              disabled={loading}
              className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#E4E4E7] bg-white px-4 text-sm font-medium text-[#52525B] transition hover:border-[#18181B] hover:text-[#18181B] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* Notification summary */}
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F4F5]">
              <Bell size={20} className="text-[#18181B]" />
            </div>

            <div>
              <p className="text-sm font-semibold text-[#18181B]">
                Your notifications
              </p>
              <p className="mt-1 text-xs text-[#71717A]">
                {unreadCount} unread{" "}
                {unreadCount === 1 ? "notification" : "notifications"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0 || loading}
            className="inline-flex items-center justify-center gap-2 text-sm font-medium text-[#52525B] transition hover:text-[#18181B] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck size={17} />
            Mark all as read
          </button>
        </div>

        {/* Filters */}
        <div className="mb-4 flex items-center justify-between border-b border-[#E4E4E7]">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className={`relative pb-3 text-sm font-medium transition ${
                activeFilter === "all"
                  ? "text-[#18181B]"
                  : "text-[#A1A1AA] hover:text-[#52525B]"
              }`}
            >
              All
              {activeFilter === "all" && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#18181B]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter("unread")}
              className={`relative pb-3 text-sm font-medium transition ${
                activeFilter === "unread"
                  ? "text-[#18181B]"
                  : "text-[#A1A1AA] hover:text-[#52525B]"
              }`}
            >
              Unread
              {unreadCount > 0 && (
                <span className="ml-2 rounded-full bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-semibold text-[#52525B]">
                  {unreadCount}
                </span>
              )}
              {activeFilter === "unread" && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#18181B]" />
              )}
            </button>
          </div>

          <span className="pb-3 text-xs text-[#A1A1AA]">
            {filteredNotifications.length}{" "}
            {filteredNotifications.length === 1 ? "item" : "items"}
          </span>
        </div>

        {/* Notification list */}
        <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <RefreshCw size={22} className="animate-spin text-[#71717A]" />
              <p className="mt-4 text-sm text-[#71717A]">
                Loading notifications...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center px-5 py-16 text-center">
              <p className="text-sm font-medium text-[#18181B]">
                Something went wrong
              </p>
              <p className="mt-2 text-sm text-[#71717A]">{error}</p>
              <button
                type="button"
                onClick={fetchNotifications}
                className="mt-5 rounded-xl bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#3F3F46]"
              >
                Try again
              </button>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5]">
                {activeFilter === "unread" ? (
                  <CheckCircle2 size={24} className="text-[#71717A]" />
                ) : (
                  <Bell size={24} className="text-[#71717A]" />
                )}
              </div>

              <h3 className="mt-5 text-base font-semibold text-[#18181B]">
                {activeFilter === "unread"
                  ? "You're all caught up"
                  : "No notifications yet"}
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-[#71717A]">
                {activeFilter === "unread"
                  ? "You don't have any unread notifications at the moment."
                  : "When there are updates about your career activities, they will appear here."}
              </p>
            </div>
          ) : (
            <div>
              {filteredNotifications.map((notification) => {
                const NotificationIcon = getNotificationIcon(notification);

                return (
                  <div
                    key={notification.id}
                    className={`group flex gap-4 border-b border-[#F0F0F0] p-5 transition last:border-b-0 sm:p-6 ${
                      notification.is_read
                        ? "bg-white"
                        : "bg-[#FAFAFA] hover:bg-[#F7F7F7]"
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0F0F0]">
                        <NotificationIcon
                          size={19}
                          className="text-[#18181B]"
                          strokeWidth={1.8}
                        />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-[#18181B]">
                            {notification.title}
                          </h3>

                          {!notification.is_read && (
                            <span className="rounded-full bg-[#18181B] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white">
                              New
                            </span>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5 text-xs text-[#A1A1AA]">
                          <Clock3 size={13} />
                          {formatDate(notification.created_at)}
                        </div>
                      </div>

                      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#71717A]">
                        {notification.message}
                      </p>

                      {!notification.is_read && (
                        <button
                          type="button"
                          onClick={() => handleMarkAsRead(notification)}
                          className="mt-3 text-xs font-semibold text-[#18181B] transition hover:text-[#71717A]"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>

                    {!notification.is_read && (
                      <div className="mt-2 hidden shrink-0 sm:block">
                        <span className="block h-2 w-2 rounded-full bg-[#18181B]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer note */}
        {!loading && !error && notifications.length > 0 && (
          <p className="mt-5 text-center text-xs text-[#A1A1AA]">
            <Mail size={13} className="mr-1 inline-block" />
            You're viewing your latest notifications.
          </p>
        )}
      </main>
    </div>
  );
}
