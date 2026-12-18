import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, MoveRight } from "lucide-react";

const employerSteps = [
  {
    number: "01",
    title: "Post a job",
    description:
      "Publish your job opportunities and introduce your company to professionals looking for their next career move.",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=85",
    alt: "Professional preparing recruitment documents",
    label: "Create opportunities",
  },
  {
    number: "02",
    title: "Find the right talent",
    description:
      "Explore candidate profiles, discover relevant skills, and review applications from potential team members.",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1000&q=85",
    alt: "Recruitment team reviewing candidate applications",
    label: "Discover great talent",
  },
  {
    number: "03",
    title: "Connect and hire",
    description:
      "Manage applications, connect with promising candidates, and bring the right people into your team.",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=85",
    alt: "Business team collaborating together",
    label: "Build your team",
  },
];

export default function EmployerHowItWorks() {
  const shouldReduceMotion = useReducedMotion();

  const reveal = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 24 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section className="relative overflow-hidden bg-[#FAFAFA] px-5 py-20 sm:px-7 sm:py-24 lg:px-8 lg:py-24">
      {/* Background Accent */}
      <div className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-[#1936B8]/[0.035] blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* HEADER */}
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="mb-12 flex flex-col justify-between gap-7 lg:mb-16 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#1936B8]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1936B8]">
                For employers & recruiters
              </span>
            </div>

            <h2 className="text-[36px] font-semibold leading-[1.12] tracking-[-0.055em] text-[#18181B] sm:text-5xl lg:text-[58px]">
              Find great people.
              <br className="hidden sm:block" />
              <span className="text-[#1936B8]"> Build what’s next.</span>
            </h2>
          </div>

          <div className="max-w-[390px] lg:pb-1">
            <p className="text-[14px] leading-7 text-[#71717A] sm:text-[15px]">
              Great hiring starts with the right connection. Discover skilled
              candidates, manage applications, and build a team ready for the
              future.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <CheckCircle2 size={16} className="shrink-0 text-[#1936B8]" />
              <span className="text-[12px] font-medium text-[#52525B]">
                A simpler way to find and hire talent.
              </span>
            </div>
          </div>
        </motion.div>

        {/* EMPLOYER STEPS */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {employerSteps.map((step, index) => (
            <motion.article
              key={step.number}
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.65,
                delay: shouldReduceMotion ? 0 : index * 0.13,
              }}
              className="group min-w-0"
            >
              {/* IMAGE - CLICK TO REGISTER */}
              <Link
                to="/howitworks"
                aria-label={`Go to company registration: ${step.title}`}
                className="relative block aspect-[1.28/1] overflow-hidden rounded-[20px] bg-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1936B8] focus-visible:ring-offset-4"
              >
                <img
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.055]"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/45 via-transparent to-[#18181B]/10" />

                {/* Step Number */}
                <div className="absolute left-5 top-5 flex h-11 min-w-11 items-center justify-center rounded-full border border-white/30 bg-white/15 px-3 text-[13px] font-semibold tracking-wide text-white shadow-lg backdrop-blur-xl">
                  {step.number}
                </div>

                {/* Image Label */}
                <div className="absolute bottom-5 left-5">
                  <span className="text-[11px] font-medium tracking-wide text-white/90">
                    {step.label}
                  </span>
                </div>

                {/* Arrow */}
                <div className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-xl transition-all duration-300 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#1936B8]">
                  <ArrowUpRight size={18} />
                </div>
              </Link>

              {/* CONTENT */}
              <div className="px-1 pb-2 pt-6">
                <div className="mb-3 flex items-center gap-3">
                  <span className="h-px w-6 bg-[#1936B8]" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#1936B8]">
                    Step {step.number}
                  </span>
                </div>

                <h3 className="text-[21px] font-semibold tracking-[-0.035em] text-[#18181B] transition-colors duration-300 group-hover:text-[#1936B8] sm:text-[23px]">
                  {step.title}
                </h3>

                <p className="mt-3 max-w-[340px] text-[13px] leading-[1.85] text-[#71717A] sm:text-sm">
                  {step.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        {/* EMPLOYER CTA */}
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="relative mt-14 overflow-hidden rounded-[22px] border border-[#E5E5E5] bg-white p-6 sm:p-8 lg:flex lg:items-center lg:justify-between lg:px-10"
        >
          {/* Accent */}
          <div className="pointer-events-none absolute -right-20 -top-32 h-72 w-72 rounded-full bg-[#1936B8]/[0.06] blur-[70px]" />

          <div className="relative z-10">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="shrink-0 text-[#1936B8]" />
              <span className="text-[15px] font-semibold tracking-tight text-[#18181B] sm:text-base">
                Ready to find your next great hire?
              </span>
            </div>

            <p className="mt-2 pl-[29px] text-[13px] leading-6 text-[#71717A] sm:text-sm">
              Start building your team with NextStep today.
            </p>
          </div>

          <div className="relative z-10 mt-6 lg:mt-0">
            <Link
              to="/company/register"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-6 text-[13px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#142B91] hover:shadow-lg hover:shadow-[#1936B8]/20"
            >
              Start hiring
              <ArrowUpRight
                size={17}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </motion.div>

        {/* FOOTER ACCENT */}
        <div className="mt-7 flex items-center justify-between gap-4">
          <p className="text-[11px] text-[#A1A1AA]">
            Great teams begin with great people.
          </p>

          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#1936B8]">
            <span>Build your team</span>
            <MoveRight size={14} />
          </div>
        </div>
      </div>
    </section>
  );
}
