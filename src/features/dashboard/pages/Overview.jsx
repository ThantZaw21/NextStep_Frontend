
import {
  ArrowRight,
  BriefcaseBusiness,
  Bookmark,
  Target,
  FileText,
  MapPin,
  Clock3,
  CheckCircle2,
  Eye,
} from "lucide-react";

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-[22px] bg-white p-5">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-[#71717A]">{title}</p>
        <div className="rounded-xl bg-[#FFF7ED] p-2.5">
          <Icon size={19} className="text-[#F97316]" />
        </div>
      </div>

      <h3 className="text-3xl font-semibold tracking-tight text-[#18181B]">
        {value}
      </h3>

      <p className="mt-1 text-xs text-[#A1A1AA]">{description}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    "Under Review": "bg-blue-50 text-blue-700",
    Shortlisted: "bg-orange-50 text-orange-700",
    Pending: "bg-zinc-100 text-zinc-600",
    Accepted: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-600",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-zinc-100 text-zinc-600"
      }`}
    >
      {status}
    </span>
  );
}

function SectionHeading({ title, action, onClick }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-lg font-semibold text-[#18181B]">{title}</h2>

      {action && (
        <button
          onClick={onClick}
          className="flex items-center gap-1 text-sm font-medium text-[#F97316] hover:text-[#EA580C]"
        >
          {action}
          <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[22px] bg-white px-5 py-12 text-center">
      <div className="mb-3 rounded-full bg-[#FFF7ED] p-4">
        <BriefcaseBusiness size={24} className="text-[#F97316]" />
      </div>
      <p className="font-medium text-[#18181B]">{message}</p>
      <p className="mt-1 text-sm text-[#A1A1AA]">
        Your activity will appear here.
      </p>
    </div>
  );
}

export default function Overview({
  user = { name: "Thant" },
  applications = [],
  jobs = [],
  savedJobs = [],
  onNavigate = () => {},
  onSaveJob = () => {},
  onApplyJob = () => {},
}) {
  const shortlistedCount = applications.filter(
    (application) => application.status === "Shortlisted"
  ).length;

  const savedCount =
    savedJobs instanceof Set ? savedJobs.size : savedJobs.length;

  const recentApplications = [...applications].slice(0, 3);
  const recommendedJobs = [...jobs]
    .sort((a, b) => (b.match || 0) - (a.match || 0))
    .slice(0, 3);

  return (
    <div className="space-y-7">
      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#18181B] sm:text-[36px]">
            Hi, {user?.name?.split(" ")[0] || "there"}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#71717A] sm:text-base">
            Track your applications, discover opportunities, and take the next
            step in your career.
          </p>
        </div>

        <button
          onClick={() => onNavigate("browse")}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#333333]"
        >
          Find jobs
          <ArrowRight size={16} />
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Applications"
          value={applications.length}
          description="Total jobs applied"
          icon={FileText}
        />

        <StatCard
          title="Saved Jobs"
          value={savedCount}
          description="Jobs saved for later"
          icon={Bookmark}
        />

        <StatCard
          title="Shortlisted"
          value={shortlistedCount}
          description="Applications shortlisted"
          icon={CheckCircle2}
        />

        <StatCard
          title="Job Matches"
          value={jobs.length}
          description="Recommended opportunities"
          icon={Target}
        />
      </section>

      {/* Recent Applications */}
      <section>
        <SectionHeading
          title="Recent Applications"
          action="View all"
          onClick={() => onNavigate("applications")}
        />

        {recentApplications.length > 0 ? (
          <div className="overflow-hidden rounded-[22px] bg-white">
            {recentApplications.map((application, index) => (
              <div
                key={application.id}
                className={`flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center ${
                  index !== recentApplications.length - 1
                    ? "border-b border-[#F0F0F0]"
                    : ""
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] font-semibold text-[#F97316]">
                    {application.logo || application.company?.charAt(0)}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-[#18181B]">
                      {application.position}
                    </h3>
                    <p className="mt-1 text-sm text-[#71717A]">
                      {application.company}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  <span className="text-xs text-[#A1A1AA]">
                    {application.date}
                  </span>
                  <StatusBadge status={application.status} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No applications yet" />
        )}
      </section>

      {/* Recommended Jobs */}
      <section>
        <SectionHeading
          title="Recommended Jobs"
          action="Explore jobs"
          onClick={() => onNavigate("browse")}
        />

        {recommendedJobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {recommendedJobs.map((job) => {
              const isSaved =
                savedJobs instanceof Set
                  ? savedJobs.has(job.id)
                  : savedJobs.some(
                      (saved) =>
                        saved === job.id || saved?.id === job.id
                    );

              return (
                <div
                  key={job.id}
                  className="rounded-[22px] bg-white p-5 transition hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] text-lg font-semibold text-[#F97316]">
                        {job.logo || job.company?.charAt(0)}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#18181B]">
                          {job.position}
                        </h3>
                        <p className="mt-1 truncate text-sm text-[#71717A]">
                          {job.company}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onSaveJob(job.id)}
                      title={isSaved ? "Remove saved job" : "Save job"}
                      className={`rounded-full p-2 transition ${
                        isSaved
                          ? "bg-[#FFF7ED] text-[#F97316]"
                          : "bg-[#F4F4F5] text-[#71717A] hover:text-[#F97316]"
                      }`}
                    >
                      <Bookmark size={17} fill={isSaved ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#71717A]">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {job.location}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock3 size={14} />
                      {job.type}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F0F0F0] pt-4">
                    <div>
                      <p className="text-sm font-medium text-[#18181B]">
                        {job.salary || "Negotiable"}
                      </p>
                      {job.match != null && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#F97316]">
                          <Target size={13} />
                          {job.match}% match
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => onApplyJob(job)}
                      className="rounded-full bg-[#18181B] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#333333]"
                    >
                      View job
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState message="No recommendations available" />
        )}
      </section>
    </div>
  );
}
