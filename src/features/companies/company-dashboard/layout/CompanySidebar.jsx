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
  Briefcase,
  ContactRound,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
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

export default function CompanySidebar() {
  const [collapsed, setCollapsed] = useState(false);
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

        const count = Number(response.data?.unread_count);

        if (
          isMounted &&
          response.data?.success === true &&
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

  const linkClass = ({ isActive }) => `
    group relative flex h-[44px] items-center rounded-[13px]
    text-[13px] font-medium transition-all duration-200
    ${collapsed ? "justify-center px-0" : "justify-between px-3.5"}
    ${
      isActive
        ? "bg-[#4F46E5] text-white shadow-[0_5px_14px_rgba(79,70,229,0.18)]"
        : "text-[#626274] hover:bg-[#F4F5FC] hover:text-[#3435B8]"
    }
  `;

  return (
    <aside
      className={`
        sticky top-0 z-30 flex h-screen shrink-0 flex-col
        border-r border-[#EAEAF2] bg-white
        shadow-[4px_0_20px_rgba(30,30,60,0.025)]
        transition-[width] duration-300 ease-in-out
        ${collapsed ? "w-[76px]" : "w-[270px]"}
      `}
    >
      {/* BRAND HEADER */}
      <div
        className={`
          flex h-[88px] shrink-0 items-center border-b border-[#EAEAF2]
          transition-all duration-300
          ${
            collapsed
              ? "flex-col justify-center gap-1 px-1"
              : "justify-between px-5"
          }
        `}
      >
        {/* LOGO */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white">
            <Briefcase size={21} strokeWidth={2} />
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight text-[#202033]">
                NextStep
              </h1>
              <p className="text-[11px] font-medium text-[#A1A1AA]">
                Company Portal
              </p>
            </div>
          )}
        </div>

        {/* DESKTOP TOGGLE */}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`
            hidden shrink-0 items-center justify-center rounded-lg
            text-[#71717A] transition-colors
            hover:bg-[#EEF2FF] hover:text-[#4F46E5]
            lg:flex
            ${collapsed ? "h-7 w-9" : "h-9 w-9"}
          `}
        >
          {collapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={19} />
          )}
        </button>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-8 overflow-y-auto overflow-x-hidden px-3 py-6">
        {navigationGroups.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p className="mb-3 overflow-hidden whitespace-nowrap px-3 text-[10px] font-semibold tracking-[1.4px] text-[#A3A3B3]">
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
                                  : "text-[#858598] group-hover:text-[#4F46E5]"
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
                                  text-[10px] font-bold
                                  ${
                                    isActive
                                      ? "bg-white text-[#4F46E5]"
                                      : "bg-red-500 text-white"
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
                                  className="shrink-0 text-white/80"
                                />
                              )
                            )}
                          </>
                        )}

                        {collapsed &&
                          isApplicants &&
                          unreadApplicantsCount > 0 && (
                            <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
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

      {/* BOTTOM SECTION */}
      <div className="shrink-0 border-t border-[#F0F0F5] px-3 pb-5 pt-4">
        {/* COMPANY PROFILE */}
        {/* <div
          className={`
            mb-3 flex items-center gap-3 rounded-[14px]
            border border-[#EEEEF4] bg-[#FAFAFD] p-2.5
            ${collapsed ? "justify-center" : ""}
          `}
          title={collapsed ? "Company Workspace" : undefined}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E9EBFF] text-sm font-bold text-[#4F46E5]">
            C
          </div>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-[#272735]">
                Company Workspace
              </p>
              <p className="mt-1 text-[10px] text-[#9999A9]">Company Account</p>
            </div>
          )}

          {!collapsed && (
            <div className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
          )}
        </div> */}

        {/* LOGOUT */}
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? "Sign out" : undefined}
          className={`
            flex h-[44px] w-full items-center gap-3 rounded-[12px]
            text-[13px] font-medium text-[#777789]
            transition-all duration-200
            hover:bg-red-50 hover:text-red-500
            ${collapsed ? "justify-center px-0" : "px-3.5"}
          `}
        >
          <LogOut size={18} strokeWidth={1.8} className="shrink-0" />

          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}
