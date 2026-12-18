import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { logout } from "../../../../services/api/authApi";
import axiosClient from "../../../../services/axios";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  BookmarkCheck,
  Building2,
  UserRoundCog,
  LogOut,
  ContactRound,
  ChevronRight,
} from "lucide-react";

const navigationGroups = [
  {
    title: "WORKSPACE",
    items: [
      {
        label: "Overview",
        path: "/company/dashboard",
        icon: LayoutDashboard,
        end: true,
      },
      {
        label: "Posts Management",
        path: "/company/jobs",
        icon: BriefcaseBusiness,
      },
      {
        label: "Applicants",
        path: "/company/applicants",
        icon: Users,
      },
      {
        label: "Candidates",
        path: "/company/candidates",
        icon: ContactRound,
      },
      {
        label: "Interviews",
        path: "/company/interviews",
        icon: CalendarDays,
      },
      {
        label: "Shortlisted",
        path: "/company/shortlisted",
        icon: BookmarkCheck,
      },
    ],
  },
  {
    title: "COMPANY",
    items: [
      {
        label: "Company Profile",
        path: "/company/profile",
        icon: Building2,
      },
      {
        label: "Team Management",
        path: "/company/team",
        icon: UserRoundCog,
      },
    ],
  },
];

export default function CompanySidebar({ collapsed = false }) {
  const [unreadApplicantsCount, setUnreadApplicantsCount] = useState(0);

  const navigate = useNavigate();

  // Fetch unread application notifications.
  useEffect(() => {
    let isMounted = true;
    let isFetching = false;

    const fetchUnreadApplicants = async () => {
      if (isFetching) return;

      isFetching = true;

      try {
        const response = await axiosClient.get(
          "/v1/notifications/unread-applications-count",
        );

        const count = Number(
          response?.data?.unread_count ?? response?.unread_count,
        );

        if (
          isMounted &&
          (response?.success ?? response?.data?.success) === true &&
          Number.isFinite(count) &&
          count >= 0
        ) {
          setUnreadApplicantsCount(count);
        }
      } catch (error) {
        console.error("Failed to retrieve unread application count:", error);
      } finally {
        isFetching = false;
      }
    };

    fetchUnreadApplicants();

    const interval = setInterval(fetchUnreadApplicants, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Mark new application notifications as read.
  const handleApplicantsClick = async () => {
    setUnreadApplicantsCount(0);

    try {
      const firstResponse = await axiosClient.get("/v1/notifications");
      const firstPage = firstResponse.data;

      const notifications = Array.isArray(firstPage?.data)
        ? [...firstPage.data]
        : [];

      const lastPage = Math.max(1, Number(firstPage?.last_page) || 1);

      for (let page = 2; page <= lastPage; page += 1) {
        const response = await axiosClient.get("/v1/notifications", {
          params: { page },
        });

        if (Array.isArray(response.data?.data)) {
          notifications.push(...response.data.data);
        }
      }

      const unreadApplicationIds = notifications
        .filter(
          (notification) =>
            notification.related_table === "job_applications" &&
            !notification.is_read &&
            (notification.notification_type?.value ??
              notification.notificationType?.value) === "new_application",
        )
        .map((notification) => notification.id);

      await Promise.all(
        unreadApplicationIds.map((notificationId) =>
          axiosClient.patch(`/v1/notifications/${notificationId}/read`),
        ),
      );
    } catch (error) {
      console.error("Failed to mark application notifications as read:", error);
    }
  };

  // Logout.
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout API failed:", error);
    } finally {
      localStorage.removeItem("auth_token");
      navigate("/login", { replace: true });
    }
  };

  // Navigation link styles.
  const linkClass = ({ isActive }) => `
    group relative flex h-[46px] items-center rounded-xl
    text-[13px] font-medium transition-all duration-200
    ${collapsed ? "justify-center px-0" : "justify-between px-3.5"}
    ${
      isActive
        ? "bg-[#18181B] text-white shadow-sm"
        : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
    }
  `;

  return (
    <aside
      className={`
        sticky top-0 z-50 flex h-screen shrink-0 flex-col
        shadow-lg bg-white
        transition-[width] duration-300 ease-in-out
        ${collapsed ? "w-[76px]" : "w-[260px]"}
      `}
    >
      {/* BRAND HEADER */}
      <div
        className={`
    relative flex h-[76px] shrink-0 items-center bg-white
    transition-all duration-300
    ${collapsed ? "justify-center px-2" : "px-5"}
  `}
      >
        <div className="flex min-w-0 items-center gap-3">
          {/* BRAND LOGO */}
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ffffff] shadow-sm">
            <img
              src="/images/logo1.png"
              alt="NextStep Logo"
              className="h-8 w-8 object-contain"
            />
          </div>

          {/* BRAND NAME */}
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-[19px] font-bold leading-tight tracking-[-0.7px] text-[#18181B]">
                NextStep
              </h1>

              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[2px] text-[#A1A1AA]">
                Company Workspace
              </p>
            </div>
          )}
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-8 overflow-y-auto overflow-x-hidden px-3 py-7">
        {navigationGroups.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p className="mb-3 overflow-hidden whitespace-nowrap px-3 text-[10px] font-semibold tracking-[1.5px] text-[#A1A1AA]">
                {group.title}
              </p>
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isApplicants = item.label === "Applicants";

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={isApplicants ? handleApplicantsClick : undefined}
                    title={
                      collapsed
                        ? isApplicants && unreadApplicantsCount > 0
                          ? `Applicants (${unreadApplicantsCount} unread)`
                          : item.label
                        : undefined
                    }
                    className={linkClass}
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex min-w-0 items-center gap-3">
                          <Icon
                            size={19}
                            strokeWidth={1.8}
                            className={`
                              shrink-0 transition-colors
                              ${
                                isActive
                                  ? "text-white"
                                  : "text-[#71717A] group-hover:text-[#18181B]"
                              }
                            `}
                          />

                          {!collapsed && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </div>

                        {!collapsed && (
                          <>
                            {isApplicants && unreadApplicantsCount > 0 ? (
                              <span
                                className={`
                                  flex h-5 min-w-5 shrink-0 items-center
                                  justify-center rounded-full px-1.5
                                  text-[10px] font-semibold
                                  ${
                                    isActive
                                      ? "bg-white text-[#18181B]"
                                      : "bg-red-600 text-white"
                                  }
                                `}
                              >
                                {unreadApplicantsCount > 99
                                  ? "99+"
                                  : unreadApplicantsCount}
                              </span>
                            ) : (
                              isActive && (
                                <ChevronRight
                                  size={15}
                                  className="shrink-0 text-white/70"
                                />
                              )
                            )}
                          </>
                        )}

                        {collapsed &&
                          isApplicants &&
                          unreadApplicantsCount > 0 && (
                            <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-white" />
                          )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
