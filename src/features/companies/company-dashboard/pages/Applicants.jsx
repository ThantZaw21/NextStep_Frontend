
import { useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  Clock3,
  UserX,
  MapPin,
  CalendarDays,
  Eye,
  Download,
  ChevronDown,
  SlidersHorizontal,
  Mail,
  X,
  FileText,
  BriefcaseBusiness,
} from "lucide-react";

const initialApplicants = [
  {
    id: 1,
    name: "Aung Kyaw",
    email: "aungkyaw@example.com",
    position: "Frontend Developer",
    type: "Full-time",
    experience: "2 years experience",
    location: "Yangon, Myanmar",
    applied: "2 days ago",
    status: "Pending",
    initials: "AK",
    skills: ["React", "JavaScript", "Tailwind CSS"],
    match: 92,
  },
  {
    id: 2,
    name: "Su Myat",
    email: "sumyat@example.com",
    position: "UI/UX Designer",
    type: "Full-time",
    experience: "3 years experience",
    location: "Mandalay, Myanmar",
    applied: "3 days ago",
    status: "Shortlisted",
    initials: "SM",
    skills: ["Figma", "UI Design", "Prototyping"],
    match: 95,
  },
  {
    id: 3,
    name: "Min Thu",
    email: "minthu@example.com",
    position: "Backend Developer",
    type: "Full-time",
    experience: "1 year experience",
    location: "Yangon, Myanmar",
    applied: "4 days ago",
    status: "Rejected",
    initials: "MT",
    skills: ["PHP", "Laravel", "MySQL"],
    match: 68,
  },
  {
    id: 4,
    name: "Ei Phyu",
    email: "eiphyu@example.com",
    position: "Frontend Developer",
    type: "Full-time",
    experience: "Fresh Graduate",
    location: "Naypyidaw, Myanmar",
    applied: "5 days ago",
    status: "Interview",
    initials: "EP",
    skills: ["HTML", "CSS", "JavaScript"],
    match: 85,
  },
  {
    id: 5,
    name: "Kyaw Zin",
    email: "kyawzin@example.com",
    position: "Backend Developer",
    type: "Full-time",
    experience: "4 years experience",
    location: "Yangon, Myanmar",
    applied: "1 week ago",
    status: "Pending",
    initials: "KZ",
    skills: ["Laravel", "Node.js", "PostgreSQL"],
    match: 89,
  },
  {
    id: 6,
    name: "May Thiri",
    email: "maythiri@example.com",
    position: "UI/UX Designer",
    type: "Full-time",
    experience: "2 years experience",
    location: "Yangon, Myanmar",
    applied: "1 week ago",
    status: "Shortlisted",
    initials: "MT",
    skills: ["Figma", "Adobe XD", "Research"],
    match: 91,
  },
];

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700",
  Shortlisted: "bg-emerald-50 text-emerald-700",
  Interview: "bg-blue-50 text-blue-700",
  Rejected: "bg-red-50 text-red-600",
  Hired: "bg-violet-50 text-violet-700",
};

export default function Applicants() {
  const [applicants, setApplicants] = useState(initialApplicants);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [jobFilter, setJobFilter] = useState("All");
  const [selectedApplicant, setSelectedApplicant] = useState(null);

  const stats = useMemo(
    () => [
      {
        label: "Total Applicants",
        value: applicants.length,
        icon: Users,
        color: "bg-zinc-100 text-[#18181B]",
      },
      {
        label: "Pending Review",
        value: applicants.filter((a) => a.status === "Pending").length,
        icon: Clock3,
        color: "bg-amber-50 text-amber-600",
      },
      {
        label: "Shortlisted",
        value: applicants.filter((a) => a.status === "Shortlisted").length,
        icon: UserCheck,
        color: "bg-emerald-50 text-emerald-600",
      },
      {
        label: "Rejected",
        value: applicants.filter((a) => a.status === "Rejected").length,
        icon: UserX,
        color: "bg-red-50 text-red-600",
      },
    ],
    [applicants]
  );

  const filteredApplicants = useMemo(() => {
    return applicants.filter((applicant) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        applicant.name.toLowerCase().includes(keyword) ||
        applicant.email.toLowerCase().includes(keyword) ||
        applicant.position.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "All" || applicant.status === statusFilter;

      const matchesJob =
        jobFilter === "All" || applicant.position === jobFilter;

      return matchesSearch && matchesStatus && matchesJob;
    });
  }, [applicants, search, statusFilter, jobFilter]);

  const updateStatus = (id, status) => {
    setApplicants((current) =>
      current.map((applicant) =>
        applicant.id === id ? { ...applicant, status } : applicant
      )
    );

    setSelectedApplicant((current) =>
      current?.id === id ? { ...current, status } : current
    );
  };

  const jobTitles = [...new Set(applicants.map((a) => a.position))];

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div className="max-w-[1500px] mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
              <span>Company</span>
              <span>/</span>
              <span className="text-zinc-600">Applicants</span>
            </div>

            <h1 className="text-2xl font-bold text-[#18181B]">
              Applicants
            </h1>

            <p className="text-sm text-zinc-500 mt-1">
              Review candidates and manage your recruitment process.
            </p>
          </div>

          <button
            type="button"
            onClick={() => alert("Export applicants will be connected later.")}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition"
          >
            <Download size={17} />
            Export Applicants
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="bg-white border border-zinc-200 rounded-xl p-5"
              >
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-zinc-500 font-medium">
                    {stat.label}
                  </p>

                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}
                  >
                    <Icon size={19} />
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-[#18181B]">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Applicants List */}
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">

          {/* Filters */}
          <div className="p-5 md:p-6 border-b border-zinc-100">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#18181B]">
                  Candidate Applications
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  Review and manage applications submitted to your jobs.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search candidates..."
                    className="w-full sm:w-60 pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="relative">
                  <SlidersHorizontal
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="appearance-none w-full sm:w-40 pl-9 pr-8 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-600 outline-none cursor-pointer"
                  >
                    <option value="All">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Interview">Interview</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Hired">Hired</option>
                  </select>

                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />
                </div>

                <div className="relative">
                  <select
                    value={jobFilter}
                    onChange={(e) => setJobFilter(e.target.value)}
                    className="appearance-none w-full sm:w-44 px-3 pr-8 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-600 outline-none cursor-pointer"
                  >
                    <option value="All">All Jobs</option>
                    {jobTitles.map((title) => (
                      <option key={title} value={title}>
                        {title}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Applicant Rows */}
          <div className="divide-y divide-zinc-100">
            {filteredApplicants.length > 0 ? (
              filteredApplicants.map((applicant) => (
                <div
                  key={applicant.id}
                  className="p-5 md:px-6 hover:bg-zinc-50/70 transition"
                >
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">

                    {/* Candidate Info */}
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-12 h-12 shrink-0 rounded-full bg-zinc-100 text-[#18181B] flex items-center justify-center font-bold text-sm">
                        {applicant.initials}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm md:text-base text-[#18181B]">
                          {applicant.name}
                        </h3>

                        <p className="text-xs text-zinc-400 mt-1">
                          {applicant.email}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-xs text-zinc-500">
                          <span className="flex items-center gap-1.5">
                            <BriefcaseBusiness size={14} />
                            {applicant.position}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <MapPin size={14} />
                            {applicant.location}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={14} />
                            {applicant.applied}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {applicant.skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-md text-[10px] font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Match and Actions */}
                    <div className="flex items-center justify-between xl:justify-end gap-5">
                      <div className="text-center">
                        <p className="text-lg font-bold text-[#18181B]">
                          {applicant.match}%
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          Match
                        </p>
                      </div>

                      <div>
                        <span
                          className={`px-3 py-1.5 rounded-full text-[10px] font-semibold ${statusStyles[applicant.status]}`}
                        >
                          {applicant.status}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedApplicant(applicant)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-zinc-200 text-zinc-600 text-xs font-semibold hover:bg-zinc-100 transition"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-16 text-center">
                <Users size={28} className="mx-auto text-zinc-300 mb-3" />

                <h3 className="font-semibold text-[#18181B]">
                  No applicants found
                </h3>

                <p className="text-sm text-zinc-500 mt-1">
                  Try changing your search or filter criteria.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
                    setJobFilter("All");
                  }}
                  className="mt-3 text-sm text-[#2563EB] font-semibold"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 md:px-6 py-4 border-t border-zinc-100">
            <p className="text-xs text-zinc-400">
              Showing {filteredApplicants.length} of {applicants.length} applications
            </p>
          </div>
        </div>
      </div>

      {/* Applicant Details Modal */}
      {selectedApplicant && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedApplicant(null)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg text-[#18181B]">
                  Applicant Details
                </h2>

                <p className="text-xs text-zinc-500 mt-1">
                  Review candidate information and application.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApplicant(null)}
                className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-zinc-100 text-[#18181B] flex items-center justify-center font-bold">
                  {selectedApplicant.initials}
                </div>

                <div>
                  <h3 className="font-bold text-[#18181B]">
                    {selectedApplicant.name}
                  </h3>

                  <p className="text-sm text-zinc-500">
                    {selectedApplicant.position}
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-center gap-3 text-zinc-600">
                  <Mail size={17} className="text-zinc-400" />
                  {selectedApplicant.email}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <MapPin size={17} className="text-zinc-400" />
                  {selectedApplicant.location}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <BriefcaseBusiness size={17} className="text-zinc-400" />
                  {selectedApplicant.experience}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <CalendarDays size={17} className="text-zinc-400" />
                  Applied {selectedApplicant.applied}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <FileText size={17} className="text-zinc-400" />
                  Resume preview will be connected later.
                </div>
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold text-zinc-500 mb-3">
                  SKILLS
                </p>

                <div className="flex flex-wrap gap-2">
                  {selectedApplicant.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-600 text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 p-4 bg-zinc-50 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-zinc-500">Job Match</p>

                  <p className="text-xl font-bold text-[#18181B]">
                    {selectedApplicant.match}%
                  </p>
                </div>

                <span
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusStyles[selectedApplicant.status]}`}
                >
                  {selectedApplicant.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => updateStatus(selectedApplicant.id, "Rejected")}
                  className="py-2.5 rounded-lg border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition"
                >
                  Reject
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateStatus(selectedApplicant.id, "Shortlisted")
                  }
                  className="py-2.5 rounded-lg bg-[#18181B] text-white text-sm font-semibold hover:bg-zinc-800 transition"
                >
                  Shortlist
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
