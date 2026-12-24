import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Clock3 } from "lucide-react";
import api from "../../../../../services/axios";

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get("/v1/notifications/unread-count");
      const countData = response?.data?.data ?? response?.data;

      setUnreadCount(Number(countData?.unread_count ?? 0));
    } catch (error) {
      console.error("Failed to retrieve unread notification count:", error);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/v1/notifications");
      const payload = response?.data?.data;
      const notificationList = Array.isArray(payload) ? payload : payload?.data;

      setNotifications(
        Array.isArray(notificationList) ? notificationList.slice(0, 5) : [],
      );
    } catch (requestError) {
      console.error("Failed to retrieve navbar notifications:", requestError);
      setError("Unable to load notifications.");
    }
  }, []);

  useEffect(() => {
    const initialFetchId = window.setTimeout(fetchUnreadCount, 0);

    // Refresh when authentication or notifications change.
    window.addEventListener("auth-changed", fetchUnreadCount);

    // Automatically check for new notifications every 10 seconds.
    const intervalId = window.setInterval(fetchUnreadCount, 10000);

    return () => {
      window.clearTimeout(initialFetchId);
      window.removeEventListener("auth-changed", fetchUnreadCount);
      window.clearInterval(intervalId);
    };
  }, [fetchUnreadCount]);

  useEffect(() => {
    const handleNotificationsUpdated = () => {
      fetchUnreadCount();

      if (isOpen) {
        fetchNotifications();
      }
    };

    window.addEventListener("notifications-updated", handleNotificationsUpdated);

    return () => {
      window.removeEventListener(
        "notifications-updated",
        handleNotificationsUpdated,
      );
    };
  }, [fetchNotifications, fetchUnreadCount, isOpen]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const toggleDropdown = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);

    if (nextOpen) {
      fetchNotifications();
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) return "";

    return notificationDate.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        title="Notifications"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
        aria-controls="navbar-notifications"
        onClick={toggleDropdown}
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] transition hover:bg-[#F4F4F5]"
      >
        <Bell size={19} strokeWidth={1.8} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#18181B] px-1 text-[10px] font-semibold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          id="navbar-notifications"
          className="fixed right-4 top-[5.5rem] z-[60] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.16)] lg:absolute lg:right-0 lg:top-full lg:mt-3 lg:w-80"
        >
          <div className="flex items-center justify-between border-b border-[#F0F0F0] px-3 py-2.5">
            <div>
              <h2 className="text-[13px] font-semibold text-[#18181B]">
                Notifications
              </h2>
              <p className="mt-0.5 text-[11px] text-[#71717A]">
                {unreadCount} unread
              </p>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#D4D4D8] [&::-webkit-scrollbar-track]:bg-transparent">
            {error ? (
              <div className="px-3 py-5 text-center">
                <p className="text-xs text-[#71717A]">{error}</p>
                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="mt-2 text-[11px] font-semibold text-[#1936B8] hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-[#71717A]">
                No notifications yet.
              </p>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`border-b border-[#F0F0F0] px-3 py-3 last:border-b-0 ${
                    notification.is_read ? "bg-white" : "bg-[#FAFAFA]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold text-[#18181B]">
                      {notification.title}
                    </p>
                    {!notification.is_read && (
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1936B8]" />
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-4 text-[#71717A]">
                    {notification.message}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                    <Clock3 size={12} />
                    {formatDate(notification.created_at)}
                  </p>
                </div>
              ))
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setIsOpen(false)}
            className="block border-t border-[#F0F0F0] px-3 py-2.5 text-center text-xs font-semibold text-[#1936B8] transition hover:bg-[#F8FAFC]"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
