import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import api from "../../../../../services/axios";

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get("/v1/notifications/unread-count");

      setUnreadCount(Number(response?.data?.unread_count ?? 0));
    } catch (error) {
      console.error("Failed to retrieve unread notification count:", error);
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();

    // Refresh when authentication or notifications change.
    window.addEventListener("auth-changed", fetchUnreadCount);
    window.addEventListener("notifications-updated", fetchUnreadCount);

    // Automatically check for new notifications every 10 seconds.
    const intervalId = window.setInterval(fetchUnreadCount, 10000);

    return () => {
      window.removeEventListener("auth-changed", fetchUnreadCount);
      window.removeEventListener("notifications-updated", fetchUnreadCount);
      window.clearInterval(intervalId);
    };
  }, [fetchUnreadCount]);

  return (
    <Link
      to="/notifications"
      title="Notifications"
      aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
      className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] transition hover:bg-[#F4F4F5]"
    >
      <Bell size={19} strokeWidth={1.8} />

      {unreadCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#18181B] px-1 text-[10px] font-semibold text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </Link>
  );
}
