import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CalendarDays,
  MapPin,
  Users,
  Globe,
  Mail,
  Phone,
  BriefcaseBusiness,
  ExternalLink,
  Clock,
  Wallet,
  GraduationCap,
} from "lucide-react";

import axiosClient from "../../../services/axios";

export default function CompanyPublicProfile() {
  const { id } = useParams();

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");
  const [jobsRetry, setJobsRetry] = useState(0);

  const [jobsPagination, setJobsPagination] = useState(null);

  // Fetch company information.
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosClient.get(`/v1/public/companies/${id}`);

        const result =
          response?.company ??
          response?.data?.company ??
          response?.data?.data?.company;

        if (!result) {
          throw new Error("Company information was not found.");
        }

        setCompany(result);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load company profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, [id]);

  // Fetch all published jobs and internships belonging to this company.
  useEffect(() => {
    const fetchCompanyJobs = async () => {
      try {
        setJobsLoading(true);
        setJobsError("");

        const firstResponse = await axiosClient.get(`/v1/jobs/company/${id}`, {
          params: { page: 1 },
        });
        const firstPageJobs = Array.isArray(firstResponse?.data)
          ? firstResponse.data
          : Array.isArray(firstResponse?.data?.data)
            ? firstResponse.data.data
            : null;

        if (!firstPageJobs) {
          throw new Error("Invalid job-post response.");
        }

        const allJobs = [...firstPageJobs];
        const lastPage = Number(firstResponse?.meta?.last_page || 1);

        for (let page = 2; page <= lastPage; page += 1) {
          const response = await axiosClient.get(`/v1/jobs/company/${id}`, {
            params: { page },
          });
          const pageJobs = Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.data?.data)
              ? response.data.data
              : [];

          allJobs.push(...pageJobs);
        }

        setJobs(allJobs);

        setJobsPagination(firstResponse?.meta ?? null);
      } catch (err) {
        setJobs([]);
        setJobsPagination(null);

        setJobsError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load company job postings.",
        );
      } finally {
        setJobsLoading(false);
      }
    };

    fetchCompanyJobs();
  }, [id, jobsRetry]);

  // Get company initials for the avatar.
  const getInitials = (name = "") => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  // Safely build the company's location.
  const getLocation = () => {
    const address = company?.address;

    if (!address) return "Location not specified";

    const parts = [
      address.township?.name,
      address.district?.name,
      address.state?.name,
      address.country?.name,
    ].filter(Boolean);

    return parts.length ? parts.join(", ") : "Location not specified";
  };

  // Format salary information.
  const formatSalary = (salary) => {
    if (!salary) return "Salary not specified";

    const { minimum, maximum, currency, period } = salary;

    if (minimum == null && maximum == null) {
      return "Salary not specified";
    }

    const formatAmount = (amount) => Number(amount).toLocaleString();

    let range;

    if (minimum != null && maximum != null) {
      range = `${formatAmount(minimum)} – ${formatAmount(maximum)}`;
    } else if (minimum != null) {
      range = `From ${formatAmount(minimum)}`;
    } else {
      range = `Up to ${formatAmount(maximum)}`;
    }

    return [currency, range, period ? `/ ${period}` : null]
      .filter(Boolean)
      .join(" ");
  };

  // Format dates consistently.
  const formatDate = (date) => {
    if (!date) return null;

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return null;

    return parsedDate.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Loading state.
  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAFAFA] px-5 pt-32">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-5 w-32 rounded bg-zinc-200" />

          <div className="mt-10 flex items-center gap-5">
            <div className="h-24 w-24 rounded-2xl bg-zinc-200" />

            <div className="space-y-3">
              <div className="h-7 w-64 rounded bg-zinc-200" />
              <div className="h-4 w-40 rounded bg-zinc-200" />
            </div>
          </div>

          <div className="mt-10 h-64 rounded-2xl bg-zinc-200" />
        </div>
      </main>
    );
  }

  // Error state.
  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-5">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <Building2 className="text-red-500" size={25} />
          </div>

          <h2 className="mt-5 text-xl font-semibold text-[#18181B]">
            Company not found
          </h2>

          <p className="mt-2 text-sm leading-6 text-zinc-500">{error}</p>

          <Link
            to="/companies"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <ArrowLeft size={16} />
            Back to companies
          </Link>
        </div>
      </main>
    );
  }

  const totalJobs = jobsPagination?.total ?? jobs.length;

  return (
    <main className="min-h-screen bg-[#FAFAFA] pb-20 pt-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <Link
            to="/companies"
            className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-[#2563EB]"
          >
            <ArrowLeft size={16} />
            Back to companies
          </Link>
        </div>

        {/* Company Header */}
        <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <div className="h-36 bg-gradient-to-r from-[#18181B] via-[#27272A] to-[#1E3A5F] sm:h-44" />

          <div className="px-6 pb-7 sm:px-9">
            <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                {/* Company Avatar */}
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-[#18181B] text-3xl font-semibold tracking-wide text-white shadow-md sm:h-28 sm:w-28">
                  {getInitials(company.name)}
                </div>

                {/* Company Name */}
                <div className="pb-1">
                  <h1 className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
                    {company.name}
                  </h1>

                  <p className="mt-2 text-sm text-zinc-500">
                    {company.industry || "Industry not specified"}
                  </p>
                </div>
              </div>

              {company.website && (
                <a
                  href={
                    company.website.startsWith("http")
                      ? company.website
                      : `https://${company.website}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  Visit website
                  <ArrowUpRight size={16} />
                </a>
              )}
            </div>

            {/* Quick Information */}
            <div className="mt-8 flex flex-wrap gap-x-7 gap-y-4 border-t border-zinc-100 pt-6">
              <div className="flex items-center gap-2 text-sm text-zinc-500">
                <MapPin size={17} className="text-zinc-400" />
                {getLocation()}
              </div>

              {company.company_size && (
                <div className="flex items-center gap-2 text-sm text-zinc-500">
                  <Users size={17} className="text-zinc-400" />
                  {company.company_size}
                </div>
              )}

              {company.founded_year && (
                <div className="flex items-center gap-2 text-sm text-zinc-500">
                  <CalendarDays size={17} className="text-zinc-400" />
                  Founded in {company.founded_year}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Main Content */}
        <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-3">
          {/* Left Content */}
          <div className="space-y-7 lg:col-span-2">
            {/* About Company */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Building2 size={20} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-[#18181B]">
                    About the company
                  </h2>

                  <p className="text-xs text-zinc-400">
                    Company overview and background
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <p className="whitespace-pre-line text-sm leading-8 text-zinc-600">
                  {company.description ||
                    "This company has not provided a description yet."}
                </p>
              </div>
            </section>

            {/* Company Information */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <BriefcaseBusiness size={20} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-[#18181B]">
                    Company information
                  </h2>

                  <p className="text-xs text-zinc-400">Basic company details</p>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <InfoItem label="Industry" value={company.industry} />

                <InfoItem label="Company size" value={company.company_size} />

                <InfoItem label="Founded year" value={company.founded_year} />

                <InfoItem
                  label="Registration number"
                  value={company.registration_number}
                />
              </div>
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-7">
            {/* Contact Information */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#18181B]">
                Contact information
              </h2>

              <p className="mt-1 text-sm text-zinc-400">
                Get in touch with the company
              </p>

              <div className="mt-6 space-y-5">
                {company.email && (
                  <ContactItem
                    icon={Mail}
                    label="Email address"
                    value={company.email}
                    href={`mailto:${company.email}`}
                  />
                )}

                {company.phone && (
                  <ContactItem
                    icon={Phone}
                    label="Phone number"
                    value={company.phone}
                    href={`tel:${company.phone}`}
                  />
                )}

                {company.website && (
                  <ContactItem
                    icon={Globe}
                    label="Website"
                    value={company.website}
                    href={
                      company.website.startsWith("http")
                        ? company.website
                        : `https://${company.website}`
                    }
                    external
                  />
                )}

                {company.facebook_url && (
                  <ContactItem
                    icon={Globe}
                    label="Facebook"
                    value="Visit Facebook page"
                    href={company.facebook_url}
                    external
                  />
                )}

                {!company.email &&
                  !company.phone &&
                  !company.website &&
                  !company.facebook_url && (
                    <p className="text-sm leading-6 text-zinc-500">
                      No contact information has been provided yet.
                    </p>
                  )}
              </div>
            </section>

            {/* Location */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <MapPin size={19} />
                </div>

                <h2 className="text-lg font-semibold text-[#18181B]">
                  Location
                </h2>
              </div>

              <p className="mt-5 text-sm leading-7 text-zinc-600">
                {getLocation()}
              </p>
            </section>
          </aside>
        </div>

        {/* Published Jobs and Internships */}
        <section className="mt-10">
          {/* Section Heading */}
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <BriefcaseBusiness size={20} />
                </div>

                <h2 className="text-xl font-bold text-[#18181B]">
                  Open positions
                </h2>
              </div>

              <p className="mt-2 text-sm text-zinc-500">
                Explore the latest job opportunities from {company.name}.
              </p>
            </div>

            {!jobsLoading && !jobsError && (
              <p className="text-sm font-medium text-zinc-500">
                {totalJobs} {totalJobs === 1 ? "position" : "positions"}{" "}
                available
              </p>
            )}
          </div>

          {/* Loading State */}
          {jobsLoading && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border border-zinc-200 bg-white p-6"
                >
                  <div className="h-5 w-2/3 rounded bg-zinc-200" />
                  <div className="mt-4 h-4 w-1/3 rounded bg-zinc-200" />
                  <div className="mt-7 space-y-3">
                    <div className="h-4 w-full rounded bg-zinc-100" />
                    <div className="h-4 w-2/3 rounded bg-zinc-100" />
                  </div>
                  <div className="mt-8 h-10 rounded-lg bg-zinc-100" />
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!jobsLoading && jobsError && (
            <div className="rounded-2xl border border-red-100 bg-white px-6 py-12 text-center">
              <p className="text-sm font-medium text-red-600">{jobsError}</p>

              <button
                type="button"
                onClick={() => {
                  setJobsError("");
                  setJobsLoading(true);
                  setJobsRetry((retry) => retry + 1);
                }}
                className="mt-4 text-sm font-semibold text-[#2563EB] hover:underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!jobsLoading && !jobsError && jobs.length === 0 && (
            <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-50 text-zinc-400">
                <BriefcaseBusiness size={25} />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-[#18181B]">
                No open positions right now
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
                This company has not published any job opportunities or
                internships yet. Please check back later.
              </p>
            </div>
          )}

          {/* Job Cards */}
          {!jobsLoading && !jobsError && jobs.length > 0 && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {jobs.map((job) => (
                <article
                  key={job.id}
                  className="group flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
                >
                  {/* Job Heading */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold leading-7 text-[#18181B] transition group-hover:text-[#2563EB]">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-sm text-zinc-500">
                        {job.company?.name || company.name}
                      </p>
                    </div>

                    <div className="shrink-0 rounded-xl bg-blue-50 p-2.5 text-[#2563EB]">
                      <BriefcaseBusiness size={20} />
                    </div>
                  </div>

                  {/* Job Type and Category */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {job.job_type && (
                      <span className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                        {job.job_type}
                      </span>
                    )}

                    {job.category && (
                      <span className="rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-600">
                        {job.category}
                      </span>
                    )}

                    {job.work_type && (
                      <span className="rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-600">
                        {job.work_type}
                      </span>
                    )}
                  </div>

                  {/* Job Details */}
                  <div className="mt-6 space-y-4">
                    <JobDetail
                      icon={MapPin}
                      value={job.location || "Location not specified"}
                    />

                    {job.employment_type && (
                      <JobDetail icon={Clock} value={job.employment_type} />
                    )}

                    {job.experience_level && (
                      <JobDetail
                        icon={GraduationCap}
                        value={job.experience_level}
                      />
                    )}

                    <JobDetail icon={Wallet} value={formatSalary(job.salary)} />

                    {job.vacancies != null && (
                      <JobDetail
                        icon={Users}
                        value={`${job.vacancies} ${Number(job.vacancies) === 1 ? "vacancy" : "vacancies"}`}
                      />
                    )}

                    {job.internship_duration && (
                      <JobDetail
                        icon={CalendarDays}
                        value={`Duration: ${job.internship_duration}`}
                      />
                    )}
                  </div>

                  {/* Student Eligibility */}
                  {job.student_eligibility && (
                    <div className="mt-5 rounded-lg bg-zinc-50 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        Student eligibility
                      </p>

                      <p className="mt-1 text-sm leading-6 text-zinc-600">
                        {job.student_eligibility}
                      </p>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="mt-auto border-t border-zinc-100 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        {job.application_deadline && (
                          <>
                            <p className="text-xs text-zinc-400">
                              Application deadline
                            </p>

                            <p className="mt-1 text-sm font-medium text-zinc-700">
                              {formatDate(job.application_deadline)}
                            </p>
                          </>
                        )}
                      </div>

                      {job.created_at && (
                        <p className="text-xs text-zinc-400">
                          Posted {formatDate(job.created_at)}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

        </section>
      </div>
    </main>
  );
}

// Reusable company information item.
function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
        {label}
      </p>

      <p className="mt-2 text-sm font-medium text-[#18181B]">
        {value || "Not provided"}
      </p>
    </div>
  );
}

// Reusable contact item.
function ContactItem({ icon: Icon, label, value, href, external = false }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500">
        <Icon size={17} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-zinc-400">{label}</p>

        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className="mt-1 inline-flex max-w-full items-center gap-1 break-all text-sm font-medium text-[#18181B] transition hover:text-[#2563EB]"
        >
          {value}
          {external && <ExternalLink size={12} className="shrink-0" />}
        </a>
      </div>
    </div>
  );
}

// Reusable job detail row.
function JobDetail({ icon: Icon, value }) {
  return (
    <div className="flex items-center gap-3 text-sm text-zinc-600">
      <Icon size={16} className="shrink-0 text-zinc-400" />
      <span>{value}</span>
    </div>
  );
}
