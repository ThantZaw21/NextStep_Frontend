import { Link } from "react-router-dom";
import {
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  LifeBuoy,
} from "lucide-react";

const SUPPORT_EMAIL = "careerconnectmm.ucs@gmail.com";

/* Edit these routes to match your app.
   Use <AppFooter role="seeker" /> or <AppFooter role="employer" />. */
const contentByRole = {
  seeker: {
    columns: {
      Platform: [
        { label: "Find Jobs", href: "/jobs" },
        { label: "Internships", href: "/internships" },
        { label: "Companies", href: "/companies" },
      ],
      "My Account": [
        { label: "My Profile", href: "/profile" },
        { label: "My Applications", href: "/applications" },
        { label: "Saved Jobs", href: "/saved-jobs" },
        { label: "Settings", href: "/settings" },
      ],
    },
    action: {
      icon: BriefcaseBusiness,
      eyebrow: "Looking for something new?",
      label: "Explore opportunities",
      href: "/jobs",
    },
  },
  employer: {
    columns: {
      Hiring: [
        { label: "Dashboard", href: "/company/dashboard" },
        { label: "My Jobs", href: "/company/jobs" },
        { label: "Applicants", href: "/company/applicants" },
        { label: "Post a Job", href: "/company/jobs/create" },
      ],
      "My Company": [
        { label: "Company Profile", href: "/company/profile" },
        { label: "Settings", href: "/company/settings" },
      ],
    },
    action: {
      icon: Building2,
      eyebrow: "Ready to hire?",
      label: "Manage your jobs",
      href: "/company/jobs",
    },
  },
};

const supportLinks = [
  { label: "Contact Support", href: `mailto:${SUPPORT_EMAIL}` },
  { label: "About Us", href: "/about" },
];

/* Liquid glass material (same as the rest of the site) */
const glass =
  "relative overflow-hidden border border-white/25 bg-white/[0.08] backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),inset_0_-1px_0_rgba(255,255,255,0.1),0_20px_40px_-18px_rgba(0,0,0,0.5)]";

const sheen =
  "pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-white/0 to-white/10";

/* Router link for real routes, plain anchor for hash and mailto links */
function FooterLink({ href, className, children }) {
  if (href.includes("#") || href.startsWith("mailto:")) {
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

function LinkColumn({ title, links }) {
  return (
    <nav aria-label={title}>
      <h3 className="font-serif text-xl font-light text-white">{title}</h3>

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
  );
}

export default function AppFooter({ role = "seeker" }) {
  const content = contentByRole[role] || contentByRole.seeker;
  const ActionIcon = content.action.icon;

  return (
    <footer className="relative overflow-hidden bg-[#18181B] text-white">
      {/* Background glows */}
      <div className="pointer-events-none absolute -right-40 -top-24 h-[480px] w-[480px] rounded-full bg-[#2563EB]/25 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[360px] w-[360px] rounded-full bg-blue-400/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Main footer */}
        <div className="grid grid-cols-1 gap-14 py-20 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12 lg:py-24">
          {/* Brand + quick actions */}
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
          {Object.entries(content.columns).map(([title, links]) => (
            <LinkColumn key={title} title={title} links={links} />
          ))}

          <LinkColumn title="Support" links={supportLinks} />
        </div>

        {/* Large wordmark that fades into the bottom bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mb-[2vw] select-none overflow-hidden border-t border-white/[0.09] pt-8"
        >
          <p className="whitespace-nowrap bg-gradient-to-b from-white/30 via-white/10 to-transparent bg-clip-text text-center font-serif text-[20vw] font-light italic leading-[0.85] tracking-[-0.05em] text-transparent lg:text-[17rem]">
            NextStep<span className="not-italic text-[#2563EB]/70">.</span>
          </p>
        </div>

        {/* Bottom bar */}
        <div className="relative flex flex-col gap-5 border-t border-white/[0.09] py-7 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} NextStep. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link to="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>

            <Link to="/terms" className="transition-colors hover:text-white">
              Terms of Service
            </Link>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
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
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
