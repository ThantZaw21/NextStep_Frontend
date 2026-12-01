
import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  CalendarDays,
  BookmarkCheck,
  Building2,
  UserRoundCog,
  Bell,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  ContactRound,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    path: "/company/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Job Management",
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

  return (
    <aside
      className={`${
        collapsed ? "w-[76px]" : "w-[250px]"
      } h-screen sticky top-0 bg-white border-r border-zinc-200 flex flex-col transition-all duration-300 shrink-0`}
    >
      {/* Brand Header */}
      <div className="h-[68px] px-5 flex items-center border-b border-zinc-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#F59E42] flex items-center justify-center text-[#18181B]">
            <Briefcase size={19} strokeWidth={2.2} />
          </div>

          {!collapsed && (
            <div className="leading-tight">
              <h1 className="text-[17px] font-bold text-[#18181B]">
                NextStep
              </h1>
              <p className="text-[10px] text-zinc-400 font-medium">
                COMPANY PORTAL
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 overflow-y-auto">
        {/* {!collapsed && (
          <p className="px-3 mb-3 text-[10px] font-semibold tracking-wider text-zinc-400">
            MENU
          </p>
        )} */}

        <div className="space-y-[3px]">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.label}
                to={item.path}
                end={item.end}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-[13px] rounded-[14px] text-[14px] font-medium transition-colors duration-200 ${
                    collapsed ? "justify-center" : ""
                  } ${
                    isActive
                      ? "bg-[#181818] text-white"
                      : "bg-transparent text-[#3F3F46] hover:bg-[#F4F4F5]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      strokeWidth={isActive ? 2 : 1.8}
                      className="shrink-0"
                    />

                    {!collapsed && <span>{item.label}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Bottom Navigation */}
      <div className="px-3 py-3 border-t border-zinc-100 space-y-[3px]">
        <NavLink
          to="/company/notifications"
          title={collapsed ? "Notifications" : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-[13px] rounded-[14px] text-[14px] font-medium transition-colors duration-200 ${
              collapsed ? "justify-center" : ""
            } ${
              isActive
                ? "bg-[#181818] text-white"
                : "bg-transparent text-[#3F3F46] hover:bg-[#F4F4F5]"
            }`
          }
        >
          <Bell size={18} strokeWidth={1.8} />
          {!collapsed && <span>Notifications</span>}
        </NavLink>

        {/* <NavLink
          to="/company/settings"
          title={collapsed ? "Settings" : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-[13px] rounded-[14px] text-[14px] font-medium transition-colors duration-200 ${
              collapsed ? "justify-center" : ""
            } ${
              isActive
                ? "bg-[#181818] text-white"
                : "bg-transparent text-[#3F3F46] hover:bg-[#F4F4F5]"
            }`
          }
        >
          <Settings size={18} strokeWidth={1.8} />
          {!collapsed && <span>Settings</span>}
        </NavLink> */}

        <button
          type="button"
          title={collapsed ? "Logout" : undefined}
          className={`w-full flex items-center gap-3 px-4 py-[13px] rounded-[14px] text-[14px] font-medium text-[#3F3F46] hover:bg-red-50 hover:text-red-600 transition-colors duration-200 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut size={18} strokeWidth={1.8} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

      {/* Collapse Toggle */}
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-[14px] text-xs text-zinc-400 hover:bg-[#F4F4F5] hover:text-zinc-700 transition-colors duration-200"
        >
          {collapsed ? (
            <ChevronRight size={17} />
          ) : (
            <>
              <ChevronLeft size={17} />
              <span>Collapse sidebar</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
