import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight } from "lucide-react";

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

function FooterLink({ href, children }) {
  const className =
    "group inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors duration-300 hover:text-white";

  const content = (
    <>
      {children}
      <ArrowUpRight
        size={13}
        className="text-[#77C6FA] opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
      />
    </>
  );

  if (href.includes("#")) {
    return (
      <a href={href} className={className}>
        {content}
      </a>
    );
  }

  return (
    <Link to={href} className={className}>
      {content}
    </Link>
  );
}

export default function PublicFooter() {
  return (
    <footer className="relative isolate overflow-hidden bg-[#18181B] text-white">
      {/* Ambient blue gradients */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#1951FC]/15 blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[450px] w-[450px] rounded-full bg-[#3781FC]/10 blur-[140px]" />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        {/* Main footer content */}
        <div className="grid grid-cols-1 gap-14 border-b border-white/10 py-16 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr] lg:gap-12 lg:py-20">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="group inline-flex items-center gap-3">
              <span className="text-[25px] font-semibold tracking-[-1.2px]">
                NextStep
                <span className="bg-gradient-to-r from-[#1951FC] via-[#3781FC] to-[#77C6FA] bg-clip-text text-transparent">
                  .
                </span>
              </span>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-7 text-zinc-400">
              Bringing opportunities, talent, and career growth together. Build
              your future with a platform designed to move you forward.
            </p>

            {/* Brand statement */}
            <div className="mt-8 flex items-center gap-3">
              <span className="h-px w-8 bg-gradient-to-r from-[#1951FC] to-[#77C6FA]" />
              <span className="text-[10px] font-semibold uppercase tracking-[2.5px] text-zinc-500">
                Your next step starts here
              </span>
            </div>
          </div>

          {/* Navigation columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h3 className="text-xs font-semibold uppercase tracking-[2px] text-white">
                {title}
              </h3>

              <div className="mt-5 h-[2px] w-7 rounded-full bg-gradient-to-r from-[#0B2CB1] via-[#1951FC] to-[#77C6FA]" />

              <ul className="mt-7 space-y-5">
                {links.map((link) => (
                  <li key={link.label}>
                    <FooterLink href={link.href}>{link.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Oversized wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative overflow-hidden pt-8"
        >
          <p className="select-none whitespace-nowrap text-center text-[19vw] font-semibold leading-[0.85] tracking-[-0.085em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.10)] lg:text-[17rem]">
            NextStep
            <span className="bg-gradient-to-r from-[#1951FC]/30 via-[#3781FC]/30 to-[#77C6FA]/30 bg-clip-text text-transparent">
              .
            </span>
          </p>
        </div>

        {/* Bottom bar */}
        <div className="relative flex flex-col gap-6 border-t border-white/10 py-7 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NextStep. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              to="/privacy"
              className="transition-colors duration-300 hover:text-white"
            >
              Privacy Policy
            </Link>

            <Link
              to="/terms"
              className="transition-colors duration-300 hover:text-white"
            >
              Terms of Service
            </Link>

            <a
              href="#home"
              className="group inline-flex items-center gap-3 text-zinc-400 transition-colors duration-300 hover:text-white"
            >
              Back to top
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] transition-all duration-300 group-hover:border-[#3781FC]/50 group-hover:bg-gradient-to-br group-hover:from-[#0B2CB1] group-hover:to-[#3781FC] group-hover:text-white">
                <ArrowUp
                  size={15}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5"
                />
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
