
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { logout } from "../../../../services/api/authApi";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  BookmarkCheck,
  Building2,
  UserRoundCog,
  Bell,
  LogOut,
  Briefcase,
  ContactRound,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

const navigation = [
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
];

export default function CompanySidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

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
    group relative flex h-[46px] items-center gap-3
    rounded-xl px-3.5
    text-[13px] font-medium
    transition-all duration-200
    ${collapsed ? "justify-center px-0" : ""}
    ${
      isActive
        ? "bg-[#EEF2FF] text-[#4F46E5]"
        : "text-[#52525B] hover:bg-[#F5F5FA] hover:text-[#27272A]"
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
      {/* Brand Header */}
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
        {/* Logo */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-sm shadow-indigo-200">
            <Briefcase size={20} strokeWidth={2.1} />
          </div>

          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <h1 className="text-[17px] font-bold tracking-tight text-[#202033]">
                NextStep
              </h1>
              <p className="mt-1 text-[10px] font-semibold tracking-[1.2px] text-[#A1A1AA]">
                COMPANY PORTAL
              </p>
            </div>
          )}
        </div>

        {/* Collapse / Expand */}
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

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-6">
        {!collapsed && (
          <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.3px] text-[#A1A1AA]">
            WORKSPACE
          </p>
        )}

        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.label}
                to={item.path}
                end={item.end}
                title={collapsed ? item.label : undefined}
                className={linkClass}
              >
                {({ isActive }) => (
                  <>
                    {isActive && !collapsed && (
                      <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-[#4F46E5]" />
                    )}

                    <Icon
                      size={19}
                      strokeWidth={isActive ? 2.1 : 1.8}
                      className="shrink-0"
                    />

                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Bottom Navigation */}
      <div className="shrink-0 space-y-1 border-t border-[#EAEAF2] px-3 py-4">
        <NavLink
          to="/company/notifications"
          title={collapsed ? "Notifications" : undefined}
          className={linkClass}
        >
          {({ isActive }) => (
            <>
              <Bell
                size={19}
                strokeWidth={isActive ? 2.1 : 1.8}
                className="shrink-0"
              />
              {!collapsed && <span>Notifications</span>}
            </>
          )}
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className={`
            flex h-[46px] w-full items-center gap-3 rounded-xl
            px-3.5 text-[13px] font-medium
            text-[#52525B] transition-all duration-200
            hover:bg-red-50 hover:text-red-600
            ${collapsed ? "justify-center px-0" : ""}
          `}
        >
          <LogOut size={19} strokeWidth={1.8} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
