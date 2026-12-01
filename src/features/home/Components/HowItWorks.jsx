
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Build your profile and showcase your skills",
    description:
      "Create your professional profile, add your education, experience, skills and certificates. Let employers discover what makes you a great candidate.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Professional working on a laptop",
  },
  {
    number: "02",
    title: "Discover opportunities that match your goals",
    description:
      "Explore jobs and internships that match your interests and qualifications. Find opportunities that bring you closer to your career ambitions.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Team collaborating in a modern workspace",
  },
  {
    number: "03",
    title: "Apply, connect and move your career forward",
    description:
      "Apply for opportunities, connect with recruiters and track your applications. Your next career opportunity could be just one application away.",
    image:
      "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Professionals discussing an opportunity",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-14 max-w-3xl sm:mb-16"
        >
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#F97316]">
            How it works
          </p>

          <h2 className="text-4xl font-semibold leading-[1.12] tracking-[-0.045em] text-[#18181B] sm:text-5xl lg:text-6xl">
            From profile to
            <span className="text-[#F97316]"> opportunity </span>
            in three simple steps.
          </h2>

          <p className="mt-5 max-w-xl text-sm leading-7 text-zinc-500 sm:text-base">
            Your career journey doesn't have to be complicated.
            NextStep brings everything together to help you discover
            opportunities and connect with the right people.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-3 lg:gap-x-10">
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
              className="group"
            >
              {/* Step Number */}
              <div className="mb-5 flex items-center gap-3">
                <span className="text-4xl font-semibold tracking-tight text-[#F97316]">
                  {step.number}
                </span>

                <span className="h-px flex-1 bg-zinc-200 transition-colors duration-300 group-hover:bg-[#FED7AA]" />
              </div>

              {/* Step Content */}
              <div className="mb-6 min-h-[145px]">
                <h3 className="max-w-sm text-xl font-semibold leading-snug tracking-tight text-[#18181B] sm:text-2xl">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-zinc-500">
                  {step.description}
                </p>
              </div>

              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-zinc-100">
                <img
                  src={step.image}
                  alt={step.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent opacity-60" />

                <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#18181B] shadow-sm transition-all duration-300 group-hover:bg-[#F97316] group-hover:text-white">
                  <ArrowUpRight size={19} />
                </span>
              </div>
            </motion.article>
          ))}
        </div>

      </div>
    </section>
  );
}
