import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Users,
  BriefcaseBusiness,
  Flag,
  X,
  Briefcase,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
} from "lucide-react";
import { clearAuth } from "../../../../services/api/authStorage";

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
  // {
  //   title: "MANAGEMENT",
  //   items: [
  //     { name: "Reports & Moderation", path: "/admin/reports", icon: Flag },
  //   ],
  // },
];

export default function AdminSidebar({
  isOpen,
  desktopOpen = true,
  onClose,
  onToggleDesktop,
}) {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    onClose?.();
    navigate("/", { replace: true });
  };

  return (
    <aside
      className={`
        fixed left-0 top-0 z-50
        flex h-screen flex-col
        border-r border-[#E5EAF2] bg-[#F0F3F9]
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
          flex h-[76px] shrink-0 items-center
          border-b border-[#E5EAF2]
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
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1936B8] text-white">
            <Briefcase size={21} strokeWidth={2} />
          </div>

          {desktopOpen && (
            <div className="hidden min-w-0 lg:block">
              <h1 className="text-lg font-bold tracking-tight text-[#182230]">
                NextStep
              </h1>
              <p className="text-[11px] font-medium text-[#8490A3]">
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
            rounded-lg text-[#8491A5]
            transition-colors hover:bg-[#E2EAF8] hover:text-[#1936B8]
            ${desktopOpen ? "h-9 w-9" : "h-7 w-9"}
          `}
        >
          {desktopOpen ? (
            <PanelLeftClose size={19} strokeWidth={1.8} />
          ) : (
            <PanelLeftOpen size={18} strokeWidth={1.8} />
          )}
        </button>

        {/* Mobile Close */}
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#E2EAF8] hover:text-[#1936B8] lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-7 overflow-y-auto overflow-x-hidden px-3 py-6">
        {navigationGroups.map((group) => (
          <div key={group.title}>
            <p
              className={`
                mb-3 overflow-hidden whitespace-nowrap px-3
                text-[10px] font-semibold tracking-[1.4px] text-[#929DB0]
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
                      group flex h-[44px] items-center rounded-xl
                      text-[13px] font-medium transition-all duration-200
                      ${
                        desktopOpen
                          ? "lg:justify-between lg:px-3.5"
                          : "lg:justify-center lg:px-0"
                      }
                      justify-between px-3.5
                      ${
                        isActive
                          ? "bg-[#DCE8FC] text-[#1936B8]"
                          : "text-[#526176] hover:bg-[#E6ECF5] hover:text-[#1936B8]"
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
                                  ? "text-[#1936B8]"
                                  : "text-[#8491A5] group-hover:text-[#1936B8]"
                              }
                            `}
                          />

                          <span
                            className={`
                              overflow-hidden whitespace-nowrap transition-all duration-200
                              ${
                                desktopOpen
                                  ? "lg:w-auto lg:opacity-100"
                                  : "lg:w-0 lg:opacity-0"
                              }
                            `}
                          >
                            {item.name}
                          </span>
                        </div>

                        {isActive && desktopOpen && (
                          <ChevronRight
                            size={15}
                            className="shrink-0 text-[#1936B8]/70"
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
      <div className="shrink-0 border-t border-[#E5EAF2] px-3 pb-5 pt-4">
        {/* Admin Profile */}
        <div
          className={`
            mb-3 flex items-center gap-3 rounded-xl
            border border-[#E3E9F2] bg-white/70 p-2.5
            transition-all duration-200
            ${desktopOpen ? "lg:justify-start" : "lg:justify-center"}
            justify-start
          `}
          title={!desktopOpen ? "Administrator" : undefined}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DCE8FC] text-sm font-bold text-[#1936B8]">
            A
          </div>

          <div
            className={`
              min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-all duration-200
              ${
                desktopOpen
                  ? "lg:w-auto lg:opacity-100"
                  : "lg:w-0 lg:flex-none lg:opacity-0"
              }
            `}
          >
            <p className="truncate text-[12px] font-semibold text-[#263449]">
              Administrator
            </p>
            <p className="mt-1 text-[10px] text-[#8491A5]">System Admin</p>
          </div>

          <div
            className={`h-2 w-2 shrink-0 rounded-full bg-emerald-500 ${
              desktopOpen ? "" : "lg:hidden"
            }`}
          />
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title={!desktopOpen ? "Sign out" : undefined}
          className={`
            flex h-[44px] w-full items-center gap-3 rounded-xl
            text-[13px] font-medium text-[#64748B]
            transition-all duration-200
            hover:bg-red-50 hover:text-red-500
            ${
              desktopOpen
                ? "lg:justify-start lg:px-3.5"
                : "lg:justify-center lg:px-0"
            }
            justify-start px-3.5
          `}
        >
          <LogOut size={18} strokeWidth={1.8} className="shrink-0" />

          <span
            className={`
              overflow-hidden whitespace-nowrap transition-all duration-200
              ${
                desktopOpen ? "lg:w-auto lg:opacity-100" : "lg:w-0 lg:opacity-0"
              }
            `}
          >
            Sign out
          </span>
        </button>
      </div>
    </aside>
  );
}
