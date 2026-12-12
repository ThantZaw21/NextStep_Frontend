import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Video,
  Building2,
  FileText,
  Save,
  LoaderCircle,
} from "lucide-react";

import api from "../../../../services/axios";

const getResponseData = (response) =>
  response?.data?.data ?? response?.data ?? response;

const isOnlineInterview = (type) =>
  /online|virtual|remote/i.test(`${type?.value || ""} ${type?.label || ""}`);

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatTime = (date) =>
  `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes(),
  ).padStart(2, "0")}`;

export default function ScheduleInterview() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [applicant, setApplicant] = useState(null);
  const [existingInterview, setExistingInterview] = useState(null);
  const [interviewTypes, setInterviewTypes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    date: "",
    time: "10:00",
    interview_type_id: "",
    meeting_link: "",
    location: "",
    notes: "",
  });

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        // 1. Load applicant information.
        const [applicantResponse, interviewResponse, typeResponse] = await Promise.all([
          api.get(`/v1/company/applicants/${id}`),
          api.get(`/v1/company/applicants/${id}/interviews`),
          api.get("/v1/company/interview-types"),
        ]);

        const application = getResponseData(applicantResponse);
        const user = application?.user || {};

        if (!active) return;

        setApplicant({
          id: application.id,
          name: user.name || "Unknown Applicant",
          email: user.email || "",
          position: application.job?.title || "Applicant",
        });

        const interviewData = getResponseData(interviewResponse);
        const typeData = getResponseData(typeResponse);
        const availableTypes = Array.isArray(typeData)
          ? typeData
          : Array.isArray(typeData?.data)
            ? typeData.data
            : [];

        const interviews = Array.isArray(interviewData)
          ? interviewData
          : Array.isArray(interviewData?.data)
            ? interviewData.data
            : [];

        // Only scheduled interviews can be rescheduled.
        const scheduledInterview = interviews.find((item) => {
          const status = String(
            item.status?.value || item.status?.label || "",
          ).toLowerCase();

          return status === "scheduled";
        });

        if (!active) return;

        setInterviewTypes(availableTypes);
        const defaultType =
          availableTypes.find(isOnlineInterview) || availableTypes[0] || null;

        if (!defaultType) {
          setError("No active interview types are configured. Please contact support.");
        }

        if (scheduledInterview) {
          setExistingInterview(scheduledInterview);

          const scheduledDate = scheduledInterview.scheduled_at
            ? new Date(scheduledInterview.scheduled_at)
            : null;

          setForm({
            date:
              scheduledDate && !Number.isNaN(scheduledDate.getTime())
                ? formatDate(scheduledDate)
                : "",
            time:
              scheduledDate && !Number.isNaN(scheduledDate.getTime())
                ? formatTime(scheduledDate)
                : "10:00",
            interview_type_id: String(
              scheduledInterview.interview_type_id ||
                scheduledInterview.interviewType?.id ||
                defaultType?.id ||
                "",
            ),
            meeting_link: scheduledInterview.meeting_link || "",
            location: scheduledInterview.location || "",
            notes: scheduledInterview.notes || "",
          });
        } else if (defaultType) {
          setForm((current) => ({
            ...current,
            interview_type_id: String(defaultType.id),
          }));
        }
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load applicant information.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!applicant || saving) return;

    setSaving(true);
    setError("");

    try {
      // Combine the selected date and time using the browser's local timezone.
      const localDateTime = new Date(`${form.date}T${form.time}:00`);

      if (Number.isNaN(localDateTime.getTime())) {
        throw new Error("Please select a valid interview date and time.");
      }

      if (localDateTime <= new Date()) {
        throw new Error("Interview date and time must be in the future.");
      }

      const selectedInterviewType = interviewTypes.find(
        (type) => String(type.id) === form.interview_type_id,
      );

      if (!selectedInterviewType) {
        throw new Error("No valid interview type is available. Please contact support.");
      }

      const onlineInterview = isOnlineInterview(selectedInterviewType);
      const interviewData = {
        interview_type_id: Number(selectedInterviewType.id),
        scheduled_at: localDateTime.toISOString(),

        meeting_link:
          onlineInterview
            ? form.meeting_link.trim()
            : null,

        location:
          !onlineInterview
            ? form.location.trim()
            : null,

        notes: form.notes.trim() || null,
      };

      if (existingInterview) {
        // Update the existing scheduled interview.
        await api.patch(
          `/v1/company/applicants/${id}/interviews/${existingInterview.id}`,
          interviewData,
        );
      } else {
        // Create a new interview.
        await api.post(
          `/v1/company/applicants/${id}/interviews`,
          interviewData,
        );
      }

      // Return after the server successfully saves the interview.
      navigate(`/company/applicants/${applicant.id}`);
    } catch (err) {
      const validationErrors = err.response?.data?.errors;

      setError(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : err.response?.data?.message ||
              err.message ||
              "Unable to save the interview. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <LoaderCircle size={28} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!applicant) {
    return (
      <div className="rounded-2xl border border-[#EAEAF2] bg-white p-10 text-center">
        <h2 className="font-bold text-[#202033]">Applicant not found</h2>

        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          type="button"
          onClick={() => navigate("/company/applicants")}
          className="mt-4 text-sm font-semibold text-indigo-600"
        >
          Back to Applicants
        </button>
      </div>
    );
  }

  const inputClass =
    "mt-2 h-11 w-full rounded-xl border border-[#EAEAF2] bg-white px-3.5 text-sm text-[#27272A] outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50";

  const labelClass = "text-xs font-semibold text-[#52525B]";

  return (
    <div className="mx-auto w-full max-w-[1000px] space-y-6">
      <button
        type="button"
        onClick={() => navigate(`/company/applicants/${applicant.id}`)}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#71717A] hover:text-indigo-600"
      >
        <ArrowLeft size={16} />
        Back to Applicant
      </button>

      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#A1A1AA]">
          <span>Company</span>
          <span>/</span>
          <span>Applicants</span>
          <span>/</span>
          <span className="text-indigo-600">
            {existingInterview ? "Reschedule Interview" : "Schedule Interview"}
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#202033]">
          {existingInterview ? "Reschedule Interview" : "Schedule Interview"}
        </h1>

        <p className="mt-1.5 text-sm text-[#71717A]">
          Arrange an interview with the selected candidate.
        </p>
      </div>

      {/* Candidate summary */}
      <section className="flex items-center gap-4 rounded-2xl border border-[#EAEAF2] bg-white p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-bold text-indigo-700">
          {applicant.name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[#202033]">{applicant.name}</h2>

          <p className="mt-1 text-xs text-[#71717A]">
            {applicant.position}
            {applicant.email && ` · ${applicant.email}`}
          </p>
        </div>
      </section>

      <form onSubmit={handleSubmit}>
        <section className="rounded-2xl border border-[#EAEAF2] bg-white p-5 sm:p-7">
          <div className="mb-6">
            <h2 className="text-sm font-bold text-[#202033]">
              Interview Details
            </h2>

            <p className="mt-1 text-xs text-[#A1A1AA]">
              Provide the date, time, and meeting information.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Interview date */}
            <label className={labelClass}>
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={15} />
                Interview Date
              </span>

              <input
                required
                type="date"
                name="date"
                value={form.date}
                min={formatDate(new Date())}
                onChange={handleChange}
                className={inputClass}
              />
            </label>

            {/* Interview time */}
            <label className={labelClass}>
              <span className="inline-flex items-center gap-2">
                <Clock3 size={15} />
                Interview Time
              </span>

              <input
                required
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
                className={inputClass}
              />
            </label>

            {/* Interview type */}
            <label className={labelClass}>
              <span className="inline-flex items-center gap-2">
                <Video size={15} />
                Interview Type
              </span>

              <select
                required
                name="interview_type_id"
                value={form.interview_type_id}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="" disabled>
                  Select interview type
                </option>
                {interviewTypes.map((type) => (
                  <option key={type.id} value={String(type.id)}>
                    {type.label}
                  </option>
                ))}
              </select>
            </label>

            {/* Meeting link or location */}
            {isOnlineInterview(
              interviewTypes.find((type) => String(type.id) === form.interview_type_id),
            ) ? (
              <label className={`${labelClass} sm:col-span-2`}>
                <span className="inline-flex items-center gap-2">
                  <Video size={15} />
                  Meeting Link
                </span>

                <input
                  required
                  type="url"
                  name="meeting_link"
                  value={form.meeting_link}
                  onChange={handleChange}
                  placeholder="https://meet.google.com/..."
                  className={inputClass}
                />
              </label>
            ) : (
              <label className={`${labelClass} sm:col-span-2`}>
                <span className="inline-flex items-center gap-2">
                  <Building2 size={15} />
                  Interview Location
                </span>

                <input
                  required
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Enter office address or meeting room"
                  className={inputClass}
                />
              </label>
            )}

            {/* Additional notes */}
            <label className={`${labelClass} sm:col-span-2`}>
              <span className="inline-flex items-center gap-2">
                <FileText size={15} />
                Additional Notes
              </span>

              <textarea
                name="notes"
                rows={4}
                value={form.notes}
                onChange={handleChange}
                placeholder="Add interview instructions or notes for the candidate..."
                className="mt-2 w-full rounded-xl border border-[#EAEAF2] bg-white px-3.5 py-3 text-sm text-[#27272A] outline-none transition placeholder:text-[#A1A1AA] focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              />
            </label>
          </div>

          <div className="mt-7 flex flex-col-reverse justify-end gap-3 border-t border-[#F0F0F5] pt-5 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate(`/company/applicants/${applicant.id}`)}
              disabled={saving}
              className="h-11 rounded-xl border border-[#EAEAF2] px-5 text-sm font-semibold text-[#52525B] hover:bg-[#FAFAFC] disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || interviewTypes.length === 0}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-5 text-sm font-semibold text-white hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  {existingInterview ? "Update Interview" : "Save Interview"}
                </>
              )}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
