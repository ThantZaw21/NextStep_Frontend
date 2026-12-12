import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import api from "../../../../services/axios";
export default function SavedJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");

  // Fetch saved jobs from Laravel.
  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/v1/saved-jobs");

      // Your Axios instance returns response.data directly.
      setJobs(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.error("Failed to fetch saved jobs:", error);

      if (error.response?.status === 401) {
        setError("Your session has expired. Please log in again.");
        return;
      }

      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load saved jobs. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  // Convert backend records into the fields used by the UI.
  const formattedJobs = useMemo(() => {
    return jobs
      .filter((savedJob) => savedJob.job)
      .map((savedJob) => {
        const job = savedJob.job;
        const company = job.company;

        const salary = job.salary;

        let salaryText = "Negotiable";

        if (salary && typeof salary === "object") {
          const minimum = salary.minimum;
          const maximum = salary.maximum;
          const currency = salary.currency || "MMK";
          const period = salary.period || "";

          if (minimum && maximum) {
            salaryText = `${Number(minimum).toLocaleString()} - ${Number(maximum).toLocaleString()} ${currency}`;
          } else if (minimum || maximum) {
            salaryText = `${Number(minimum || maximum).toLocaleString()} ${currency}`;
          }

          if (period) {
            salaryText += ` / ${period}`;
          }
        } else if (typeof salary === "string" && salary) {
          salaryText = salary;
        }

        const skills = Array.isArray(job.skills)
          ? job.skills
              .map((skill) =>
                typeof skill === "string"
                  ? skill
                  : skill.name || skill.label || "",
              )
              .filter(Boolean)
          : [];

        return {
          id: job.id,
          savedJobId: savedJob.id,
          title: job.title || "Untitled position",
          company:
            company?.name || company?.company_name || "Company not specified",
          location: job.location || "Location not specified",
          type:
            job.employment_type?.label ||
            job.employment_type ||
            job.type?.label ||
            job.type ||
            "Not specified",
          salary: salaryText,
          savedDate: savedJob.created_at
            ? new Date(savedJob.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "Recently saved",
          skills,
          description: job.description || "No job description available.",
        };
      });
  }, [jobs]);

  // Search saved jobs.
  const filteredJobs = formattedJobs.filter((job) => {
    const searchValue = search.toLowerCase();

    return (
      job.title.toLowerCase().includes(searchValue) ||
      job.company.toLowerCase().includes(searchValue) ||
      job.skills.some((skill) => skill.toLowerCase().includes(searchValue))
    );
  });

  // Remove a saved job through Laravel.
  const handleRemove = async (job) => {
    if (removingId !== null) return;

    try {
      setRemovingId(job.id);

      await api.delete(`/v1/saved-jobs/${job.id}`);

      setJobs((previousJobs) =>
        previousJobs.filter((savedJob) => savedJob.job_id !== job.id),
      );

      if (selectedJob?.id === job.id) {
        setSelectedJob(null);
      }
    } catch (error) {
      console.error("Failed to remove saved job:", error);

      alert(
        error.response?.data?.message ||
          error.message ||
          "Unable to remove saved job.",
      );
    } finally {
      setRemovingId(null);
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
            {formattedJobs.length} saved jobs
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

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center text-sm text-[#71717A]">
            Loading your saved jobs...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={fetchSavedJobs}
              className="mt-4 rounded-xl bg-[#18181B] px-5 py-2.5 text-sm font-medium text-white"
            >
              Try again
            </button>
          </div>
        )}

        {/* Cards */}
        {!loading && !error && (
          <div className="space-y-4">
            {filteredJobs.map((job) => (
              <SavedJobCard
                key={job.savedJobId}
                job={job}
                removing={removingId === job.id}
                onView={() => setSelectedJob(job)}
                onRemove={() => handleRemove(job)}
              />
            ))}

            {filteredJobs.length === 0 && (
              <div className="py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#71717A]">
                  <BookmarkX size={24} />
                </div>

                <h3 className="mt-4 font-semibold text-[#18181B]">
                  {formattedJobs.length === 0
                    ? "No saved jobs yet"
                    : "No jobs found"}
                </h3>

                <p className="mt-2 text-sm text-[#71717A]">
                  {formattedJobs.length === 0
                    ? "Save interesting jobs to keep them here."
                    : "Try searching with a different keyword."}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Job details modal */}
      {selectedJob && (
        <JobDetails
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onRemove={() => handleRemove(selectedJob)}
          onApply={() => navigate(`/jobs/${selectedJob.id}`)}
        />
      )}
    </div>
  );
}

/* Saved Job Card */
function SavedJobCard({ job, onView, onRemove, removing }) {
  return (
    <div className="rounded-xl border border-[#E4E4E7] p-4 transition hover:border-[#FED7AA] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#18181B] text-white">
            <Building2 size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-[#18181B]">{job.title}</h3>

            <p className="mt-1 text-sm text-[#71717A]">{job.company}</p>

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

        <button
          onClick={onRemove}
          disabled={removing}
          title="Remove saved job"
          className="flex w-fit items-center gap-2 rounded-lg p-2 text-[#71717A] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        >
          <BookmarkX size={18} />
          <span className="text-xs font-medium sm:hidden">
            {removing ? "Removing..." : "Remove saved job"}
          </span>
        </button>
      </div>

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
function JobDetails({ job, onClose, onRemove, onApply }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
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

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[#F4F4F5] px-3 py-2 text-sm text-[#18181B]">
            {job.type}
          </span>

          <span className="rounded-lg bg-[#F4F4F5] px-3 py-2 text-sm text-[#18181B]">
            {job.location}
          </span>
        </div>

        <div className="mt-5 rounded-xl border border-[#E4E4E7] p-4">
          <p className="text-xs font-medium text-[#71717A]">Salary</p>

          <p className="mt-2 font-semibold text-[#18181B]">{job.salary}</p>
        </div>

        <div className="mt-6">
          <h3 className="font-semibold text-[#18181B]">Required skills</h3>

          <div className="mt-3 flex flex-wrap gap-2">
            {job.skills.length > 0 ? (
              job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#18181B]"
                >
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-sm text-[#71717A]">No skills specified.</p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <h3 className="font-semibold text-[#18181B]">About this position</h3>

          <div className="mt-3 rounded-xl bg-[#FAFAFA] p-4 text-sm leading-7 text-[#52525B]">
            {job.description}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onRemove}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <BookmarkX size={18} />
            Remove saved job
          </button>

          <button
            onClick={onApply}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F97316] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
          >
            View job
            <ArrowUpRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
