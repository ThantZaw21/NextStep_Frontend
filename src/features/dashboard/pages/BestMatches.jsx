import { useState } from "react";
import {
  BriefcaseBusiness,
  MapPin,
  Bookmark,
  BookmarkCheck,
  Building2,
  Search,
  Sparkles,
  ArrowUpRight,
  X,
  DollarSign,
} from "lucide-react";

const sampleJobs = [
  {
    id: 1,
    title: "Junior Laravel Developer",
    company: "Tech Solutions Myanmar",
    location: "Yangon, Myanmar",
    type: "Full-time",
    salary: "700,000 MMK / month",
    match: 95,
    posted: "2 days ago",
    skills: ["PHP", "Laravel", "MySQL", "REST API"],
    missingSkills: ["Docker"],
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
    match: 89,
    posted: "1 day ago",
    skills: ["React", "JavaScript", "HTML", "CSS"],
    missingSkills: ["TypeScript"],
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
    match: 82,
    posted: "3 days ago",
    skills: ["PHP", "Laravel", "React", "MySQL"],
    missingSkills: ["Redis", "Docker"],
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
    match: 76,
    posted: "5 days ago",
    skills: ["HTML", "CSS", "JavaScript"],
    missingSkills: ["Vue.js"],
    description:
      "An internship opportunity for aspiring web developers to learn and contribute to real-world projects.",
  },
  {
    id: 5,
    title: "Backend Developer",
    company: "Future Tech",
    location: "Yangon, Myanmar",
    type: "Full-time",
    salary: "800,000 MMK / month",
    match: 68,
    posted: "4 days ago",
    skills: ["PHP", "MySQL", "REST API"],
    missingSkills: ["Node.js", "Redis"],
    description:
      "Develop and maintain backend services, APIs and database systems for our growing technology platform.",
  },
];

const filters = ["All", "80%+", "60%+"];

export default function BestMatches() {
  const [jobs] = useState(sampleJobs);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [savedJobs, setSavedJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);

  const filteredJobs = jobs.filter((job) => {
    const matchesFilter =
      filter === "All"
        ? true
        : filter === "80%+"
          ? job.match >= 80
          : job.match >= 60;

    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase()) ||
      job.skills.some((skill) =>
        skill.toLowerCase().includes(search.toLowerCase())
      );

    return matchesFilter && matchesSearch;
  });

  const handleSave = (id) => {
    setSavedJobs((prev) =>
      prev.includes(id)
        ? prev.filter((jobId) => jobId !== id)
        : [...prev, id]
    );
  };

  const highMatches = jobs.filter((job) => job.match >= 80).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#18181B]">
            Best Matches
          </h1>

          <p className="mt-1 text-sm text-[#71717A]">
            Discover opportunities that match your skills and profile.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-4 py-3">
          <Sparkles size={18} className="text-[#F97316]" />

          <span className="text-sm font-medium text-[#18181B]">
            {highMatches} strong matches
          </span>
        </div>
      </div>

      {/* Match summary */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={20} className="text-[#F97316]" />

              <h2 className="text-lg font-semibold text-[#18181B]">
                Your job recommendations
              </h2>
            </div>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#71717A]">
              Jobs are ranked based on how closely their required skills
              match your profile.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-[#FAFAFA] p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF7ED] text-[#F97316]">
              <BriefcaseBusiness size={22} />
            </div>

            <div>
              <p className="text-2xl font-bold text-[#18181B]">
                {jobs.length}
              </p>

              <p className="text-xs text-[#71717A]">
                Recommended jobs
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Job list */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
        {/* Header and search */}
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#18181B]">
              Jobs matched to you
            </h2>

            <p className="mt-1 text-sm text-[#71717A]">
              Ranked by skill compatibility
            </p>
          </div>

          <div className="relative w-full lg:max-w-[280px]">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs or skills..."
              className="w-full rounded-xl border border-[#E4E4E7] bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#F97316]"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-5 flex gap-2">
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === item
                  ? "bg-[#18181B] text-white"
                  : "bg-[#F4F4F5] text-[#71717A] hover:bg-[#E4E4E7]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Cards */}
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <MatchCard
              key={job.id}
              job={job}
              isSaved={savedJobs.includes(job.id)}
              onSave={() => handleSave(job.id)}
              onView={() => setSelectedJob(job)}
            />
          ))}

          {filteredJobs.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#71717A]">
                <Search size={24} />
              </div>

              <h3 className="mt-4 font-semibold text-[#18181B]">
                No matching jobs found
              </h3>

              <p className="mt-2 text-sm text-[#71717A]">
                Try adjusting your search or match filter.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Job details modal */}
      {selectedJob && (
        <JobDetails
          job={selectedJob}
          isSaved={savedJobs.includes(selectedJob.id)}
          onSave={() => handleSave(selectedJob.id)}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  );
}

/* Match Card */
function MatchCard({ job, isSaved, onSave, onView }) {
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

        {/* Match score */}
        <MatchScore score={job.match} />
      </div>

      {/* Skills */}
      <div className="mt-5">
        <p className="mb-2 text-xs font-semibold text-[#71717A]">
          MATCHED SKILLS
        </p>

        <div className="flex flex-wrap gap-2">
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

      {/* Footer */}
      <div className="mt-5 flex flex-col gap-3 border-t border-[#F4F4F5] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-sm font-medium text-[#18181B]">
            <DollarSign size={16} className="text-[#71717A]" />
            {job.salary}
          </p>

          <p className="text-xs text-[#71717A]">
            Posted {job.posted}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onSave}
            title={isSaved ? "Unsave job" : "Save job"}
            className="flex items-center justify-center rounded-xl border border-[#E4E4E7] p-3 text-[#71717A] transition hover:border-[#F97316] hover:bg-[#FFF7ED] hover:text-[#F97316]"
          >
            {isSaved ? (
              <BookmarkCheck size={18} className="text-[#F97316]" />
            ) : (
              <Bookmark size={18} />
            )}
          </button>

          <button
            onClick={onView}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-sm font-medium text-[#18181B] transition hover:border-[#F97316] hover:bg-[#FFF7ED]"
          >
            View details
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* Match Score */
function MatchScore({ score }) {
  const scoreColor =
    score >= 80
      ? "text-green-600"
      : score >= 60
        ? "text-[#F97316]"
        : "text-[#71717A]";

  return (
    <div className="flex shrink-0 items-center gap-3 rounded-xl bg-[#FAFAFA] p-3">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-full border-[3px] ${
          score >= 80
            ? "border-green-500"
            : score >= 60
              ? "border-orange-400"
              : "border-gray-300"
        }`}
      >
        <span className={`text-sm font-bold ${scoreColor}`}>
          {score}%
        </span>
      </div>

      <div>
        <p className="text-xs font-semibold text-[#18181B]">
          Match score
        </p>

        <p className={`mt-1 text-xs font-medium ${scoreColor}`}>
          {score >= 80
            ? "Strong match"
            : score >= 60
              ? "Good match"
              : "Fair match"}
        </p>
      </div>
    </div>
  );
}

/* Job Details Modal */
function JobDetails({ job, isSaved, onSave, onClose }) {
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

        {/* Match */}
        <div className="mt-5">
          <MatchScore score={job.match} />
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
            Matching skills
          </h3>

          <div className="mt-3 flex flex-wrap gap-2">
            {job.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Missing skills */}
        {job.missingSkills.length > 0 && (
          <div className="mt-5">
            <h3 className="font-semibold text-[#18181B]">
              Skills you could improve
            </h3>

            <p className="mt-1 text-xs text-[#71717A]">
              These skills are listed in the job requirements but are
              not included in your matching skills.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {job.missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#71717A]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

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
            onClick={onSave}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] px-4 py-3 text-sm font-semibold text-[#18181B] transition hover:border-[#F97316] hover:bg-[#FFF7ED]"
          >
            {isSaved ? (
              <BookmarkCheck size={18} className="text-[#F97316]" />
            ) : (
              <Bookmark size={18} />
            )}

            {isSaved ? "Saved" : "Save job"}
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
