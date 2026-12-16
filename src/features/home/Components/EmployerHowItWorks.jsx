import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

const employerSteps = [
  {
    number: "01",
    title: "Post a Job",
    description: "Publish job opportunities and reach potential candidates.",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=85",
    alt: "Professional preparing recruitment documents",
    label: "Create opportunities",
  },
  {
    number: "02",
    title: "Find the Right Talent",
    description: "Review candidate profiles, skills and applications.",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1000&q=85",
    alt: "Recruitment team reviewing candidate applications",
    label: "Discover great talent",
  },
  {
    number: "03",
    title: "Connect and Hire",
    description: "Manage applications and connect with promising candidates.",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=85",
    alt: "Business team collaborating together",
    label: "Build your team",
  },
];

export default function EmployerHowItWorks() {
  return (
    <section className="relative overflow-hidden bg-[#FAFAFA] px-5 py-10 sm:px-7 sm:py-24 lg:px-8 lg:py-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        {/* SECTION HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col justify-between gap-6 lg:mb-16 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#1936B8]" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1936B8]">
                For employers & recruiters
              </span>
            </div>

            <h2 className="text-3xl font-semibold leading-[1.15] tracking-[-0.045em] text-[#18181B] sm:text-4xl lg:text-[52px]">
              Better hiring starts
              <br className="hidden sm:block" />
              <span className="text-[#1936B8]"> with the right approach.</span>
            </h2>
          </div>

          <div className="max-w-sm lg:pb-1">
            <p className="text-sm leading-7 text-[#71717A] sm:text-base">
              Finding the right people should be straightforward. Post
              opportunities, discover skilled candidates, and build a team ready
              for what's next.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-[#52525B]">
              <CheckCircle2 size={16} className="text-[#1936B8]" />
              <span>A simpler way to find and hire talent.</span>
            </div>
          </div>
        </motion.div>

        {/* EMPLOYER STEPS */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
          {employerSteps.map((step, index) => (
            <motion.article
              key={step.number}
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.65,
                delay: index * 0.15,
              }}
              className="group relative flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-[#E5E5E5] bg-white transition-all duration-500 hover:-translate-y-2 hover:border-[#1936B8]/30 hover:shadow-[0_24px_55px_rgba(24,24,27,0.08)]"
            >
              {/* IMAGE */}
              <div className="relative aspect-[5/4] overflow-hidden bg-[#F4F4F5]">
                <img
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Image Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/45 via-transparent to-transparent opacity-80" />

                {/* Step Number */}
                <div className="absolute left-5 top-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1936B8] text-sm font-semibold tracking-wide text-white shadow-lg shadow-blue-950/20">
                  {step.number}
                </div>

                {/* Image Label */}
                <div className="absolute bottom-5 left-5">
                  <span className="rounded-full border border-white/25 bg-[#18181B]/40 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
                    {step.label}
                  </span>
                </div>

                {/* Floating Arrow */}
                <div className="absolute bottom-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1936B8] shadow-lg transition-all duration-300 group-hover:rotate-45 group-hover:bg-[#1936B8] group-hover:text-white">
                  <ArrowUpRight size={19} />
                </div>
              </div>

              {/* CONTENT */}
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <div className="mb-4 flex items-center gap-2">
                  <span className="h-px w-7 bg-[#1936B8]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1936B8]">
                    Step {step.number}
                  </span>
                </div>

                <h3 className="text-xl font-semibold tracking-tight text-[#18181B] transition-colors duration-300 group-hover:text-[#1936B8] sm:text-[22px]">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#71717A]">
                  {step.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        {/* EMPLOYER CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative mt-10 flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[26px] border border-[#E5E5E5] bg-white p-7 sm:flex-row sm:items-center sm:p-9 lg:mt-12"
        >
          {/* Subtle Accent */}
          <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-[#1936B8]/[0.04] blur-3xl" />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#18181B] sm:text-base">
              <CheckCircle2 size={19} className="shrink-0 text-[#1936B8]" />
              Ready to find your next great hire?
            </div>

            <p className="mt-2 text-sm leading-6 text-[#71717A]">
              Start building your team with NextStep today.
            </p>
          </div>

          <a
            href="/company/register"
            className="group relative z-10 inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#1936B8] px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#142B91] hover:shadow-lg hover:shadow-[#1936B8]/15"
          >
            Start hiring
            <ArrowUpRight
              size={17}
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </motion.div>

        {/* BOTTOM ACCENT */}
        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#E5E5E5] pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[#71717A]">
            Great teams begin with great people.
          </p>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#1936B8]">
            <span>Build your team with NextStep</span>
            <ArrowUpRight size={15} />
          </div>
        </div>
      </div>
    </section>
  );
}
