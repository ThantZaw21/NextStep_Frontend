import { X } from "lucide-react";

const navItems = [
  { id: "overview", label: "Overview" },
  { id: "profile", label: "Profile & resume" },
  { id: "offers", label: "Offers" },
  { id: "applications", label: "Applications" },
  { id: "matches", label: "Best matches" },
  { id: "saved", label: "Saved jobs" },
  { id: "browse", label: "Browse jobs" },
];

export default function DashboardSidebar({
  active,
  setActive,
  mobileOpen,
  setMobileOpen,
}) {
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
          <span className="text-sm font-medium text-[#18181B]">JOB SEEKER</span>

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
            JOB SEEKER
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
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
