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
import { clearAuth } from "../../../../services/api/authStorage";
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
      clearAuth();
      navigate("/", { replace: true });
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
    <div className="flex min-h-screen bg-[#F8F9FC] text-[#18181B]">
      {/* SIDEBAR */}
      <CompanySidebar collapsed={collapsed} />

      {/* MAIN WORKSPACE */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#F8F9FC]">
        {/* TOP HEADER */}
        <header
          className="
            sticky top-0 z-40 flex h-[76px] shrink-0
            items-center justify-between
            border-b border-[#E9E9ED]
            bg-white/95 px-4 backdrop-blur-xl
            sm:px-6 lg:px-8
          "
        >
          {/* LEFT SECTION */}
          <div className="flex min-w-0 items-center gap-4">
            {/* SIDEBAR TOGGLE */}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="
                hidden h-9 w-9 shrink-0 items-center
                justify-center rounded-xl
                border border-[#E9E9ED] bg-white
                text-[#71717A]
                transition-all duration-200
                hover:border-[#D5DDF5]
                hover:bg-[#F2F5FF]
                hover:text-[#1936B8]
                active:scale-95
                lg:flex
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
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2F5FF]">
                <img
                  src="/images/logo1.png"
                  alt="NextStep Logo"
                  className="h-7 w-7 object-contain"
                />
              </div>

              <span className="text-[17px] font-bold tracking-[-0.5px] text-[#18181B]">
                NextStep
              </span>
            </div>

            {/* WORKSPACE TITLE */}
            <div className="hidden min-w-0 lg:block">
              <h1 className="text-[15px] font-bold tracking-[-0.3px] text-[#18181B]">
                Company Workspace
              </h1>

              <p className="mt-1 text-[11px] font-medium text-[#A1A1AA]">
                Manage your company and recruitment activities
              </p>
            </div>
          </div>

          {/* RIGHT SECTION */}
          <div className="relative ml-auto flex items-center gap-3">
            {/* COMPANY PROFILE BUTTON */}
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-label="Open company profile menu"
              className={`
                group flex items-center gap-2.5
                rounded-xl border px-2 py-1.5
                transition-all duration-200
                ${
                  profileOpen
                    ? "border-[#D5DDF5] bg-[#F7F8FC]"
                    : "border-transparent hover:border-[#E9E9ED] hover:bg-[#F8F9FC]"
                }
              `}
            >
              {/* COMPANY AVATAR */}
              <CompanyProfileAvatar
                company={company}
                className="
                  h-[38px] w-[38px] shrink-0
                  rounded-xl border border-[#E9E9ED]
                  bg-[#F4F6FC] text-[#1936B8]
                "
                iconSize={18}
              />

              {/* COMPANY DETAILS */}
              <div className="hidden text-left sm:block">
                <p className="max-w-[180px] truncate text-[12px] font-bold text-[#27272A]">
                  {company?.name || "Company Admin"}
                </p>

                <div className="mt-1 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                  <p className="text-[10px] font-medium text-[#A1A1AA]">
                    Company Account
                  </p>
                </div>
              </div>

              {/* DROPDOWN ICON */}
              <ChevronDown
                size={15}
                strokeWidth={1.8}
                className={`
                  hidden text-[#A1A1AA]
                  transition-transform duration-200 sm:block
                  ${profileOpen ? "rotate-180 text-[#1936B8]" : ""}
                `}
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
              <div
                className="
                  absolute right-0 top-[calc(100%+12px)] z-50
                  w-[280px] overflow-hidden rounded-2xl
                  border border-[#E9E9ED] bg-white p-2
                  shadow-[0_12px_40px_rgba(24,24,27,0.10)]
                  animate-in fade-in slide-in-from-top-2 duration-200
                "
              >
                {/* PROFILE HEADER */}
                <div className="rounded-xl bg-[#F8F9FC] p-3.5">
                  <div className="flex items-center gap-3">
                    <CompanyProfileAvatar
                      company={company}
                      className="
                        h-11 w-11 shrink-0 rounded-xl
                        border border-[#E9E9ED]
                        bg-white text-[#1936B8]
                      "
                      iconSize={20}
                    />

                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-[#18181B]">
                        {company?.name || "Company Admin"}
                      </p>

                      <p className="mt-1 text-[11px] font-medium text-[#A1A1AA]">
                        Company Account
                      </p>
                    </div>
                  </div>
                </div>

                {/* DIVIDER */}
                <div className="my-2 border-t border-[#F0F0F2]" />

                {/* COMPANY PROFILE NAVIGATION */}
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/company/profile");
                  }}
                  className="
                    flex w-full items-center gap-3
                    rounded-xl px-3 py-2.5
                    text-[12px] font-semibold text-[#52525B]
                    transition-colors duration-200
                    hover:bg-[#F4F6FC] hover:text-[#1936B8]
                  "
                >
                  <Building2 size={17} strokeWidth={1.8} />
                  Company Profile
                </button>

                {/* DIVIDER */}
                <div className="my-2 border-t border-[#F0F0F2]" />

                {/* LOGOUT */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    flex w-full items-center gap-3
                    rounded-xl px-3 py-2.5
                    text-[12px] font-semibold text-[#DC2626]
                    transition-all duration-200
                    hover:bg-[#FEF2F2]
                  "
                >
                  <LogOut size={17} strokeWidth={1.8} />
                  Logout
                  <span className="ml-auto text-[10px] font-medium text-[#FCA5A5]">
                    Sign out
                  </span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main
          className="
            min-h-[calc(100vh-76px)] flex-1
            bg-[#F8F9FC]
            px-4 py-6
            sm:px-6
            lg:px-8 lg:py-7
          "
        >
          {pageContent}
        </main>
      </div>
    </div>
  );
}

// COMPANY PROFILE AVATAR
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
