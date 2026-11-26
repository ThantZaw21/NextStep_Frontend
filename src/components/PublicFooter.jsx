import { Link } from "react-router-dom";
import {
  ArrowUp,
  ArrowUpRight,
  Building2,
  GraduationCap,
} from "lucide-react";

const footerLinks = {
  Platform: [
    { label: "Find Jobs", href: "/jobs" },
    { label: "Internships", href: "/internships" },
    { label: "Companies", href: "/companies" },
    { label: "Career Development", href: "/career-development" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "Contact", href: "/contact" },
  ],
  Account: [
    { label: "Sign In", href: "/login" },
    { label: "Register as Job Seeker", href: "/register" },
    { label: "Register Your Company", href: "/company/register" },
  ],
};

/* Liquid glass material (same as the landing page) */
const glass =
  "relative overflow-hidden border border-white/25 bg-white/[0.08] backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),inset_0_-1px_0_rgba(255,255,255,0.1),0_20px_40px_-18px_rgba(0,0,0,0.5)]";

const sheen =
  "pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-white/0 to-white/10";

/* Router link for real routes, plain anchor for hash links */
function FooterLink({ href, className, children }) {
  if (href.includes("#")) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link to={href} className={className}>
      {children}
    </Link>
  );
}

export default function PublicFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#18181B] text-white">
      {/* Background glows */}
      <div className="pointer-events-none absolute -right-40 -top-24 h-[480px] w-[480px] rounded-full bg-[#2563EB]/25 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[360px] w-[360px] rounded-full bg-blue-400/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Main footer */}
        <div className="grid grid-cols-1 gap-14 py-20 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12 lg:py-24">
          {/* Brand + the two paths */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="font-serif text-[32px] font-light italic tracking-[-0.03em]"
            >
              NextStep<span className="not-italic text-[#60A5FA]">.</span>
            </Link>

            <p className="mt-5 max-w-xs text-[13px] leading-7 text-zinc-400">
              An integrated platform connecting job opportunities, student
              internships, and career development in one place.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h3 className="font-serif text-xl font-light text-white">
                {title}
              </h3>

              <div className="mt-3 h-px w-8 bg-[#2563EB]" />

              <ul className="mt-6 space-y-4">
                {links.map((link) => (
                  <li key={link.label}>
                    <FooterLink
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-[13px] text-zinc-400 transition-colors duration-300 hover:text-white"
                    >
                      {link.label}

                      <ArrowUpRight
                        size={13}
                        className="text-[#60A5FA] opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                      />
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Large wordmark that fades into the bottom bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mb-[2vw] select-none overflow-hidden border-t border-white/[0.09] pt-8"
        >
          <p className="whitespace-nowrap text-center font-serif text-[20vw] font-light italic leading-[0.85] tracking-[-0.05em] text-transparent lg:text-[17rem] bg-gradient-to-b from-white/30 via-white/10 to-transparent bg-clip-text">
            NextStep<span className="not-italic text-[#2563EB]/70">.</span>
          </p>
        </div>

        {/* Bottom bar */}
        <div className="relative flex flex-col gap-5 border-t border-white/[0.09] py-7 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NextStep. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link
              to="/privacy"
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>

            <Link to="/terms" className="transition-colors hover:text-white">
              Terms of Service
            </Link>

            <a
              href="#home"
              className="group inline-flex items-center gap-3 text-zinc-400 transition-colors hover:text-white"
            >
              Back to top
              <span
                className={`${glass} flex h-9 w-9 items-center justify-center rounded-full`}
              >
                <ArrowUp
                  size={14}
                  className="relative transition-transform duration-300 group-hover:-translate-y-0.5"
                />
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
