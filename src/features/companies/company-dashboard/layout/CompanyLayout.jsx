import { useEffect, useState, cloneElement, isValidElement } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { Menu, ChevronDown, Building2, LogOut } from "lucide-react";

import axiosClient from "../../../../services/axios";
import { logout } from "../../../../services/api/authApi";
import CompanySidebar from "./CompanySidebar";

export default function CompanyLayout({ children }) {
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [companyLoading, setCompanyLoading] = useState(true);
  const [companyError, setCompanyError] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  // Load the authenticated user's company information.
  useEffect(() => {
    let isMounted = true;

    const fetchCompany = async () => {
      try {
        setCompanyLoading(true);

        const response = await axiosClient.get("/v1/companies");
        const companies = response.data?.companies || [];

        if (isMounted) {
          setCompany(companies[0] || null);
        }
      } catch (error) {
        console.error("Failed to load company:", error);

        if (isMounted) {
          setCompanyError(
            error.message || "Failed to load company information.",
          );
        }
      } finally {
        if (isMounted) {
          setCompanyLoading(false);
        }
      }
    };

    fetchCompany();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle logout using the Laravel authentication API.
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

  // Share company information with the current dashboard page.
  const pageContent = isValidElement(children) ? (
    cloneElement(children, {
      company,
      companyId: company?.id,
      companyLoading,
      companyError,
    })
  ) : (
    <Outlet context={{ company, companyLoading, companyError }} />
  );

  return (
    <div className="flex min-h-screen bg-[#F8F8FC] text-[#202033]">
      {/* Sidebar */}
      <CompanySidebar />

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-40 flex h-[76px] shrink-0 items-center justify-between border-b border-[#EAEAF2] bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          {/* Mobile Brand */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Building2 size={19} />
            </div>

            <span className="text-base font-bold text-[#202033]">NextStep</span>
          </div>

          {/* Workspace Title */}
          <div className="hidden lg:block">
            <h1 className="text-[15px] font-bold tracking-tight text-[#202033]">
              Company Workspace
            </h1>

            <p className="mt-0.5 text-xs text-[#A1A1AA]">
              Manage your company and recruitment activities
            </p>
          </div>

          {/* Company Profile */}
          <div className="relative ml-auto">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Open company profile menu"
              className="flex items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-[#F8F8FC] sm:pr-2"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                <Building2 size={18} />
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-[180px] truncate text-[13px] font-semibold text-[#27272A]">
                  {company?.name || "Company Admin"}
                </p>

                <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                  Company Account
                </p>
              </div>

              <ChevronDown
                size={15}
                className={`hidden text-[#A1A1AA] transition-transform duration-200 sm:block ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Overlay */}
            {profileOpen && (
              <button
                type="button"
                aria-label="Close profile menu"
                onClick={() => setProfileOpen(false)}
                className="fixed inset-0 z-30 cursor-default"
              />
            )}

            {/* Profile Dropdown */}
            {profileOpen && (
              <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-64 overflow-hidden rounded-2xl border border-[#EAEAF2] bg-white p-2 shadow-[0_12px_40px_rgba(15,23,42,0.12)]">
                {/* Company Information */}
                <div className="flex items-center gap-3 rounded-xl bg-[#F8F8FC] p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                    <Building2 size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#202033]">
                      {company?.name || "Company Admin"}
                    </p>

                    <p className="mt-0.5 text-xs text-[#A1A1AA]">
                      Company Account
                    </p>
                  </div>
                </div>

                <div className="my-2 border-t border-[#EAEAF2]" />

                {/* Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="min-h-[calc(100vh-76px)] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          {pageContent}
        </main>
      </div>
    </div>
  );
}
