import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosClient from "../../../../services/axios";
import Toast from "../../../../components/common/Toast";
import {
  ArrowLeft,
  BriefcaseBusiness,
  FileText,
  Wallet,
  CalendarDays,
  Building2,
  ChevronDown,
  Save,
  Send,
  Info,
  GraduationCap,
  BookOpen,
  CheckCircle2,
} from "lucide-react";

const initialForm = {
  title: "",
  job_type_id: "",
  category_id: "",
  custom_industry_name: "",
  custom_category_name: "",
  assigned_recruiter_id: "",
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
  scheduled_at: "",
  internship_payment_status: "paid",
  student_eligibility: "",
  learning_objectives: "",
  responsibilities: "",
  qualifications: "",
};

const getRelatedId = (value) => {
  if (value == null) return "";
  return String(typeof value === "object" ? (value.id ?? "") : value);
};

const toLocalDateTimeInput = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

const normalizeCategory = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const mapJobToForm = (job) => ({
  ...initialForm,
  title: job.title ?? "",
  job_type_id: getRelatedId(job.job_type_id ?? job.job_type),
  category_id: getRelatedId(job.category_id ?? job.category),
  custom_industry_name: job.custom_industry_name ?? "",
  custom_category_name: job.custom_category_name ?? "",
  assigned_recruiter_id: getRelatedId(
    job.assigned_recruiter_id ?? job.assigned_recruiter,
  ),
  description: job.description ?? "",
  location: job.location ?? "",
  employment_type_id: getRelatedId(
    job.employment_type_id ?? job.employment_type,
  ),
  work_type_id: getRelatedId(job.work_type_id ?? job.work_type),
  experience_level_id: getRelatedId(
    job.experience_level_id ?? job.experience_level,
  ),
  vacancies: job.vacancies ?? 1,
  payment_min: job.payment_min ?? "",
  payment_max: job.payment_max ?? "",
  payment_type_id: getRelatedId(job.payment_type_id ?? job.payment_type),
  payment_period_id: getRelatedId(job.payment_period_id ?? job.payment_period),
  currency: job.currency ?? "MMK",
  internship_duration: job.internship_duration ?? "",
  application_deadline: job.application_deadline
    ? String(job.application_deadline).slice(0, 10)
    : "",
  scheduled_at: toLocalDateTimeInput(job.scheduled_at),
  internship_payment_status: job.internship_payment_status ?? "paid",
  student_eligibility: job.student_eligibility ?? "",
  learning_objectives: job.learning_objectives ?? "",
  responsibilities: job.responsibilities ?? "",
  qualifications: job.qualifications ?? "",
});

// Compact shared styles
const inputClass =
  "mt-1.5 h-10 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 text-[13px] text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10 disabled:cursor-not-allowed disabled:bg-[#F4F4F5] disabled:text-zinc-400";

const textareaClass =
  "mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2.5 text-[13px] leading-5 text-[#18181B] outline-none transition placeholder:text-[#A1A1AA] hover:border-[#D4D4D8] focus:border-[#1936B8] focus:ring-2 focus:ring-[#1936B8]/10";

const labelClass = "block text-[13px] font-semibold text-[#3F3F46]";

const primaryButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#18181B] px-5 text-[13px] font-semibold text-white transition hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-4 text-[13px] font-semibold text-[#3F3F46] transition hover:border-[#D4D4D8] hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-50";

const sectionClass = "rounded-xl border border-[#E4E4E7] bg-white p-4 sm:p-5";

const SectionHeader = ({ icon: Icon, title, description }) => (
  <div className="mb-5 flex items-center gap-3 border-b border-[#F0F0F1] pb-4">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#52525B]">
      <Icon size={17} strokeWidth={1.8} />
    </div>

    <div className="min-w-0">
      <h2 className="text-sm font-bold text-[#18181B]">{title}</h2>
      <p className="mt-0.5 text-xs leading-4 text-zinc-500">{description}</p>
    </div>
  </div>
);

const FormField = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  type = "text",
  children,
  min,
  max,
  step,
  error,
}) => (
  <div className="min-w-0">
    <label className={labelClass}>
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}

      {children || (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          min={min}
          max={max}
          step={step}
          className={inputClass}
        />
      )}
    </label>

    {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
  </div>
);

const SelectField = ({
  label,
  name,
  value,
  onChange,
  options,
  required = false,
  placeholder = "Select an option",
  disabled = false,
  error,
}) => (
  <FormField label={label} required={required} error={error}>
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={`${inputClass} cursor-pointer appearance-none pr-9`}
      >
        <option value="" disabled>
          {placeholder}
        </option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
      />
    </div>
  </FormField>
);

const currencies = [
  { value: "MMK", label: "MMK - Myanmar Kyat" },
  { value: "USD", label: "USD - US Dollar" },
  { value: "SGD", label: "SGD - Singapore Dollar" },
  { value: "THB", label: "THB - Thai Baht" },
];

const durationOptions = [
  { value: "1 month", label: "1 Month" },
  { value: "2 months", label: "2 Months" },
  { value: "3 months", label: "3 Months" },
  { value: "4 months", label: "4 Months" },
  { value: "5 months", label: "5 Months" },
  { value: "6 months", label: "6 Months" },
  // { value: "9 months", label: "9 Months" },
  // { value: "12 months", label: "12 Months" },
];

export default function CreateJob() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [recruiters, setRecruiters] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [isLoadingIndustries, setIsLoadingIndustries] = useState(true);
  const [selectedIndustryId, setSelectedIndustryId] = useState("");
  const [jobOptions, setJobOptions] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [editingStatus, setEditingStatus] = useState("published");
  const [isLoadingJob, setIsLoadingJob] = useState(Boolean(id));
  const [loadError, setLoadError] = useState("");
  const [toast, setToast] = useState(null);
  const [shouldNavigate, setShouldNavigate] = useState(false);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);

      if (shouldNavigate) {
        setShouldNavigate(false);
        navigate("/company/jobs");
      }
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [toast, shouldNavigate, navigate]);

  // Load existing job when editing.
  useEffect(() => {
    if (!id) return;

    let active = true;

    const fetchJob = async () => {
      setIsLoadingJob(true);
      setLoadError("");

      try {
        const response = await axiosClient.get(`/v1/company/jobs/${id}`);
        const job = response.data;

        if (!job) throw new Error("Job posting was not found.");

        if (active) {
          setForm(mapJobToForm(job));
          setEditingStatus(job.status?.value ?? "published");
        }
      } catch (error) {
        console.error("Failed to load job posting:", error);

        if (active) {
          setLoadError(
            error.response?.data?.message ||
              error.message ||
              "Failed to load this job posting.",
          );
        }
      } finally {
        if (active) setIsLoadingJob(false);
      }
    };

    fetchJob();

    return () => {
      active = false;
    };
  }, [id]);

  // Load recruiters.
  useEffect(() => {
    const fetchRecruiters = async () => {
      try {
        const companyResponse = await axiosClient.get("/v1/companies");
        const companies =
          companyResponse.data?.companies || companyResponse.companies || [];

        if (!companies.length) return;

        const companyId = companies[0].id;
        const response = await axiosClient.get(
          `/v1/companies/${companyId}/recruiters`,
        );

        const recruiterData = response.data ?? response;
        setRecruiters(Array.isArray(recruiterData) ? recruiterData : []);
      } catch (error) {
        console.error("Failed to load recruiters:", error);
      }
    };

    fetchRecruiters();
  }, []);

  // Load job options.
  useEffect(() => {
    const fetchJobOptions = async () => {
      try {
        const response = await axiosClient.get("/v1/job-options");
        const options = response.data?.options || response.options || {};

        setJobOptions(
          Object.fromEntries(
            Object.entries(options).map(([category, values]) => [
              category,
              (values || []).map((option) => ({
                value: String(option.id),
                label: option.label,
                key: option.value,
              })),
            ]),
          ),
        );
      } catch (error) {
        console.error("Failed to load job options:", error);
        setJobOptions({});
      }
    };

    fetchJobOptions();
  }, []);

  // Load industries and categories.
  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        setIsLoadingIndustries(true);
        const response = await axiosClient.get("/v1/industries");
        const data = response?.industries || [];
        setIndustries(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load industries:", error);
        setIndustries([]);
      } finally {
        setIsLoadingIndustries(false);
      }
    };

    fetchIndustries();
  }, []);

  // Restore selected industry when editing.
  useEffect(() => {
    if (!form.category_id || !industries.length) return;

    const matchingIndustry = industries.find((industry) =>
      industry.job_categories?.some(
        (category) => String(category.id) === String(form.category_id),
      ),
    );

    if (matchingIndustry) {
      setSelectedIndustryId(String(matchingIndustry.id));
    }
  }, [industries, form.category_id]);

  const jobTypes = jobOptions.job_type || [];
  const employmentTypes = jobOptions.employment_type || [];
  const workTypes = jobOptions.work_type || [];
  const experienceLevels = jobOptions.experience_level || [];
  const paymentTypes = jobOptions.payment_type || [];
  const paymentPeriods = jobOptions.payment_period || [];

  const selectedIndustry = industries.find(
    (industry) => String(industry.id) === selectedIndustryId,
  );

  const isOtherIndustry = normalizeCategory(selectedIndustry?.name) === "other";

  const categories = [
    ...(selectedIndustry?.job_categories || [])
      .filter((category) => normalizeCategory(category.name) !== "other")
      .map((category) => ({
        value: String(category.id),
        label: category.name,
      })),
    { value: "other", label: "Other" },
  ];

  const selectedCategory = categories.find(
    (category) => category.value === form.category_id,
  );

  const isOtherCategory =
    form.category_id === "other" ||
    normalizeCategory(selectedCategory?.label) === "other";

  const selectedJobType = jobTypes.find(
    (option) => option.value === form.job_type_id,
  );

  const isInternship = selectedJobType?.key === "internship";

  const isPaidInternship =
    !isInternship || form.internship_payment_status === "paid";

  // Handle form changes.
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

      if (name === "category_id") {
        const category = categories.find((item) => item.value === value);

        if (normalizeCategory(category?.label) !== "other") {
          updated.custom_category_name = "";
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
      ...(name === "category_id" ? { custom_category_name: "" } : {}),
    }));
  };

  // Validate form.
  const validateForm = (action) => {
    const newErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "Please enter a job title.";
    }

    if (!form.job_type_id) {
      newErrors.job_type_id = "Please select a posting type.";
    }

    if (!form.description.trim()) {
      newErrors.description = "Please enter a description.";
    }

    if (!selectedIndustryId) {
      newErrors.industry_id = "Please select an industry.";
    }

    if (isOtherIndustry && !form.custom_industry_name.trim()) {
      newErrors.custom_industry_name = "Please enter your custom industry.";
    }

    if (!form.category_id) {
      newErrors.category_id = "Please select a job category.";
    }

    if (isOtherCategory && !form.custom_category_name.trim()) {
      newErrors.custom_category_name = "Please enter your custom job category.";
    }

    if (!form.location.trim()) {
      newErrors.location = "Please enter the job location.";
    }

    if (!form.work_type_id) {
      newErrors.work_type_id = "Please select a work arrangement.";
    }

    if (!form.vacancies || form.vacancies < 1) {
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
        "Maximum payment must be greater than or equal to minimum payment.";
    }

    if (
      isPaidInternship &&
      form.payment_min !== "" &&
      form.payment_max !== "" &&
      Number(form.payment_min) === 0 &&
      Number(form.payment_max) === 0
    ) {
      newErrors.payment_max =
        "For a paid opportunity, enter a positive payment amount.";
    }

    if (isInternship && !form.internship_duration.trim()) {
      newErrors.internship_duration = "Please select the internship duration.";
    }

    if (
      form.application_deadline &&
      form.application_deadline < new Date().toLocaleDateString("en-CA")
    ) {
      newErrors.application_deadline =
        "Application deadline cannot be in the past.";
    }

    if (
      action === "scheduled" &&
      (!form.scheduled_at || new Date(form.scheduled_at) <= new Date())
    ) {
      newErrors.scheduled_at = "Choose a future date and time to publish.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Build API payload.
  const buildPayload = (action) => {
    const commonFields = {
      title: form.title.trim(),
      job_type_id: form.job_type_id,
      category_id:
        isOtherCategory || !form.category_id ? null : form.category_id,
      custom_industry_name: isOtherIndustry
        ? form.custom_industry_name.trim()
        : null,
      custom_category_name: isOtherCategory
        ? form.custom_category_name.trim()
        : null,
      assigned_recruiter_id: form.assigned_recruiter_id || null,
      description: form.description.trim(),
      location: form.location.trim(),
      work_type_id: form.work_type_id || null,
      vacancies: Number(form.vacancies),
      application_deadline: form.application_deadline || null,
      scheduled_at:
        action === "scheduled"
          ? new Date(form.scheduled_at).toISOString()
          : null,
      action,
    };

    if (isInternship) {
      return {
        ...commonFields,
        internship_duration: form.internship_duration,
        internship_payment_status: form.internship_payment_status,
        payment_min: isPaidInternship ? form.payment_min || null : null,
        payment_max: isPaidInternship ? form.payment_max || null : null,
        payment_type_id: isPaidInternship ? form.payment_type_id || null : null,
        payment_period_id: isPaidInternship
          ? form.payment_period_id || null
          : null,
        currency: form.currency,
        student_eligibility: form.student_eligibility || null,
        learning_objectives: form.learning_objectives || null,
        responsibilities: form.responsibilities || null,
        qualifications: form.qualifications || null,
      };
    }

    return {
      ...commonFields,
      employment_type_id: form.employment_type_id || null,
      experience_level_id: form.experience_level_id || null,
      payment_min: form.payment_min || null,
      payment_max: form.payment_max || null,
      payment_type_id: form.payment_type_id || null,
      payment_period_id: form.payment_period_id || null,
      currency: form.currency,
      responsibilities: form.responsibilities || null,
      qualifications: form.qualifications || null,
    };
  };

  const handleSubmit = async (event, action) => {
    event.preventDefault();

    const submitAction =
      action || (form.scheduled_at ? "scheduled" : "published");

    if (!validateForm(submitAction)) return;

    try {
      setIsSubmitting(true);

      const payload = buildPayload(submitAction);

      const response = isEditing
        ? await axiosClient.put(`/v1/company/jobs/${id}`, payload)
        : await axiosClient.post("/v1/jobs", payload);

      setShouldNavigate(true);
      showToast(
        response.data?.message ||
          response.message ||
          (isEditing
            ? "Job posting updated successfully."
            : submitAction === "scheduled"
              ? "Job scheduled successfully."
              : "Job posted successfully."),
      );
    } catch (error) {
      console.error(
        isEditing ? "Posting update failed:" : "Posting creation failed:",
        error,
      );

      const validationErrors = error.response?.data?.errors;

      if (validationErrors) {
        const formattedErrors = {};

        Object.entries(validationErrors).forEach(([field, messages]) => {
          formattedErrors[field] = messages[0];
        });

        setErrors(formattedErrors);
      }

      showToast(
        error.response?.data?.message ||
          error.message ||
          (isEditing
            ? "Failed to update posting."
            : "Failed to create posting."),
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getError = (name) =>
    errors[name] ? (
      <p className="mt-1 text-[11px] text-red-500">{errors[name]}</p>
    ) : null;

  if (isLoadingJob) {
    return (
      <div className="py-12 text-center text-sm text-zinc-500">
        Loading job posting...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-[1100px] py-8">
        <p className="text-sm text-red-600">{loadError}</p>
        <button
          type="button"
          onClick={() => navigate("/company/jobs")}
          className="mt-3 text-sm font-semibold text-[#1936B8] hover:text-[#142D99]"
        >
          Back to Job Management
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-5 pb-8">
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => {
          setToast(null);

          if (shouldNavigate) {
            setShouldNavigate(false);
            navigate("/company/jobs");
          }
        }}
      />

      {/* PAGE HEADER */}
      <div className="border-b border-[#E4E4E7] pb-4">
        <button
          type="button"
          onClick={() => navigate("/company/jobs")}
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-[#1936B8]"
        >
          <ArrowLeft size={14} />
          Back to Jobs
        </button>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1936B8]">
              Company Workspace / Opportunities
            </p>

            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#18181B]">
              {isEditing ? "Edit opportunity" : "Create an opportunity"}
              <span className="text-[#1936B8]">.</span>
            </h1>

            <p className="mt-1 text-xs text-zinc-500">
              {isEditing
                ? "Update the details candidates see for this opportunity."
                : "Create a job or internship opportunity to find the right talent."}
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <Info size={14} className="text-[#1936B8]" />
            Fields marked * are required
          </div>
        </div>
      </div>

      <form onSubmit={(event) => handleSubmit(event)}>
        <div className="space-y-4">
          {/* POSTING TYPE */}
          <section className={sectionClass}>
            <SectionHeader
              icon={BriefcaseBusiness}
              title="Posting Type"
              description="Choose the type of opportunity you want to create."
            />

            <div className="grid gap-3 sm:grid-cols-2">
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
                    className={`flex items-center gap-3 rounded-lg border p-3 text-left transition ${
                      active
                        ? "border-[#1936B8] bg-[#1936B8]/[0.035] ring-1 ring-[#1936B8]/10"
                        : "border-[#E4E4E7] hover:border-[#A1A1AA] hover:bg-[#FAFAFA]"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        active
                          ? "bg-[#1936B8] text-white"
                          : "bg-[#F4F4F5] text-zinc-500"
                      }`}
                    >
                      {internship ? (
                        <GraduationCap size={18} />
                      ) : (
                        <BriefcaseBusiness size={17} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[#18181B]">
                        {option.label}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-4 text-zinc-500">
                        {internship
                          ? "Practical experience and learning opportunities."
                          : "Recruit professionals for your team."}
                      </p>
                    </div>

                    <span
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${
                        active
                          ? "border-[#1936B8] bg-[#1936B8] text-white"
                          : "border-zinc-300 text-transparent"
                      }`}
                    >
                      {active && <CheckCircle2 size={12} />}
                    </span>
                  </button>
                );
              })}
            </div>

            {getError("job_type_id")}
          </section>

          {/* BASIC INFORMATION */}
          <section className={sectionClass}>
            <SectionHeader
              icon={FileText}
              title="Basic Information"
              description="Enter the opportunity title, industry and category."
            />

            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-3">
                <FormField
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
              </div>

              <div>
                <SelectField
                  label="Industry"
                  name="industry_id"
                  value={selectedIndustryId}
                  onChange={(event) => {
                    setSelectedIndustryId(event.target.value);

                    setForm((current) => ({
                      ...current,
                      category_id: "",
                      custom_industry_name: "",
                      custom_category_name: "",
                    }));

                    setErrors((current) => ({
                      ...current,
                      industry_id: "",
                      custom_industry_name: "",
                      category_id: "",
                      custom_category_name: "",
                    }));
                  }}
                  options={industries.map((industry) => ({
                    value: String(industry.id),
                    label: industry.name,
                  }))}
                  placeholder={
                    isLoadingIndustries
                      ? "Loading industries..."
                      : "Select an industry"
                  }
                  disabled={isLoadingIndustries}
                  required
                  error={errors.industry_id}
                />

                {isOtherIndustry && (
                  <div className="mt-3">
                    <FormField
                      label="Custom Industry"
                      name="custom_industry_name"
                      value={form.custom_industry_name}
                      onChange={handleChange}
                      placeholder="Enter custom industry"
                      required
                      error={errors.custom_industry_name}
                    />
                  </div>
                )}
              </div>

              <div>
                <SelectField
                  label="Job Category"
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  options={categories}
                  placeholder={
                    !selectedIndustryId
                      ? "Select industry first"
                      : "Select a category"
                  }
                  disabled={!selectedIndustryId || isLoadingIndustries}
                  required
                  error={errors.category_id}
                />

                {isOtherCategory && (
                  <div className="mt-3">
                    <FormField
                      label="Custom Job Category"
                      name="custom_category_name"
                      value={form.custom_category_name}
                      onChange={handleChange}
                      placeholder="e.g. Technical Writing"
                      required
                      error={errors.custom_category_name}
                    />
                  </div>
                )}
              </div>

              <FormField
                label="Assign Recruiter"
                error={errors.assigned_recruiter_id}
              >
                <div className="relative">
                  <select
                    name="assigned_recruiter_id"
                    value={form.assigned_recruiter_id}
                    onChange={handleChange}
                    className={`${inputClass} cursor-pointer appearance-none pr-9`}
                  >
                    <option value="">Select recruiter (optional)</option>
                    {recruiters.map((recruiter) => (
                      <option key={recruiter.id} value={recruiter.id}>
                        {recruiter.first_name} {recruiter.last_name} (
                        {recruiter.email})
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                </div>
              </FormField>
            </div>
          </section>

          {/* DESCRIPTION */}
          <section className={sectionClass}>
            <SectionHeader
              icon={FileText}
              title={isInternship ? "Internship Overview" : "Job Description"}
              description={
                isInternship
                  ? "Explain what students will learn and experience."
                  : "Describe the position and its essential details."
              }
            />

            <FormField
              label={isInternship ? "Internship Description" : "Description"}
              required
              error={errors.description}
            >
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                required
                placeholder={
                  isInternship
                    ? "Introduce the internship, what the intern will do, and what they can expect..."
                    : "Describe the role, responsibilities, qualifications, skills and requirements..."
                }
                className={textareaClass}
              />
            </FormField>

            <p className="mt-1.5 text-right text-[10px] text-zinc-400">
              {form.description.length} characters
            </p>
          </section>

          {/* WORK INFORMATION */}
          <section className={sectionClass}>
            <SectionHeader
              icon={Building2}
              title="Work Information"
              description="Define the location, arrangement and available positions."
            />

            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              <FormField
                label="Location"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Yangon, Myanmar"
                required
                error={errors.location}
              />

              {!isInternship && (
                <>
                  <SelectField
                    label="Employment Type"
                    name="employment_type_id"
                    value={form.employment_type_id}
                    onChange={handleChange}
                    options={employmentTypes}
                    placeholder="Select employment type"
                    error={errors.employment_type_id}
                  />

                  <SelectField
                    label="Experience Level"
                    name="experience_level_id"
                    value={form.experience_level_id}
                    onChange={handleChange}
                    options={experienceLevels}
                    placeholder="Select experience level"
                    error={errors.experience_level_id}
                  />
                </>
              )}

              <SelectField
                label="Work Arrangement"
                name="work_type_id"
                value={form.work_type_id}
                onChange={handleChange}
                options={workTypes}
                placeholder="Select work arrangement"
                required
                error={errors.work_type_id}
              />

              <FormField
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
          </section>

          {/* INTERNSHIP DETAILS */}
          {isInternship && (
            <section className={sectionClass}>
              <SectionHeader
                icon={GraduationCap}
                title="Internship Details"
                description="Provide students with clear expectations."
              />

              <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                <SelectField
                  label="Internship Duration"
                  name="internship_duration"
                  value={form.internship_duration}
                  onChange={handleChange}
                  required
                  error={errors.internship_duration}
                  placeholder="Select duration"
                  options={durationOptions}
                />

                <SelectField
                  label="Compensation"
                  name="internship_payment_status"
                  value={form.internship_payment_status}
                  onChange={handleChange}
                  options={[
                    { value: "paid", label: "Paid Internship" },
                    { value: "unpaid", label: "Unpaid Internship" },
                  ]}
                  required
                  placeholder="Select compensation"
                />

                <FormField
                  label="Student Eligibility"
                  name="student_eligibility"
                  value={form.student_eligibility}
                  onChange={handleChange}
                  placeholder="e.g. Final-year CS students"
                />

                <div className="sm:col-span-2 lg:col-span-3">
                  <FormField label="Learning Objectives">
                    <textarea
                      name="learning_objectives"
                      value={form.learning_objectives}
                      onChange={handleChange}
                      rows={3}
                      placeholder="What practical skills and knowledge will interns gain?"
                      className={textareaClass}
                    />
                  </FormField>
                </div>
              </div>
            </section>
          )}

          {/* RESPONSIBILITIES & QUALIFICATIONS */}
          <section className={sectionClass}>
            <SectionHeader
              icon={BookOpen}
              title="Responsibilities & Requirements"
              description="Explain the expectations and qualifications for applicants."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Responsibilities">
                <textarea
                  name="responsibilities"
                  value={form.responsibilities}
                  onChange={handleChange}
                  rows={4}
                  placeholder={
                    isInternship
                      ? "What tasks will the intern participate in?"
                      : "What will the successful candidate be responsible for?"
                  }
                  className={textareaClass}
                />
              </FormField>

              <FormField label="Qualifications & Requirements">
                <textarea
                  name="qualifications"
                  value={form.qualifications}
                  onChange={handleChange}
                  rows={4}
                  placeholder={
                    isInternship
                      ? "What academic background, skills or knowledge should students have?"
                      : "What qualifications, skills and experience are required?"
                  }
                  className={textareaClass}
                />
              </FormField>
            </div>
          </section>

          {/* COMPENSATION */}
          {isPaidInternship && (
            <section className={sectionClass}>
              <SectionHeader
                icon={Wallet}
                title={
                  isInternship ? "Internship Stipend" : "Salary & Compensation"
                }
                description={
                  isInternship
                    ? "Set the stipend range and payment frequency."
                    : "Provide the expected salary range and payment terms."
                }
              />

              <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                <FormField
                  label="Minimum Amount"
                  name="payment_min"
                  value={form.payment_min}
                  onChange={handleChange}
                  placeholder="e.g. 300000"
                  type="number"
                  min="0"
                  step="0.01"
                  error={errors.payment_min}
                />

                <FormField
                  label="Maximum Amount"
                  name="payment_max"
                  value={form.payment_max}
                  onChange={handleChange}
                  placeholder="e.g. 500000"
                  type="number"
                  min="0"
                  step="0.01"
                  error={errors.payment_max}
                />

                <SelectField
                  label="Currency"
                  name="currency"
                  value={form.currency}
                  onChange={handleChange}
                  options={currencies}
                  placeholder="Select currency"
                />

                <SelectField
                  label="Payment Type"
                  name="payment_type_id"
                  value={form.payment_type_id}
                  onChange={handleChange}
                  options={paymentTypes}
                  placeholder="Select payment type"
                  error={errors.payment_type_id}
                />

                <SelectField
                  label="Payment Frequency"
                  name="payment_period_id"
                  value={form.payment_period_id}
                  onChange={handleChange}
                  options={paymentPeriods}
                  placeholder="Select payment frequency"
                  error={errors.payment_period_id}
                />
              </div>

              <p className="mt-3 text-[11px] text-zinc-400">
                Leave the salary range empty if compensation is negotiable.
              </p>
            </section>
          )}

          {isInternship && form.internship_payment_status === "unpaid" && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3">
              <Info size={16} className="mt-0.5 shrink-0 text-amber-600" />
              <div>
                <p className="text-xs font-semibold text-amber-900">
                  Unpaid internship
                </p>
                <p className="mt-0.5 text-[11px] leading-4 text-amber-800">
                  Applicants will be informed that this internship does not
                  provide financial compensation.
                </p>
              </div>
            </div>
          )}

          {/* APPLICATION DETAILS */}
          <section className={sectionClass}>
            <SectionHeader
              icon={CalendarDays}
              title="Application Details"
              description="Set the deadline and publication schedule."
            />

            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
              <FormField
                label="Application Deadline"
                name="application_deadline"
                value={form.application_deadline}
                onChange={handleChange}
                type="date"
                min={new Date().toLocaleDateString("en-CA")}
                error={errors.application_deadline}
              />

              <FormField
                label="Schedule Publication (optional)"
                name="scheduled_at"
                value={form.scheduled_at}
                onChange={handleChange}
                type="datetime-local"
                min={toLocalDateTimeInput(new Date())}
                error={errors.scheduled_at}
              />
            </div>

            <p className="mt-3 text-[11px] leading-4 text-zinc-400">
              Times use your local timezone. Leave the schedule empty to publish
              immediately or save as a draft.
            </p>
          </section>
        </div>

        {/* FORM ACTIONS */}
        <div className="mt-4 flex flex-col-reverse justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-white p-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => navigate("/company/jobs")}
            className="h-10 rounded-lg px-4 text-[13px] font-semibold text-zinc-500 transition hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            Cancel
          </button>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={(event) => handleSubmit(event, "draft")}
              className={secondaryButtonClass}
            >
              <Save size={15} />
              Save as Draft
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#1936B8] px-3.5 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#142A8F]"
            >
              <Send size={15} />

              {isSubmitting
                ? isEditing
                  ? "Saving..."
                  : "Submitting..."
                : form.scheduled_at
                  ? isEditing
                    ? "Update Schedule"
                    : "Schedule Opportunity"
                  : isEditing
                    ? editingStatus === "draft"
                      ? "Publish Opportunity"
                      : "Save Changes"
                    : "Publish Opportunity"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
