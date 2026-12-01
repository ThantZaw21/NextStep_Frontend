import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  ShieldCheck,
  Users,
  BriefcaseBusiness,
  Flag,
  Bell,
  History,
  Settings,
  LogOut,
  X,
  Briefcase,
} from "lucide-react";

const navigationGroups = [
  {
    title: "MAIN MENU",
    items: [
      {
        name: "Overview",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Companies",
        path: "/admin/companies",
        icon: Building2,
      },
      {
        name: "Users",
        path: "/admin/users",
        icon: Users,
      },
      {
        name: "Posts",
        path: "/admin/posts",
        icon: BriefcaseBusiness,
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        name: "Reports & Moderation",
        path: "/admin/reports",
        icon: Flag,
      },
      {
        name: "Notifications",
        path: "/admin/notifications",
        icon: Bell,
      },
      {
        name: "Audit Logs",
        path: "/admin/audit-logs",
        icon: History,
      },
    ],
  },
];

export default function AdminSidebar({ isOpen, onClose }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    // TODO: Connect to Laravel logout API.
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-[13px] rounded-[14px]
    text-[14px] font-medium transition-colors duration-200
    ${
      isActive
        ? "bg-[#181818] text-white"
        : "bg-transparent text-[#3F3F46] hover:bg-[#F4F4F5]"
    }`;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`
fixed inset-y-0 left-0 z-50
flex h-screen w-[250px] flex-col
border-r border-zinc-200
bg-white text-[#181818]
transition-transform duration-300
lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Brand Header */}
        <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-zinc-100 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F59E42] text-[#181818]">
              <Briefcase size={19} strokeWidth={2.2} />
            </div>

            <div className="leading-tight">
              <h1 className="text-[17px] font-bold text-[#181818]">NextStep</h1>
              <p className="text-[10px] font-medium text-zinc-400">
                ADMIN PORTAL
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {navigationGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-semibold tracking-wider text-zinc-400">
                {group.title}
              </p>

              <div className="space-y-[3px]">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/admin/dashboard"}
                      onClick={onClose}
                      className={linkClass}
                    >
                      <Icon size={18} strokeWidth={1.8} className="shrink-0" />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Admin Account */}
        <div className="border-t border-zinc-100 px-3 py-3">
          <div className="mb-2 flex items-center gap-3 rounded-[14px] px-3 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F59E42] text-sm font-bold text-[#181818]">
              A
            </div>

            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-[#181818]">
                Administrator
              </p>
              <p className="text-[11px] text-zinc-400">System Admin</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-[14px] px-4 py-[13px] text-[14px] font-medium text-[#3F3F46] transition-colors duration-200 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} strokeWidth={1.8} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
