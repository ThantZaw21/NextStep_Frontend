const statusStyles = {
  submitted: { label: "Submitted", color: "#3B82F6" },
  "under review": { label: "Under Review", color: "#D97706" },
  shortlisted: { label: "Shortlisted", color: "#7C3AED" },
  interview: { label: "Interview", color: "#4F46E5" },
  offered: { label: "Offered", color: "#0891B2" },
  "awaiting candidate acceptance": {
    label: "Offered",
    color: "#0891B2",
  },
  hired: { label: "Hired", color: "#16A34A" },
  accepted: { label: "Hired", color: "#16A34A" },
  rejected: { label: "Rejected", color: "#DC2626" },
  declined: { label: "Rejected", color: "#DC2626" },
  withdrawn: { label: "Withdrawn", color: "#71717A" },
  scheduled: { label: "Scheduled", color: "#3B82F6" },
  cancelled: { label: "Cancelled", color: "#DC2626" },
};

export function getStatusInfo(status) {
  const rawStatus =
    status && typeof status === "object"
      ? status.value || status.label || status.name
      : status;
  const normalizedStatus = String(rawStatus || "")
    .trim()
    .toLowerCase()
    .replaceAll("_", " ");
  const fallbackLabel = rawStatus
    ? String(rawStatus)
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : "Unknown";

  return statusStyles[normalizedStatus] || {
    label: fallbackLabel,
    color: "#71717A",
  };
}
