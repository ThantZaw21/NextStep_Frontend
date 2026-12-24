import { useEffect, useMemo, useState } from "react";
import api from "../../../../services/axios";
import StatusBadge from "../../../../components/common/StatusBadge";
import {
  BriefcaseBusiness,
  CalendarDays,
  Check,
  Clock,
  DollarSign,
  MapPin,
  Building2,
  Eye,
  X,
  ArrowUpRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

function getCompanyLogo(company) {
  const image =
    company?.logo_url ||
    company?.logo ||
    company?.profile_photo_url ||
    company?.profile_image_url ||
    company?.image_url ||
    company?.image?.url;

  if (typeof image === "string") return image;

  return image?.url || null;
}

export default function Offers() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [respondingId, setRespondingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [selectedOffer, setSelectedOffer] = useState(null);

  // Load the user's applications and their offer information.
  useEffect(() => {
    let active = true;

    const loadApplications = async () => {
      try {
        const response = await api.get("/v1/applications/my-applications");

        const payload = response?.data?.data ?? response?.data ?? response;

        const records = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : [];

        if (active) {
          setApplications(records);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load your offers.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadApplications();

    return () => {
      active = false;
    };
  }, []);

  // Format dates consistently.
  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Convert application data into offer information for the UI.
  const offers = useMemo(() => {
    return applications
      .filter((application) => application.offer)
      .map((application) => {
        const rawStatus =
          application.status?.value ||
          application.status?.label ||
          application.status?.name ||
          application.status;

        const statusValue = String(rawStatus || "")
          .trim()
          .toLowerCase()
          .replaceAll(" ", "_");

        const statusMap = {
          offered: "Awaiting Candidate Acceptance",
          hired: "Hired",
          accepted: "Hired",
          rejected: "Rejected",
          declined: "Rejected",
        };

        const status = statusMap[statusValue] || null;
        const offer = application.offer;

        const min = offer.salary_min;
        const max = offer.salary_max;
        const currency = offer.currency || "MMK";
        const period = offer.salary_period?.label || "";

        let salary = "Not specified";

        if (min != null || max != null) {
          const formatAmount = (amount) => Number(amount).toLocaleString();

          const amount =
            min != null && max != null
              ? `${formatAmount(min)} - ${formatAmount(max)}`
              : formatAmount(min ?? max);

          salary = `${currency} ${amount}${period ? ` / ${period}` : ""}`;
        }

        return {
          id: application.id,
          jobTitle: application.job?.title || "Position not specified",
          company: application.job?.company?.name || "Company not specified",
          companyLogo: getCompanyLogo(application.job?.company),
          companyLocation: application.job?.location || "Not specified",
          location:
            offer.location || application.job?.location || "Not specified",
          employmentType:
            application.job?.employment_type?.label ||
            application.job?.employment_type ||
            "Not specified",
          salary,
          offerDate: formatDate(offer.offered_at),
          deadline: formatDate(offer.response_deadline),
          startDate: formatDate(offer.expected_start_date),
          status,
          message:
            offer.employer_message ||
            "No additional message from the employer.",
        };
      })
      .filter((offer) => offer.status !== null);
  }, [applications]);

  // Accept or reject an offer.
  const respondToOffer = async (offer, response) => {
    if (respondingId !== null) return;

    setRespondingId(offer.id);
    setActionError("");

    try {
      const result = await api.patch(
        `/v1/applications/${offer.id}/offer-response`,
        { response },
      );

      const updatedApplication = result?.data?.data ?? result?.data;

      if (!updatedApplication) {
        throw new Error("Unable to retrieve the updated application.");
      }

      // Update the application list using the server response.
      setApplications((current) =>
        current.map((application) =>
          application.id === offer.id
            ? {
                ...application,
                ...updatedApplication,
              }
            : application,
        ),
      );

      // Update the currently opened offer details.
      setSelectedOffer((current) =>
        current?.id === offer.id
          ? {
              ...current,
              status: response === "accepted" ? "Hired" : "Rejected",
            }
          : current,
      );
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save your offer response.",
      );
    } finally {
      setRespondingId(null);
    }
  };

  // Filter offers.
  const filteredOffers = offers.filter((offer) =>
    filter === "All" ? true : offer.status === filter,
  );

  // Summary counts.
  const pendingCount = offers.filter(
    (offer) => offer.status === "Awaiting Candidate Acceptance",
  ).length;

  const acceptedCount = offers.filter(
    (offer) => offer.status === "Hired",
  ).length;

  const declinedCount = offers.filter(
    (offer) => offer.status === "Rejected",
  ).length;

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#18181B]">
              Job Offers
            </h1>
          </div>

          <p className="mt-1.5 text-sm text-[#71717A]">
            Review and respond to job offers you've received.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 shadow-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1936B8]/[0.07] text-[#1936B8]">
            <BriefcaseBusiness size={17} />
          </div>
          <div>
            <p className="text-lg font-bold leading-tight text-[#18181B]">
              {offers.length}
            </p>
            <p className="text-xs text-[#71717A]">Total offers</p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Offered"
          count={pendingCount}
          icon={<Clock size={19} />}
          color="offered"
        />

        <SummaryCard
          title="Hired"
          count={acceptedCount}
          icon={<Check size={19} />}
          color="hired"
        />

        <SummaryCard
          title="Rejected"
          count={declinedCount}
          icon={<X size={19} />}
          color="rejected"
        />
      </div>

      {/* Offer List */}
      <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#E4E4E7] p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-semibold text-[#18181B]">
              Received offers
            </h2>
            <p className="mt-1 text-sm text-[#71717A]">
              Offers and hiring decisions from employers.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {[
              { label: "All", value: "All" },
              {
                label: "Offered",
                value: "Awaiting Candidate Acceptance",
              },
              { label: "Hired", value: "Hired" },
              { label: "Rejected", value: "Rejected" },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  filter === item.value
                    ? "border-[#1936B8] bg-[#1936B8] text-white shadow-sm shadow-[#1936B8]/15"
                    : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#1936B8]/40 hover:bg-[#1936B8]/[0.04] hover:text-[#1936B8]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {actionError && <ErrorMessage message={actionError} />}

          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <LoaderCircle size={27} className="animate-spin text-[#1936B8]" />
              <p className="text-sm text-[#71717A]">Loading offers...</p>
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertCircle size={22} />
              </div>
              <p className="mt-4 font-semibold text-[#18181B]">
                Unable to load offers
              </p>
              <p className="mt-2 text-sm text-[#71717A]">{error}</p>
            </div>
          ) : filteredOffers.length > 0 ? (
            filteredOffers.map((offer) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                onView={() => {
                  setActionError("");
                  setSelectedOffer(offer);
                }}
                onAccept={() => respondToOffer(offer, "accepted")}
                onDecline={() => respondToOffer(offer, "rejected")}
                responding={respondingId === offer.id}
              />
            ))
          ) : (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1936B8]/[0.06] text-[#1936B8]">
                <BriefcaseBusiness size={24} />
              </div>

              <h3 className="mt-4 font-semibold text-[#18181B]">
                No {filter === "All" ? "" : filter.toLowerCase() + " "}offers
              </h3>

              <p className="mt-2 text-sm text-[#71717A]">
                There are currently no offers in this category.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Offer Details Modal */}
      {selectedOffer && (
        <OfferDetails
          offer={selectedOffer}
          onClose={() => setSelectedOffer(null)}
          onAccept={() => respondToOffer(selectedOffer, "accepted")}
          onDecline={() => respondToOffer(selectedOffer, "rejected")}
          responding={respondingId === selectedOffer.id}
          actionError={actionError}
        />
      )}
    </div>
  );
}

/* Summary Card */
function SummaryCard({ title, count, icon, color }) {
  const styles = {
    offered: "#0891B2",
    hired: "#16A34A",
    rejected: "#DC2626",
  };

  const statusColor = styles[color];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#71717A]">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-[#18181B]">
            {count}
          </p>
        </div>

        <div
          className="rounded-xl p-3"
          style={{
            backgroundColor: `${statusColor}12`,
            color: statusColor,
          }}
        >
          {icon}
        </div>
      </div>

      <div
        className="absolute bottom-0 left-0 h-1 w-full"
        style={{ backgroundColor: statusColor }}
      />
    </div>
  );
}

/* Offer Card */
function OfferCard({ offer, onView, onAccept, onDecline, responding }) {
  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 transition duration-200 hover:border-[#1936B8]/30 hover:shadow-md sm:p-5">
      {/* Top section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3.5 sm:gap-4">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] text-[#52525B]">
            <Building2 size={22} />

            {offer.companyLogo && (
              <img
                src={offer.companyLogo}
                alt={`${offer.company} logo`}
                className="absolute inset-0 h-full w-full rounded-xl bg-white object-contain p-1"
                onError={(event) => event.currentTarget.remove()}
              />
            )}
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold leading-snug text-[#18181B]">
              {offer.jobTitle}
            </h3>

            <p className="mt-1 text-sm text-[#71717A]">{offer.company}</p>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#71717A]">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} className="shrink-0" />
                {offer.location}
              </span>

              <span className="flex items-center gap-1.5">
                <BriefcaseBusiness size={14} className="shrink-0" />
                {offer.employmentType}
              </span>
            </div>
          </div>
        </div>

        {/* Status */}
        <StatusBadge status={offer.status} />
      </div>

      {/* Bottom section */}
      <div className="mt-5 flex flex-col gap-4 border-t border-[#F0F0F1] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-[#18181B]">
              <DollarSign size={16} className="text-[#1936B8]" />
              {offer.salary}
            </p>
            <p className="mt-1 flex items-center gap-2 text-xs text-[#71717A]">
              <CalendarDays size={14} />
              Offer sent {offer.offerDate}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {offer.status === "Awaiting Candidate Acceptance" && (
            <>
              <button
                disabled={responding}
                onClick={onAccept}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142B91] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {responding ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                {responding ? "Saving..." : "Accept offer"}
              </button>

              <button
                disabled={responding}
                onClick={onDecline}
                className="rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#52525B] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Reject
              </button>
            </>
          )}

          <button
            onClick={onView}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-medium text-[#52525B] transition hover:border-[#1936B8]/40 hover:bg-[#1936B8]/[0.04] hover:text-[#1936B8]"
          >
            <Eye size={16} />
            View details
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* Offer Details Modal */
function OfferDetails({
  offer,
  onClose,
  onAccept,
  onDecline,
  responding,
  actionError,
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#18181B]/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-details-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#71717A]">
              {offer.company}
            </p>

            <h2
              id="offer-details-title"
              className="mt-1 text-xl font-bold leading-snug text-[#18181B]"
            >
              {offer.jobTitle}
            </h2>

            <p className="mt-1.5 text-xs text-[#A1A1AA]">
              Formal employment offer
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close offer details"
            className="shrink-0 rounded-xl border border-[#E4E4E7] p-2 text-[#71717A] transition hover:border-[#D4D4D8] hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <X size={19} />
          </button>
        </div>

        {/* Status */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-[#F4F4F5] px-3 py-2 text-xs font-medium text-[#52525B]">
            {offer.employmentType}
          </span>

          <StatusBadge status={offer.status} />
        </div>

        {/* Offer Information */}
        <div className="mt-7">
          <h3 className="mb-3 text-sm font-semibold text-[#18181B]">
            Offer information
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailItem
              icon={<DollarSign size={17} />}
              label="Offered salary"
              value={offer.salary}
            />

            <DetailItem
              icon={<MapPin size={17} />}
              label="Work location"
              value={offer.location}
            />

            <DetailItem
              icon={<CalendarDays size={17} />}
              label="Offer sent"
              value={offer.offerDate}
            />

            <DetailItem
              icon={<Clock size={17} />}
              label="Response deadline"
              value={offer.deadline}
            />

            <DetailItem
              icon={<CalendarDays size={17} />}
              label="Expected start date"
              value={offer.startDate}
            />
          </div>
        </div>

        {/* Employer Message */}
        <div className="mt-7">
          <h3 className="text-sm font-semibold text-[#18181B]">
            Employer's message
          </h3>

          <div className="mt-3 whitespace-pre-wrap rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 text-sm leading-7 text-[#52525B]">
            {offer.message}
          </div>
        </div>

        {/* API Error */}
        {actionError && (
          <div className="mt-4">
            <ErrorMessage message={actionError} />
          </div>
        )}

        {/* Response Actions */}
        {offer.status === "Awaiting Candidate Acceptance" && (
          <div className="mt-7 flex flex-col gap-3 border-t border-[#E4E4E7] pt-5 sm:flex-row">
            <button
              disabled={responding}
              onClick={onAccept}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#142B91] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {responding ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Check size={18} />
              )}
              {responding ? "Saving..." : "Accept offer"}
            </button>

            <button
              disabled={responding}
              onClick={onDecline}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 text-sm font-semibold text-[#52525B] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <X size={18} />
              Reject offer
            </button>
          </div>
        )}

        {offer.status !== "Awaiting Candidate Acceptance" && (
          <button
            onClick={onClose}
            className="mt-7 w-full rounded-xl bg-[#18181B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#27272A]"
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}

/* Detail Item */
function DetailItem({ icon, label, value }) {
  return (
    <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 transition hover:border-[#1936B8]/20">
      <div className="flex items-center gap-2 text-[#1936B8]">
        {icon}
        <span className="text-xs font-medium text-[#71717A]">{label}</span>
      </div>

      <p className="mt-2 break-words text-sm font-semibold text-[#18181B]">
        {value}
      </p>
    </div>
  );
}

/* Error Message */
function ErrorMessage({ message }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <AlertCircle size={18} className="mt-0.5 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
