
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Menu,
  X,
  ChevronDown,
  UserRound,
  LogOut,
  Bell,
  HelpCircle,
} from "lucide-react";

const mainLinks = [
  { label: "Home", href: "/home" },
  { label: "Jobs", href: "/jobs" },
  { label: "Internships", href: "/internships" },
  { label: "Companies", href: "/companies" },
  { label: "About Us", href: "/about" },
];

const dropdownTransition = {
  duration: 0.22,
  ease: [0.22, 1, 0.36, 1],
};

export default function Navbar() {
  const [visible, setVisible] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const lastScrollY = useRef(0);
  const profileRef = useRef(null);

  const location = useLocation();

  // Hide navbar on scroll down, show on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const previousY = lastScrollY.current;

      if (currentY < 60) {
        setVisible(true);
      } else if (currentY > previousY + 5) {
        setVisible(false);
      } else if (currentY < previousY - 5) {
        setVisible(true);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  // Close profile menu on outside click or Escape
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isActive = (href) => location.pathname === href;

  const navLinkClass = (href) =>
    `whitespace-nowrap text-[14px] transition-colors duration-200 ${
      isActive(href)
        ? "font-semibold text-[#2563EB]"
        : "font-medium text-[#71717A] hover:text-[#2563EB]"
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-out ${
        visible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="border-b border-[#E4E4E7]/80 bg-white/90 backdrop-blur-2xl">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="relative flex h-[78px] items-center justify-between gap-6">

            {/* LOGO */}
            <Link to="/home" className="flex shrink-0 items-center gap-2">
              <img
                src="/images/logo.png"
                alt="NextStep"
                className="h-9 w-9 object-contain"
              />

              <span className="text-[21px] font-bold tracking-[-0.7px] text-[#18181B]">
                NextStep<span className="text-[#2563EB]">.</span>
              </span>
            </Link>

            {/* DESKTOP NAVIGATION */}
            <nav
              className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 min-[1181px]:flex"
              aria-label="Main navigation"
            >
              {mainLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className={navLinkClass(link.href)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* RIGHT ACTIONS */}
            <div className="hidden shrink-0 items-center gap-1 min-[1181px]:flex">

              {/* NOTIFICATIONS */}
              <Link
                to="/notifications"
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#71717A] transition-all duration-200 hover:bg-[#EFF6FF] hover:text-[#2563EB]"
              >
                <Bell size={19} strokeWidth={1.7} />

                {/* Notification count */}
                <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                  3
                </span>
              </Link>

              {/* PROFILE DROPDOWN */}
              <div className="relative ml-2" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex items-center gap-2"
                  aria-expanded={profileOpen}
                  aria-haspopup="true"
                >
                  <img
                    src="/images/google.png"
                    alt="Profile"
                    className="h-8 w-8 rounded-full object-cover ring-1 ring-[#E4E4E7]"
                  />

                  <span className="whitespace-nowrap text-[13px] font-medium text-[#18181B]">
                    Thant Zaw
                  </span>

                  <ChevronDown
                    size={14}
                    strokeWidth={1.6}
                    className={`text-[#71717A] transition-transform duration-200 ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* ANIMATED PROFILE MENU */}
                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      key="profile-dropdown"
                      initial={{
                        opacity: 0,
                        y: -8,
                        scale: 0.96,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }}
                      exit={{
                        opacity: 0,
                        y: -6,
                        scale: 0.96,
                      }}
                      transition={dropdownTransition}
                      style={{ transformOrigin: "top right" }}
                      className="absolute right-0 top-full mt-3 w-[220px] overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white/95 p-2 shadow-xl shadow-[#18181B]/5 backdrop-blur-2xl"
                    >
                      <div className="px-3 pb-2 pt-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[1.2px] text-[#A1A1AA]">
                          Account
                        </p>
                      </div>

                      {/* MY PROFILE */}
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#52525B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                      >
                        <UserRound size={17} strokeWidth={1.7} />
                        My Profile
                      </Link>

                      {/* HELP CENTER */}
                      <Link
                        to="/help"
                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#52525B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                      >
                        <HelpCircle size={17} strokeWidth={1.7} />
                        Help Center
                      </Link>

                      {/* LOGOUT */}
                      <div className="mt-1 border-t border-[#E4E4E7] pt-1">
                        <button
                          type="button"
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-500 transition-colors hover:bg-red-50"
                        >
                          <LogOut size={17} strokeWidth={1.7} />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* MOBILE MENU BUTTON */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="ml-auto rounded-lg p-2 text-[#18181B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB] min-[1181px]:hidden"
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE NAVIGATION */}
      {mobileOpen && (
        <div className="border-b border-[#E4E4E7] bg-white/95 backdrop-blur-2xl min-[1181px]:hidden">
          <div className="mx-auto max-w-7xl px-6 py-5 sm:px-8">

            {/* MAIN LINKS */}
            <nav className="flex flex-col" aria-label="Mobile navigation">
              {mainLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className={`rounded-lg px-3 py-3 text-sm transition-colors ${
                    isActive(link.href)
                      ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                      : "font-medium text-[#52525B] hover:bg-[#F8FAFC] hover:text-[#2563EB]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="my-4 border-t border-[#E4E4E7]" />

            {/* MOBILE UTILITIES */}
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/notifications"
                className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm text-[#52525B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB]"
              >
                <Bell size={17} />
                Notifications

                <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
                  3
                </span>
              </Link>

              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm text-[#52525B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB]"
              >
                <UserRound size={17} />
                My Profile
              </Link>

              <Link
                to="/help"
                className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm text-[#52525B] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB]"
              >
                <HelpCircle size={17} />
                Help Center
              </Link>
            </div>

            <div className="mt-4 border-t border-[#E4E4E7] pt-4">
              <div className="flex items-center gap-3 py-3">
                <img
                  src="/images/google.png"
                  alt="Profile"
                  className="h-9 w-9 rounded-full object-cover ring-1 ring-[#E4E4E7]"
                />

                <div>
                  <p className="text-sm font-semibold text-[#18181B]">
                    Thant Zaw
                  </p>
                  <p className="text-xs text-[#71717A]">
                    Job Seeker
                  </p>
                </div>
              </div>

              {/* LOGOUT */}
              <button
                type="button"
                className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm text-red-500 transition-colors hover:bg-red-50"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
