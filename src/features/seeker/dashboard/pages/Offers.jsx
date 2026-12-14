import { useEffect, useMemo, useState } from "react";
import api from "../../../../services/axios";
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#18181B]">
            Job Offers
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            Review and respond to job offers you've received.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-4 py-3">
          <BriefcaseBusiness size={18} className="text-[#F97316]" />
          <span className="text-sm font-medium text-[#18181B]">
            {offers.length} total offers
          </span>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Awaiting your response"
          count={pendingCount}
          icon={<Clock size={20} />}
          color="orange"
        />

        <SummaryCard
          title="Accepted"
          count={acceptedCount}
          icon={<Check size={20} />}
          color="green"
        />

        <SummaryCard
          title="Declined"
          count={declinedCount}
          icon={<X size={20} />}
          color="gray"
        />
      </div>

      {/* Offer List */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#18181B]">
              Received offers
            </h2>
            <p className="mt-1 text-sm text-[#71717A]">
              Offers and hiring decisions from employers.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {["All", "Awaiting Candidate Acceptance", "Hired", "Rejected"].map(
              (item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                    filter === item
                      ? "bg-[#18181B] text-white"
                      : "bg-[#F4F4F5] text-[#71717A] hover:bg-[#E4E4E7]"
                  }`}
                >
                  {item}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="space-y-4">
          {actionError && <ErrorMessage message={actionError} />}

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm text-[#71717A]">
              <LoaderCircle size={20} className="animate-spin text-[#F97316]" />
              Loading offers...
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <p className="font-semibold text-red-600">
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
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#71717A]">
                <BriefcaseBusiness size={24} />
              </div>

              <h3 className="mt-4 font-semibold text-[#18181B]">
                No {filter.toLowerCase()} offers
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
    orange: "bg-[#FFF7ED] text-[#F97316]",
    green: "bg-green-50 text-green-600",
    gray: "bg-[#F4F4F5] text-[#71717A]",
  };

  return (
    <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#71717A]">{title}</p>
        <div className={`rounded-xl p-2.5 ${styles[color]}`}>{icon}</div>
      </div>

      <p className="mt-4 text-3xl font-bold text-[#18181B]">{count}</p>
    </div>
  );
}

/* Offer Card */
function OfferCard({ offer, onView, onAccept, onDecline, responding }) {
  const statusStyles = {
    "Awaiting Candidate Acceptance": "bg-[#FFF7ED] text-[#C2410C]",
    Hired: "bg-green-50 text-green-700",
    Rejected: "bg-[#F4F4F5] text-[#71717A]",
  };

  return (
    <div className="rounded-xl border border-[#E4E4E7] p-4 transition hover:border-[#FED7AA] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#18181B] text-white">
            <Building2 size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-[#18181B]">{offer.jobTitle}</h3>

            <p className="mt-1 text-sm text-[#71717A]">{offer.company}</p>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#71717A]">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} />
                {offer.location}
              </span>

              <span className="flex items-center gap-1.5">
                <BriefcaseBusiness size={14} />
                {offer.employmentType}
              </span>
            </div>
          </div>
        </div>

        <span
          className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[offer.status]}`}
        >
          {offer.status}
        </span>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-[#F4F4F5] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-sm font-medium text-[#18181B]">
            <DollarSign size={16} className="text-[#71717A]" />
            {offer.salary}
          </p>

          <p className="flex items-center gap-2 text-xs text-[#71717A]">
            <CalendarDays size={15} />
            Offer sent {offer.offerDate}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {offer.status === "Awaiting Candidate Acceptance" && (
            <>
              <button
                disabled={responding}
                onClick={onAccept}
                className="rounded-xl bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#EA580C] disabled:opacity-60"
              >
                {responding ? "Saving..." : "Accept"}
              </button>

              <button
                disabled={responding}
                onClick={onDecline}
                className="rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-sm font-semibold text-[#18181B] transition hover:bg-[#F4F4F5] disabled:opacity-60"
              >
                Reject
              </button>
            </>
          )}

          <button
            onClick={onView}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-sm font-medium text-[#18181B] transition hover:border-[#F97316] hover:bg-[#FFF7ED]"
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-details-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-[#71717A]">{offer.company}</p>

            <h2
              id="offer-details-title"
              className="mt-1 text-xl font-bold text-[#18181B]"
            >
              {offer.jobTitle}
            </h2>

            <p className="mt-1 text-xs text-[#A1A1AA]">
              Formal employment offer
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close offer details"
            className="rounded-lg p-2 text-[#71717A] transition hover:bg-[#F4F4F5]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Status */}
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[#F4F4F5] px-3 py-2 text-sm text-[#18181B]">
            {offer.employmentType}
          </span>

          <span
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              offer.status === "Hired"
                ? "bg-green-50 text-green-700"
                : offer.status === "Rejected"
                  ? "bg-[#F4F4F5] text-[#71717A]"
                  : "bg-[#FFF7ED] text-[#C2410C]"
            }`}
          >
            {offer.status}
          </span>
        </div>

        {/* Offer Information */}
        <div className="mt-6">
          <h3 className="mb-3 text-sm font-semibold text-[#18181B]">
            Offer information
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <DetailItem
              icon={<DollarSign size={18} />}
              label="Offered salary"
              value={offer.salary}
            />

            <DetailItem
              icon={<MapPin size={18} />}
              label="Work location"
              value={offer.location}
            />

            <DetailItem
              icon={<CalendarDays size={18} />}
              label="Offer sent"
              value={offer.offerDate}
            />

            <DetailItem
              icon={<Clock size={18} />}
              label="Response deadline"
              value={offer.deadline}
            />

            <DetailItem
              icon={<CalendarDays size={18} />}
              label="Expected start date"
              value={offer.startDate}
            />
          </div>
        </div>

        {/* Employer Message */}
        <div className="mt-6">
          <h3 className="font-semibold text-[#18181B]">Employer's message</h3>

          <div className="mt-3 whitespace-pre-wrap rounded-xl bg-[#FAFAFA] p-4 text-sm leading-7 text-[#52525B]">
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
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              disabled={responding}
              onClick={onAccept}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F97316] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#EA580C] disabled:opacity-60"
            >
              <Check size={18} />
              {responding ? "Saving..." : "Accept offer"}
            </button>

            <button
              disabled={responding}
              onClick={onDecline}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] px-4 py-3 text-sm font-semibold text-[#18181B] transition hover:bg-[#F4F4F5] disabled:opacity-60"
            >
              <X size={18} />
              Reject offer
            </button>
          </div>
        )}

        {offer.status !== "Awaiting Candidate Acceptance" && (
          <button
            onClick={onClose}
            className="mt-6 w-full rounded-xl bg-[#18181B] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#27272A]"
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
    <div className="rounded-xl border border-[#E4E4E7] p-4">
      <div className="flex items-center gap-2 text-[#71717A]">
        {icon}
        <span className="text-xs font-medium">{label}</span>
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
    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <AlertCircle size={18} className="mt-0.5 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
