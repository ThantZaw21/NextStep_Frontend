import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, MoveRight } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Create your profile",
    description:
      "Showcase your skills, education, and experience. Build a profile that tells your professional story.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Professional working on a laptop",
    label: "Build your foundation",
  },
  {
    number: "02",
    title: "Explore opportunities",
    description:
      "Discover jobs and internships that align with your skills, interests, and career ambitions.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Team collaborating in a modern workspace",
    label: "Find your direction",
  },
  {
    number: "03",
    title: "Take your next step",
    description:
      "Apply with confidence, connect with employers, and turn new opportunities into real progress.",
    image:
      "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Professionals discussing an opportunity",
    label: "Move forward",
  },
];

export default function HowItWorks() {
  const shouldReduceMotion = useReducedMotion();

  const reveal = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 24 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section className="relative overflow-hidden bg-white px-5 py-20 sm:px-7 sm:py-24 lg:px-8 lg:py-24">
      {/* Subtle background detail */}
      <div className="pointer-events-none absolute -right-40 top-20 h-[420px] w-[420px] rounded-full bg-[#1936B8]/[0.035] blur-[100px]" />

      <div className="relative mx-auto max-w-7xl">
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
                The process
              </span>
            </div>

            <h2 className="text-[36px] font-semibold leading-[1.12] tracking-[-0.055em] text-[#18181B] sm:text-5xl lg:text-[58px]">
              Your next chapter
              <br className="hidden sm:block" />
              <span className="text-[#1936B8]"> starts here.</span>
            </h2>
          </div>

          <div className="max-w-[390px] lg:pb-1">
            <p className="text-[14px] leading-7 text-[#71717A] sm:text-[15px]">
              A better career begins with a clear direction. Follow three simple
              steps to discover opportunities and move forward.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              <CheckCircle2 size={16} className="shrink-0 text-[#1936B8]" />
              <span className="text-[12px] font-medium text-[#52525B]">
                Simple to start. Built for your future.
              </span>
            </div>
          </div>
        </motion.div>

        {/* STEPS */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {steps.map((step, index) => (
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
              {/* Image - Click to How It Works Page */}
              <Link
                to="/howitworks"
                aria-label={`Learn more: ${step.title}`}
                className="relative block aspect-[1.28/1] overflow-hidden rounded-[20px] bg-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1936B8] focus-visible:ring-offset-4"
              >
                <img
                  src={step.image}
                  alt={step.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.055]"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#18181B]/45 via-transparent to-[#18181B]/10" />

                {/* Number */}
                <div className="absolute left-5 top-5 flex h-11 min-w-11 items-center justify-center rounded-full border border-white/30 bg-white/15 px-3 text-[13px] font-semibold tracking-wide text-white shadow-lg backdrop-blur-xl">
                  {step.number}
                </div>

                {/* Image label */}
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

              {/* Content */}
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

        {/* BOTTOM CTA STRIP */}
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-14 flex flex-col gap-5 border-t border-[#EAEAEA] pt-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1936B8]/[0.07] text-[#1936B8]">
              <MoveRight size={17} />
            </div>

            <p className="text-[13px] font-medium text-[#52525B]">
              Every great career begins with a single step.
            </p>
          </div>

          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#1936B8]">
            <span>Start your journey</span>
            <ArrowUpRight size={15} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
