import { useEffect, useMemo, useState } from "react";
import {
  Search,
  BriefcaseBusiness,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Building2,
  Calendar,
  MapPin,
  UserRound,
  FileText,
  SlidersHorizontal,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import axiosClient from "../../../../services/axios";

// Format date from Laravel timestamp
const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date.replace(" ", "T")).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Generate user initials
const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

// Transform Laravel job data into frontend data
const transformPost = (post) => ({
  id: post.id,
  title: post.title || "Untitled Post",
  company: post.company?.name || "Unknown Company",
  type: post.job_type?.label || "Job",
  location: post.location || "Not specified",
  postedBy:
    [
      post.creator?.first_name,
      post.creator?.middle_name,
      post.creator?.last_name,
    ]
      .filter(Boolean)
      .join(" ") || "Unknown User",
  postedDate: post.created_at,
  status: post.status?.label || "Unknown",
  statusValue: post.status?.value || "",
  description: post.description || "No description provided.",
});

function StatCard({ label, value, icon: Icon, description, accent }) {
  return (
    <div className="group rounded-[22px] border border-[#EAEAF2] bg-white p-5 shadow-[0_3px_15px_rgba(30,30,60,0.025)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(30,30,60,0.07)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#77798B]">{label}</p>

          <h3 className="mt-3 text-[28px] font-bold tracking-tight text-[#202033]">
            {Number(value || 0).toLocaleString()}
          </h3>

          <p className="mt-1 text-xs text-[#A1A2B1]">{description}</p>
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
    Published: "bg-emerald-50 text-emerald-700",
    Draft: "bg-amber-50 text-amber-700",
  };

  const dots = {
    Published: "bg-emerald-500",
    Draft: "bg-amber-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
        styles[status] || "bg-[#F1F1F6] text-[#77798B]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${dots[status] || "bg-[#A1A2B1]"}`}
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
  const [posts, setPosts] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingPostId, setUpdatingPostId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedPost, setSelectedPost] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  // Fetch posts from Laravel API
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosClient.get("/v1/admin/posts");

        const postRecords = response.data?.posts || [];
        const postStatistics = response.data?.statistics || {};

        setPosts(postRecords.map(transformPost));
        setStatistics(postStatistics);
      } catch (err) {
        setError(err.message || "Failed to load job posts.");
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const handleTogglePostStatus = async (post) => {
    if (!["draft", "published"].includes(post.statusValue)) return;

    const nextStatus =
      post.statusValue === "published" ? "draft" : "published";
    const action =
      nextStatus === "published" ? "publish" : "move back to draft";

    if (
      !window.confirm(
        `Are you sure you want to ${action} "${post.title}"?`,
      )
    ) {
      return;
    }

    try {
      setUpdatingPostId(post.id);
      setActionError("");

      const response = await axiosClient.patch(
        `/v1/admin/posts/${post.id}/status`,
        { status: nextStatus },
      );

      if (!response?.success) {
        throw new Error(response?.message || "Failed to update post status.");
      }

      const updatedStatus = response.data?.post?.status;
      const statusValue = updatedStatus?.value || nextStatus;
      const status =
        updatedStatus?.label ||
        (statusValue === "published" ? "Published" : "Draft");
      const updatePost = (item) =>
        item.id === post.id ? { ...item, status, statusValue } : item;

      setPosts((previous) => previous.map(updatePost));
      setSelectedPost((previous) =>
        previous?.id === post.id
          ? { ...previous, status, statusValue }
          : previous,
      );

      if (post.statusValue !== statusValue) {
        setStatistics((previous) => ({
          ...previous,
          published_posts: Math.max(
            0,
            (previous.published_posts || 0) +
              (statusValue === "published" ? 1 : -1),
          ),
          draft_posts: Math.max(
            0,
            (previous.draft_posts || 0) +
              (statusValue === "draft" ? 1 : -1),
          ),
        }));
      }
    } catch (err) {
      console.error("Failed to update post status:", err);
      setActionError(err.message || "Failed to update post status.");
    } finally {
      setUpdatingPostId(null);
    }
  };

  // Statistics from backend
  const stats = {
    total: statistics.total_posts ?? posts.length,
    published: statistics.published_posts ?? 0,
    drafts: statistics.draft_posts ?? 0,
    internships: statistics.internship_posts ?? 0,
  };

  // Search and filter
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        post.title.toLowerCase().includes(query) ||
        post.company.toLowerCase().includes(query) ||
        post.postedBy.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || post.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [posts, search, statusFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / itemsPerPage),
  );

  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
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
            <strong className="text-[#202033]">{filteredPosts.length}</strong>{" "}
            posts found
          </span>
        </div>
      </div>

      {actionError && !selectedPost && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {actionError}
        </p>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Posts"
          value={stats.total}
          description="All job and internship posts"
          icon={BriefcaseBusiness}
          accent="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          label="Published Posts"
          value={stats.published}
          description="Currently published opportunities"
          icon={BriefcaseBusiness}
          accent="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          label="Draft Posts"
          value={stats.drafts}
          description="Posts saved as drafts"
          icon={FileText}
          accent="bg-amber-50 text-amber-600"
        />

        <StatCard
          label="Internship Posts"
          value={stats.internships}
          description="Internship opportunities"
          icon={UserRound}
          accent="bg-violet-50 text-violet-600"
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
              Browse and monitor submitted job opportunities.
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
                onChange={(e) => handleFilterChange(setSearch, e.target.value)}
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
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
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
              {Math.min(currentPage * itemsPerPage, filteredPosts.length)}
            </strong>{" "}
            of{" "}
            <strong className="text-[#444558]">{filteredPosts.length}</strong>{" "}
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

        {/* Loading State */}
        {loading && (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-indigo-100 border-t-indigo-600" />
            <p className="mt-4 text-sm text-[#77798B]">Loading job posts...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-semibold text-red-600">
              Unable to load job posts
            </p>

            <p className="mt-2 text-xs text-[#999AA8]">{error}</p>
          </div>
        )}

        {/* Posts Table */}
        {!loading && !error && (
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
                        {["draft", "published"].includes(post.statusValue) && (
                          <button
                            type="button"
                            onClick={() => handleTogglePostStatus(post)}
                            disabled={updatingPostId === post.id}
                            aria-label={`${
                              post.statusValue === "published"
                                ? "Move to draft"
                                : "Publish"
                            } ${post.title}`}
                            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              post.statusValue === "published"
                                ? "border-amber-100 text-amber-700 hover:bg-amber-50"
                                : "border-emerald-100 text-emerald-700 hover:bg-emerald-50"
                            }`}
                          >
                            {updatingPostId === post.id ? (
                              <>
                                <LoaderCircle
                                  size={15}
                                  className="animate-spin"
                                />
                                Updating...
                              </>
                            ) : post.statusValue === "published" ? (
                              <>
                                <FileText size={15} />
                                Move to Draft
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={15} />
                                Publish
                              </>
                            )}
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
        )}

        {/* Pagination */}
        {!loading && !error && filteredPosts.length > 0 && (
          <div className="flex flex-col justify-between gap-3 border-t border-[#F0F0F5] px-6 py-4 sm:flex-row sm:items-center">
            <p className="text-xs text-[#9697A6]">
              Showing{" "}
              <strong className="text-[#444558]">
                {(currentPage - 1) * itemsPerPage + 1}–
                {Math.min(currentPage * itemsPerPage, filteredPosts.length)}
              </strong>{" "}
              of{" "}
              <strong className="text-[#444558]">{filteredPosts.length}</strong>{" "}
              posts
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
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
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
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
            <div className="border-t border-[#F0F0F5] bg-[#FCFCFE] px-6 py-4">
              {actionError && (
                <p role="alert" className="mb-3 text-sm text-red-600">
                  {actionError}
                </p>
              )}

              <div className="flex justify-end gap-3">
                {["draft", "published"].includes(selectedPost.statusValue) && (
                  <button
                    type="button"
                    onClick={() => handleTogglePostStatus(selectedPost)}
                    disabled={updatingPostId === selectedPost.id}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      selectedPost.statusValue === "published"
                        ? "border border-amber-200 bg-white text-amber-700 hover:bg-amber-50"
                        : "bg-emerald-600 text-white hover:bg-emerald-700"
                    }`}
                  >
                    {updatingPostId === selectedPost.id ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : selectedPost.statusValue === "published" ? (
                      <FileText size={15} />
                    ) : (
                      <CheckCircle2 size={15} />
                    )}
                    {updatingPostId === selectedPost.id
                      ? "Updating..."
                      : selectedPost.statusValue === "published"
                        ? "Move to Draft"
                        : "Publish Post"}
                  </button>
                )}

              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="rounded-xl border border-[#E8E8F0] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#696A7C] transition hover:bg-[#F7F7FA]"
              >
                Close
              </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
