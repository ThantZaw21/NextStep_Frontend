import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Create Your Profile",
    description: "Showcase your skills, education and experience.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Professional working on a laptop",
    label: "Build your foundation",
  },
  {
    number: "02",
    title: "Explore Opportunities",
    description: "Discover jobs and internships that match your goals.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Team collaborating in a modern workspace",
    label: "Find your direction",
  },
  {
    number: "03",
    title: "Take Your Next Step",
    description: "Apply for opportunities and grow your career.",
    image:
      "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Professionals discussing an opportunity",
    label: "Move forward",
  },
];

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-[#FAFAFA] px-5 py-20 sm:px-7 sm:py-24 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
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
                How it works
              </span>
            </div>

            <h2 className="text-3xl font-semibold leading-[1.15] tracking-[-0.045em] text-[#18181B] sm:text-4xl lg:text-[52px]">
              A clearer path to
              <br className="hidden sm:block" />
              <span className="text-[#1936B8]"> your next opportunity.</span>
            </h2>
          </div>

          <div className="max-w-sm lg:pb-1">
            <p className="text-sm leading-7 text-[#71717A] sm:text-base">
              Your career journey doesn't have to be complicated. Start with a
              profile, discover opportunities, and take the next step with
              confidence.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-[#52525B]">
              <CheckCircle2 size={16} className="text-[#1936B8]" />
              <span>Three simple steps. One brighter future.</span>
            </div>
          </div>
        </motion.div>

        {/* STEP CARDS */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
          {steps.map((step, index) => (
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
                  alt={step.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                {/* Image overlay */}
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

        {/* BOTTOM ACCENT */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-10 flex flex-col items-start justify-between gap-4 border-b border-[#E5E5E5] pt-2 pb-3 sm:flex-row sm:items-center"
        >
          <p className="text-xs text-[#71717A]">
            Every great career begins with a single step.
          </p>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#1936B8]">
            <span>Start your journey</span>
            <ArrowUpRight size={15} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
