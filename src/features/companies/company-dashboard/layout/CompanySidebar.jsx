import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { logout } from "../../../../services/api/authApi";
import { clearAuth } from "../../../../services/api/authStorage";
import axiosClient from "../../../../services/axios";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  BookmarkCheck,
  Building2,
  UserRoundCog,
  ContactRound,
  Activity,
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
      {
        label: "Activity Log",
        path: "/company/activity-log",
        icon: Activity,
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
      clearAuth();
      navigate("/", { replace: true });
    }
  };

  // Navigation link styles.
  const linkClass = ({ isActive }) => `
    group relative flex h-[48px] items-center rounded-xl
    transition-all duration-200 ease-out
    ${collapsed ? "justify-center px-0" : "justify-between px-3"}
    ${
      isActive
        ? "bg-[#EFF4FF] text-[#1936B8]"
        : "text-[#52525B] hover:bg-[#F7F8FA] hover:text-[#18181B]"
    }
  `;

  return (
    <aside
      className={`
        sticky top-0 z-50 flex h-screen shrink-0 flex-col
        overflow-hidden border-r border-[#E9E9ED]
        bg-white
        shadow-[4px_0_24px_rgba(24,24,27,0.025)]
        transition-[width] duration-300 ease-in-out
        ${collapsed ? "w-[76px]" : "w-[260px]"}
      `}
    >
      {/* BRAND HEADER */}
      <div
        className={`
          relative flex h-[76px] shrink-0 items-center
          border-b border-[#F0F0F2]
          transition-all duration-300
          ${collapsed ? "justify-center px-2" : "px-5"}
        `}
      >
        <div className="flex min-w-0 items-center gap-3">
          {/* BRAND LOGO */}
          <div
            className="
              flex h-[42px] w-[42px] shrink-0 items-center
              justify-center rounded-xl
              border border-[#E7EDFF]
              bg-[#F2F5FF]
              shadow-[0_2px_6px_rgba(25,54,184,0.06)]
            "
          >
            <img
              src="/images/logo1.png"
              alt="NextStep Logo"
              className="h-[29px] w-[29px] object-contain"
            />
          </div>

          {/* BRAND NAME */}
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-[20px] font-bold leading-tight tracking-[-0.8px] text-[#18181B]">
                NextStep
              </h1>

              <div className="mt-[5px] flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1936B8]" />
                <p className="text-[9px] font-semibold uppercase tracking-[1.5px] text-[#A1A1AA]">
                  Company Workspace
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* NAVIGATION */}
      <nav
        className={`
          flex-1 overflow-y-auto overflow-x-hidden
          py-7
          ${collapsed ? "px-3" : "px-3.5"}
          [&::-webkit-scrollbar]:w-1
          [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb]:bg-[#E4E4E7]
          [&::-webkit-scrollbar-track]:bg-transparent
        `}
      >
        {navigationGroups.map((group, groupIndex) => (
          <div key={group.title} className={groupIndex === 0 ? "" : "mt-8"}>
            {/* SECTION HEADING */}
            {!collapsed && (
              <div className="mb-3 flex items-center gap-3 px-3">
                <p className="whitespace-nowrap text-[10px] font-bold tracking-[1.5px] text-[#A1A1AA]">
                  {group.title}
                </p>

                <div className="h-px flex-1 bg-[#F0F0F2]" />
              </div>
            )}

            {/* NAVIGATION ITEMS */}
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
                        {/* ACTIVE INDICATOR */}
                        {isActive && (
                          <span
                            className="
                              absolute left-0 top-1/2
                              h-6 w-[3px] -translate-y-1/2
                              rounded-r-full bg-[#1936B8]
                            "
                          />
                        )}

                        {/* ICON AND LABEL */}
                        <div
                          className={`
                            flex min-w-0 items-center
                            ${collapsed ? "justify-center" : "gap-3"}
                          `}
                        >
                          {/* ICON CONTAINER */}
                          <div
                            className={`
                              flex h-[34px] w-[34px] shrink-0
                              items-center justify-center
                              rounded-lg transition-all duration-200
                              ${
                                isActive
                                  ? "bg-[#E1E9FF]"
                                  : "bg-transparent group-hover:bg-[#EEEEF2]"
                              }
                            `}
                          >
                            <Icon
                              size={19}
                              strokeWidth={isActive ? 2.1 : 1.8}
                              className={`
                                transition-colors duration-200
                                ${
                                  isActive
                                    ? "text-[#1936B8]"
                                    : "text-[#71717A] group-hover:text-[#27272A]"
                                }
                              `}
                            />
                          </div>

                          {/* LABEL */}
                          {!collapsed && (
                            <span
                              className={`
                                truncate text-[13px]
                                ${
                                  isActive
                                    ? "font-semibold text-[#1936B8]"
                                    : "font-medium text-[#52525B] group-hover:text-[#18181B]"
                                }
                              `}
                            >
                              {item.label}
                            </span>
                          )}
                        </div>

                        {/* UNREAD NOTIFICATION BADGE */}
                        {!collapsed &&
                          isApplicants &&
                          unreadApplicantsCount > 0 && (
                            <span
                              className={`
                                flex h-[21px] min-w-[21px]
                                shrink-0 items-center justify-center
                                rounded-full px-1.5
                                text-[10px] font-bold
                                ${
                                  isActive
                                    ? "bg-[#1936B8] text-white"
                                    : "bg-[#FEE2E2] text-[#DC2626]"
                                }
                              `}
                            >
                              {unreadApplicantsCount > 99
                                ? "99+"
                                : unreadApplicantsCount}
                            </span>
                          )}

                        {/* COLLAPSED NOTIFICATION INDICATOR */}
                        {collapsed &&
                          isApplicants &&
                          unreadApplicantsCount > 0 && (
                            <span
                              className="
                                absolute right-1.5 top-1.5
                                h-2.5 w-2.5 rounded-full
                                border-2 border-white
                                bg-[#EF4444]
                              "
                            />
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

      {/* SIDEBAR BOTTOM BRANDING */}
      {/* <div
        className={`
          shrink-0 border-t border-[#F0F0F2]
          ${collapsed ? "px-2 py-4" : "px-5 py-4"}
        `}
      >
        {collapsed ? (
          <div
            className="flex justify-center"
            title="NextStep Company Workspace"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2F5FF]">
              <img
                src="/images/logo1.png"
                alt="NextStep"
                className="h-6 w-6 object-contain"
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[1.3px] text-[#A1A1AA]">
                POWERED BY
              </p>
              <p className="mt-1 text-[11px] font-semibold text-[#52525B]">
                NextStep Platform
              </p>
            </div>

            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F6FC]">
              <BriefcaseBusiness
                size={16}
                strokeWidth={1.8}
                className="text-[#1936B8]"
              />
            </div>
          </div>
        )}
      </div> */}
    </aside>
  );
}
