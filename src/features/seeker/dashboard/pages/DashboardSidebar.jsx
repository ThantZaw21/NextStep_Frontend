import { useEffect, useState } from "react";
import { X } from "lucide-react";
import api from "../../../../services/axios";

const seekerNavItems = [
  { id: "overview", label: "Overview" },
  { id: "profile", label: "Profile & resume" },
  { id: "offers", label: "Offers" },
  { id: "applications", label: "Applications" },
  { id: "saved", label: "Saved jobs" },
  { id: "browse", label: "Browse jobs" },
];

const recruiterNavItems = [
  { id: "manage-jobs", label: "Manage job posts" },
  { id: "manage-applicants", label: "Manage applicants" },
];

export default function DashboardSidebar({
  active,
  setActive,
  mobileOpen,
  setMobileOpen,
  user,
}) {
  const [pendingOfferCount, setPendingOfferCount] = useState(0);

  useEffect(() => {
    let active = true;

    const loadPendingOffers = async () => {
      try {
        const response = await api.get("/v1/applications/my-applications");
        const payload = response?.data?.data ?? response?.data ?? response;
        const applications = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];
        const count = applications.filter((application) => {
          const status = String(
            application.status?.value ||
              application.status?.label ||
              application.status ||
              application.application_status ||
              "",
          )
            .toLowerCase()
            .replaceAll(" ", "_");

          return status === "offered";
        }).length;

        if (active) setPendingOfferCount(count);
      } catch (error) {
        console.error("Failed to retrieve pending offers:", error);
      }
    };

    loadPendingOffers();
    const intervalId = window.setInterval(loadPendingOffers, 15000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const isRecruiter = (user?.companies || []).some(
    (company) => company.role?.toLowerCase() === "recruiter",
  );

  const navItems = [
    ...seekerNavItems,
    ...(isRecruiter ? recruiterNavItems : []),
  ];
  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
    fixed top-0 left-0 z-50
    w-[278px] h-screen
    bg-white rounded-r-[28px]
    p-[10px]
    transition-transform duration-300

    ${mobileOpen ? "translate-x-0" : "-translate-x-full"}

    lg:sticky lg:top-[100px]
    lg:h-fit lg:min-h-[462px]
    lg:w-[278px] lg:shrink-0
    lg:rounded-[30px]
    lg:translate-x-0
  `}
      >
        {/* Mobile Header */}
        <div className="flex items-center justify-between px-3 pt-3 pb-2 lg:hidden">
          <span className="text-sm font-medium text-[#18181B]">
            {isRecruiter ? "RECRUITER & JOB SEEKER" : "JOB SEEKER"}
          </span>
          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-full p-2 hover:bg-[#F3F4F6]"
          >
            <X size={19} />
          </button>
        </div>

        {/* Sidebar Label */}
        <div className="px-3 pt-3 pb-2">
          <span className="text-[13px] font-medium tracking-wide text-[#52525B]">
            {isRecruiter ? "RECRUITER WORKSPACE" : "JOB SEEKER"}
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-[3px]">
          {navItems.map((item) => {
            const isActive = active === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActive(item.id);
                  setMobileOpen(false);
                }}
                className={`
                  w-full
                  flex items-center
                  rounded-[14px]
                  px-4 py-[13px]
                  text-left text-[15px]
                  font-medium
                  transition-colors duration-200

                  ${
                    isActive
                      ? "bg-[#181818] text-white"
                      : "bg-transparent text-[#3F3F46] hover:bg-[#F4F4F5]"
                  }
                `}
              >
                <span>{item.label}</span>
                {item.id === "offers" && pendingOfferCount > 0 && (
                  <span
                    aria-label={`${pendingOfferCount} offers awaiting your response`}
                    className={`ml-auto inline-flex min-w-5 h-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold ${
                      isActive
                        ? "bg-white text-[#181818]"
                        : "bg-[#EF4444] text-white"
                    }`}
                  >
                    {pendingOfferCount > 99 ? "99+" : pendingOfferCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
