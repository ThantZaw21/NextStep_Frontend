import { Link } from "react-router-dom";
import { ArrowUp, ArrowUpRight } from "lucide-react";

const footerLinks = {
  Explore: [
    { label: "Find Jobs", href: "/jobs" },
    { label: "Internships", href: "/internships" },
    { label: "Companies", href: "/companies" },
    { label: "Career Development", href: "/career-development" },
  ],
  Employers: [
    { label: "Post a Job", href: "/company/register" },
    { label: "Find Candidates", href: "/company/candidates" },
    { label: "Recruitment Process", href: "/#employer-how-it-works" },
  ],
  "About NextStep": [
    { label: "About Us", href: "/about" },
    { label: "How It Works", href: "/howitworks" },
    { label: "Contact Us", href: "/contact" },
  ],
};

function FooterLink({ href, children }) {
  const className =
    "group inline-flex w-fit items-center gap-2.5 text-[13px] text-zinc-400 transition-colors duration-300 hover:text-white";

  const content = (
    <>
      <span className="transition-transform duration-300 group-hover:translate-x-1">
        {children}
      </span>
      <ArrowUpRight
        size={13}
        className="text-[#1936B8] opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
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
      {/* Background Accents */}
      <div className="pointer-events-none absolute -right-48 -top-40 h-[500px] w-[500px] rounded-full bg-[#1936B8]/[0.12] blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-52 -left-40 h-[450px] w-[450px] rounded-full bg-[#1936B8]/[0.08] blur-[140px]" />

      <div className="relative mx-auto max-w-[1500px] px-6 sm:px-10 lg:px-16">
        {/* TOP CTA */}
        <div className="border-b border-white/[0.09] py-12 sm:py-14 lg:py-16">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 flex items-center gap-3">
                <span className="h-[2px] w-7 bg-[#1936B8]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6685F0]">
                  Your future starts here
                </span>
              </div>

              <h2 className="text-3xl font-semibold leading-tight tracking-[-0.045em] text-white sm:text-4xl lg:text-[42px]">
                Make your next move
                <span className="text-[#6685F0]"> count.</span>
              </h2>

              <p className="mt-3 max-w-lg text-[13px] leading-7 text-zinc-400 sm:text-sm">
                Discover opportunities, connect with the right people, and take
                the next step toward your future.
              </p>
            </div>

            <Link
              to="/register"
              className="group inline-flex h-12 w-fit shrink-0 items-center justify-center gap-3 rounded-xl bg-[#1936B8] px-6 text-[13px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2448D8] hover:shadow-lg hover:shadow-[#1936B8]/25"
            >
              Get started
              <ArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>

        {/* MAIN FOOTER */}
        <div className="grid grid-cols-1 gap-12 border-b border-white/[0.09] py-14 sm:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1fr_1fr] lg:gap-12 lg:py-16">
          {/* BRAND */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="group inline-flex items-center gap-3">
              {/* <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-[19px] font-bold tracking-tight text-white transition-all duration-300 group-hover:border-[#1936B8]/60 group-hover:bg-[#1936B8]/15">
                N<span className="text-[#6685F0]">.</span>
              </span> */}

              <span className="text-[25px] font-semibold tracking-[-1.2px]">
                NextStep
                <span className="text-[#6685F0]">.</span>
              </span>
            </Link>

            <p className="mt-6 max-w-[330px] text-[13px] leading-[1.9] text-zinc-400">
              Connecting people with possibilities. Find meaningful jobs,
              discover internships, and build a career that moves you forward.
            </p>

            <div className="mt-7 inline-flex items-center gap-2.5 rounded-full border border-white/[0.09] bg-white/[0.035] px-3.5 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6685F0] shadow-[0_0_10px_rgba(102,133,240,0.8)]" />
              <span className="text-[10px] font-medium tracking-wide text-zinc-400">
                Opportunities start with one step.
              </span>
            </div>
          </div>

          {/* NAVIGATION */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.17em] text-white">
                {title}
              </h3>

              <div className="mt-4 h-[2px] w-6 rounded-full bg-[#1936B8]" />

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

        {/* OVERSIZED WORDMARK */}
        {/* <div
          aria-hidden="true"
          className="pointer-events-none relative overflow-hidden py-10 sm:py-12"
        >
          <p className="select-none whitespace-nowrap text-center text-[19vw] font-semibold leading-[0.82] tracking-[-0.09em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.10)] lg:text-[17rem]">
            NextStep
            <span className="text-transparent [-webkit-text-stroke:1px_rgba(102,133,240,0.65)]">
              .
            </span>
          </p>
        </div> */}

        {/* BOTTOM BAR */}
        <div className="flex flex-col gap-6 border-t border-white/[0.09] py-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <p className="text-[11px] font-medium text-zinc-400">
              © {new Date().getFullYear()} NextStep. All rights reserved.
            </p>
            <p className="text-[10px] text-zinc-600">
              Connecting ambition with opportunity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              to="/privacy"
              className="text-[11px] text-zinc-500 transition-colors duration-300 hover:text-[#6685F0]"
            >
              Privacy Policy
            </Link>

            <Link
              to="/terms"
              className="text-[11px] text-zinc-500 transition-colors duration-300 hover:text-[#6685F0]"
            >
              Terms of Service
            </Link>

            <a
              href="#home"
              className="group inline-flex items-center gap-3 text-[11px] font-medium text-zinc-400 transition-colors duration-300 hover:text-white"
            >
              Back to top
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] transition-all duration-300 group-hover:border-[#1936B8] group-hover:bg-[#1936B8] group-hover:text-white">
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
