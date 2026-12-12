
import { useEffect, useState, cloneElement, isValidElement } from "react";
import { Outlet } from "react-router-dom";
import { Search, Bell, Menu, ChevronDown, Building2 } from "lucide-react";

import axiosClient from "../../../../services/axios";
import CompanySidebar from "./CompanySidebar";

export default function CompanyLayout({ children }) {
  const [search, setSearch] = useState("");

  // Store the authenticated user's company information.
  const [company, setCompany] = useState(null);
  const [companyLoading, setCompanyLoading] = useState(true);
  const [companyError, setCompanyError] = useState("");

  // Load the company when the dashboard layout mounts.
  useEffect(() => {
    let isMounted = true;

    const fetchCompany = async () => {
      try {
        setCompanyLoading(true);

        // Retrieve companies belonging to the authenticated user.
        const response = await axiosClient.get("/v1/companies");

        const companies = response.data?.companies || [];

        if (isMounted) {
          // Each account owns only one company.
          setCompany(companies[0] || null);
        }
      } catch (error) {
        console.error("Failed to load company:", error);

        if (isMounted) {
          setCompanyError(error.message || "Failed to load company information.");
        }
      } finally {
        if (isMounted) {
          setCompanyLoading(false);
        }
      }
    };

    fetchCompany();

    // Prevent state updates if the layout unmounts.
    return () => {
      isMounted = false;
    };
  }, []);

  // Share company information with the current dashboard page.
  const pageContent = isValidElement(children)
    ? cloneElement(children, {
        company,
        companyId: company?.id,
        companyLoading,
        companyError,
      })
    : <Outlet context={{ company, companyLoading, companyError }} />;

  return (
    <div className="flex min-h-screen bg-[#F8F8FC] text-[#202033]">
      {/* Sidebar */}
      <CompanySidebar />

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-[76px] shrink-0 items-center justify-between border-b border-[#EAEAF2] bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          {/* Mobile Brand */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Building2 size={19} />
            </div>

            <span className="text-base font-bold text-[#202033]">
              NextStep
            </span>
          </div>

          {/* Search */}
          <div className="hidden w-full max-w-md lg:block">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search jobs, applicants..."
                className="h-10 w-full rounded-xl border border-[#EAEAF2] bg-[#FAFAFC] pl-10 pr-4 text-sm text-[#27272A] outline-none transition placeholder:text-[#A1A1AA] focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="ml-auto flex items-center gap-3 sm:gap-4">
            {/* Notifications */}
            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[#71717A] transition hover:bg-[#F4F4F8] hover:text-[#4F46E5]"
            >
              <Bell size={19} strokeWidth={1.8} />

              <span className="absolute right-[9px] top-[8px] h-2 w-2 rounded-full border-2 border-white bg-red-500" />
            </button>

            {/* Divider */}
            <div className="hidden h-8 w-px bg-[#EAEAF2] sm:block" />

            {/* Company Profile */}
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-[#F8F8FC] sm:pr-2"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                <Building2 size={18} />
              </div>

              <div className="hidden text-left sm:block">
                <p className="text-[13px] font-semibold text-[#27272A]">
                  {company?.name || "Company Admin"}
                </p>

                <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                  Company Account
                </p>
              </div>

              <ChevronDown
                size={15}
                className="hidden text-[#A1A1AA] sm:block"
              />
            </button>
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
