import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  FileText,
  GraduationCap,
  LoaderCircle,
  Save,
  Send,
  Wallet,
  Info,
  BookOpen,
  Building2,
} from "lucide-react";

import axiosClient from "../../../../services/axios";

// --------------------------------------------------
// Initial form values
// --------------------------------------------------

const initialForm = {
  title: "",
  job_type_id: "",
  category_id: "",
  description: "",
  location: "",
  employment_type_id: "",
  work_type_id: "",
  experience_level_id: "",
  vacancies: 1,
  payment_min: "",
  payment_max: "",
  payment_type_id: "",
  payment_period_id: "",
  currency: "MMK",
  internship_duration: "",
  application_deadline: "",
  internship_payment_status: "paid",
  student_eligibility: "",
  learning_objectives: "",
  responsibilities: "",
  qualifications: "",
};

// --------------------------------------------------
// Static dropdown options
// --------------------------------------------------

const currencies = [
  { value: "MMK", label: "MMK - Myanmar Kyat" },
  { value: "USD", label: "USD - US Dollar" },
  { value: "SGD", label: "SGD - Singapore Dollar" },
  { value: "THB", label: "THB - Thai Baht" },
];

const internshipDurations = [
  { value: "1 month", label: "1 Month" },
  { value: "2 months", label: "2 Months" },
  { value: "3 months", label: "3 Months" },
  { value: "4 months", label: "4 Months" },
  { value: "5 months", label: "5 Months" },
  { value: "6 months", label: "6 Months" },
  { value: "9 months", label: "9 Months" },
  { value: "12 months", label: "12 Months" },
];

const internshipPaymentOptions = [
  { value: "paid", label: "Paid Internship" },
  { value: "unpaid", label: "Unpaid Internship" },
];

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const normalizeOptions = (values = []) => {
  if (!Array.isArray(values)) return [];

  return values.map((option) => ({
    value: String(option.id),
    label: option.label,
    key: option.value,
  }));
};

const normalizeCategories = (values = []) => {
  if (!Array.isArray(values)) return [];

  return values.map((category) => ({
    value: String(category.id),
    label: category.name,
  }));
};

const getOptionId = (value) => {
  if (value == null) return "";

  if (typeof value === "object") {
    return value.id != null ? String(value.id) : "";
  }

  return String(value);
};

const getDateValue = (value) => {
  if (!value) return "";

  return String(value).slice(0, 10);
};

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// --------------------------------------------------
// Reusable form components
// --------------------------------------------------

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-7 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="text-base font-bold text-[#18181B]">{title}</h2>
          <p className="mt-1 text-sm text-[#71717A]">{description}</p>
        </div>
      </div>

      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  placeholder,
  type = "text",
  required = false,
  min,
  step,
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-[#3F3F46]">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <input
        type={type}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        step={step}
        required={required}
        className={`mt-2 w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#A1A1AA] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 ${
          error ? "border-red-400" : "border-[#E4E4E7]"
        }`}
      />

      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options = [],
  error,
  placeholder = "Select an option",
  required = false,
  disabled = false,
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-[#3F3F46]">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <div className="relative">
        <select
          name={name}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className={`mt-2 w-full appearance-none rounded-xl border bg-white px-3.5 py-3 pr-10 text-sm text-[#18181B] outline-none transition focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 disabled:cursor-not-allowed disabled:bg-[#F4F4F5] ${
            error ? "border-red-400" : "border-[#E4E4E7]"
          }`}
        >
          <option value="">{placeholder}</option>

          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3.5 top-[calc(50%+4px)] -translate-y-1/2 text-[#71717A]"
        />
      </div>

      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function TextAreaField({
  label,
  name,
  value,
  onChange,
  error,
  placeholder,
  required = false,
  rows = 5,
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-[#3F3F46]">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <textarea
        name={name}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        required={required}
        className={`mt-2 w-full resize-y rounded-xl border bg-white px-3.5 py-3 text-sm text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#A1A1AA] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 ${
          error ? "border-red-400" : "border-[#E4E4E7]"
        }`}
      />

      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}

// --------------------------------------------------
// Convert existing job data into form values
// --------------------------------------------------

const mapJobToForm = (job) => ({
  title: job.title ?? "",
  job_type_id: getOptionId(job.job_type_id ?? job.job_type),
  category_id: getOptionId(job.category_id ?? job.category),
  description: job.description ?? "",
  location: job.location ?? "",

  employment_type_id: getOptionId(
    job.employment_type_id ?? job.employment_type,
  ),

  work_type_id: getOptionId(job.work_type_id ?? job.work_type),

  experience_level_id: getOptionId(
    job.experience_level_id ?? job.experience_level,
  ),

  vacancies: job.vacancies ?? 1,

  payment_min: job.payment_min ?? "",
  payment_max: job.payment_max ?? "",

  payment_type_id: getOptionId(job.payment_type_id ?? job.payment_type),

  payment_period_id: getOptionId(job.payment_period_id ?? job.payment_period),

  currency: job.currency ?? "MMK",

  internship_duration: job.internship_duration ?? "",
  application_deadline: getDateValue(job.application_deadline),

  internship_payment_status: job.internship_payment_status ?? "paid",

  student_eligibility: job.student_eligibility ?? "",
  learning_objectives: job.learning_objectives ?? "",
  responsibilities: job.responsibilities ?? "",
  qualifications: job.qualifications ?? "",
});

// --------------------------------------------------
// Main component
// --------------------------------------------------

export default function PostJob({ job = null, onBack, onSuccess }) {
  const isEditing = Boolean(job?.id);

  const [form, setForm] = useState(initialForm);

  const [jobOptions, setJobOptions] = useState({});
  const [categories, setCategories] = useState([]);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // --------------------------------------------------
  // Load dropdown options
  // --------------------------------------------------

  useEffect(() => {
    const fetchFormOptions = async () => {
      try {
        setLoadingOptions(true);

        const [optionsResponse, categoriesResponse] = await Promise.all([
          axiosClient.get("/v1/job-options"),
          axiosClient.get("/v1/job-categories"),
        ]);

        const options = optionsResponse?.options || {};

        setJobOptions({
          job_type: normalizeOptions(options.job_type),
          employment_type: normalizeOptions(options.employment_type),
          work_type: normalizeOptions(options.work_type),
          experience_level: normalizeOptions(options.experience_level),
          payment_type: normalizeOptions(options.payment_type),
          payment_period: normalizeOptions(options.payment_period),
        });

        setCategories(normalizeCategories(categoriesResponse?.data || []));
      } catch (error) {
        console.error("Failed to load job form options:", error);

        setGeneralError(
          "Unable to load job posting options. Please refresh the page.",
        );
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchFormOptions();
  }, []);

  // --------------------------------------------------
  // Populate form when editing
  // --------------------------------------------------

  useEffect(() => {
    if (job?.id) {
      setForm(mapJobToForm(job));
    } else {
      setForm(initialForm);
    }

    setErrors({});
    setGeneralError("");
    setSuccessMessage("");
  }, [job]);

  // --------------------------------------------------
  // Dropdown data
  // --------------------------------------------------

  const jobTypes = jobOptions.job_type || [];
  const employmentTypes = jobOptions.employment_type || [];
  const workTypes = jobOptions.work_type || [];
  const experienceLevels = jobOptions.experience_level || [];
  const paymentTypes = jobOptions.payment_type || [];
  const paymentPeriods = jobOptions.payment_period || [];

  // --------------------------------------------------
  // Selected job type
  // --------------------------------------------------

  const selectedJobType = useMemo(
    () => jobTypes.find((option) => option.value === String(form.job_type_id)),
    [jobTypes, form.job_type_id],
  );

  const isInternship = selectedJobType?.key === "internship";
  const isPaidInternship = form.internship_payment_status === "paid";

  // --------------------------------------------------
  // Handle input changes
  // --------------------------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => {
      const updated = {
        ...current,
        [name]: name === "vacancies" ? Number(value) : value,
      };

      if (name === "job_type_id") {
        const selectedType = jobTypes.find((option) => option.value === value);

        const internship = selectedType?.key === "internship";

        if (internship) {
          updated.employment_type_id = "";
          updated.experience_level_id = "";
        } else {
          updated.internship_duration = "";
          updated.internship_payment_status = "paid";
          updated.student_eligibility = "";
          updated.learning_objectives = "";
        }
      }

      if (name === "internship_payment_status" && value === "unpaid") {
        updated.payment_min = "";
        updated.payment_max = "";
        updated.payment_type_id = "";
        updated.payment_period_id = "";
      }

      return updated;
    });

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));

    setGeneralError("");
    setSuccessMessage("");
  };

  // --------------------------------------------------
  // Validation
  // --------------------------------------------------

  const validateForm = () => {
    const newErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "Job title is required.";
    }

    if (!form.job_type_id) {
      newErrors.job_type_id = "Please select a posting type.";
    }

    if (!form.category_id) {
      newErrors.category_id = "Please select a job category.";
    }

    if (!form.description.trim()) {
      newErrors.description = "Description is required.";
    }

    if (!form.vacancies || Number(form.vacancies) < 1) {
      newErrors.vacancies = "At least one vacancy is required.";
    }

    if (form.payment_min !== "" && Number(form.payment_min) < 0) {
      newErrors.payment_min = "Payment cannot be negative.";
    }

    if (form.payment_max !== "" && Number(form.payment_max) < 0) {
      newErrors.payment_max = "Payment cannot be negative.";
    }

    if (
      form.payment_min !== "" &&
      form.payment_max !== "" &&
      Number(form.payment_min) > Number(form.payment_max)
    ) {
      newErrors.payment_max =
        "Maximum payment must be greater than minimum payment.";
    }

    if (isInternship && !form.internship_duration) {
      newErrors.internship_duration = "Internship duration is required.";
    }

    if (isInternship && !form.student_eligibility.trim()) {
      newErrors.student_eligibility = "Student eligibility is required.";
    }

    if (
      form.application_deadline &&
      form.application_deadline < getTodayDate()
    ) {
      newErrors.application_deadline =
        "Application deadline cannot be in the past.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // --------------------------------------------------
  // Prepare API payload
  // --------------------------------------------------

  const buildPayload = (action) => {
    const commonFields = {
      title: form.title.trim(),
      job_type_id: Number(form.job_type_id),
      category_id: Number(form.category_id),
      description: form.description.trim(),
      location: form.location.trim() || null,

      work_type_id: form.work_type_id ? Number(form.work_type_id) : null,

      vacancies: Number(form.vacancies),
      application_deadline: form.application_deadline || null,
      action,
    };

    if (isInternship) {
      return {
        ...commonFields,

        internship_duration: form.internship_duration,
        internship_payment_status: form.internship_payment_status,

        payment_min:
          isPaidInternship && form.payment_min !== ""
            ? Number(form.payment_min)
            : null,

        payment_max:
          isPaidInternship && form.payment_max !== ""
            ? Number(form.payment_max)
            : null,

        payment_type_id:
          isPaidInternship && form.payment_type_id
            ? Number(form.payment_type_id)
            : null,

        payment_period_id:
          isPaidInternship && form.payment_period_id
            ? Number(form.payment_period_id)
            : null,

        currency: form.currency,

        student_eligibility: form.student_eligibility.trim() || null,

        learning_objectives: form.learning_objectives.trim() || null,

        responsibilities: form.responsibilities.trim() || null,

        qualifications: form.qualifications.trim() || null,
      };
    }

    return {
      ...commonFields,

      employment_type_id: form.employment_type_id
        ? Number(form.employment_type_id)
        : null,

      experience_level_id: form.experience_level_id
        ? Number(form.experience_level_id)
        : null,

      payment_min: form.payment_min === "" ? null : Number(form.payment_min),

      payment_max: form.payment_max === "" ? null : Number(form.payment_max),

      payment_type_id: form.payment_type_id
        ? Number(form.payment_type_id)
        : null,

      payment_period_id: form.payment_period_id
        ? Number(form.payment_period_id)
        : null,

      currency: form.currency,

      responsibilities: form.responsibilities.trim() || null,
      qualifications: form.qualifications.trim() || null,
    };
  };

  // --------------------------------------------------
  // Submit job posting
  // --------------------------------------------------

  const handleSubmit = async (event, action = "published") => {
    event.preventDefault();

    setGeneralError("");
    setSuccessMessage("");

    if (!validateForm()) {
      setGeneralError("Please check the required fields.");
      return;
    }

    try {
      setSubmitting(true);
      setErrors({});

      const payload = buildPayload(action);

      if (isEditing) {
        // Update an existing company job post.
        await axiosClient.put(`/v1/company/jobs/${job.id}`, payload);

        setSuccessMessage(
          action === "draft"
            ? "Your job changes have been saved as a draft."
            : "Your job posting has been updated successfully.",
        );
      } else {
        // Create a new job post.
        await axiosClient.post("/v1/jobs", payload);

        setSuccessMessage(
          action === "draft"
            ? "Your job has been saved as a draft."
            : "Your job has been published successfully.",
        );
      }

      // Return to job management after successful submission.
      if (onSuccess) {
        onSuccess();
      } else if (onBack) {
        onBack();
      }
    } catch (error) {
      console.error("Job submission failed:", error);

      const validationErrors = error.fields || {};

      setErrors(
        Object.fromEntries(
          Object.entries(validationErrors).map(([field, messages]) => [
            field,
            Array.isArray(messages) ? messages[0] : messages,
          ]),
        ),
      );

      setGeneralError(
        error.message || "Unable to save the job. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // Loading state
  // --------------------------------------------------

  if (loadingOptions) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[#71717A]">
          <LoaderCircle className="animate-spin text-[#2563EB]" size={20} />
          Loading job posting form...
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // Main UI
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#FAFAFA] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1100px] space-y-7 pb-12">
        {/* Page header */}
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#71717A] transition hover:text-[#2563EB]"
          >
            <ArrowLeft size={16} />
            Back to Manage Job Posts
          </button>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2563EB]">
                Recruiter Workspace / Opportunities
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#18181B]">
                {isEditing ? "Update opportunity" : "Create an opportunity"}
                <span className="text-[#2563EB]">.</span>
              </h1>

              <p className="mt-2 text-sm text-[#71717A]">
                {isEditing
                  ? "Update the details of your job opportunity."
                  : "Create a job opportunity and connect with qualified candidates."}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#71717A]">
              <Info size={15} className="text-[#2563EB]" />
              Fields marked * are required
            </div>
          </div>
        </div>

        {/* General error */}
        {generalError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {generalError}
          </div>
        )}

        {/* Success message */}
        {successMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 size={18} />
            {successMessage}
          </div>
        )}

        <form onSubmit={(event) => handleSubmit(event, "published")}>
          <div className="space-y-6">
            {/* Posting type */}
            <Section
              icon={BriefcaseBusiness}
              title="What are you posting?"
              description="Choose the opportunity type. The form will adapt to your selection."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                {jobTypes.map((option) => {
                  const active = form.job_type_id === option.value;
                  const internship = option.key === "internship";

                  return (
                    <button
                      type="button"
                      key={option.value}
                      onClick={() =>
                        handleChange({
                          target: {
                            name: "job_type_id",
                            value: option.value,
                          },
                        })
                      }
                      className={`group flex items-start gap-4 rounded-2xl border p-5 text-left transition-all ${
                        active
                          ? "border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/10"
                          : "border-[#E4E4E7] hover:border-[#A1A1AA] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                          active
                            ? "bg-[#2563EB] text-white"
                            : "bg-[#F4F4F5] text-[#71717A] group-hover:bg-[#EFF6FF] group-hover:text-[#2563EB]"
                        }`}
                      >
                        {internship ? (
                          <GraduationCap size={23} />
                        ) : (
                          <BriefcaseBusiness size={22} />
                        )}
                      </div>

                      <div className="flex-1">
                        <p className="font-bold text-[#18181B]">
                          {option.label}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[#71717A]">
                          {internship
                            ? "Offer students practical experience and learning opportunities."
                            : "Find experienced or emerging professionals for your team."}
                        </p>
                      </div>

                      <span
                        className={`mt-1 h-4 w-4 rounded-full border-2 ${
                          active
                            ? "border-[#2563EB] bg-[#2563EB] ring-2 ring-[#BFDBFE]"
                            : "border-[#D4D4D8]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {errors.job_type_id && (
                <p className="text-xs text-red-500">{errors.job_type_id}</p>
              )}
            </Section>

            {/* Basic information */}
            <Section
              icon={FileText}
              title="Basic Information"
              description="Introduce the opportunity and provide its essential details."
            >
              <Field
                label={isInternship ? "Internship Title" : "Job Title"}
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder={
                  isInternship
                    ? "e.g. Frontend Development Intern"
                    : "e.g. Senior Laravel Developer"
                }
                required
                error={errors.title}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  label="Job Category"
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  options={categories}
                  placeholder="Select a category"
                  required
                  error={errors.category_id}
                />
              </div>

              <TextAreaField
                label={isInternship ? "Internship Description" : "Description"}
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the opportunity, responsibilities, skills and requirements..."
                required
                rows={7}
                error={errors.description}
              />

              <p className="text-right text-xs text-[#A1A1AA]">
                {form.description.length} characters
              </p>
            </Section>

            {/* Work information */}
            <Section
              icon={Building2}
              title="Work Information"
              description="Define the location, arrangement and available positions."
            >
              <Field
                label="Location"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Yangon, Myanmar"
              />

              <div className="grid gap-5 sm:grid-cols-2">
                {!isInternship && (
                  <>
                    <SelectField
                      label="Employment Type"
                      name="employment_type_id"
                      value={form.employment_type_id}
                      onChange={handleChange}
                      options={employmentTypes}
                    />

                    <SelectField
                      label="Experience Level"
                      name="experience_level_id"
                      value={form.experience_level_id}
                      onChange={handleChange}
                      options={experienceLevels}
                    />
                  </>
                )}

                <SelectField
                  label="Work Arrangement"
                  name="work_type_id"
                  value={form.work_type_id}
                  onChange={handleChange}
                  options={workTypes}
                />

                <Field
                  label="Number of Vacancies"
                  name="vacancies"
                  value={form.vacancies}
                  onChange={handleChange}
                  type="number"
                  min="1"
                  required
                  error={errors.vacancies}
                />
              </div>
            </Section>

            {/* Internship details */}
            {isInternship && (
              <Section
                icon={GraduationCap}
                title="Internship Details"
                description="Give students a clear picture of the learning opportunity."
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <SelectField
                    label="Internship Duration"
                    name="internship_duration"
                    value={form.internship_duration}
                    onChange={handleChange}
                    options={internshipDurations}
                    placeholder="Select duration"
                    required
                    error={errors.internship_duration}
                  />

                  <SelectField
                    label="Internship Compensation"
                    name="internship_payment_status"
                    value={form.internship_payment_status}
                    onChange={handleChange}
                    options={internshipPaymentOptions}
                    required
                  />
                </div>

                <TextAreaField
                  label="Student Eligibility"
                  name="student_eligibility"
                  value={form.student_eligibility}
                  onChange={handleChange}
                  placeholder="e.g. Final-year CS students or recent graduates"
                  required
                  error={errors.student_eligibility}
                />

                <TextAreaField
                  label="Learning Objectives"
                  name="learning_objectives"
                  value={form.learning_objectives}
                  onChange={handleChange}
                  placeholder="What practical skills and knowledge will interns gain?"
                  rows={4}
                />

                {form.internship_payment_status === "unpaid" && (
                  <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <Info
                      size={18}
                      className="mt-0.5 shrink-0 text-amber-600"
                    />

                    <div>
                      <p className="text-sm font-bold text-amber-900">
                        Unpaid internship
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        Applicants will be informed that this internship does
                        not provide financial compensation.
                      </p>
                    </div>
                  </div>
                )}
              </Section>
            )}

            {/* Responsibilities and qualifications */}
            <Section
              icon={BookOpen}
              title="Responsibilities & Requirements"
              description="Help candidates understand what is expected of them."
            >
              <TextAreaField
                label="Responsibilities"
                name="responsibilities"
                value={form.responsibilities}
                onChange={handleChange}
                placeholder="What will the successful candidate be responsible for?"
                rows={4}
                error={errors.responsibilities}
              />

              <TextAreaField
                label="Qualifications & Requirements"
                name="qualifications"
                value={form.qualifications}
                onChange={handleChange}
                placeholder="What qualifications, skills and experience are required?"
                rows={4}
                error={errors.qualifications}
              />
            </Section>

            {/* Compensation */}
            {(!isInternship || isPaidInternship) && (
              <Section
                icon={Wallet}
                title={
                  isInternship ? "Internship Stipend" : "Salary & Compensation"
                }
                description="Provide the expected compensation and payment terms."
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label={isInternship ? "Minimum Stipend" : "Minimum Salary"}
                    name="payment_min"
                    value={form.payment_min}
                    onChange={handleChange}
                    placeholder="e.g. 300000"
                    type="number"
                    min="0"
                    step="0.01"
                    error={errors.payment_min}
                  />

                  <Field
                    label={isInternship ? "Maximum Stipend" : "Maximum Salary"}
                    name="payment_max"
                    value={form.payment_max}
                    onChange={handleChange}
                    placeholder="e.g. 500000"
                    type="number"
                    min="0"
                    step="0.01"
                    error={errors.payment_max}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  <SelectField
                    label="Currency"
                    name="currency"
                    value={form.currency}
                    onChange={handleChange}
                    options={currencies}
                  />

                  <SelectField
                    label="Payment Type"
                    name="payment_type_id"
                    value={form.payment_type_id}
                    onChange={handleChange}
                    options={paymentTypes}
                  />

                  <SelectField
                    label="Payment Period"
                    name="payment_period_id"
                    value={form.payment_period_id}
                    onChange={handleChange}
                    options={paymentPeriods}
                  />
                </div>
              </Section>
            )}

            {/* Application details */}
            <Section
              icon={CalendarDays}
              title="Application Details"
              description="Set the final date for candidates to apply."
            >
              <Field
                label="Application Deadline"
                name="application_deadline"
                value={form.application_deadline}
                onChange={handleChange}
                type="date"
                min={getTodayDate()}
                error={errors.application_deadline}
              />
            </Section>
          </div>

          {/* Form actions */}
          <div className="mt-7 flex flex-col-reverse justify-between gap-4 border-t border-[#E4E4E7] pt-6 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onBack}
              disabled={submitting}
              className="h-12 rounded-xl px-5 text-sm font-semibold text-[#71717A] transition hover:bg-[#F4F4F5] hover:text-[#18181B] disabled:opacity-50"
            >
              Cancel
            </button>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={submitting}
                onClick={(event) => handleSubmit(event, "draft")}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-5 text-sm font-bold text-[#3F3F46] transition hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}

                {isEditing ? "Save Changes as Draft" : "Save as Draft"}
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 text-sm font-bold text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Send size={17} />
                )}

                {isEditing ? "Update Opportunity" : "Publish Opportunity"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
