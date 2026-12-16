import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ArrowUpRight,
  ChevronDown,
  UserRound,
  LogOut,
  BriefcaseBusiness,
  MessageSquare,
  CircleHelp,
} from "lucide-react";
import { getAuthenticatedUser, logout } from "../../services/api/authApi";
import { clearAuth } from "../../services/api/authStorage";
import NotificationBell from "../../features/seeker/dashboard/components/notifications/NotificationBell";

function normalizeUser(user) {
  if (!user) return null;

  const name =
    user.name ||
    [user.first_name, user.middle_name, user.last_name]
      .filter(Boolean)
      .join(" ");

  return { ...user, name: name || user.email };
}

export default function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(() => {
    try {
      return normalizeUser(
        JSON.parse(localStorage.getItem("auth_user") || "null"),
      );
    } catch {
      return null;
    }
  });

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const moreRef = useRef(null);
  const profileRef = useRef(null);

  // Check whether a navigation link matches the current route.
  const isActiveLink = (href) => {
    if (href === "/") return location.pathname === "/";

    return (
      location.pathname === href || location.pathname.startsWith(`${href}/`)
    );
  };

  const mainLinkClass = (href) =>
    `relative rounded-full px-5 py-3 text-sm font-medium transition-all duration-200 ${
      isActiveLink(href)
        ? "bg-[#1936B8]/[0.06] text-[#1936B8] shadow-[inset_0_0_0_1px_rgba(25,54,184,0.12)]"
        : "text-zinc-600 hover:bg-[#F4F4F5] hover:text-[#18181B]"
    }`;

  const dropdownLinkClass = (href) =>
    `flex items-center justify-between rounded-xl px-4 py-3 text-sm transition ${
      isActiveLink(href)
        ? "bg-[#1936B8]/[0.06] font-semibold text-[#1936B8]"
        : "text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
    }`;

  const mobileLinkClass = (href) =>
    `flex items-center justify-between border-b border-zinc-100 py-4 text-sm transition ${
      isActiveLink(href)
        ? "font-semibold text-[#1936B8]"
        : "font-medium text-[#18181B] hover:text-[#1936B8]"
    }`;

  const mobileDropdownLinkClass = (href) =>
    `flex items-center justify-between rounded-xl px-3 py-3 text-sm transition ${
      isActiveLink(href)
        ? "bg-[#1936B8]/[0.06] font-semibold text-[#1936B8]"
        : "text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
    }`;

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      const token = localStorage.getItem("auth_token");

      if (!token) {
        if (active) setUser(null);
        return;
      }

      try {
        const result = await getAuthenticatedUser();

        if (!active) return;

        const currentUser = normalizeUser(result.user);

        setUser(currentUser);
        localStorage.setItem("auth_user", JSON.stringify(currentUser));
      } catch (error) {
        if (!active) return;

        if (error.status === 401) {
          clearAuth();
          setUser(null);
        }
      }
    };

    const handleAuthChanged = (event) => {
      const currentUser = normalizeUser(event.detail);

      setUser(currentUser);

      if (currentUser) loadUser();
    };

    window.addEventListener("auth-changed", handleAuthChanged);
    loadUser();

    return () => {
      active = false;
      window.removeEventListener("auth-changed", handleAuthChanged);
    };
  }, []);

  // Close all menus.
  const closeMenu = useCallback(() => {
    setMobileOpen(false);
    setMoreOpen(false);
    setMobileMoreOpen(false);
    setProfileOpen(false);
    setIsProfileOpen(false);
  }, []);

  // Close menus when route changes.
  useEffect(() => {
    closeMenu();
  }, [location.pathname, location.search, closeMenu]);

  // Close dropdowns when clicking outside or pressing Escape.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (moreRef.current && !moreRef.current.contains(event.target)) {
        setMoreOpen(false);
      }

      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
        setIsProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [closeMenu]);

  // Logout.
  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // Clear the local session even when the API is unavailable.
    } finally {
      clearAuth();
      setUser(null);
      closeMenu();
      navigate("/", { replace: true });
    }
  };

  const mainLinks = [
    { label: "Find Jobs", href: "/jobs" },
    { label: "Find Internships", href: "/internships" },
    { label: "Companies", href: "/companies" },
  ];

  const moreLinks = [
    { label: "Contact Us", href: "/contact" },
    { label: "About Us", href: "/about" },
    { label: "How It Works", href: "/howitworks" },
  ];

  const isMoreActive = moreLinks.some((link) => isActiveLink(link.href));

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8">
      {/* Main Navbar */}
      <div className="relative mx-auto flex h-[76px] max-w-7xl items-center justify-between rounded-[28px] border border-white bg-white px-5 shadow-[0_8px_35px_rgba(24,24,27,0.04)] sm:px-7 lg:px-8">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2.5"
        >
          <img
            src="/images/logo1.png"
            alt="NextStep Logo"
            className="h-10 w-10 object-contain"
          />

          <span className="text-[23px] font-semibold tracking-[-0.06em] text-[#18181B]">
            NextStep
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Main navigation"
        >
          {mainLinks.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={closeMenu}
              aria-current={isActiveLink(link.href) ? "page" : undefined}
              className={mainLinkClass(link.href)}
            >
              {link.label}

              {isActiveLink(link.href) && (
                <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#1936B8]" />
              )}
            </Link>
          ))}

          {/* More Dropdown */}
          <div
            ref={moreRef}
            className="relative"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={(event) => {
              if (!event.currentTarget.contains(document.activeElement)) {
                setMoreOpen(false);
              }
            }}
            onFocusCapture={() => setMoreOpen(true)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setMoreOpen(false);
              }
            }}
          >
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              className={`flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition ${
                moreOpen || isMoreActive
                  ? "bg-[#1936B8]/[0.06] text-[#1936B8]"
                  : "text-zinc-600 hover:bg-[#F4F4F5] hover:text-[#18181B]"
              }`}
              aria-expanded={moreOpen}
            >
              More
              <ChevronDown
                size={14}
                className={`transition-transform ${
                  moreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Content */}
            <div
              className={`absolute right-0 top-full z-50 w-[280px] pt-3 transition-all duration-200 ${
                moreOpen
                  ? "visible translate-y-0 opacity-100"
                  : "invisible -translate-y-2 opacity-0"
              }`}
            >
              <div className="rounded-[24px] border border-zinc-100 bg-white p-2 shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
                {moreLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={closeMenu}
                    aria-current={isActiveLink(link.href) ? "page" : undefined}
                    className={dropdownLinkClass(link.href)}
                  >
                    {link.label}
                    <ArrowUpRight size={15} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {user && <NotificationBell />}

          {user ? (
            <div ref={profileRef} className="relative ml-1">
              <button
                type="button"
                onClick={() => {
                  const nextOpen = !profileOpen;
                  setProfileOpen(nextOpen);
                  setIsProfileOpen(nextOpen);
                }}
                className="group flex items-center gap-2 rounded-full border border-zinc-200 bg-white p-1.5 pr-3 transition-all duration-200 hover:border-[#1936B8]/30 hover:bg-[#1936B8]/[0.03]"
                aria-expanded={profileOpen}
              >
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#1936B8]/[0.07] text-[#1936B8]">
                  <UserRound size={20} />
                </span>

                <span className="hidden max-w-[150px] truncate text-sm font-medium text-zinc-700 sm:block">
                  {user.name || user.email}
                </span>

                <ChevronDown
                  size={16}
                  className={`text-zinc-400 transition-transform duration-200 ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-60 overflow-hidden rounded-[24px] border border-zinc-100 bg-white p-2 shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
                  <div className="px-3 pb-3 pt-2">
                    <p className="text-sm font-semibold text-[#18181B]">
                      {user.name}
                    </p>

                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    to="/dashboard"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-zinc-600 transition hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
                  >
                    <BriefcaseBusiness size={17} />
                    Dashboard
                  </Link>

                  <div className="mt-1 border-t border-zinc-100 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-500 transition hover:bg-red-50"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="ml-2 flex h-[48px] items-center justify-center rounded-full bg-[#18181B] px-6 text-sm font-semibold text-white transition hover:bg-[#142B91]"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F8FAFC] text-[#18181B] transition hover:bg-[#1936B8]/[0.06] hover:text-[#1936B8] lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <div className="mx-auto mt-3 max-h-[calc(100dvh-120px)] max-w-7xl overflow-y-auto rounded-[24px] border border-zinc-100 bg-white p-5 shadow-[0_20px_60px_rgba(0,0,0,0.12)] lg:hidden">
          {/* Main Links */}
          <div>
            {mainLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={closeMenu}
                aria-current={isActiveLink(link.href) ? "page" : undefined}
                className={mobileLinkClass(link.href)}
              >
                {link.label}

                <span className="flex items-center gap-2">
                  {isActiveLink(link.href) && (
                    <span className="h-2 w-2 rounded-full bg-[#1936B8]" />
                  )}
                  <ArrowUpRight size={16} className="text-zinc-400" />
                </span>
              </Link>
            ))}
          </div>

          {/* More Accordion */}
          <div className="border-b border-zinc-100">
            <button
              type="button"
              onClick={() => setMobileMoreOpen((prev) => !prev)}
              className={`flex w-full items-center justify-between py-4 text-sm font-medium transition ${
                isMoreActive ? "text-[#1936B8]" : "text-[#18181B]"
              }`}
              aria-expanded={mobileMoreOpen}
            >
              More
              <ChevronDown
                size={18}
                className={`transition-transform ${
                  mobileMoreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {mobileMoreOpen && (
              <div className="pb-3">
                {moreLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={closeMenu}
                    aria-current={isActiveLink(link.href) ? "page" : undefined}
                    className={mobileDropdownLinkClass(link.href)}
                  >
                    {link.label}
                    <ArrowUpRight size={15} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Mobile User Actions */}
          <div className="mt-4 space-y-2">
            {user ? (
              <>
                <div className="mb-3 flex items-center gap-3 rounded-2xl bg-[#FAFAFA] p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1936B8]/[0.07] text-[#1936B8]">
                    <UserRound size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#18181B]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    isActiveLink("/profile")
                      ? "bg-[#1936B8]/[0.06] font-semibold text-[#1936B8]"
                      : "text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
                  }`}
                >
                  <UserRound size={17} />
                  My Profile
                </Link>

                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    isActiveLink("/dashboard")
                      ? "bg-[#1936B8]/[0.06] font-semibold text-[#1936B8]"
                      : "text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
                  }`}
                >
                  <BriefcaseBusiness size={17} />
                  Dashboard
                </Link>

                <Link
                  to="/messages"
                  onClick={closeMenu}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    isActiveLink("/messages")
                      ? "bg-[#1936B8]/[0.06] font-semibold text-[#1936B8]"
                      : "text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
                  }`}
                >
                  <MessageSquare size={17} />
                  Messages
                </Link>

                {user && <NotificationBell />}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-500 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex h-12 w-full items-center justify-center rounded-full bg-[#1936B8] text-sm font-semibold text-white transition hover:bg-[#142B91]"
              >
                Sign In
              </Link>
            )}

            <Link
              to="/about"
              onClick={closeMenu}
              className={`flex items-center justify-center gap-2 rounded-full border py-3 text-sm font-medium transition ${
                isActiveLink("/about")
                  ? "border-[#1936B8]/20 bg-[#1936B8]/[0.05] text-[#1936B8]"
                  : "border-zinc-200 text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
              }`}
            >
              <CircleHelp size={17} />
              Help & Support
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
