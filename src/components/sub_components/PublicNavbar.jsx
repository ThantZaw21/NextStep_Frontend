import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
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

import {
  clearAuth,
  getPostLoginPath,
} from "../../services/api/authStorage";
import profileService from "../../services/api/ProfileService";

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
  const profilePhotoUserKey =
    user?.id ?? user?.email ?? (user ? "authenticated" : null);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [profilePhotoUser, setProfilePhotoUser] = useState(null);
  const [profilePhotoError, setProfilePhotoError] = useState(false);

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

  // Desktop navigation styles.
  const mainLinkClass = (href) =>
    `relative isolate rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors duration-300 ease-out ${
      isActiveLink(href)
        ? "text-[#1936B8]"
        : "text-zinc-600 hover:text-[#18181B]"
    }`;

  // Dropdown navigation styles.
  const dropdownLinkClass = (href) =>
    `relative isolate flex items-center justify-between overflow-hidden rounded-xl px-3.5 py-2.5 text-[13px] transition-colors duration-300 ease-out ${
      isActiveLink(href)
        ? "font-semibold text-[#1936B8]"
        : "text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
    }`;

  // Mobile navigation styles.
  const mobileLinkClass = (href) =>
    `relative isolate flex items-center justify-between overflow-hidden border-b border-zinc-100 px-3 py-3.5 text-sm transition-colors duration-300 ease-out ${
      isActiveLink(href)
        ? "font-semibold text-[#1936B8]"
        : "font-medium text-[#18181B] hover:text-[#1936B8]"
    }`;

  const mobileDropdownLinkClass = (href) =>
    `relative isolate flex items-center justify-between overflow-hidden rounded-xl px-3 py-2.5 text-sm transition-colors duration-300 ease-out ${
      isActiveLink(href)
        ? "font-semibold text-[#1936B8]"
        : "text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
    }`;

  const activeGlassClass =
    "pointer-events-none absolute inset-0 rounded-full border border-white/90 bg-gradient-to-br from-white/90 via-[#EEF3FF]/75 to-[#DCE6FF]/55 shadow-[0_3px_12px_rgba(25,54,184,0.12),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(25,54,184,0.06)] backdrop-blur-xl";
  const mobileActiveGlassClass =
    "pointer-events-none absolute inset-x-0 inset-y-1 rounded-xl border border-white/90 bg-gradient-to-br from-white/90 via-[#EEF3FF]/75 to-[#DCE6FF]/55 shadow-[0_3px_12px_rgba(25,54,184,0.10),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(25,54,184,0.06)] backdrop-blur-xl";
  const activeGlassTransition = {
    type: "spring",
    stiffness: 360,
    damping: 30,
    mass: 0.7,
  };

  // Load authenticated user.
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

  useEffect(() => {
    if (!profilePhotoUserKey) return;

    let active = true;
    let photoUrl = null;

    const loadProfilePhoto = async () => {
      try {
        const response = await profileService.getProfilePhoto();
        const imageBlob = response instanceof Blob ? response : response?.data;

        if (!(imageBlob instanceof Blob)) {
          throw new Error("The profile photo response is not a valid image.");
        }

        photoUrl = URL.createObjectURL(imageBlob);

        if (active) {
          setProfilePhoto(photoUrl);
          setProfilePhotoUser(profilePhotoUserKey);
          setProfilePhotoError(false);
        } else {
          URL.revokeObjectURL(photoUrl);
        }
      } catch (error) {
        if (error.status !== 404) {
          console.error("Failed to load navbar profile photo:", error);
        }

        if (active) {
          setProfilePhoto(null);
          setProfilePhotoUser(null);
          setProfilePhotoError(false);
        }
      }
    };

    loadProfilePhoto();

    return () => {
      active = false;
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [profilePhotoUserKey]);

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
    { label: "Global Jobs", href: "/global-jobs" },
    { label: "Find Internships", href: "/internships" },
    { label: "Companies", href: "/companies" },
  ];

  const moreLinks = [
    { label: "Contact Us", href: "/contact" },
    { label: "About Us", href: "/about" },
    { label: "How It Works", href: "/howitworks" },
  ];

  const isMoreActive = moreLinks.some((link) => isActiveLink(link.href));
  const dashboardPath =
    getPostLoginPath(user) === "/" ? "/dashboard" : getPostLoginPath(user);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 lg:px-8">
      {/* =====================================================
          MAIN NAVBAR
      ===================================================== */}

      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between rounded-full border border-zinc-200/80 bg-white/95 px-4 shadow-[0_6px_30px_rgba(24,24,27,0.055)] backdrop-blur-2xl transition-all duration-300 sm:px-6 lg:px-7">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2.5"
        >
          <img
            src="/images/logo1.png"
            alt="NextStep Logo"
            className="h-[34px] w-[34px] object-contain"
          />

          <span className="text-[21px] font-semibold tracking-[-0.06em] text-[#18181B]">
            NextStep
          </span>
        </Link>

        {/* =====================================================
            DESKTOP NAVIGATION
        ===================================================== */}

        <nav
          className="hidden items-center gap-0.5 lg:flex"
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
              {isActiveLink(link.href) && (
                <motion.span
                  layoutId="public-navbar-active-desktop"
                  transition={activeGlassTransition}
                  className={activeGlassClass}
                />
              )}
              <span className="relative z-10">{link.label}</span>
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
              className={`relative isolate flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors duration-300 ease-out ${
                moreOpen || isMoreActive
                  ? "text-[#1936B8]"
                  : "text-zinc-600 hover:text-[#18181B]"
              }`}
              aria-expanded={moreOpen}
            >
              {(moreOpen || isMoreActive) && (
                <motion.span
                  layoutId="public-navbar-active-desktop"
                  transition={activeGlassTransition}
                  className={activeGlassClass}
                />
              )}
              <span className="relative z-10">More</span>
              <ChevronDown
                size={14}
                className={`relative z-10 transition-transform duration-300 ease-out ${
                  moreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Content */}
            <div
              className={`absolute right-0 top-full z-50 w-[260px] pt-3 transition-all duration-200 ${
                moreOpen
                  ? "visible translate-y-0 opacity-100"
                  : "invisible -translate-y-2 opacity-0"
              }`}
            >
              <div className="rounded-[20px] border border-zinc-100 bg-white p-2 shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
                {moreLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={closeMenu}
                    aria-current={isActiveLink(link.href) ? "page" : undefined}
                    className={dropdownLinkClass(link.href)}
                  >
                    {isActiveLink(link.href) && (
                      <motion.span
                        layoutId="public-navbar-active-desktop"
                        transition={activeGlassTransition}
                        className="pointer-events-none absolute inset-0 rounded-xl border border-white/90 bg-gradient-to-br from-white/90 via-[#EEF3FF]/75 to-[#DCE6FF]/55 shadow-[0_3px_12px_rgba(25,54,184,0.10),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                    <ArrowUpRight className="relative z-10" size={14} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>

        {/* =====================================================
            DESKTOP ACTIONS
        ===================================================== */}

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
                className="group flex items-center gap-2 rounded-full border border-zinc-200 bg-white p-1 pr-2.5 transition-all duration-200 hover:border-[#1936B8]/30 hover:bg-[#1936B8]/[0.03]"
                aria-expanded={profileOpen}
              >
                <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#1936B8]/[0.07] text-[#1936B8]">
                  {profilePhoto &&
                  profilePhotoUser === profilePhotoUserKey &&
                  !profilePhotoError ? (
                    <img
                      src={profilePhoto}
                      alt=""
                      className="h-full w-full object-cover"
                      onError={() => setProfilePhotoError(true)}
                    />
                  ) : (
                    <UserRound size={18} />
                  )}
                </span>

                <span className="hidden max-w-[135px] truncate text-[13px] font-medium text-zinc-700 sm:block">
                  {user.name || user.email}
                </span>

                <ChevronDown
                  size={14}
                  className={`text-zinc-400 transition-transform duration-200 ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-60 overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-2 shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
                  <div className="px-3 pb-3 pt-2">
                    <p className="text-sm font-semibold text-[#18181B]">
                      {user.name}
                    </p>

                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    to={dashboardPath}
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-zinc-600 transition hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
                  >
                    <BriefcaseBusiness size={16} />
                    Dashboard
                  </Link>

                  <div className="mt-1 border-t border-zinc-100 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-red-500 transition hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="ml-1 flex h-[42px] items-center justify-center rounded-full bg-[#18181B] px-5 text-[13px] font-semibold text-white transition-all duration-200 hover:bg-[#142B91]"
            >
              Get Started
            </Link>
          )}
        </div>

        {/* =====================================================
            MOBILE TOGGLE
        ===================================================== */}

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F8FAFC] text-[#18181B] transition hover:bg-[#1936B8]/[0.06] hover:text-[#1936B8] lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {/* =====================================================
          MOBILE NAVIGATION PANEL
      ===================================================== */}

      {mobileOpen && (
        <div className="mx-auto mt-3 max-h-[calc(100dvh-105px)] max-w-7xl overflow-y-auto rounded-[22px] border border-zinc-100 bg-white p-4 shadow-[0_20px_60px_rgba(0,0,0,0.12)] lg:hidden">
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
                {isActiveLink(link.href) && (
                  <motion.span
                    layoutId="public-navbar-active-mobile"
                    transition={activeGlassTransition}
                    className={mobileActiveGlassClass}
                  />
                )}
                <span className="relative z-10">{link.label}</span>

                <span className="relative z-10 flex items-center gap-2">
                  <ArrowUpRight size={15} className="text-zinc-400" />
                </span>
              </Link>
            ))}
          </div>

          {/* More Accordion */}
          <div className="border-b border-zinc-100">
            <button
              type="button"
              onClick={() => setMobileMoreOpen((prev) => !prev)}
              className={`relative isolate flex w-full items-center justify-between rounded-xl px-3 py-3.5 text-sm font-medium transition-colors duration-300 ease-out ${
                isMoreActive || mobileMoreOpen
                  ? "text-[#1936B8]"
                  : "text-[#18181B]"
              }`}
              aria-expanded={mobileMoreOpen}
            >
              {(isMoreActive || mobileMoreOpen) && (
                <motion.span
                  layoutId="public-navbar-active-mobile"
                  transition={activeGlassTransition}
                  className="pointer-events-none absolute inset-0 rounded-xl border border-white/90 bg-gradient-to-br from-white/90 via-[#EEF3FF]/75 to-[#DCE6FF]/55 shadow-[0_3px_12px_rgba(25,54,184,0.10),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl"
                />
              )}
              <span className="relative z-10">More</span>
              <ChevronDown
                size={17}
                className={`relative z-10 transition-transform duration-300 ease-out ${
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
                    {isActiveLink(link.href) && (
                      <motion.span
                        layoutId="public-navbar-active-mobile"
                        transition={activeGlassTransition}
                        className={mobileActiveGlassClass}
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                    <ArrowUpRight
                      className="relative z-10"
                      size={14}
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Mobile User Actions */}
          <div className="mt-4 space-y-2">
            {user ? (
              <>
                <div className="mb-3 flex items-center gap-3 rounded-xl bg-[#FAFAFA] p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1936B8]/[0.07] text-[#1936B8]">
                    {profilePhoto &&
                    profilePhotoUser === profilePhotoUserKey &&
                    !profilePhotoError ? (
                      <img
                        src={profilePhoto}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={() => setProfilePhotoError(true)}
                      />
                    ) : (
                      <UserRound size={18} />
                    )}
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
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition ${
                    isActiveLink("/profile")
                      ? "bg-[#1936B8]/[0.06] font-semibold text-[#1936B8]"
                      : "text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
                  }`}
                >
                  <UserRound size={16} />
                  My Profile
                </Link>

                <Link
                  to={dashboardPath}
                  onClick={closeMenu}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition ${
                    isActiveLink("/dashboard")
                      ? "bg-[#1936B8]/[0.06] font-semibold text-[#1936B8]"
                      : "text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
                  }`}
                >
                  <BriefcaseBusiness size={16} />
                  Dashboard
                </Link>

                <Link
                  to="/messages"
                  onClick={closeMenu}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition ${
                    isActiveLink("/messages")
                      ? "bg-[#1936B8]/[0.06] font-semibold text-[#1936B8]"
                      : "text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
                  }`}
                >
                  <MessageSquare size={16} />
                  Messages
                </Link>

                <NotificationBell />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-red-500 transition hover:bg-red-50"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex h-11 w-full items-center justify-center rounded-full bg-[#1936B8] text-sm font-semibold text-white transition hover:bg-[#142B91]"
              >
                Sign In
              </Link>
            )}

            <Link
              to="/about"
              onClick={closeMenu}
              className={`flex items-center justify-center gap-2 rounded-full border py-2.5 text-[13px] font-medium transition ${
                isActiveLink("/about")
                  ? "border-[#1936B8]/20 bg-[#1936B8]/[0.05] text-[#1936B8]"
                  : "border-zinc-200 text-zinc-600 hover:bg-[#1936B8]/[0.05] hover:text-[#1936B8]"
              }`}
            >
              <CircleHelp size={16} />
              Help & Support
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
