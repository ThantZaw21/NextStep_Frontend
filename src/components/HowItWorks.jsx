
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  UserRound,
  Search,
  FileCheck,
  Building2,
  BriefcaseBusiness,
  Users,
} from "lucide-react";

const journeys = [
  {
    audience: "FOR JOB SEEKERS & STUDENTS",
    steps: [
      {
        number: "01",
        title: "Create Your Profile",
        description:
          "Showcase your education, skills, and experience to build a professional identity employers can recognize.",
        icon: UserRound,
      },
      {
        number: "02",
        title: "Discover Opportunities",
        description:
          "Explore job vacancies and internships that match your interests, skills, and career goals.",
        icon: Search,
      },
      {
        number: "03",
        title: "Apply & Track",
        description:
          "Apply for opportunities and follow your application progress in one convenient place.",
        icon: FileCheck,
      },
    ],
  },
  {
    audience: "FOR EMPLOYERS",
    steps: [
      {
        number: "01",
        title: "Set Up Your Company",
        description:
          "Create your company profile and introduce your organization to potential candidates.",
        icon: Building2,
      },
      {
        number: "02",
        title: "Publish Opportunities",
        description:
          "Post job vacancies and internships to reach candidates with the right skills and ambitions.",
        icon: BriefcaseBusiness,
      },
      {
        number: "03",
        title: "Review Applications",
        description:
          "Explore candidate profiles, evaluate applications, and connect with the right talent.",
        icon: Users,
      },
    ],
  },
];

const transition = {
  duration: 0.5,
  ease: [0.22, 1, 0.36, 1],
};

function JourneyColumn({ journey }) {
  const [stepIndex, setStepIndex] = useState(0);
  const step = journey.steps[stepIndex];
  const StepIcon = step.icon;

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((current) => (current + 1) % journey.steps.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [journey.steps.length]);

  return (
    <div className="min-w-0">
      {/* Audience */}
      <p className="mb-5 text-[10px] font-semibold tracking-[0.18em] text-[#60A5FA]">
        {journey.audience}
      </p>

      {/* Active step */}
      <div className="relative min-h-[155px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={stepIndex}
            initial={{ opacity: 0, y: 14, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(5px)" }}
            transition={transition}
          >
            <div className="mb-2 flex items-center gap-3">
              <span className="text-[11px] font-medium text-[#60A5FA]">
                STEP {step.number}
              </span>

              <span className="h-px w-8 bg-white/20" />

              <StepIcon size={17} className="text-zinc-400" />
            </div>

            <h3 className="text-2xl font-semibold leading-tight tracking-[-0.04em] text-white sm:text-3xl">
              {step.title}
              <span className="text-[#2563EB]">.</span>
            </h3>

            <p className="mt-3 max-w-md text-xs leading-6 text-zinc-300 sm:text-sm">
              {step.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Step timeline */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        {journey.steps.map((item, itemIndex) => (
          <button
            key={item.number}
            onClick={() => setStepIndex(itemIndex)}
            aria-label={`View ${item.title}`}
            aria-current={stepIndex === itemIndex ? "step" : undefined}
            className="group text-left"
          >
            <div className="mb-2 h-[2px] overflow-hidden bg-white/15">
              <motion.div
                className="h-full bg-[#2563EB]"
                initial={false}
                animate={{
                  scaleX: stepIndex === itemIndex ? 1 : 0,
                }}
                transition={transition}
                style={{ transformOrigin: "left" }}
              />
            </div>

            <span
              className={`text-[10px] transition-colors ${
                stepIndex === itemIndex
                  ? "text-[#60A5FA]"
                  : "text-zinc-500 group-hover:text-zinc-300"
              }`}
            >
              {item.number}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative isolate overflow-hidden bg-[#18181B] px-5 py-10 text-white sm:px-8 sm:py-12 lg:py-14"
    >
      {/* Background Image */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-fixed bg-cover bg-center"
        style={{ backgroundImage: "url('/images/howitworks.jpg')" }}
      />

      {/* Dark Overlay */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[#18181B]/90" />

      {/* Subtle Blue Ambient Gradient */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-[#2563EB]/15 via-transparent to-transparent" />

      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-8">
          <p className="mb-2 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#60A5FA]">
            <span className="h-px w-6 bg-[#2563EB]" />
            How It Works
          </p>

          <h2 className="text-2xl font-semibold leading-tight tracking-[-0.04em] sm:text-3xl lg:text-4xl">
            Every great career{" "}
            <span className="text-zinc-400">
              starts with a step.
            </span>
          </h2>
        </div>

        {/* Two Columns */}
        <div className="grid gap-8 border-y border-white/15 py-6 md:grid-cols-2 md:gap-10 lg:gap-16">
          <JourneyColumn journey={journeys[0]} />

          {/* Column Divider */}
          <div className="hidden w-px bg-white/10 md:absolute md:left-1/2 md:h-40 md:-translate-x-1/2" />

          <div className="border-t border-white/10 pt-7 md:border-t-0 md:pt-0">
            <JourneyColumn journey={journeys[1]} />
          </div>
        </div>
      </div>
    </section>
  );
}
