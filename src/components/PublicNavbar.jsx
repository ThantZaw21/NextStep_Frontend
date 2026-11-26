import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ArrowUpRight,
  ChevronDown,
  BriefcaseBusiness,
  GraduationCap,
  Building2,
  Laptop,
  MapPin,
  TrendingUp,
} from "lucide-react";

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

  const opportunitiesRef = useRef(null);
  const location = useLocation();

  const closeMenu = useCallback(() => {
    setMobileOpen(false);
    setMobileOpportunityOpen(false);
    setOpportunitiesOpen(false);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
        scrolled || mobileOpen || opportunitiesOpen
          ? "bg-black/35 shadow-[0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto grid h-[84px] max-w-[1440px] grid-cols-[1fr_auto] items-center px-7 sm:px-12 md:grid-cols-[1fr_auto_1fr] lg:px-20">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="font-serif text-[26px] italic tracking-[-0.03em] text-white"
        >
          NextStep
          <span className="not-italic text-white/70">.</span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-1 rounded-full border border-white/25 bg-white/10 p-1.5 backdrop-blur-md md:flex"
          aria-label="Main navigation"
        >
          {/* Home */}
          <Link
            to="/"
            className="rounded-full px-5 py-2 text-[12.5px] font-medium tracking-wide text-white/85 transition-all duration-300 hover:bg-white hover:text-[#18181B]"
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
                  ? "bg-white text-[#18181B]"
                  : "text-white/85 hover:bg-white hover:text-[#18181B]"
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
              className={`absolute left-1/2 top-full z-50 w-[calc(100vw-3rem)] max-w-[1080px] -translate-x-1/2 pt-3 transition-all duration-300 ${
                opportunitiesOpen
                  ? "visible translate-y-0 opacity-100"
                  : "invisible -translate-y-2 opacity-0"
              }`}
            >
              <div className="overflow-hidden rounded-[28px] border border-white/15 bg-[#0B0B0D]/90 shadow-[0_24px_80px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
                <div className="grid gap-2 p-3 md:grid-cols-[0.95fr_1fr_1fr]">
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

                  {/* Browse by type */}
                  <div className="content-start border-white/10 px-3 py-4 md:border-l md:pl-6">
                    <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
                      Browse by type
                    </p>

                    <div className="grid gap-1">
                      {opportunityTypeLinks.map((link) => {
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

                {/* Panel Footer */}
                <div className="flex items-center justify-between gap-4 border-t border-white/10 px-6 py-4">
                  <span className="text-[11px] text-white/40">
                    One platform. Every opportunity.
                  </span>
                  <span className="flex items-center gap-2 text-[11px] text-white/40">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Updated daily
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Other navigation links */}
          {navLinks.slice(1).map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className="rounded-full px-5 py-2 text-[12.5px] font-medium tracking-wide text-white/85 transition-all duration-300 hover:bg-white hover:text-[#18181B]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center justify-end gap-6 md:flex">
          <Link
            to="/register"
            className="group flex items-center rounded-full bg-white py-1 pl-6 pr-1 text-[12.5px] font-semibold tracking-wide text-[#18181B] transition-all duration-300 hover:bg-white/90"
          >
            Sign In
            <span className="ml-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#18181B] text-white transition-all duration-300">
              <ArrowUpRight
                size={15}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-11 w-11 items-center justify-center justify-self-end rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#18181B] md:hidden"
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
        <nav className="border-t border-white/15 px-7 pb-7 pt-3 sm:px-12">
          {/* Home */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center justify-between border-b border-white/10 py-4 font-serif text-2xl font-light text-white"
          >
            Home
            <ArrowUpRight size={18} className="text-white/60" />
          </Link>

          {/* Mobile Opportunities Dropdown */}
          <div className="border-b border-white/10">
            <button
              type="button"
              onClick={() => setMobileOpportunityOpen((prev) => !prev)}
              className="flex w-full items-center justify-between py-4 font-serif text-2xl font-light text-white"
              aria-expanded={mobileOpportunityOpen}
            >
              Opportunities
              <ChevronDown
                size={20}
                className={`text-white/60 transition-transform duration-300 ${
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
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {link.label}
                  <ArrowUpRight size={16} className="text-white/50" />
                </Link>
              ))}

              <p className="px-4 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                Browse by type
              </p>

              {opportunityTypeLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={closeMenu}
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {link.label}
                  <ArrowUpRight size={16} className="text-white/50" />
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
              className="flex items-center justify-between border-b border-white/10 py-4 font-serif text-2xl font-light text-white"
            >
              {link.label}
              <ArrowUpRight size={18} className="text-white/60" />
            </Link>
          ))}

          {/* Mobile Actions */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link
              to="/login"
              onClick={closeMenu}
              className="flex items-center justify-center rounded-full border border-white/40 px-4 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#18181B]"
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
        </nav>
      </div>
    </header>
  );
}
