
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  BriefcaseBusiness,
  Users,
  Eye,
  Pencil,
  MoreHorizontal,
  MapPin,
  Clock3,
  CalendarDays,
  SlidersHorizontal,
  ChevronDown,
  Copy,
  Archive,
  Trash2,
} from "lucide-react";

const initialJobs = [
  {
    id: 1,
    title: "Frontend Developer",
    department: "Engineering",
    type: "Full-time",
    location: "Yangon, Myanmar",
    workplace: "Hybrid",
    salary: "800,000 - 1,200,000 MMK",
    applicants: 32,
    views: 245,
    posted: "2 days ago",
    status: "Active",
  },
  {
    id: 2,
    title: "UI/UX Designer",
    department: "Design",
    type: "Full-time",
    location: "Yangon, Myanmar",
    workplace: "On-site",
    salary: "700,000 - 1,000,000 MMK",
    applicants: 18,
    views: 186,
    posted: "4 days ago",
    status: "Active",
  },
  {
    id: 3,
    title: "Backend Developer",
    department: "Engineering",
    type: "Full-time",
    location: "Remote",
    workplace: "Remote",
    salary: "900,000 - 1,500,000 MMK",
    applicants: 45,
    views: 312,
    posted: "1 week ago",
    status: "Active",
  },
  {
    id: 4,
    title: "Digital Marketing Intern",
    department: "Marketing",
    type: "Internship",
    location: "Yangon, Myanmar",
    workplace: "On-site",
    salary: "200,000 - 300,000 MMK",
    applicants: 24,
    views: 158,
    posted: "1 week ago",
    status: "Draft",
  },
  {
    id: 5,
    title: "Human Resources Executive",
    department: "Human Resources",
    type: "Full-time",
    location: "Mandalay, Myanmar",
    workplace: "Hybrid",
    salary: "600,000 - 850,000 MMK",
    applicants: 0,
    views: 0,
    posted: "2 weeks ago",
    status: "Closed",
  },
  {
    id: 6,
    title: "Junior React Developer",
    department: "Engineering",
    type: "Part-time",
    location: "Remote",
    workplace: "Remote",
    salary: "400,000 - 600,000 MMK",
    applicants: 12,
    views: 98,
    posted: "3 days ago",
    status: "Paused",
  },
];

const statusStyles = {
  Active: "bg-emerald-50 text-emerald-700",
  Draft: "bg-zinc-100 text-zinc-600",
  Paused: "bg-amber-50 text-amber-700",
  Closed: "bg-red-50 text-red-600",
};

export default function JobManagement() {
  const [jobs, setJobs] = useState(initialJobs);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [openMenu, setOpenMenu] = useState(null);

  const stats = useMemo(
    () => [
      {
        label: "Total Jobs",
        value: jobs.length,
        icon: BriefcaseBusiness,
      },
      {
        label: "Active Jobs",
        value: jobs.filter((job) => job.status === "Active").length,
        icon: BriefcaseBusiness,
      },
      {
        label: "Total Applicants",
        value: jobs.reduce((sum, job) => sum + job.applicants, 0),
        icon: Users,
      },
      {
        label: "Total Views",
        value: jobs.reduce((sum, job) => sum + job.views, 0),
        icon: Eye,
      },
    ],
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.department.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || job.status === statusFilter;

      const matchesType =
        typeFilter === "All" || job.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [jobs, search, statusFilter, typeFilter]);

  const updateStatus = (id, status) => {
    setJobs((current) =>
      current.map((job) =>
        job.id === id ? { ...job, status } : job
      )
    );
    setOpenMenu(null);
  };

  const deleteJob = (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    setJobs((current) => current.filter((job) => job.id !== id));
    setOpenMenu(null);
  };

  const duplicateJob = (job) => {
    const duplicated = {
      ...job,
      id: Date.now(),
      title: `${job.title} (Copy)`,
      applicants: 0,
      views: 0,
      status: "Draft",
      posted: "Just now",
    };

    setJobs((current) => [duplicated, ...current]);
    setOpenMenu(null);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div className="max-w-[1500px] mx-auto">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
              <span>Company</span>
              <span>/</span>
              <span className="text-zinc-600">Job Management</span>
            </div>

            <h1 className="text-2xl font-bold text-[#18181B]">
              Job Management
            </h1>

            <p className="text-sm text-zinc-500 mt-1">
              Manage your job postings and track recruitment performance.
            </p>
          </div>

          <button
            type="button"
            onClick={() => alert("Connect this button to your Create Job page.")}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#18181B] text-white text-sm font-semibold hover:bg-zinc-700 transition-colors shadow-sm"
          >
            <Plus size={18} />
            Post a Job
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="bg-white border border-zinc-200 rounded-2xl p-5 hover:border-zinc-300 hover:shadow-sm transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-zinc-500 font-medium">
                    {stat.label}
                  </p>

                  <div className="w-10 h-10 rounded-xl bg-zinc-100 text-[#18181B] flex items-center justify-center">
                    <Icon size={19} strokeWidth={1.8} />
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-[#18181B]">
                  {stat.value.toLocaleString()}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Job Listing Container */}
        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">

          {/* Listing Header */}
          <div className="p-5 md:p-6 border-b border-zinc-100">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#18181B]">
                  Your Job Postings
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  View and manage all your published and saved job postings.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">

                {/* Search */}
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />

                  <input
                    type="text"
                    placeholder="Search job title..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition"
                  />
                </div>

                {/* Status Filter */}
                <div className="relative">
                  <SlidersHorizontal
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="appearance-none w-full sm:w-36 pl-9 pr-8 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm text-zinc-600 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 cursor-pointer transition"
                  >
                    <option value="All">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Paused">Paused</option>
                    <option value="Closed">Closed</option>
                  </select>

                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />
                </div>

                {/* Job Type Filter */}
                <div className="relative">
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="appearance-none w-full sm:w-36 px-3 pr-8 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm text-zinc-600 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 cursor-pointer transition"
                  >
                    <option value="All">All Types</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                  </select>

                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Job List */}
          <div className="divide-y divide-zinc-100">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-5 md:px-6 hover:bg-zinc-50/70 transition-colors"
                >
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">

                    {/* Job Information */}
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-11 h-11 shrink-0 rounded-xl bg-zinc-100 text-[#18181B] flex items-center justify-center">
                        <BriefcaseBusiness size={20} strokeWidth={1.8} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <h3 className="font-semibold text-[#18181B] text-sm md:text-base">
                            {job.title}
                          </h3>

                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${statusStyles[job.status]}`}
                          >
                            {job.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500">
                          <span className="flex items-center gap-1.5">
                            <BriefcaseBusiness size={14} />
                            {job.department}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Clock3 size={14} />
                            {job.type}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <MapPin size={14} />
                            {job.location}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={14} />
                            {job.posted}
                          </span>
                        </div>

                        <p className="text-xs text-zinc-400 mt-2">
                          {job.salary} · {job.workplace}
                        </p>
                      </div>
                    </div>

                    {/* Performance & Actions */}
                    <div className="flex items-center justify-between xl:justify-end gap-6 xl:gap-8">
                      <div className="flex items-center gap-5">
                        <div>
                          <p className="text-base font-bold text-[#18181B]">
                            {job.applicants}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            Applicants
                          </p>
                        </div>

                        <div>
                          <p className="text-base font-bold text-[#18181B]">
                            {job.views}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            Views
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          title="View Applicants"
                          onClick={() => alert(`View applicants for ${job.title}`)}
                          className="w-9 h-9 rounded-xl border border-zinc-200 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 flex items-center justify-center transition"
                        >
                          <Users size={16} />
                        </button>

                        <button
                          type="button"
                          title="Edit Job"
                          onClick={() => alert(`Edit ${job.title}`)}
                          className="w-9 h-9 rounded-xl border border-zinc-200 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 flex items-center justify-center transition"
                        >
                          <Pencil size={15} />
                        </button>

                        <div className="relative">
                          <button
                            type="button"
                            title="More actions"
                            onClick={() =>
                              setOpenMenu(openMenu === job.id ? null : job.id)
                            }
                            className="w-9 h-9 rounded-xl border border-zinc-200 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 flex items-center justify-center transition"
                          >
                            <MoreHorizontal size={18} />
                          </button>

                          {openMenu === job.id && (
                            <div className="absolute right-0 top-11 z-20 w-48 bg-white border border-zinc-200 rounded-xl shadow-lg py-2">
                              <button
                                type="button"
                                onClick={() => duplicateJob(job)}
                                className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-zinc-600 hover:bg-zinc-50"
                              >
                                <Copy size={14} />
                                Duplicate Job
                              </button>

                              {job.status !== "Active" && (
                                <button
                                  type="button"
                                  onClick={() => updateStatus(job.id, "Active")}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-emerald-600 hover:bg-emerald-50"
                                >
                                  <BriefcaseBusiness size={14} />
                                  Activate Job
                                </button>
                              )}

                              {job.status === "Active" && (
                                <button
                                  type="button"
                                  onClick={() => updateStatus(job.id, "Paused")}
                                  className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-amber-600 hover:bg-amber-50"
                                >
                                  <Archive size={14} />
                                  Pause Job
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => deleteJob(job.id)}
                                className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-red-600 hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                                Delete Job
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-16 px-5 text-center">
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-zinc-100 flex items-center justify-center text-zinc-400">
                  <BriefcaseBusiness size={25} />
                </div>

                <h3 className="font-semibold text-[#18181B]">
                  No jobs found
                </h3>

                <p className="text-sm text-zinc-500 mt-1">
                  Try changing your search or filter criteria.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
                    setTypeFilter("All");
                  }}
                  className="mt-4 text-sm font-semibold text-[#2563EB] hover:text-blue-700"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 md:px-6 py-4 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-zinc-400">
              Showing {filteredJobs.length} of {jobs.length} job postings
            </p>

            <p className="text-xs text-zinc-400">
              Job data is currently sample data
            </p>
          </div>
        </div>
      </div>

      {/* Close menu when clicking outside */}
      {openMenu !== null && (
        <button
          type="button"
          aria-label="Close action menu"
          onClick={() => setOpenMenu(null)}
          className="fixed inset-0 z-10 cursor-default"
        />
      )}
    </div>
  );
}
