import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Menu, ChevronDown, LogOut } from "lucide-react";

import AdminSidebar from "./AdminSidebar";
import { clearAuth } from "../../../../services/api/authStorage";

function AdminLayout({ children }) {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);

  // Logout
  const handleLogout = () => {
    clearAuth();
    setProfileOpen(false);
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8F8FC]">
      <AdminSidebar
        isOpen={sidebarOpen}
        desktopOpen={desktopSidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onToggleDesktop={() => setDesktopSidebarOpen((prev) => !prev)}
      />

      {/* Mobile Overlay */}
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
          {/* Left Section */}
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

          {/* Right Section - Admin Profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Admin profile menu"
              className={`flex items-center gap-2.5 rounded-xl p-1.5 transition ${
                profileOpen ? "bg-[#F8F8FC]" : "hover:bg-[#F8F8FC]"
              }`}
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
                className={`hidden text-[#A1A2B1] transition-transform duration-200 sm:block ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {profileOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close profile menu"
                  onClick={() => setProfileOpen(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />

                <div className="absolute right-0 top-full z-50 mt-3 w-56 overflow-hidden rounded-2xl border border-[#EAEAF2] bg-white p-2 shadow-[0_12px_35px_rgba(20,20,50,0.12)]">
                  {/* Profile Information */}
                  <div className="border-b border-[#F0F0F5] px-3 py-3">
                    <p className="text-[13px] font-semibold text-[#202033]">
                      Administrator
                    </p>

                    <p className="mt-1 text-[11px] text-[#999AA8]">
                      System Admin
                    </p>
                  </div>

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="min-h-[calc(100vh-76px)] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
