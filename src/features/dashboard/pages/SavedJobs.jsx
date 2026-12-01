import { useState } from "react";
import {
  Bookmark,
  BookmarkX,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  DollarSign,
  Eye,
  MapPin,
  Search,
  X,
  ArrowUpRight,
} from "lucide-react";

const sampleSavedJobs = [
  {
    id: 1,
    title: "Junior Laravel Developer",
    company: "Tech Solutions Myanmar",
    location: "Yangon, Myanmar",
    type: "Full-time",
    salary: "700,000 MMK / month",
    savedDate: "Nov 25, 2026",
    skills: ["PHP", "Laravel", "MySQL", "REST API"],
    description:
      "We are looking for a junior Laravel developer who is passionate about building scalable web applications and working with a collaborative development team.",
  },
  {
    id: 2,
    title: "React Developer",
    company: "Digital Vision",
    location: "Yangon, Myanmar",
    type: "Full-time",
    salary: "600,000 - 900,000 MMK",
    savedDate: "Nov 24, 2026",
    skills: ["React", "JavaScript", "HTML", "CSS"],
    description:
      "Join our frontend team to develop modern web applications using React and modern frontend technologies.",
  },
  {
    id: 3,
    title: "Full Stack Developer",
    company: "Myanmar Digital Group",
    location: "Yangon, Myanmar",
    type: "Full-time",
    salary: "Negotiable",
    savedDate: "Nov 22, 2026",
    skills: ["PHP", "Laravel", "React", "MySQL"],
    description:
      "We are seeking a full stack developer to build and maintain web applications using Laravel and modern frontend technologies.",
  },
  {
    id: 4,
    title: "Web Developer Intern",
    company: "Creative Studio",
    location: "Yangon, Myanmar",
    type: "Internship",
    salary: "300,000 MMK / month",
    savedDate: "Nov 20, 2026",
    skills: ["HTML", "CSS", "JavaScript"],
    description:
      "An internship opportunity for aspiring web developers to learn and contribute to real-world projects.",
  },
];

export default function SavedJobs() {
  const [jobs, setJobs] = useState(sampleSavedJobs);
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);

  const filteredJobs = jobs.filter((job) => {
    const searchValue = search.toLowerCase();

    return (
      job.title.toLowerCase().includes(searchValue) ||
      job.company.toLowerCase().includes(searchValue) ||
      job.skills.some((skill) =>
        skill.toLowerCase().includes(searchValue)
      )
    );
  });

  const handleRemove = (id) => {
    setJobs((prev) => prev.filter((job) => job.id !== id));

    if (selectedJob?.id === id) {
      setSelectedJob(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#18181B]">
            Saved Jobs
          </h1>

          <p className="mt-1 text-sm text-[#71717A]">
            Keep track of opportunities you want to explore.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-4 py-3">
          <Bookmark size={18} className="text-[#F97316]" />

          <span className="text-sm font-medium text-[#18181B]">
            {jobs.length} saved jobs
          </span>
        </div>
      </div>

      {/* Saved jobs list */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
        {/* Heading and search */}
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#18181B]">
              Your bookmarks
            </h2>

            <p className="mt-1 text-sm text-[#71717A]">
              Jobs you've saved for later
            </p>
          </div>

          <div className="relative w-full sm:max-w-[280px]">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs or companies..."
              className="w-full rounded-xl border border-[#E4E4E7] bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#F97316]"
            />
          </div>
        </div>

        {/* Cards */}
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <SavedJobCard
              key={job.id}
              job={job}
              onView={() => setSelectedJob(job)}
              onRemove={() => handleRemove(job.id)}
            />
          ))}

          {filteredJobs.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#71717A]">
                <BookmarkX size={24} />
              </div>

              <h3 className="mt-4 font-semibold text-[#18181B]">
                {jobs.length === 0
                  ? "No saved jobs yet"
                  : "No jobs found"}
              </h3>

              <p className="mt-2 text-sm text-[#71717A]">
                {jobs.length === 0
                  ? "Save interesting jobs to keep them here."
                  : "Try searching with a different keyword."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Job details modal */}
      {selectedJob && (
        <JobDetails
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onRemove={() => handleRemove(selectedJob.id)}
        />
      )}
    </div>
  );
}

/* Saved Job Card */
function SavedJobCard({ job, onView, onRemove }) {
  return (
    <div className="rounded-xl border border-[#E4E4E7] p-4 transition hover:border-[#FED7AA] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        {/* Job information */}
        <div className="flex min-w-0 gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#18181B] text-white">
            <Building2 size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-[#18181B]">
              {job.title}
            </h3>

            <p className="mt-1 text-sm text-[#71717A]">
              {job.company}
            </p>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#71717A]">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} />
                {job.location}
              </span>

              <span className="flex items-center gap-1.5">
                <BriefcaseBusiness size={14} />
                {job.type}
              </span>
            </div>
          </div>
        </div>

        {/* Remove */}
        <button
          onClick={onRemove}
          title="Remove saved job"
          className="flex w-fit items-center gap-2 rounded-lg p-2 text-[#71717A] transition hover:bg-red-50 hover:text-red-600"
        >
          <BookmarkX size={18} />
          <span className="text-xs font-medium sm:hidden">
            Remove saved job
          </span>
        </button>
      </div>

      {/* Footer */}
      <div className="mt-5 flex flex-col gap-3 border-t border-[#F4F4F5] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-sm font-medium text-[#18181B]">
            <DollarSign size={16} className="text-[#71717A]" />
            {job.salary}
          </p>

          <p className="flex items-center gap-2 text-xs text-[#71717A]">
            <CalendarDays size={15} />
            Saved {job.savedDate}
          </p>
        </div>

        <button
          onClick={onView}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-sm font-medium text-[#18181B] transition hover:border-[#F97316] hover:bg-[#FFF7ED]"
        >
          <Eye size={16} />
          View details
          <ArrowUpRight size={15} />
        </button>
      </div>
    </div>
  );
}

/* Job Details Modal */
function JobDetails({ job, onClose, onRemove }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-[#71717A]">{job.company}</p>

            <h2 className="mt-1 text-xl font-bold text-[#18181B]">
              {job.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#71717A] hover:bg-[#F4F4F5]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Info */}
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[#F4F4F5] px-3 py-2 text-sm text-[#18181B]">
            {job.type}
          </span>

          <span className="rounded-lg bg-[#F4F4F5] px-3 py-2 text-sm text-[#18181B]">
            {job.location}
          </span>
        </div>

        {/* Salary */}
        <div className="mt-5 rounded-xl border border-[#E4E4E7] p-4">
          <p className="text-xs font-medium text-[#71717A]">
            Salary
          </p>

          <p className="mt-2 font-semibold text-[#18181B]">
            {job.salary}
          </p>
        </div>

        {/* Skills */}
        <div className="mt-6">
          <h3 className="font-semibold text-[#18181B]">
            Required skills
          </h3>

          <div className="mt-3 flex flex-wrap gap-2">
            {job.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#18181B]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="mt-6">
          <h3 className="font-semibold text-[#18181B]">
            About this position
          </h3>

          <div className="mt-3 rounded-xl bg-[#FAFAFA] p-4 text-sm leading-7 text-[#52525B]">
            {job.description}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onRemove}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <BookmarkX size={18} />
            Remove saved job
          </button>

          <button
            onClick={() => alert("Apply job UI demo")}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F97316] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
          >
            Apply now
            <ArrowUpRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
