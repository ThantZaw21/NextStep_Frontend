import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ArrowUpRight,
  ChevronDown,
  UserRound,
  LogOut,
  BriefcaseBusiness,
  GraduationCap,
  Building2,
  Laptop,
  MapPin,
  TrendingUp,
} from "lucide-react";
import api from "../services/api";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "About Us", href: "/about" },
];

const opportunityLinks = [
  {
    label: "Find Jobs",
    description: "Browse full-time roles",
    href: "/jobs",
    icon: BriefcaseBusiness,
  },
  {
    label: "Find Internships",
    description: "Gain hands-on experience",
    href: "/internships",
    icon: GraduationCap,
  },
  {
    label: "Companies",
    description: "Discover hiring teams",
    href: "/companies",
    icon: Building2,
  },
];

const opportunityTypeLinks = [
  {
    label: "Remote roles",
    description: "Work from anywhere",
    href: "/jobs?workplace=remote",
    icon: Laptop,
  },
  {
    label: "On-site roles",
    description: "Roles near you",
    href: "/jobs?workplace=onsite",
    icon: MapPin,
  },
  {
    label: "Early career",
    description: "Start your career",
    href: "/jobs?experience=entry",
    icon: TrendingUp,
  },
];

export default function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [opportunitiesOpen, setOpportunitiesOpen] = useState(false);
  const [mobileOpportunityOpen, setMobileOpportunityOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState(null);

  const opportunitiesRef = useRef(null);
  const profileRef = useRef(null);
  const location = useLocation();
  const isLandingPage = location.pathname === "/";

  const closeMenu = useCallback(() => {
    setMobileOpen(false);
    setMobileOpportunityOpen(false);
    setOpportunitiesOpen(false);
    setProfileOpen(false);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let active = true;

    api.get("/user")
      .then(({ data }) => {
        if (active) setUser(data);
      })
      .catch(() => {
        if (active) setUser(null);
      });

    return () => {
      active = false;
    };
  }, [location.key]);

  useEffect(() => {
    closeMenu();
  }, [location.pathname, location.search, closeMenu]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        opportunitiesRef.current &&
        !opportunitiesRef.current.contains(event.target)
      ) {
        setOpportunitiesOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        isLandingPage
          ? scrolled || mobileOpen
            ? "bg-black/45 shadow-[0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl"
            : "bg-transparent"
          : "border-b border-[#E4E4E7] bg-white/95 shadow-sm backdrop-blur-xl"
      }`}
    >
      <div className="mx-auto grid h-[84px] max-w-[1440px] grid-cols-[1fr_auto] items-center px-7 sm:px-12 md:grid-cols-[1fr_auto_1fr] lg:px-20">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className={`font-serif text-[26px] italic tracking-[-0.03em] ${isLandingPage ? "text-white" : "text-[#18181B]"}`}
        >
          NextStep
          <span className={`not-italic ${isLandingPage ? "text-white/70" : "text-[#2563EB]"}`}>.</span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className={`hidden items-center gap-1 rounded-full p-1.5 backdrop-blur-md md:flex ${isLandingPage ? "border border-white/25 bg-white/10" : "border border-[#E4E4E7] bg-[#F8FAFC]"}`}
          aria-label="Main navigation"
        >
          {/* Home */}
          <Link
            to="/"
            className={`rounded-full px-5 py-2 text-[12.5px] font-medium tracking-wide transition-all duration-300 hover:bg-white hover:text-[#18181B] ${isLandingPage ? "text-white/85" : "text-[#52525B]"}`}
          >
            Home
          </Link>

          {/* Opportunities Mega Menu */}
          <div
            ref={opportunitiesRef}
            className="relative"
            onMouseEnter={() => setOpportunitiesOpen(true)}
            onMouseLeave={(event) => {
              if (!event.currentTarget.contains(document.activeElement)) {
                setOpportunitiesOpen(false);
              }
            }}
            onFocusCapture={() => setOpportunitiesOpen(true)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setOpportunitiesOpen(false);
              }
            }}
          >
            <button
              type="button"
              onClick={() => setOpportunitiesOpen(true)}
              className={`flex items-center gap-2 rounded-full px-5 py-2 text-[12.5px] font-medium tracking-wide transition-all duration-300 ${
                opportunitiesOpen
                  ? isLandingPage
                    ? "bg-white text-[#18181B]"
                    : "bg-[#18181B] text-white"
                  : isLandingPage
                    ? "text-white/85 hover:bg-white hover:text-[#18181B]"
                    : "text-[#52525B] hover:bg-white hover:text-[#18181B]"
              }`}
              aria-expanded={opportunitiesOpen}
              aria-haspopup="true"
              aria-controls="opportunities-mega-menu"
            >
              Opportunities
              <ChevronDown
                size={14}
                className={`transition-transform duration-300 ${
                  opportunitiesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Mega Panel */}
            <div
              id="opportunities-mega-menu"
              className={`absolute left-1/2 top-full z-50 w-[calc(100vw-3rem)] max-w-[760px] -translate-x-1/2 pt-6 transition-all duration-300 ${
                opportunitiesOpen
                  ? "visible translate-y-0 opacity-100"
                  : "invisible -translate-y-2 opacity-0"
              }`}
            >
              <div className="overflow-hidden rounded-[28px] border border-white/15 bg-[#0B0B0D] shadow-[0_24px_80px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
                <div className="grid gap-2 p-3 md:grid-cols-[0.9fr_1.1fr]">
                  {/* Featured */}
                  <div className="relative overflow-hidden rounded-[20px] border border-white/10 bg-white/[0.04] p-5">
                    <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-white/5 blur-2xl" />

                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                      Your next move
                    </span>

                    <h3 className="mt-3 max-w-[230px] font-serif text-2xl leading-tight text-white">
                      Opportunities built around your future.
                    </h3>

                    <p className="mt-3 max-w-[250px] text-[12.5px] leading-5 text-white/55">
                      Explore jobs, internships, and companies in one place.
                    </p>

                    <Link
                      to="/jobs"
                      onClick={closeMenu}
                      className="mt-5 inline-flex items-center gap-2 text-[12.5px] font-semibold text-white transition-colors hover:text-white/70"
                    >
                      View all opportunities
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>

                  {/* Explore */}
                  <div className="content-start px-3 py-4">
                    <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
                      Explore
                    </p>

                    <div className="grid gap-1">
                      {opportunityLinks.map((link) => {
                        const Icon = link.icon;

                        return (
                          <Link
                            key={link.label}
                            to={link.href}
                            onClick={closeMenu}
                            className="group/item flex items-start gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-white/10"
                          >
                            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/60 transition-colors group-hover/item:border-white/25 group-hover/item:text-white">
                              <Icon size={16} strokeWidth={1.7} />
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="flex items-center justify-between gap-2">
                                <span className="text-[13px] font-medium text-white/85">
                                  {link.label}
                                </span>
                                <ArrowUpRight
                                  size={13}
                                  className="text-white/30 transition-all group-hover/item:-translate-y-0.5 group-hover/item:translate-x-0.5 group-hover/item:text-white"
                                />
                              </span>
                              <span className="mt-0.5 block text-[11.5px] text-white/40">
                                {link.description}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Other navigation links */}
          {navLinks.slice(1).map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className={`rounded-full px-5 py-2 text-[12.5px] font-medium tracking-wide transition-all duration-300 hover:bg-white hover:text-[#18181B] ${isLandingPage ? "text-white/85" : "text-[#52525B]"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center justify-end gap-6 md:flex">
          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                className={`flex items-center gap-2 rounded-full border py-1.5 pl-2 pr-3 backdrop-blur-md transition-colors ${isLandingPage ? "border-white/25 bg-white/10 text-white hover:bg-white/20" : "border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#F8FAFC]"}`}
                aria-expanded={profileOpen}
                aria-haspopup="true"
              >
                <img
                  src="/images/google.png"
                  alt=""
                  className="h-8 w-8 rounded-full object-cover"
                />
                <span className="max-w-28 truncate text-[12.5px] font-medium">
                  {user.name}
                </span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${profileOpen ? "rotate-180" : ""}`}
                />
              </button>
              {profileOpen && (
                <div className={`absolute right-0 top-full z-50 mt-3 w-56 overflow-hidden rounded-2xl p-2 shadow-xl ${isLandingPage ? "border border-white/15 bg-[#0B0B0D] text-white" : "border border-[#E4E4E7] bg-white text-[#18181B]"}`}>
                  <div className="px-3 pb-2 pt-2">
                    <p className={`text-[10px] font-semibold uppercase tracking-[1.2px] ${isLandingPage ? "text-white/45" : "text-[#A1A1AA]"}`}>
                      Account
                    </p>
                    <p className={`mt-1 truncate text-xs ${isLandingPage ? "text-white/65" : "text-[#71717A]"}`}>{user.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${isLandingPage ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-[#52525B] hover:bg-[#EFF6FF] hover:text-[#2563EB]"}`}
                  >
                    <UserRound size={17} strokeWidth={1.7} />
                    Profile
                  </Link>
                  <div className={`mt-1 border-t pt-1 ${isLandingPage ? "border-white/10" : "border-[#E4E4E7]"}`}>
                    <button
                      type="button"
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${isLandingPage ? "text-red-300 hover:bg-white/10" : "text-red-500 hover:bg-red-50"}`}
                    >
                      <LogOut size={17} strokeWidth={1.7} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className={`group flex items-center rounded-full py-1 pl-6 pr-1 text-[12.5px] font-semibold tracking-wide transition-all duration-300 ${isLandingPage ? "bg-white text-[#18181B] hover:bg-white/90" : "bg-[#18181B] text-white hover:bg-[#2563EB]"}`}
            >
              Sign In
              <span className={`ml-3 flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${isLandingPage ? "bg-[#18181B] text-white" : "bg-white text-[#18181B]"}`}>
                <ArrowUpRight
                  size={15}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
              className={`flex h-11 w-11 items-center justify-center justify-self-end rounded-full border backdrop-blur-md transition-colors md:hidden ${isLandingPage ? "border-white/30 bg-white/10 text-white hover:bg-white hover:text-[#18181B]" : "border-[#E4E4E7] bg-white text-[#18181B] hover:bg-[#F8FAFC]"}`}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div
        className={`overflow-hidden transition-all duration-500 md:hidden ${
          mobileOpen ? "max-h-[760px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav className={`border-t px-7 pb-7 pt-3 sm:px-12 ${isLandingPage ? "border-white/15 bg-[#0B0B0D]/95" : "border-[#E4E4E7] bg-white/95"}`}>
          {/* Home */}
          <Link
            to="/"
            onClick={closeMenu}
            className={`flex items-center justify-between border-b py-4 font-serif text-2xl font-light ${isLandingPage ? "border-white/10 text-white" : "border-[#E4E4E7] text-[#18181B]"}`}
          >
            Home
            <ArrowUpRight size={18} className={isLandingPage ? "text-white/60" : "text-[#A1A1AA]"} />
          </Link>

          {/* Mobile Opportunities Dropdown */}
          <div className={`border-b ${isLandingPage ? "border-white/10" : "border-[#E4E4E7]"}`}>
            <button
              type="button"
              onClick={() => setMobileOpportunityOpen((prev) => !prev)}
              className={`flex w-full items-center justify-between py-4 font-serif text-2xl font-light ${isLandingPage ? "text-white" : "text-[#18181B]"}`}
              aria-expanded={mobileOpportunityOpen}
            >
              Opportunities
              <ChevronDown
                size={20}
                className={`${isLandingPage ? "text-white/60" : "text-[#A1A1AA]"} transition-transform duration-300 ${
                  mobileOpportunityOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <div
              className={`overflow-hidden transition-all duration-300 ${
                mobileOpportunityOpen
                  ? "max-h-[430px] pb-3 opacity-100"
                  : "max-h-0 opacity-0"
              }`}
            >
              {opportunityLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={closeMenu}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm transition-colors ${isLandingPage ? "text-white/75 hover:bg-white/10 hover:text-white" : "text-[#52525B] hover:bg-[#F8FAFC] hover:text-[#2563EB]"}`}
                >
                  {link.label}
                  <ArrowUpRight size={16} className={isLandingPage ? "text-white/50" : "text-[#A1A1AA]"} />
                </Link>
              ))}
            </div>
          </div>

          {/* Explore and About Us */}
          {navLinks.slice(1).map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={closeMenu}
              className={`flex items-center justify-between border-b py-4 font-serif text-2xl font-light ${isLandingPage ? "border-white/10 text-white" : "border-[#E4E4E7] text-[#18181B]"}`}
            >
              {link.label}
              <ArrowUpRight size={18} className={isLandingPage ? "text-white/60" : "text-[#A1A1AA]"} />
            </Link>
          ))}

          {/* Mobile Actions */}
          {user ? (
            <div className={`mt-6 rounded-xl border p-2 ${isLandingPage ? "border-white/20 text-white" : "border-[#E4E4E7] text-[#18181B]"}`}>
              <div className="flex items-center gap-3 px-2 py-2">
                <img src="/images/google.png" alt="" className="h-9 w-9 rounded-full object-cover" />
                <span className="truncate text-sm font-medium">{user.name}</span>
              </div>
              <Link
                to="/profile"
                onClick={closeMenu}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${isLandingPage ? "text-white/80 hover:bg-white/10 hover:text-white" : "text-[#52525B] hover:bg-[#EFF6FF] hover:text-[#2563EB]"}`}
              >
                <UserRound size={17} strokeWidth={1.7} />
                Profile
              </Link>
              <button
                type="button"
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${isLandingPage ? "text-red-300 hover:bg-white/10" : "text-red-500 hover:bg-red-50"}`}
              >
                <LogOut size={17} strokeWidth={1.7} />
                Logout
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Link
                to="/login"
                onClick={closeMenu}
                className={`flex items-center justify-center rounded-full border px-4 py-3.5 text-sm font-medium transition-colors hover:bg-white hover:text-[#18181B] ${isLandingPage ? "border-white/40 text-white" : "border-[#18181B] text-[#18181B]"}`}
              >
                Log in
              </Link>

              <Link
                to="/register"
                onClick={closeMenu}
                className="flex items-center justify-center gap-2 rounded-full bg-white px-4 py-3.5 text-sm font-semibold text-[#18181B]"
              >
                Get Started
                <ArrowUpRight size={15} />
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
