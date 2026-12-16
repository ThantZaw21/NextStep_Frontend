import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Users,
  BriefcaseBusiness,
  Flag,
  Bell,
  History,
  LogOut,
  X,
  Briefcase,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

const navigationGroups = [
  {
    title: "MAIN MENU",
    items: [
      { name: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
      { name: "Companies", path: "/admin/companies", icon: Building2 },
      { name: "Users", path: "/admin/users", icon: Users },
      { name: "Posts", path: "/admin/posts", icon: BriefcaseBusiness },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { name: "Reports & Moderation", path: "/admin/reports", icon: Flag },
      // { name: "Notifications", path: "/admin/notifications", icon: Bell },
      // { name: "Audit Logs", path: "/admin/audit-logs", icon: History },
    ],
  },
];

export default function AdminSidebar({
  isOpen,
  desktopOpen = true,
  onClose,
  onToggleDesktop,
}) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onClose?.();
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={`
        fixed left-0 top-0 z-50
        flex h-screen flex-col
        border-r border-[#EAEAF2] bg-white
        shadow-[4px_0_20px_rgba(30,30,60,0.025)]
        transition-all duration-300 ease-in-out
        w-[270px]
        ${desktopOpen ? "lg:w-[270px]" : "lg:w-[76px]"}
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0
      `}
    >
      {/* Brand Header */}
      <div
        className={`
    flex h-[88px] shrink-0 items-center border-b border-[#EAEAF2]
    transition-all duration-300
    ${
      desktopOpen
        ? "justify-between px-5"
        : "flex-col justify-center gap-1 px-1"
    }
  `}
      >
        {/* Logo */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Briefcase size={21} />
          </div>

          {desktopOpen && (
            <div className="hidden min-w-0 lg:block">
              <h1 className="text-lg font-bold tracking-tight text-[#202033]">
                NextStep
              </h1>
              <p className="text-[11px] font-medium text-gray-400">
                Administration
              </p>
            </div>
          )}
        </div>

        {/* Desktop Toggle */}
        <button
          type="button"
          onClick={onToggleDesktop}
          title={desktopOpen ? "Collapse sidebar" : "Expand sidebar"}
          className={`
      hidden lg:flex shrink-0 items-center justify-center
      rounded-lg text-gray-500
      transition-colors hover:bg-indigo-50 hover:text-indigo-600
      ${desktopOpen ? "h-9 w-9" : "h-7 w-9"}
    `}
        >
          {desktopOpen ? (
            <PanelLeftClose size={19} />
          ) : (
            <PanelLeftOpen size={18} />
          )}
        </button>

        {/* Mobile Close */}
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-8 overflow-y-auto overflow-x-hidden px-3 py-6">
        {navigationGroups.map((group) => (
          <div key={group.title}>
            <p
              className={`
                mb-3 overflow-hidden whitespace-nowrap px-3
                text-[10px] font-semibold tracking-[1.4px] text-[#A3A3B3]
                transition-all duration-200
                ${desktopOpen ? "lg:opacity-100" : "lg:h-0 lg:opacity-0"}
              `}
            >
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/admin/dashboard"}
                    onClick={onClose}
                    title={!desktopOpen ? item.name : undefined}
                    className={({ isActive }) => `
                      group flex h-[44px] items-center rounded-[13px]
                      text-[13px] font-medium transition-all duration-200
                      ${desktopOpen ? "lg:justify-between lg:px-3.5" : "lg:justify-center lg:px-0"}
                      justify-between px-3.5
                      ${
                        isActive
                          ? "bg-[#4F46E5] text-white shadow-[0_5px_14px_rgba(79,70,229,0.18)]"
                          : "text-[#626274] hover:bg-[#F4F5FC] hover:text-[#3435B8]"
                      }
                    `}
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

                          <span
                            className={`
                              overflow-hidden whitespace-nowrap transition-all duration-200
                              ${desktopOpen ? "lg:w-auto lg:opacity-100" : "lg:w-0 lg:opacity-0"}
                            `}
                          >
                            {item.name}
                          </span>
                        </div>

                        {isActive && desktopOpen && (
                          <ChevronRight
                            size={15}
                            className="shrink-0 text-white/80"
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

      {/* Bottom Section */}
      <div className="shrink-0 border-t border-[#F0F0F5] px-3 pb-5 pt-4">
        {/* Admin Profile */}
        <div
          className={`
            mb-3 flex items-center gap-3 rounded-[14px]
            border border-[#EEEEF4] bg-[#FAFAFD] p-2.5
            ${desktopOpen ? "lg:justify-start" : "lg:justify-center"}
            justify-start
          `}
          title={!desktopOpen ? "Administrator" : undefined}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E9EBFF] text-sm font-bold text-[#4F46E5]">
            A
          </div>

          <div
            className={`
              min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-all duration-200
              ${desktopOpen ? "lg:w-auto lg:opacity-100" : "lg:w-0 lg:flex-none lg:opacity-0"}
            `}
          >
            <p className="truncate text-[12px] font-semibold text-[#272735]">
              Administrator
            </p>
            <p className="mt-1 text-[10px] text-[#9999A9]">System Admin</p>
          </div>

          <div
            className={`h-2 w-2 shrink-0 rounded-full bg-emerald-500 ${desktopOpen ? "" : "lg:hidden"}`}
          />
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title={!desktopOpen ? "Sign out" : undefined}
          className={`
            flex h-[44px] w-full items-center gap-3 rounded-[12px]
            text-[13px] font-medium text-[#777789]
            transition-all duration-200
            hover:bg-red-50 hover:text-red-500
            ${desktopOpen ? "lg:justify-start lg:px-3.5" : "lg:justify-center lg:px-0"}
            justify-start px-3.5
          `}
        >
          <LogOut size={18} strokeWidth={1.8} className="shrink-0" />

          <span
            className={`
              overflow-hidden whitespace-nowrap transition-all duration-200
              ${desktopOpen ? "lg:w-auto lg:opacity-100" : "lg:w-0 lg:opacity-0"}
            `}
          >
            Sign out
          </span>
        </button>
      </div>
    </aside>
  );
}
