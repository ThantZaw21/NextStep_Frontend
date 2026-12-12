import { useEffect, useMemo, useState } from "react";
import {
  Search,
  BriefcaseBusiness,
  CircleCheck,
  Clock,
  CircleX,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  Building2,
  Calendar,
  MapPin,
  UserRound,
  FileText,
  SlidersHorizontal,
} from "lucide-react";

const mockPosts = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "TechVision Solutions",
    type: "Full-time",
    location: "Yangon, Myanmar",
    postedBy: "Kyaw Kyaw",
    postedDate: "2026-11-28",
    status: "Active",
    description:
      "We are looking for a passionate Frontend Developer to join our development team. The ideal candidate should have experience with React, JavaScript, HTML, and CSS. You will work closely with designers and backend developers to build modern and responsive web applications.",
  },
  {
    id: 2,
    title: "Backend Developer",
    company: "Global Digital Co.",
    type: "Full-time",
    location: "Yangon, Myanmar",
    postedBy: "Min Min",
    postedDate: "2026-11-27",
    status: "Pending",
    description:
      "Global Digital Co. is seeking a Backend Developer with strong knowledge of PHP, Laravel, REST APIs, and database management. The successful candidate will help develop and maintain scalable backend systems.",
  },
  {
    id: 3,
    title: "UI/UX Designer",
    company: "Creative Studio",
    type: "Part-time",
    location: "Mandalay, Myanmar",
    postedBy: "Su Su",
    postedDate: "2026-11-26",
    status: "Active",
    description:
      "We are looking for a creative UI/UX Designer who can create intuitive and visually appealing digital experiences. Experience with Figma, wireframing, prototyping, and user-centered design is preferred.",
  },
  {
    id: 4,
    title: "React Developer Internship",
    company: "NextGen Technology",
    type: "Internship",
    location: "Yangon, Myanmar",
    postedBy: "Aung Aung",
    postedDate: "2026-11-25",
    status: "Active",
    description:
      "An exciting internship opportunity for students interested in frontend development. You will gain practical experience working with React, modern JavaScript, and real-world development projects.",
  },
  {
    id: 5,
    title: "Digital Marketing Specialist",
    company: "Digital Wave Myanmar",
    type: "Full-time",
    location: "Yangon, Myanmar",
    postedBy: "Htet Htet",
    postedDate: "2026-11-24",
    status: "Closed",
    description:
      "Digital Wave Myanmar is seeking a Digital Marketing Specialist to plan and execute digital marketing campaigns, manage social media platforms, and analyze campaign performance.",
  },
  {
    id: 6,
    title: "Junior PHP Developer",
    company: "Future Tech Group",
    type: "Full-time",
    location: "Yangon, Myanmar",
    postedBy: "Zaw Zaw",
    postedDate: "2026-11-23",
    status: "Pending",
    description:
      "We are looking for a Junior PHP Developer with basic knowledge of PHP, Laravel, MySQL, and web development fundamentals. Fresh graduates are encouraged to apply.",
  },
  {
    id: 7,
    title: "Mobile App Developer",
    company: "Smart Solutions",
    type: "Full-time",
    location: "Mandalay, Myanmar",
    postedBy: "Thiri",
    postedDate: "2026-11-22",
    status: "Active",
    description:
      "Smart Solutions is hiring a Mobile App Developer to build and maintain mobile applications. Knowledge of React Native or Flutter and API integration is preferred.",
  },
  {
    id: 8,
    title: "Graphic Designer Internship",
    company: "Creative Studio",
    type: "Internship",
    location: "Yangon, Myanmar",
    postedBy: "Ei Ei",
    postedDate: "2026-11-21",
    status: "Closed",
    description:
      "A great opportunity for creative students to gain hands-on experience in graphic design. You will assist the design team with social media graphics, branding materials, and marketing visuals.",
  },
];

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const getInitials = (name) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function StatCard({ label, value, icon: Icon, description, accent }) {
  return (
    <div className="group rounded-[22px] border border-[#EAEAF2] bg-white p-5 shadow-[0_3px_15px_rgba(30,30,60,0.025)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(30,30,60,0.07)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#77798B]">
            {label}
          </p>

          <h3 className="mt-3 text-[28px] font-bold tracking-tight text-[#202033]">
            {value.toLocaleString()}
          </h3>

          <p className="mt-1 text-xs text-[#A1A2B1]">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${accent}`}
        >
          <Icon size={20} strokeWidth={1.9} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Active: "bg-emerald-50 text-emerald-700",
    Pending: "bg-amber-50 text-amber-700",
    Closed: "bg-[#F1F1F6] text-[#77798B]",
    Removed: "bg-red-50 text-red-600",
  };

  const dots = {
    Active: "bg-emerald-500",
    Pending: "bg-amber-500",
    Closed: "bg-[#A1A2B1]",
    Removed: "bg-red-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
        styles[status] || styles.Closed
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          dots[status] || dots.Closed
        }`}
      />
      {status}
    </span>
  );
}

function JobTypeBadge({ type }) {
  return (
    <span className="inline-flex items-center rounded-full bg-[#F1F1F6] px-3 py-1.5 text-[11px] font-semibold text-[#66677A]">
      {type}
    </span>
  );
}

export default function Posts() {
  const [posts, setPosts] = useState(mockPosts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedPost, setSelectedPost] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  // Statistics
  const stats = useMemo(
    () => ({
      total: posts.length,
      active: posts.filter((post) => post.status === "Active").length,
      pending: posts.filter((post) => post.status === "Pending").length,
      closed: posts.filter(
        (post) =>
          post.status === "Closed" || post.status === "Removed"
      ).length,
    }),
    [posts]
  );

  // Search and filter
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        post.title.toLowerCase().includes(query) ||
        post.company.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || post.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [posts, search, statusFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / itemsPerPage)
  );

  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleFilterChange = (setter, value) => {
    setter(value);
    setCurrentPage(1);
  };

  // Soft remove
  const handleRemovePost = (postId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this job post?"
    );

    if (!confirmed) return;

    setPosts((previous) =>
      previous.map((post) =>
        post.id === postId
          ? { ...post, status: "Removed" }
          : post
      )
    );

    setSelectedPost(null);
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">

      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[1.8px] text-indigo-500">
            Administration / Posts
          </p>

          <h1 className="text-[28px] font-bold tracking-tight text-[#202033]">
            Job Post Management
          </h1>

          <p className="mt-1.5 text-sm text-[#898A9B]">
            Manage and monitor job opportunities published on your platform.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#EAEAF2] bg-white px-4 py-2.5 text-sm text-[#77798B] shadow-sm">
          <BriefcaseBusiness size={16} className="text-indigo-500" />
          <span>
            <strong className="text-[#202033]">
              {filteredPosts.length}
            </strong>{" "}
            posts found
          </span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Posts"
          value={stats.total}
          description="All published job posts"
          icon={BriefcaseBusiness}
          accent="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          label="Active Posts"
          value={stats.active}
          description="Currently available opportunities"
          icon={CircleCheck}
          accent="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          label="Pending Review"
          value={stats.pending}
          description="Awaiting administrator review"
          icon={Clock}
          accent="bg-amber-50 text-amber-600"
        />

        <StatCard
          label="Closed / Removed"
          value={stats.closed}
          description="Inactive or removed posts"
          icon={CircleX}
          accent="bg-rose-50 text-rose-600"
        />
      </div>

      {/* Main Posts Section */}
      <section className="overflow-hidden rounded-[22px] border border-[#EAEAF2] bg-white shadow-[0_3px_15px_rgba(30,30,60,0.025)]">

        {/* Section Heading and Filters */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#F0F0F5] px-5 py-5 lg:flex-row lg:items-center lg:px-6">
          <div>
            <h2 className="text-[16px] font-bold text-[#202033]">
              All Job Posts
            </h2>

            <p className="mt-1 text-xs text-[#9697A6]">
              Browse, search and manage submitted job opportunities.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            {/* Search */}
            <div className="relative min-w-0 sm:w-[250px]">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A2A3B1]"
              />

              <input
                type="text"
                placeholder="Search job posts..."
                value={search}
                onChange={(e) =>
                  handleFilterChange(setSearch, e.target.value)
                }
                className="h-11 w-full rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] pl-10 pr-4 text-[13px] text-[#303044] outline-none transition placeholder:text-[#A5A6B3] focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <SlidersHorizontal
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9293A2]"
              />

              <select
                value={statusFilter}
                onChange={(e) =>
                  handleFilterChange(setStatusFilter, e.target.value)
                }
                className="h-11 w-full appearance-none rounded-xl border border-[#E9E9F0] bg-[#FAFAFC] pl-10 pr-9 text-[13px] text-[#55566A] outline-none transition focus:border-indigo-300 sm:w-[155px]"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Closed">Closed</option>
                <option value="Removed">Removed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between px-6 py-3">
          <p className="text-xs text-[#9697A6]">
            Showing{" "}
            <strong className="text-[#444558]">
              {filteredPosts.length === 0
                ? 0
                : (currentPage - 1) * itemsPerPage + 1}
              {"–"}
              {Math.min(
                currentPage * itemsPerPage,
                filteredPosts.length
              )}
            </strong>{" "}
            of{" "}
            <strong className="text-[#444558]">
              {filteredPosts.length}
            </strong>{" "}
            posts
          </p>

          {(search || statusFilter !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
                setCurrentPage(1);
              }}
              className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Posts Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="bg-[#FAFAFC]">
                {[
                  "JOB INFORMATION",
                  "JOB TYPE",
                  "POSTED BY",
                  "POSTED DATE",
                  "STATUS",
                  "ACTIONS",
                ].map((heading) => (
                  <th
                    key={heading}
                    className={`px-6 py-4 text-[10px] font-bold tracking-[1.1px] text-[#9697A6] ${
                      heading === "ACTIONS" ? "text-right" : ""
                    }`}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F1F1F5]">
              {paginatedPosts.map((post) => (
                <tr
                  key={post.id}
                  className="transition-colors hover:bg-[#FAFAFD]"
                >
                  {/* Job Information */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <BriefcaseBusiness size={18} />
                      </div>

                      <div>
                        <p className="text-[13px] font-semibold text-[#303044]">
                          {post.title}
                        </p>

                        <p className="mt-1 flex items-center gap-1.5 text-xs text-[#999AA8]">
                          <Building2 size={12} />
                          {post.company}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Job Type */}
                  <td className="px-6 py-4">
                    <JobTypeBadge type={post.type} />
                  </td>

                  {/* Posted By */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-50 text-[10px] font-bold text-violet-600">
                        {getInitials(post.postedBy)}
                      </div>

                      <span className="text-[12px] font-medium text-[#55566A]">
                        {post.postedBy}
                      </span>
                    </div>
                  </td>

                  {/* Posted Date */}
                  <td className="px-6 py-4 text-[12px] text-[#77798B]">
                    {formatDate(post.postedDate)}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <StatusBadge status={post.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedPost(post)}
                        title="View post"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#858698] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Eye size={16} />
                      </button>

                      {post.status !== "Removed" && (
                        <button
                          type="button"
                          onClick={() => handleRemovePost(post.id)}
                          title="Remove post"
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#9293A2] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty State */}
              {paginatedPosts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2F2F8] text-[#A0A1B0]">
                      <BriefcaseBusiness size={21} />
                    </div>

                    <p className="mt-4 text-sm font-semibold text-[#303044]">
                      No job posts found
                    </p>

                    <p className="mt-1 text-xs text-[#999AA8]">
                      Try adjusting your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredPosts.length > 0 && (
          <div className="flex flex-col justify-between gap-3 border-t border-[#F0F0F5] px-6 py-4 sm:flex-row sm:items-center">
            <p className="text-xs text-[#9697A6]">
              Showing{" "}
              <strong className="text-[#444558]">
                {(currentPage - 1) * itemsPerPage + 1}–
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredPosts.length
                )}
              </strong>{" "}
              of{" "}
              <strong className="text-[#444558]">
                {filteredPosts.length}
              </strong>{" "}
              posts
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:bg-[#F5F5FA] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white shadow-sm shadow-indigo-200">
                {currentPage}
              </span>

              <span className="px-1 text-xs text-[#9697A6]">
                of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAEAF2] text-[#77798B] transition hover:bg-[#F5F5FA] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Post Details Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17172B]/35 p-4 backdrop-blur-[3px]"
          onClick={() => setSelectedPost(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="post-modal-title"
            className="w-full max-w-[560px] overflow-hidden rounded-[24px] border border-white/70 bg-white shadow-[0_25px_80px_rgba(20,20,50,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#F0F0F5] px-6 py-5">
              <div>
                <h2
                  id="post-modal-title"
                  className="text-[17px] font-bold text-[#202033]"
                >
                  Job Post Details
                </h2>

                <p className="mt-1 text-xs text-[#999AA8]">
                  View job opportunity information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#999AA8] transition hover:bg-[#F3F3F8] hover:text-[#303044]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="max-h-[70vh] overflow-y-auto px-6 py-6">

              {/* Job Profile */}
              <div className="flex items-start gap-4">
                <div className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <BriefcaseBusiness size={25} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-[17px] font-bold text-[#202033]">
                    {selectedPost.title}
                  </h3>

                  <p className="mt-1 text-xs text-[#999AA8]">
                    {selectedPost.company}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <StatusBadge status={selectedPost.status} />
                    <JobTypeBadge type={selectedPost.type} />
                  </div>
                </div>
              </div>

              {/* Information */}
              <div className="mt-7 space-y-5 rounded-2xl bg-[#FAFAFC] p-5">
                <div className="flex items-center gap-3">
                  <Building2 size={17} className="text-indigo-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">
                      Company
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-[#414256]">
                      {selectedPost.company}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <UserRound size={17} className="text-indigo-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">
                      Posted By
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-[#414256]">
                      {selectedPost.postedBy}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin size={17} className="text-indigo-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">
                      Location
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-[#414256]">
                      {selectedPost.location}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Calendar size={17} className="text-indigo-500" />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A1B0]">
                      Posted Date
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-[#414256]">
                      {formatDate(selectedPost.postedDate)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mt-6">
                <div className="mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-indigo-500" />
                  <h3 className="text-sm font-bold text-[#303044]">
                    Job Description
                  </h3>
                </div>

                <div className="rounded-2xl border border-[#EEEEF4] bg-white p-4">
                  <p className="whitespace-pre-line text-[13px] leading-7 text-[#77798B]">
                    {selectedPost.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-[#F0F0F5] bg-[#FCFCFE] px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="rounded-xl border border-[#E8E8F0] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#696A7C] transition hover:bg-[#F7F7FA]"
              >
                Close
              </button>

              {selectedPost.status !== "Removed" && (
                <button
                  type="button"
                  onClick={() => handleRemovePost(selectedPost.id)}
                  className="rounded-xl bg-red-50 px-5 py-2.5 text-[13px] font-semibold text-red-600 transition hover:bg-red-100"
                >
                  Remove Post
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}