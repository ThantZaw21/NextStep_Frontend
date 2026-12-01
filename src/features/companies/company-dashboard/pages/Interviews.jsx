
import { useMemo, useState } from "react";
import {
  Search,
  CalendarDays,
  Clock3,
  Users,
  Video,
  MapPin,
  ChevronDown,
  SlidersHorizontal,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  CalendarClock,
  BriefcaseBusiness,
  Mail,
} from "lucide-react";

const initialInterviews = [
  {
    id: 1,
    candidate: "Aung Kyaw",
    email: "aungkyaw@example.com",
    position: "Frontend Developer",
    date: "2026-12-02",
    time: "10:00 AM",
    duration: "45 minutes",
    type: "Online",
    location: "Google Meet",
    interviewer: "HR Manager",
    status: "Scheduled",
    initials: "AK",
    notes: "Technical interview focusing on React and JavaScript.",
  },
  {
    id: 2,
    candidate: "Su Myat",
    email: "sumyat@example.com",
    position: "UI/UX Designer",
    date: "2026-12-03",
    time: "02:00 PM",
    duration: "60 minutes",
    type: "On-site",
    location: "Company Office, Yangon",
    interviewer: "Design Team Lead",
    status: "Scheduled",
    initials: "SM",
    notes: "Portfolio review and design process discussion.",
  },
  {
    id: 3,
    candidate: "Ei Phyu",
    email: "eiphyu@example.com",
    position: "Frontend Developer",
    date: "2026-11-28",
    time: "11:00 AM",
    duration: "45 minutes",
    type: "Online",
    location: "Google Meet",
    interviewer: "Technical Lead",
    status: "Completed",
    initials: "EP",
    notes: "Initial technical interview completed.",
  },
  {
    id: 4,
    candidate: "Kyaw Zin",
    email: "kyawzin@example.com",
    position: "Backend Developer",
    date: "2026-11-25",
    time: "09:30 AM",
    duration: "60 minutes",
    type: "On-site",
    location: "Company Office, Yangon",
    interviewer: "Engineering Manager",
    status: "Completed",
    initials: "KZ",
    notes: "Backend development and system design discussion.",
  },
  {
    id: 5,
    candidate: "May Thiri",
    email: "maythiri@example.com",
    position: "UI/UX Designer",
    date: "2026-11-24",
    time: "03:00 PM",
    duration: "45 minutes",
    type: "Online",
    location: "Google Meet",
    interviewer: "Design Team Lead",
    status: "Cancelled",
    initials: "MT",
    notes: "Interview cancelled.",
  },
];

const statusStyles = {
  Scheduled: "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-red-50 text-red-600",
};

const formatDate = (date) => {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function Interviews() {
  const [interviews, setInterviews] = useState(initialInterviews);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedInterview, setSelectedInterview] = useState(null);

  const stats = useMemo(
    () => [
      {
        label: "Total Interviews",
        value: interviews.length,
        icon: CalendarDays,
        color: "bg-zinc-100 text-[#18181B]",
      },
      {
        label: "Scheduled",
        value: interviews.filter((i) => i.status === "Scheduled").length,
        icon: CalendarClock,
        color: "bg-blue-50 text-blue-600",
      },
      {
        label: "Completed",
        value: interviews.filter((i) => i.status === "Completed").length,
        icon: CheckCircle2,
        color: "bg-emerald-50 text-emerald-600",
      },
      {
        label: "Cancelled",
        value: interviews.filter((i) => i.status === "Cancelled").length,
        icon: XCircle,
        color: "bg-red-50 text-red-600",
      },
    ],
    [interviews]
  );

  const filteredInterviews = useMemo(() => {
    return interviews
      .filter((interview) => {
        const keyword = search.toLowerCase();

        const matchesSearch =
          interview.candidate.toLowerCase().includes(keyword) ||
          interview.position.toLowerCase().includes(keyword);

        const matchesStatus =
          statusFilter === "All" || interview.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        return (
          new Date(`${a.date}T00:00:00`) -
          new Date(`${b.date}T00:00:00`)
        );
      });
  }, [interviews, search, statusFilter]);

  const updateStatus = (id, status) => {
    setInterviews((current) =>
      current.map((interview) =>
        interview.id === id ? { ...interview, status } : interview
      )
    );

    setSelectedInterview((current) =>
      current?.id === id ? { ...current, status } : current
    );
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div className="max-w-[1500px] mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
              <span>Company</span>
              <span>/</span>
              <span className="text-zinc-600">Interviews</span>
            </div>

            <h1 className="text-2xl font-bold text-[#18181B]">
              Interviews
            </h1>

            <p className="text-sm text-zinc-500 mt-1">
              Manage candidate interviews and track recruitment progress.
            </p>
          </div>

          <button
            type="button"
            onClick={() => alert("Interview scheduling will be connected later.")}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#18181B] text-white rounded-lg text-sm font-semibold hover:bg-zinc-800 transition"
          >
            <CalendarDays size={17} />
            Schedule Interview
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

        {/* Interview List */}
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">

          {/* Filters */}
          <div className="p-5 md:p-6 border-b border-zinc-100">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#18181B]">
                  Interview Schedule
                </h2>

                <p className="text-xs text-zinc-500 mt-1">
                  Review and manage interviews with your candidates.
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
                    placeholder="Search interviews..."
                    className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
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
                    className="appearance-none w-full sm:w-44 pl-9 pr-8 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-600 outline-none cursor-pointer"
                  >
                    <option value="All">All Status</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Interview Rows */}
          <div className="divide-y divide-zinc-100">
            {filteredInterviews.length > 0 ? (
              filteredInterviews.map((interview) => (
                <div
                  key={interview.id}
                  className="p-5 md:px-6 hover:bg-zinc-50/70 transition"
                >
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">

                    {/* Candidate */}
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-12 h-12 shrink-0 rounded-full bg-zinc-100 text-[#18181B] flex items-center justify-center font-bold text-sm">
                        {interview.initials}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm md:text-base text-[#18181B]">
                          {interview.candidate}
                        </h3>

                        <p className="text-xs text-zinc-400 mt-1">
                          {interview.email}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-xs text-zinc-500">
                          <span className="flex items-center gap-1.5">
                            <BriefcaseBusiness size={14} />
                            {interview.position}
                          </span>

                          <span className="flex items-center gap-1.5">
                            {interview.type === "Online" ? (
                              <Video size={14} />
                            ) : (
                              <MapPin size={14} />
                            )}
                            {interview.type}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Interview Date and Time */}
                    <div className="flex flex-wrap items-center gap-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-600">
                          <CalendarDays size={17} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#18181B]">
                            {formatDate(interview.date)}
                          </p>
                          <p className="text-xs text-zinc-400 mt-0.5">
                            {interview.time}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <Clock3 size={15} />
                        {interview.duration}
                      </div>
                    </div>

                    {/* Status and Action */}
                    <div className="flex items-center justify-between xl:justify-end gap-4">
                      <span
                        className={`px-3 py-1.5 rounded-full text-[10px] font-semibold ${statusStyles[interview.status]}`}
                      >
                        {interview.status}
                      </span>

                      <button
                        type="button"
                        onClick={() => setSelectedInterview(interview)}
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
                <CalendarDays
                  size={28}
                  className="mx-auto text-zinc-300 mb-3"
                />

                <h3 className="font-semibold text-[#18181B]">
                  No interviews found
                </h3>

                <p className="text-sm text-zinc-500 mt-1">
                  Try changing your search or status filter.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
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
              Showing {filteredInterviews.length} of {interviews.length} interviews
            </p>
          </div>
        </div>
      </div>

      {/* Interview Details Modal */}
      {selectedInterview && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedInterview(null)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg text-[#18181B]">
                  Interview Details
                </h2>

                <p className="text-xs text-zinc-500 mt-1">
                  Review interview information and update its status.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedInterview(null)}
                className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              {/* Candidate */}
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-zinc-100 text-[#18181B] flex items-center justify-center font-bold">
                  {selectedInterview.initials}
                </div>

                <div>
                  <h3 className="font-bold text-[#18181B]">
                    {selectedInterview.candidate}
                  </h3>

                  <p className="text-sm text-zinc-500">
                    {selectedInterview.position}
                  </p>
                </div>
              </div>

              {/* Information */}
              <div className="space-y-4 text-sm">
                <div className="flex items-center gap-3 text-zinc-600">
                  <Mail size={17} className="text-zinc-400" />
                  {selectedInterview.email}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <CalendarDays size={17} className="text-zinc-400" />
                  {formatDate(selectedInterview.date)}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <Clock3 size={17} className="text-zinc-400" />
                  {selectedInterview.time} · {selectedInterview.duration}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  {selectedInterview.type === "Online" ? (
                    <Video size={17} className="text-zinc-400" />
                  ) : (
                    <MapPin size={17} className="text-zinc-400" />
                  )}
                  {selectedInterview.location}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <Users size={17} className="text-zinc-400" />
                  Interviewer: {selectedInterview.interviewer}
                </div>
              </div>

              {/* Notes */}
              <div className="mt-6">
                <p className="text-xs font-semibold text-zinc-500 mb-2">
                  INTERVIEW NOTES
                </p>

                <p className="text-sm text-zinc-600 leading-6 bg-zinc-50 p-4 rounded-xl">
                  {selectedInterview.notes}
                </p>
              </div>

              {/* Status */}
              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm font-medium text-zinc-500">
                  Current Status
                </p>

                <span
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusStyles[selectedInterview.status]}`}
                >
                  {selectedInterview.status}
                </span>
              </div>

              {/* Actions */}
              {selectedInterview.status === "Scheduled" && (
                <div className="grid grid-cols-2 gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() =>
                      updateStatus(selectedInterview.id, "Cancelled")
                    }
                    className="py-2.5 rounded-lg border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition"
                  >
                    Cancel Interview
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateStatus(selectedInterview.id, "Completed")
                    }
                    className="py-2.5 rounded-lg bg-[#18181B] text-white text-sm font-semibold hover:bg-zinc-800 transition"
                  >
                    Mark Completed
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
