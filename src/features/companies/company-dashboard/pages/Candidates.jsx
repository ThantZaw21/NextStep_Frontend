
import { useMemo, useState } from "react";
import {
  Search,
  Users,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  Bookmark,
  BookmarkCheck,
  Eye,
  X,
  Mail,
  CalendarDays,
  SlidersHorizontal,
  ChevronDown,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

// Temporary candidate data
const initialCandidates = [
  {
    id: 1,
    name: "Aung Kyaw",
    title: "Frontend Developer",
    email: "aungkyaw@example.com",
    location: "Yangon, Myanmar",
    experience: "2 years",
    level: "Mid-level",
    education: "B.Sc. Computer Science",
    availability: "Available",
    initials: "AK",
    skills: ["React", "JavaScript", "Tailwind CSS", "HTML", "CSS"],
    match: 94,
    about:
      "Frontend developer with experience building responsive web applications using React and modern JavaScript technologies.",
  },
  {
    id: 2,
    name: "Su Myat",
    title: "UI/UX Designer",
    email: "sumyat@example.com",
    location: "Mandalay, Myanmar",
    experience: "3 years",
    level: "Mid-level",
    education: "B.A. Graphic Design",
    availability: "Available",
    initials: "SM",
    skills: ["Figma", "UI Design", "Prototyping", "Wireframing"],
    match: 96,
    about:
      "Creative UI/UX designer focused on user-centered design, interactive prototypes, and intuitive digital experiences.",
  },
  {
    id: 3,
    name: "Min Thu",
    title: "Backend Developer",
    email: "minthu@example.com",
    location: "Yangon, Myanmar",
    experience: "1 year",
    level: "Junior",
    education: "B.Sc. Computer Science",
    availability: "Available",
    initials: "MT",
    skills: ["PHP", "Laravel", "MySQL", "REST API"],
    match: 87,
    about:
      "Backend developer interested in building secure and maintainable web applications using Laravel and relational databases.",
  },
  {
    id: 4,
    name: "Ei Phyu",
    title: "Frontend Developer",
    email: "eiphyu@example.com",
    location: "Naypyidaw, Myanmar",
    experience: "Fresh Graduate",
    level: "Entry-level",
    education: "B.C.Sc.",
    availability: "Available",
    initials: "EP",
    skills: ["HTML", "CSS", "JavaScript", "React"],
    match: 89,
    about:
      "Recent computer science graduate with a strong interest in frontend development and modern web technologies.",
  },
  {
    id: 5,
    name: "Kyaw Zin",
    title: "Backend Developer",
    email: "kyawzin@example.com",
    location: "Yangon, Myanmar",
    experience: "4 years",
    level: "Senior",
    education: "B.C.Sc.",
    availability: "Not Available",
    initials: "KZ",
    skills: ["Laravel", "Node.js", "PostgreSQL", "Docker"],
    match: 91,
    about:
      "Experienced backend engineer specializing in scalable APIs, database design, and server-side application development.",
  },
  {
    id: 6,
    name: "May Thiri",
    title: "UI/UX Designer",
    email: "maythiri@example.com",
    location: "Yangon, Myanmar",
    experience: "2 years",
    level: "Mid-level",
    education: "B.A. Design",
    availability: "Available",
    initials: "MT",
    skills: ["Figma", "Adobe XD", "Research", "UI Design"],
    match: 93,
    about:
      "UI/UX designer with practical experience in design systems, user research, and creating clean interfaces.",
  },
];

const availabilityStyles = {
  Available: "bg-emerald-50 text-emerald-700",
  "Not Available": "bg-zinc-100 text-zinc-500",
};

export default function Candidates() {
  const [candidates] = useState(initialCandidates);
  const [shortlisted, setShortlisted] = useState([]);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("All");
  const [availabilityFilter, setAvailabilityFilter] = useState("All");
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const filteredCandidates = useMemo(() => {
    return candidates.filter((candidate) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        candidate.name.toLowerCase().includes(keyword) ||
        candidate.title.toLowerCase().includes(keyword) ||
        candidate.skills.some((skill) =>
          skill.toLowerCase().includes(keyword)
        );

      const matchesLevel =
        levelFilter === "All" || candidate.level === levelFilter;

      const matchesAvailability =
        availabilityFilter === "All" ||
        candidate.availability === availabilityFilter;

      return matchesSearch && matchesLevel && matchesAvailability;
    });
  }, [candidates, search, levelFilter, availabilityFilter]);

  const toggleShortlist = (id) => {
    setShortlisted((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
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
              <span className="text-zinc-600">Candidates</span>
            </div>

            <h1 className="text-2xl font-bold text-[#18181B]">
              Find Candidates
            </h1>

            <p className="text-sm text-zinc-500 mt-1">
              Discover talented professionals for your team.
            </p>
          </div>

          <div className="flex items-center gap-2 px-4 py-2.5 bg-white border border-zinc-200 rounded-lg">
            <Bookmark size={16} className="text-zinc-500" />
            <span className="text-sm font-semibold text-[#18181B]">
              {shortlisted.length} Shortlisted
            </span>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-zinc-500 font-medium">
                Total Candidates
              </p>
              <div className="w-10 h-10 rounded-xl bg-zinc-100 text-[#18181B] flex items-center justify-center">
                <Users size={19} />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-[#18181B]">
              {candidates.length}
            </h2>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-zinc-500 font-medium">
                Available Candidates
              </p>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <UserCheckIcon />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-[#18181B]">
              {candidates.filter((c) => c.availability === "Available").length}
            </h2>
          </div>

          <div className="bg-white border border-zinc-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-zinc-500 font-medium">
                Shortlisted
              </p>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <BookmarkCheck size={19} />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-[#18181B]">
              {shortlisted.length}
            </h2>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#18181B]">
                Candidate Directory
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Search by name, position, or professional skills.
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
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="relative">
                <SlidersHorizontal
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                />
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="appearance-none w-full sm:w-40 pl-9 pr-8 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-600 outline-none cursor-pointer"
                >
                  <option value="All">All Experience</option>
                  <option value="Entry-level">Entry-level</option>
                  <option value="Junior">Junior</option>
                  <option value="Mid-level">Mid-level</option>
                  <option value="Senior">Senior</option>
                </select>
                <ChevronDown
                  size={14}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                />
              </div>

              <div className="relative">
                <select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value)}
                  className="appearance-none w-full sm:w-40 px-3 pr-8 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-600 outline-none cursor-pointer"
                >
                  <option value="All">All Availability</option>
                  <option value="Available">Available</option>
                  <option value="Not Available">Not Available</option>
                </select>
                <ChevronDown
                  size={14}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Candidate Results */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-zinc-500">
            Showing{" "}
            <span className="font-semibold text-[#18181B]">
              {filteredCandidates.length}
            </span>{" "}
            candidates
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredCandidates.length > 0 ? (
            filteredCandidates.map((candidate) => {
              const isShortlisted = shortlisted.includes(candidate.id);

              return (
                <div
                  key={candidate.id}
                  className="bg-white border border-zinc-200 rounded-xl p-5 hover:border-zinc-300 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 shrink-0 rounded-full bg-zinc-100 text-[#18181B] flex items-center justify-center font-bold text-sm">
                        {candidate.initials}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-[#18181B] truncate">
                          {candidate.name}
                        </h3>
                        <p className="text-sm text-zinc-500 mt-0.5">
                          {candidate.title}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleShortlist(candidate.id)}
                      title={
                        isShortlisted
                          ? "Remove from shortlist"
                          : "Add to shortlist"
                      }
                      className={`shrink-0 p-2.5 rounded-lg border transition ${
                        isShortlisted
                          ? "bg-[#18181B] border-[#18181B] text-white"
                          : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50"
                      }`}
                    >
                      {isShortlisted ? (
                        <BookmarkCheck size={17} />
                      ) : (
                        <Bookmark size={17} />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 text-xs text-zinc-500">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={14} />
                      {candidate.location}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <BriefcaseBusiness size={14} />
                      {candidate.experience}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {candidate.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-md text-[10px] font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between border-t border-zinc-100 mt-5 pt-4">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="text-lg font-bold text-[#18181B]">
                          {candidate.match}%
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          Profile match
                        </p>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                          availabilityStyles[candidate.availability]
                        }`}
                      >
                        {candidate.availability}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedCandidate(candidate)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#18181B] text-white text-xs font-semibold hover:bg-zinc-800 transition"
                    >
                      View Profile
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="xl:col-span-2 bg-white border border-zinc-200 rounded-xl py-16 text-center">
              <Users size={28} className="mx-auto text-zinc-300 mb-3" />
              <h3 className="font-semibold text-[#18181B]">
                No candidates found
              </h3>
              <p className="text-sm text-zinc-500 mt-1">
                Try changing your search or filter criteria.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setLevelFilter("All");
                  setAvailabilityFilter("All");
                }}
                className="mt-3 text-sm text-[#2563EB] font-semibold"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Candidate Profile Modal */}
      {selectedCandidate && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedCandidate(null)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg text-[#18181B]">
                  Candidate Profile
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  Professional information and qualifications.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCandidate(null)}
                className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-zinc-100 text-[#18181B] flex items-center justify-center font-bold text-lg">
                  {selectedCandidate.initials}
                </div>

                <div>
                  <h3 className="font-bold text-lg text-[#18181B]">
                    {selectedCandidate.name}
                  </h3>
                  <p className="text-sm text-zinc-500">
                    {selectedCandidate.title}
                  </p>
                  <span
                    className={`inline-block mt-2 px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                      availabilityStyles[selectedCandidate.availability]
                    }`}
                  >
                    {selectedCandidate.availability}
                  </span>
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-center gap-3 text-zinc-600">
                  <Mail size={17} className="text-zinc-400" />
                  {selectedCandidate.email}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <MapPin size={17} className="text-zinc-400" />
                  {selectedCandidate.location}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <BriefcaseBusiness size={17} className="text-zinc-400" />
                  {selectedCandidate.experience} experience
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <GraduationCap size={17} className="text-zinc-400" />
                  {selectedCandidate.education}
                </div>

                <div className="flex items-center gap-3 text-zinc-600">
                  <CalendarDays size={17} className="text-zinc-400" />
                  {selectedCandidate.level}
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-xs font-semibold text-zinc-500 mb-2">
                  ABOUT
                </h4>
                <p className="text-sm text-zinc-600 leading-6">
                  {selectedCandidate.about}
                </p>
              </div>

              <div className="mt-6">
                <h4 className="text-xs font-semibold text-zinc-500 mb-3">
                  PROFESSIONAL SKILLS
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedCandidate.skills.map((skill) => (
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
                <div className="flex items-center gap-2">
                  <Sparkles size={17} className="text-[#2563EB]" />
                  <div>
                    <p className="text-xs text-zinc-500">
                      Profile Match
                    </p>
                    <p className="text-xl font-bold text-[#18181B]">
                      {selectedCandidate.match}%
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleShortlist(selectedCandidate.id)}
                className={`w-full mt-6 py-3 rounded-lg text-sm font-semibold transition ${
                  shortlisted.includes(selectedCandidate.id)
                    ? "bg-zinc-100 text-[#18181B] hover:bg-zinc-200"
                    : "bg-[#18181B] text-white hover:bg-zinc-800"
                }`}
              >
                {shortlisted.includes(selectedCandidate.id)
                  ? "Remove from Shortlist"
                  : "Add to Shortlist"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UserCheckIcon() {
  return <Users size={19} />;
}
