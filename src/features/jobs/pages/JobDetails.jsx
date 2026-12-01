
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  DollarSign,
  MapPin,
  Share2,
  BriefcaseBusiness,
  Users,
  Globe,
  GraduationCap,
  FileText,
  CircleCheck,
  AlertCircle,
  Timer,
  ClipboardList,
} from "lucide-react";

export default function JobDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const job = location.state?.job;

  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!job) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-5 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50">
          <Building2 size={30} className="text-[#F97316]" />
        </div>

        <h2 className="mt-5 text-xl font-bold text-[#18181B]">
          Job not found
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-[#71717A]">
          This job listing may no longer be available. Browse other opportunities
          to find your next career step.
        </p>

        <button
          onClick={() => navigate("/find-jobs")}
          className="mt-6 rounded-xl bg-[#F97316] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
        >
          Browse Jobs
        </button>
      </div>
    );
  }

  const company = job.company || {};
  const companyName = company.name || "Company";
  const companyLogo = company.logo;

  const skills = Array.isArray(job.skills) ? job.skills : [];

  // Support both the job_requirements relationship and
  // a requirements array/string if your API returns either format.
  const rawRequirements =
    job.job_requirements ?? job.requirements ?? [];

  const requirements = Array.isArray(rawRequirements)
    ? rawRequirements
        .map((item) =>
          typeof item === "string"
            ? item
            : item?.requirement || item?.name || ""
        )
        .filter(Boolean)
    : typeof rawRequirements === "string"
      ? rawRequirements
          .split(/\r?\n/)
          .map((item) => item.replace(/^[\s\-•*]+/, "").trim())
          .filter(Boolean)
      : [];

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatSalary = () => {
    const paymentType = job.payment_type?.name;

    if (paymentType === "Unpaid") return "Unpaid";
    if (paymentType === "Negotiable") return "Negotiable";

    const min = job.payment_min;
    const max = job.payment_max;

    if (min == null && max == null) return "Salary not disclosed";

    const currency = job.currency || "MMK";
    const period = job.payment_period?.name;

    const formatAmount = (value) =>
      Number(value).toLocaleString("en-US");

    let amount;

    if (min != null && max != null) {
      amount =
        Number(min) === Number(max)
          ? formatAmount(min)
          : `${formatAmount(min)} - ${formatAmount(max)}`;
    } else if (min != null) {
      amount = `From ${formatAmount(min)}`;
    } else {
      amount = `Up to ${formatAmount(max)}`;
    }

    return `${amount} ${currency}${period ? ` / ${period}` : ""}`;
  };

  const salary = formatSalary();

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Unable to copy job link.");
    }
  };

  const handleApply = () => {
    // Connect this to your application workflow later.
    alert("Application feature will be connected to the backend.");
  };

  const postedDate = job.created_at
    ? formatDate(job.created_at)
    : null;

  const deadline = job.application_deadline
    ? new Date(`${job.application_deadline}T23:59:59`)
    : null;

  const deadlinePassed =
    deadline && !Number.isNaN(deadline.getTime())
      ? deadline < new Date()
      : false;

  const overviewItems = [
    {
      icon: BriefcaseBusiness,
      label: "Job Type",
      value: job.job_type?.name,
    },
    {
      icon: Building2,
      label: "Employment Type",
      value: job.employment_type?.name,
    },
    {
      icon: Globe,
      label: "Work Arrangement",
      value: job.work_type?.name,
    },
    {
      icon: GraduationCap,
      label: "Experience Level",
      value: job.experience_level?.name,
    },
    {
      icon: Users,
      label: "Available Positions",
      value: job.vacancies,
    },
    {
      icon: Timer,
      label: "Internship Duration",
      value: job.internship_duration,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#18181B]">

      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">

          <button
            onClick={() => navigate(-1)}
            className="group flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-[#F97316]"
          >
            <ArrowLeft
              size={17}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to jobs
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="flex h-9 items-center gap-2 rounded-lg border border-zinc-200 px-3 text-sm font-medium text-zinc-600 transition hover:border-orange-200 hover:text-[#EA580C]"
            >
              {copied ? <Check size={15} /> : <Share2 size={15} />}
              <span className="hidden sm:inline">
                {copied ? "Copied" : "Share"}
              </span>
            </button>

            <button
              onClick={() => setIsSaved(!isSaved)}
              className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition ${
                isSaved
                  ? "border-orange-200 bg-orange-50 text-[#EA580C]"
                  : "border-zinc-200 text-zinc-600 hover:border-orange-200 hover:text-[#EA580C]"
              }`}
            >
              <Bookmark
                size={15}
                fill={isSaved ? "currentColor" : "none"}
              />
              <span className="hidden sm:inline">
                {isSaved ? "Saved" : "Save"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-5 pt-7 pb-16 sm:px-8 sm:pt-9 lg:px-12">

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">

          {/* LEFT CONTENT */}
          <div className="min-w-0">

            {/* Job Header */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">

              {/* Company */}
              <div className="flex items-center gap-4">
                <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-orange-50 text-lg font-bold text-[#F97316]">
                  {companyLogo ? (
                    <img
                      src={companyLogo}
                      alt={companyName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    companyName.slice(0, 2).toUpperCase()
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-zinc-800">
                    {companyName}
                  </p>

                  {job.category?.name && (
                    <p className="mt-1 text-sm text-zinc-500">
                      {job.category.name}
                    </p>
                  )}

                  {company.location && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-zinc-400">
                      <MapPin size={13} />
                      {company.location}
                    </p>
                  )}
                </div>
              </div>

              {/* Title */}
              <h1 className="mt-7 text-2xl font-semibold leading-tight tracking-tight text-zinc-900 sm:text-3xl lg:text-[34px]">
                {job.title || "Untitled Position"}
              </h1>

              {/* Job Meta */}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-zinc-500">

                <span className="flex items-center gap-2">
                  <MapPin size={16} className="text-zinc-400" />
                  {job.location || "Location not specified"}
                </span>

                {job.work_type?.name && (
                  <span className="flex items-center gap-2">
                    <Globe size={16} className="text-zinc-400" />
                    {job.work_type.name}
                  </span>
                )}

                {job.employment_type?.name && (
                  <span className="flex items-center gap-2">
                    <BriefcaseBusiness size={16} className="text-zinc-400" />
                    {job.employment_type.name}
                  </span>
                )}
              </div>

              {/* Tags */}
              <div className="mt-5 flex flex-wrap gap-2">
                {job.job_type?.name && (
                  <span className="rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-700">
                    {job.job_type.name}
                  </span>
                )}

                {job.experience_level?.name && (
                  <span className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700">
                    {job.experience_level.name}
                  </span>
                )}

                {job.work_type?.name && (
                  <span className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700">
                    {job.work_type.name}
                  </span>
                )}
              </div>

              {/* Salary */}
              <div className="mt-7 border-t border-zinc-100 pt-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F97316]">
                    <DollarSign size={20} />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Compensation
                    </p>

                    <p className="mt-1 text-xl font-semibold tracking-tight text-zinc-900">
                      {salary}
                    </p>

                    {job.payment_type?.name && (
                      <p className="mt-1 text-xs text-zinc-500">
                        {job.payment_type.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-7 flex flex-wrap gap-3">

                <button
                  onClick={handleApply}
                  disabled={deadlinePassed}
                  className={`flex h-12 items-center justify-center gap-2 rounded-xl px-7 text-sm font-semibold text-white transition ${
                    deadlinePassed
                      ? "cursor-not-allowed bg-zinc-400"
                      : "bg-[#F97316] hover:bg-[#EA580C] active:scale-[0.98]"
                  }`}
                >
                  {deadlinePassed ? "Applications Closed" : "Apply Now"}
                  {!deadlinePassed && <ArrowUpRight size={17} />}
                </button>

                <button
                  onClick={() => setIsSaved(!isSaved)}
                  className={`flex h-12 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition ${
                    isSaved
                      ? "border-orange-200 bg-orange-50 text-[#EA580C]"
                      : "border-zinc-200 text-zinc-700 hover:border-orange-300 hover:text-[#EA580C]"
                  }`}
                >
                  <Bookmark
                    size={17}
                    fill={isSaved ? "currentColor" : "none"}
                  />
                  {isSaved ? "Saved" : "Save Job"}
                </button>
              </div>

              {/* Posting Information */}
              {postedDate && (
                <div className="mt-6 flex items-center gap-2 text-xs text-zinc-400">
                  <Clock3 size={14} />
                  Posted on {postedDate}
                </div>
              )}
            </section>

            {/* JOB DESCRIPTION */}
            <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                  <FileText size={19} />
                </div>

                <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                  Job Description
                </h2>
              </div>

              <div className="mt-6 whitespace-pre-line text-sm leading-7 text-zinc-600">
                {job.description || "No job description provided."}
              </div>
            </section>

            {/* REQUIREMENTS */}
            <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                  <ClipboardList size={19} />
                </div>

                <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                  Requirements
                </h2>
              </div>

              {requirements.length > 0 ? (
                <ul className="mt-6 space-y-4">
                  {requirements.map((requirement, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm leading-6 text-zinc-600"
                    >
                      <CircleCheck
                        size={17}
                        className="mt-1 shrink-0 text-[#F97316]"
                      />

                      <span>{requirement}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-sm leading-7 text-zinc-500">
                  No specific requirements have been listed for this position.
                </p>
              )}
            </section>

            {/* SKILLS */}
            {skills.length > 0 && (
              <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">

                <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                  Skills
                </h2>

                <p className="mt-2 text-sm text-zinc-500">
                  Skills associated with this opportunity.
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {skills.map((skill, index) => (
                    <span
                      key={skill.id || skill.name || index}
                      className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:border-orange-200 hover:bg-orange-50/50"
                    >
                      {skill.name || skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* COMPANY INFORMATION */}
            <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">

              <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                About the Company
              </h2>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-orange-50 text-lg font-bold text-[#F97316]">
                  {companyLogo ? (
                    <img
                      src={companyLogo}
                      alt={companyName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    companyName.slice(0, 2).toUpperCase()
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-zinc-900">
                    {companyName}
                  </h3>

                  {company.location && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-500">
                      <MapPin size={14} />
                      {company.location}
                    </p>
                  )}
                </div>
              </div>

              {company.description ? (
                <p className="mt-5 whitespace-pre-line text-sm leading-7 text-zinc-600">
                  {company.description}
                </p>
              ) : (
                <p className="mt-5 text-sm text-zinc-500">
                  Company information is not currently available.
                </p>
              )}
            </section>

          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="space-y-5 lg:sticky lg:top-[84px] lg:self-start">

            {/* Job Overview */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6">

              <h2 className="text-base font-semibold tracking-tight text-zinc-900">
                Job Overview
              </h2>

              <div className="mt-6 space-y-5">

                {overviewItems.map((item) => {
                  if (
                    item.value == null ||
                    item.value === ""
                  ) {
                    return null;
                  }

                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-start gap-3"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-50 text-zinc-500">
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-zinc-400">
                          {item.label}
                        </p>

                        <p className="mt-1 break-words text-sm font-medium leading-5 text-zinc-800">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}

              </div>
            </section>

            {/* Application Deadline */}
            <section
              className={`rounded-2xl border p-6 ${
                deadlinePassed
                  ? "border-red-200 bg-red-50"
                  : "border-zinc-200 bg-white"
              }`}
            >
              <div className="flex items-start gap-3">

                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    deadlinePassed
                      ? "bg-red-100 text-red-600"
                      : "bg-orange-50 text-[#F97316]"
                  }`}
                >
                  {deadlinePassed ? (
                    <AlertCircle size={19} />
                  ) : (
                    <CalendarDays size={19} />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-zinc-400">
                    Application Deadline
                  </p>

                  <p
                    className={`mt-2 text-sm font-semibold ${
                      deadlinePassed
                        ? "text-red-700"
                        : "text-zinc-900"
                    }`}
                  >
                    {job.application_deadline
                      ? formatDate(job.application_deadline)
                      : "No deadline specified"}
                  </p>

                  {deadlinePassed && (
                    <p className="mt-2 text-xs leading-5 text-red-600">
                      This job's application deadline has passed.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Application Reminder */}
            <section className="rounded-2xl bg-[#FFF7ED] p-6">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#F97316]">
                <GraduationCap size={19} />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-[#9A3412]">
                Make your next step count.
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#9A3412]">
                Review the description and requirements carefully. Make sure
                your profile and skills reflect your qualifications before
                applying.
              </p>

              {!deadlinePassed && (
                <button
                  onClick={handleApply}
                  className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] px-4 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
                >
                  Apply for this Job
                  <ArrowUpRight size={17} />
                </button>
              )}
            </section>

          </aside>
        </div>
      </main>
    </div>
  );
}
