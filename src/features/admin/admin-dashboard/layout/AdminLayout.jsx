import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu, Search, Bell, ChevronDown } from "lucide-react";
import AdminSidebar from "./AdminSidebar";

function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-[#F8F8FC]">
      <AdminSidebar
        isOpen={sidebarOpen}
        desktopOpen={desktopSidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onToggleDesktop={() => setDesktopSidebarOpen((prev) => !prev)}
      />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#17172B]/40 backdrop-blur-[2px] lg:hidden"
        />
      )}
      <div
        className={`
    min-h-screen
    transition-[padding] duration-300 ease-in-out
    ${desktopSidebarOpen ? "lg:pl-[270px]" : "lg:pl-[76px]"}
  `}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#EAEAF2] bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:bg-indigo-50 hover:text-indigo-600 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-semibold text-[#202033]">
                  Admin Workspace
                </h2>
                <span className="hidden rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 sm:inline-flex">
                  ADMIN
                </span>
              </div>
              <p className="mt-0.5 hidden text-xs text-[#999AA8] sm:block">
                Manage and monitor your NextStep platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Search"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[#858697] transition hover:bg-[#F8F8FC] hover:text-indigo-600"
            >
              <Search size={19} />
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[#858697] transition hover:bg-[#F8F8FC] hover:text-indigo-600"
            >
              <Bell size={19} />
              <span className="absolute right-[9px] top-[8px] h-[7px] w-[7px] rounded-full bg-indigo-600 ring-[3px] ring-white" />
            </button>

            <div className="mx-1 hidden h-8 w-px bg-[#EAEAF2] sm:block" />

            <button
              type="button"
              aria-label="Admin profile"
              className="flex items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-[#F8F8FC]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-semibold text-white">
                A
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-[13px] font-semibold text-[#202033]">
                  Administrator
                </p>
                <p className="text-[11px] text-[#999AA8]">System Admin</p>
              </div>
              <ChevronDown
                size={15}
                className="hidden text-[#A1A2B1] sm:block"
              />
            </button>
          </div>
        </header>

        <main className="min-h-[calc(100vh-76px)] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
