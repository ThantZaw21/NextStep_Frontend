import { useEffect, useState, cloneElement, isValidElement } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Building2,
  LogOut,
} from "lucide-react";

import axiosClient from "../../../../services/axios";
import { logout } from "../../../../services/api/authApi";
import CompanySidebar from "./CompanySidebar";

export default function CompanyLayout({ children }) {
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [companyLoading, setCompanyLoading] = useState(true);
  const [companyError, setCompanyError] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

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
    <div className="flex min-h-screen bg-[#F7F7F8] text-[#18181B]">
      {/* SIDEBAR */}
      <CompanySidebar collapsed={collapsed} />

      {/* MAIN WORKSPACE */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOP HEADER */}
        <header className="sticky top-0 z-40 flex h-[76px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-4 sm:px-6 lg:px-8">
          {/* LEFT SECTION */}
          <div className="flex min-w-0 items-center gap-4">
            {/* SIDEBAR TOGGLE */}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="
                hidden lg:flex h-9 w-9 shrink-0 items-center justify-center
                rounded-lg border border-[#E4E4E7] bg-white
                text-[#52525B] transition-colors duration-200
                hover:bg-[#F4F4F5] hover:text-[#18181B]
              "
            >
              {collapsed ? (
                <PanelLeftOpen size={18} strokeWidth={1.8} />
              ) : (
                <PanelLeftClose size={18} strokeWidth={1.8} />
              )}
            </button>

            {/* MOBILE BRAND */}
            <div className="flex items-center gap-2.5 lg:hidden">
              <img
                src="/images/logo1.png"
                alt="NextStep Logo"
                className="h-9 w-9 object-contain"
              />

              <span className="text-base font-bold tracking-tight text-[#18181B]">
                NextStep
              </span>
            </div>

            {/* WORKSPACE TITLE */}
            <div className="hidden lg:block">
              <h1 className="text-[15px] font-semibold tracking-tight text-[#18181B]">
                Company Workspace
              </h1>

              <p className="mt-0.5 text-xs text-[#71717A]">
                Manage your company and recruitment activities
              </p>
            </div>
          </div>

          {/* COMPANY PROFILE */}
          <div className="relative ml-auto">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Open company profile menu"
              className="
                flex items-center gap-2.5 rounded-xl p-1.5
                transition-colors hover:bg-[#F4F4F5] sm:pr-2
              "
            >
              <CompanyProfileAvatar
                company={company}
                className="h-9 w-9 rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] text-[#18181B]"
                iconSize={18}
              />

              <div className="hidden text-left sm:block">
                <p className="max-w-[180px] truncate text-[13px] font-semibold text-[#18181B]">
                  {company?.name || "Company Admin"}
                </p>

                <p className="mt-0.5 text-[11px] text-[#71717A]">
                  Company Account
                </p>
              </div>

              <ChevronDown
                size={15}
                className={`hidden text-[#71717A] transition-transform duration-200 sm:block ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* DROPDOWN OVERLAY */}
            {profileOpen && (
              <button
                type="button"
                aria-label="Close profile menu"
                onClick={() => setProfileOpen(false)}
                className="fixed inset-0 z-30 cursor-default"
              />
            )}

            {/* PROFILE DROPDOWN */}
            {profileOpen && (
              <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-64 overflow-hidden rounded-xl border border-[#E4E4E7] bg-white p-2 shadow-[0_12px_35px_rgba(0,0,0,0.08)]">
                {/* COMPANY INFORMATION */}
                <div className="flex items-center gap-3 rounded-lg bg-[#F7F7F8] p-3">
                  <CompanyProfileAvatar
                    company={company}
                    className="h-10 w-10 shrink-0 rounded-lg border border-[#E4E4E7] bg-white text-[#18181B]"
                    iconSize={19}
                  />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#18181B]">
                      {company?.name || "Company Admin"}
                    </p>

                    <p className="mt-0.5 text-xs text-[#71717A]">
                      Company Account
                    </p>
                  </div>
                </div>

                <div className="my-2 border-t border-[#E4E4E7]" />

                {/* LOGOUT */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    flex w-full items-center gap-3 rounded-lg px-3 py-2.5
                    text-sm font-medium text-[#52525B]
                    transition-colors hover:bg-red-50 hover:text-red-600
                  "
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="min-h-[calc(100vh-76px)] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          {pageContent}
        </main>
      </div>
    </div>
  );
}

function CompanyProfileAvatar({ company, className, iconSize }) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
    >
      <Building2 size={iconSize} strokeWidth={1.8} />
      {company?.logo_url && (
        <img
          src={company.logo_url}
          alt={`${company.name || "Company"} profile`}
          className="absolute inset-0 h-full w-full bg-white object-contain"
          onError={(event) => event.currentTarget.remove()}
        />
      )}
    </div>
  );
}
