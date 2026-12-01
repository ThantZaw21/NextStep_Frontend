
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

const employerSteps = [
  {
    number: "01",
    title: "Post a job and reach the right people",
    description:
      "Describe the role, responsibilities, qualifications, salary and work arrangements. Publish your opportunity and let potential candidates discover your company.",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=85",
    alt: "Professional preparing recruitment documents",
  },
  {
    number: "02",
    title: "Discover and review potential candidates",
    description:
      "Receive applications from interested job seekers. Explore their professional profiles, skills, education and resumes to find people who match your requirements.",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1000&q=85",
    alt: "Recruitment team reviewing candidate applications",
  },
  {
    number: "03",
    title: "Connect with candidates and hire",
    description:
      "Communicate with promising candidates, manage applications and update their recruitment status. Find the right person and move forward with your hiring decision.",
    image:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85",
    alt: "Business team collaborating together",
  },
];

export default function EmployerHowItWorks() {
  return (
    <section className="overflow-hidden bg-[#18181B] px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-14 max-w-3xl sm:mb-16"
        >
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#FB923C]">
            For employers & recruiters
          </p>

          <h2 className="text-4xl font-semibold leading-[1.12] tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl">
            Great teams start with
            <span className="text-[#FB923C]"> the right people.</span>
          </h2>

          <p className="mt-5 max-w-xl text-sm leading-7 text-zinc-400 sm:text-base">
            From publishing your first job to connecting with qualified
            candidates, NextStep makes your recruitment journey simpler.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-3 lg:gap-x-10">
          {employerSteps.map((step, index) => (
            <motion.article
              key={step.number}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="group"
            >
              {/* Number */}
              <div className="mb-5 flex items-center gap-3">
                <span className="text-4xl font-semibold tracking-tight text-[#FB923C]">
                  {step.number}
                </span>

                <span className="h-px flex-1 bg-white/15 transition-colors group-hover:bg-[#F97316]" />
              </div>

              {/* Text */}
              <div className="mb-6 min-h-[150px]">
                <h3 className="max-w-sm text-xl font-semibold leading-snug tracking-tight text-white sm:text-2xl">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-zinc-400">
                  {step.description}
                </p>
              </div>

              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-zinc-800">
                <img
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />

                <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#18181B] transition-colors group-hover:bg-[#F97316] group-hover:text-white">
                  <ArrowUpRight size={19} />
                </span>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Employer CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-16 flex flex-col items-start justify-between gap-6 rounded-[24px] border border-white/10 bg-white/[0.04] p-6 sm:flex-row sm:items-center sm:p-8"
        >
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <CheckCircle2 size={17} className="text-[#FB923C]" />
              Ready to find your next great hire?
            </div>

            <p className="mt-2 text-sm text-zinc-400">
              Start building your team with NextStep today.
            </p>
          </div>

          <a
            href="/company/register"
            className="group inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#F97316] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
          >
            Start hiring
            <ArrowUpRight
              size={17}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </motion.div>

      </div>
    </section>
  );
}
