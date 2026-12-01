
import { useMemo, useState } from "react";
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
      "We are looking for a passionate Frontend Developer to build responsive and user-friendly web applications using modern frontend technologies.",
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
      "Join our backend development team to build scalable APIs and maintain reliable backend systems.",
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
      "We are seeking a creative UI/UX Designer to design intuitive interfaces and improve user experience across our digital products.",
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
      "An internship opportunity for students who want to gain practical experience in React development and collaborative software development.",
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
      "Manage digital marketing campaigns, analyze performance, and help grow the company's online presence.",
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
      "We are looking for a junior PHP developer to work on web applications, APIs, and database-driven systems.",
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
      "Develop and maintain mobile applications and collaborate with designers and backend engineers.",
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
      "Learn and contribute to real-world design projects, including branding, social media graphics, and digital content.",
  },
];

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

function StatItem({ label, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-[#F59E42]/50">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-500">{label}</p>

          <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#181818]">
            {value}
          </h3>

          <p className="mt-1 text-xs text-zinc-400">{description}</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F59E42]/10 text-[#F59E42]">
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Active: "bg-emerald-50 text-emerald-700",
    Pending: "bg-amber-50 text-amber-700",
    Closed: "bg-zinc-100 text-zinc-600",
    Removed: "bg-red-50 text-red-600",
  };

  const icons = {
    Active: CircleCheck,
    Pending: Clock,
    Closed: CircleX,
    Removed: CircleX,
  };

  const Icon = icons[status] || Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
        styles[status] || styles.Closed
      }`}
    >
      <Icon size={14} />
      {status}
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
  const stats = useMemo(() => {
    return {
      total: posts.length,
      active: posts.filter((post) => post.status === "Active").length,
      pending: posts.filter((post) => post.status === "Pending").length,
      closed: posts.filter(
        (post) => post.status === "Closed" || post.status === "Removed"
      ).length,
    };
  }, [posts]);

  // Search and filtering
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.company.toLowerCase().includes(search.toLowerCase());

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

  // Remove post
  const handleRemovePost = (postId) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? { ...post, status: "Removed" }
          : post
      )
    );

    setSelectedPost(null);
  };

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#181818]">
            Posts
          </h1>

          <p className="mt-1 text-sm text-zinc-500">
            Monitor and manage job and internship posts across the platform.
          </p>
        </div>

        <p className="text-sm text-zinc-500">
          <span className="font-medium text-[#181818]">
            {filteredPosts.length}
          </span>{" "}
          posts found
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatItem
          label="Total Posts"
          value={stats.total}
          icon={BriefcaseBusiness}
          description="All platform posts"
        />

        <StatItem
          label="Active Posts"
          value={stats.active}
          icon={CircleCheck}
          description="Currently published"
        />

        <StatItem
          label="Pending Posts"
          value={stats.pending}
          icon={Clock}
          description="Awaiting review"
        />

        <StatItem
          label="Closed Posts"
          value={stats.closed}
          icon={CircleX}
          description="Closed or removed"
        />
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <input
              type="text"
              placeholder="Search job title or company..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="h-12 w-full rounded-xl border border-zinc-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#F59E42] focus:ring-2 focus:ring-[#F59E42]/10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilter(e.target.value)}
            className="h-12 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none focus:border-[#F59E42]"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Closed">Closed</option>
            <option value="Removed">Removed</option>
          </select>
        </div>
      </div>

      {/* Posts Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="border-b border-zinc-200 bg-zinc-50/80">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Job Post
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Type
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Posted Date
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Status
                </th>

                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {paginatedPosts.map((post) => (
                <tr
                  key={post.id}
                  className="transition hover:bg-zinc-50/70"
                >
                  {/* Job & Company */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F59E42]/10 text-[#F59E42]">
                        <BriefcaseBusiness size={19} />
                      </div>

                      <div>
                        <p className="font-medium text-[#181818]">
                          {post.title}
                        </p>

                        <p className="mt-1 text-sm text-zinc-500">
                          {post.company}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Type */}
                  <td className="px-6 py-4">
                    <span className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700">
                      {post.type}
                    </span>
                  </td>

                  {/* Date */}
                  <td className="px-6 py-4 text-sm text-zinc-500">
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
                        onClick={() => setSelectedPost(post)}
                        title="View post"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:border-[#F59E42] hover:bg-[#F59E42]/10 hover:text-[#181818]"
                      >
                        <Eye size={16} />
                      </button>

                      {post.status !== "Removed" && (
                        <button
                          onClick={() => handleRemovePost(post.id)}
                          title="Remove post"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {/* Empty State */}
              {paginatedPosts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                      <FileText size={22} />
                    </div>

                    <p className="mt-4 font-medium text-[#181818]">
                      No posts found
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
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
          <div className="flex flex-col gap-3 border-t border-zinc-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">
              Showing{" "}
              <span className="font-medium text-[#181818]">
                {(currentPage - 1) * itemsPerPage + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium text-[#181818]">
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredPosts.length
                )}
              </span>{" "}
              of{" "}
              <span className="font-medium text-[#181818]">
                {filteredPosts.length}
              </span>{" "}
              posts
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-[#181818] px-3 text-sm font-medium text-white">
                {currentPage}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Post Details Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-[#181818]">
                  Post Details
                </h2>

                <p className="mt-1 text-sm text-zinc-500">
                  Job and internship information
                </p>
              </div>

              <button
                onClick={() => setSelectedPost(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-[#181818]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-6 px-6 py-6">
              {/* Title */}
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F59E42]/10 text-[#F59E42]">
                  <BriefcaseBusiness size={24} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-[#181818]">
                    {selectedPost.title}
                  </h3>

                  <p className="mt-1 text-sm text-zinc-500">
                    {selectedPost.company}
                  </p>

                  <div className="mt-3">
                    <StatusBadge status={selectedPost.status} />
                  </div>
                </div>
              </div>

              {/* Information */}
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Building2 size={18} className="mt-0.5 text-zinc-400" />

                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Company
                    </p>

                    <p className="mt-1 text-sm text-[#181818]">
                      {selectedPost.company}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <UserRound size={18} className="mt-0.5 text-zinc-400" />

                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Posted By
                    </p>

                    <p className="mt-1 text-sm text-[#181818]">
                      {selectedPost.postedBy}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar size={18} className="mt-0.5 text-zinc-400" />

                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Posted Date
                    </p>

                    <p className="mt-1 text-sm text-[#181818]">
                      {formatDate(selectedPost.postedDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 text-zinc-400" />

                  <div>
                    <p className="text-xs font-medium text-zinc-400">
                      Location
                    </p>

                    <p className="mt-1 text-sm text-[#181818]">
                      {selectedPost.location}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-xs font-medium text-zinc-400">
                  Description
                </p>

                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {selectedPost.description}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex flex-col gap-3 border-t border-zinc-200 bg-zinc-50 px-6 py-4 sm:flex-row sm:justify-end">
              <button
                onClick={() => setSelectedPost(null)}
                className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
              >
                Close
              </button>

              {selectedPost.status !== "Removed" && (
                <button
                  onClick={() => handleRemovePost(selectedPost.id)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#181818] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800"
                >
                  <Trash2 size={16} />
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
