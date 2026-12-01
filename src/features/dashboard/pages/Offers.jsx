import { useState } from "react";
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
} from "lucide-react";

const sampleOffers = [
  {
    id: 1,
    jobTitle: "Junior Laravel Developer",
    company: "Tech Solutions Myanmar",
    location: "Yangon, Myanmar",
    employmentType: "Full-time",
    salary: "700,000 MMK / month",
    offerDate: "Nov 25, 2026",
    deadline: "Dec 05, 2026",
    startDate: "Jan 05, 2027",
    status: "Pending",
    message:
      "We are pleased to offer you the position of Junior Laravel Developer. We look forward to having you join our development team.",
  },
  {
    id: 2,
    jobTitle: "Frontend Developer Intern",
    company: "Digital Vision",
    location: "Yangon, Myanmar",
    employmentType: "Internship",
    salary: "300,000 MMK / month",
    offerDate: "Nov 20, 2026",
    deadline: "Nov 30, 2026",
    startDate: "Dec 15, 2026",
    status: "Accepted",
    message:
      "Congratulations! We would like to welcome you to our frontend development internship program.",
  },
];

export default function Offers() {
  const [offers] = useState(sampleOffers);
  const [filter, setFilter] = useState("All");
  const [selectedOffer, setSelectedOffer] = useState(null);

  const filteredOffers = offers.filter((offer) =>
    filter === "All" ? true : offer.status === filter
  );

  const pendingCount = offers.filter(
    (offer) => offer.status === "Pending"
  ).length;

  const acceptedCount = offers.filter(
    (offer) => offer.status === "Accepted"
  ).length;

  const declinedCount = offers.filter(
    (offer) => offer.status === "Declined"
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
            Review and manage the job offers you've received.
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
          title="Pending offers"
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

      {/* Offer list */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#18181B]">
              Received offers
            </h2>
            <p className="mt-1 text-sm text-[#71717A]">
              Your offers from employers
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {["All", "Pending", "Accepted", "Declined"].map((item) => (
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
            ))}
          </div>
        </div>

        {/* Cards */}
        <div className="space-y-4">
          {filteredOffers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onView={() => setSelectedOffer(offer)}
            />
          ))}

          {filteredOffers.length === 0 && (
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

      {/* Details Modal */}
      {selectedOffer && (
        <OfferDetails
          offer={selectedOffer}
          onClose={() => setSelectedOffer(null)}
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
function OfferCard({ offer, onView }) {
  const statusStyles = {
    Pending: "bg-[#FFF7ED] text-[#C2410C]",
    Accepted: "bg-green-50 text-green-700",
    Declined: "bg-[#F4F4F5] text-[#71717A]",
  };

  return (
    <div className="rounded-xl border border-[#E4E4E7] p-4 transition hover:border-[#FED7AA] sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-4">
          {/* Company Icon */}
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#18181B] text-white">
            <Building2 size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-[#18181B]">
              {offer.jobTitle}
            </h3>

            <p className="mt-1 text-sm text-[#71717A]">
              {offer.company}
            </p>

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
          className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
            statusStyles[offer.status]
          }`}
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
            Received {offer.offerDate}
          </p>
        </div>

        <button
          onClick={onView}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] px-4 py-2.5 text-sm font-medium text-[#18181B] transition hover:border-[#F97316] hover:bg-[#FFF7ED]"
        >
          <Eye size={16} />
          View offer
          <ArrowUpRight size={15} />
        </button>
      </div>
    </div>
  );
}

/* Offer Details Modal */
function OfferDetails({ offer, onClose }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-[#71717A]">{offer.company}</p>
            <h2 className="mt-1 text-xl font-bold text-[#18181B]">
              {offer.jobTitle}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#71717A] hover:bg-[#F4F4F5]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[#F4F4F5] px-3 py-2 text-sm text-[#18181B]">
            {offer.employmentType}
          </span>

          <span className="rounded-lg bg-[#FFF7ED] px-3 py-2 text-sm text-[#C2410C]">
            {offer.status}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem
            icon={<DollarSign size={18} />}
            label="Salary"
            value={offer.salary}
          />

          <DetailItem
            icon={<MapPin size={18} />}
            label="Location"
            value={offer.location}
          />

          <DetailItem
            icon={<CalendarDays size={18} />}
            label="Offer date"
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

        <div className="mt-6">
          <h3 className="font-semibold text-[#18181B]">
            Employer's message
          </h3>

          <div className="mt-3 rounded-xl bg-[#FAFAFA] p-4 text-sm leading-7 text-[#52525B]">
            {offer.message}
          </div>
        </div>

        {offer.status === "Pending" && (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => alert("Accept offer UI demo")}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F97316] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#EA580C]"
            >
              <Check size={18} />
              Accept offer
            </button>

            <button
              onClick={() => alert("Decline offer UI demo")}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] px-4 py-3 text-sm font-semibold text-[#18181B] transition hover:bg-[#F4F4F5]"
            >
              <X size={18} />
              Decline
            </button>
          </div>
        )}

        {offer.status !== "Pending" && (
          <button
            onClick={onClose}
            className="mt-6 w-full rounded-xl bg-[#18181B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#27272A]"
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

      <p className="mt-2 text-sm font-semibold text-[#18181B]">
        {value}
      </p>
    </div>
  );
}
