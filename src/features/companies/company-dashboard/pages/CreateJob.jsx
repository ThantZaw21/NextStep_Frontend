import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../../services/axios";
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
  Clock3,
  MapPin,
  Users,
  Sparkles,
  BookOpen,
} from "lucide-react";

const initialForm = {
  title: "",
  job_type_id: "",
  category_id: "",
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

  // Internship-specific fields
  internship_payment_status: "paid",
  student_eligibility: "",
  learning_objectives: "",
  responsibilities: "",
  qualifications: "",
};

const inputClass =
  "mt-2 h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-800 outline-none transition placeholder:text-zinc-400 hover:border-zinc-300 focus:border-orange-400 focus:ring-4 focus:ring-orange-50";

const textareaClass =
  "mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-3 text-sm text-zinc-800 outline-none transition placeholder:text-zinc-400 hover:border-zinc-300 focus:border-orange-400 focus:ring-4 focus:ring-orange-50";

const labelClass = "block text-sm font-semibold text-zinc-700";

const SectionHeader = ({ icon: Icon, title, description }) => (
  <div className="mb-7 flex items-start gap-3">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
      <Icon size={20} />
    </div>
    <div>
      <h2 className="text-base font-bold text-zinc-900">{title}</h2>
      <p className="mt-1 text-sm text-zinc-500">{description}</p>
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
  <div>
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

    {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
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
        className={`${inputClass} appearance-none pr-10 disabled:cursor-not-allowed disabled:bg-zinc-50`}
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
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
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

export default function CreateJob() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [recruiters, setRecruiters] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [jobOptions, setJobOptions] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Load recruiters
  useEffect(() => {
    const fetchRecruiters = async () => {
      try {
        const companyResponse = await axiosClient.get("/v1/companies");
        const companies = companyResponse.data?.companies || [];

        if (!companies.length) return;

        const companyId = companies[0].id;

        const response = await axiosClient.get(
          `/v1/companies/${companyId}/recruiters`,
        );

        setRecruiters(response.data);
      } catch (error) {
        console.error("Failed to load recruiters:", error);
      }
    };

    fetchRecruiters();
  }, []);

  // Load job options
  useEffect(() => {
    const fetchJobOptions = async () => {
      try {
        const response = await axiosClient.get("/v1/job-options");
        const options = response.options || {};

        setJobOptions(
          Object.fromEntries(
            Object.entries(options).map(([category, values]) => [
              category,
              values.map((option) => ({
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

  // Load job categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoadingCategories(true);

        const response = await axiosClient.get("/v1/job-categories");

        setCategories(
          (response.data || []).map((category) => ({
            value: String(category.id),
            label: category.name,
          })),
        );
      } catch (error) {
        console.error("Failed to load job categories:", error);
        setCategories([]);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const jobTypes = jobOptions.job_type || [];
  const employmentTypes = jobOptions.employment_type || [];
  const workTypes = jobOptions.work_type || [];
  const experienceLevels = jobOptions.experience_level || [];
  const paymentTypes = jobOptions.payment_type || [];
  const paymentPeriods = jobOptions.payment_period || [];

  const selectedJobType = jobTypes.find(
    (option) => option.value === form.job_type_id,
  );

  const isInternship = selectedJobType?.key === "internship";

  // Clear fields that do not belong to the selected posting type.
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
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.title.trim()) {
      newErrors.title = "Job title is required.";
    }

    if (!form.job_type_id) {
      newErrors.job_type_id = "Please select a posting type.";
    }

    if (!form.description.trim()) {
      newErrors.description = "Description is required.";
    }

    if (!form.category_id) {
      newErrors.category_id = "Please select a job category.";
    }

    if (form.vacancies < 1) {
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

    if (isInternship && !form.internship_duration.trim()) {
      newErrors.internship_duration = "Internship duration is required.";
    }

    if (
      form.application_deadline &&
      form.application_deadline < new Date().toLocaleDateString("en-CA")
    ) {
      newErrors.application_deadline =
        "Application deadline cannot be in the past.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Prepare only the fields relevant to the selected posting type.
  const buildPayload = (action) => {
    const commonFields = {
      title: form.title,
      job_type_id: form.job_type_id,
      category_id: form.category_id || null,
      assigned_recruiter_id: form.assigned_recruiter_id || null,
      description: form.description,
      location: form.location,
      work_type_id: form.work_type_id || null,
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
          form.internship_payment_status === "paid"
            ? form.payment_min || null
            : null,
        payment_max:
          form.internship_payment_status === "paid"
            ? form.payment_max || null
            : null,
        payment_type_id:
          form.internship_payment_status === "paid"
            ? form.payment_type_id || null
            : null,
        payment_period_id:
          form.internship_payment_status === "paid"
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

  const handleSubmit = async (event, action = "published") => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setIsSubmitting(true);

      const payload = buildPayload(action);

      const response = await axiosClient.post("/v1/jobs", payload);

      alert(response.data?.message || "Posting created successfully.");
      navigate("/company/jobs");
    } catch (error) {
      console.error("Posting creation failed:", error);

      const validationErrors = error.response?.data?.errors;

      if (validationErrors) {
        const formattedErrors = {};

        Object.entries(validationErrors).forEach(([field, messages]) => {
          formattedErrors[field] = messages[0];
        });

        setErrors(formattedErrors);
      }

      alert(
        error.response?.data?.message ||
          error.message ||
          "Failed to create posting.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getError = (name) =>
    errors[name] ? (
      <p className="mt-1.5 text-xs text-red-500">{errors[name]}</p>
    ) : null;

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-7 pb-12">
      {/* PAGE HEADER */}
      <div>
        <button
          type="button"
          onClick={() => navigate("/company/jobs")}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-orange-600"
        >
          <ArrowLeft size={16} />
          Back to Jobs
        </button>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
              Company workspace / Opportunities
            </p>

            <h1 className="mt-3 text-3xl font-black tracking-tight text-zinc-900">
              Create an opportunity
              <span className="text-orange-500">.</span>
            </h1>

            <p className="mt-2 text-sm text-zinc-500">
              Find the right people for your team or invest in emerging talent.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Info size={15} className="text-orange-500" />
            Fields marked * are required
          </div>
        </div>
      </div>

      <form onSubmit={(event) => handleSubmit(event, "published")}>
        <div className="space-y-6">
          {/* POSTING TYPE */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeader
              icon={BriefcaseBusiness}
              title="What are you posting?"
              description="Choose the opportunity type. The form will adapt to your selection."
            />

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
                        ? "border-orange-400 bg-orange-50/70 ring-2 ring-orange-100"
                        : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
                    }`}
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                        active
                          ? "bg-orange-500 text-white"
                          : "bg-zinc-100 text-zinc-500 group-hover:bg-orange-50 group-hover:text-orange-600"
                      }`}
                    >
                      {internship ? (
                        <GraduationCap size={23} />
                      ) : (
                        <BriefcaseBusiness size={22} />
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="font-bold text-zinc-900">{option.label}</p>
                      <p className="mt-1 text-xs leading-5 text-zinc-500">
                        {internship
                          ? "Offer students practical experience and learning opportunities."
                          : "Find experienced or emerging professionals for your team."}
                      </p>
                    </div>

                    <span
                      className={`mt-1 h-4 w-4 rounded-full border-2 ${
                        active
                          ? "border-orange-500 bg-orange-500 ring-2 ring-orange-200"
                          : "border-zinc-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {getError("job_type_id")}
          </section>

          {/* BASIC INFORMATION */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeader
              icon={FileText}
              title="Basic Information"
              description="Introduce the opportunity and provide its essential details."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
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
                  label="Job Category"
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  options={categories}
                  placeholder={
                    isLoadingCategories
                      ? "Loading categories..."
                      : "Select a category"
                  }
                  disabled={isLoadingCategories}
                  required
                  error={errors.category_id}
                />
              </div>

              <FormField label="Assign Recruiter">
                <div className="relative">
                  <select
                    name="assigned_recruiter_id"
                    value={form.assigned_recruiter_id}
                    onChange={handleChange}
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="">Select a recruiter (optional)</option>
                    {recruiters.map((recruiter) => (
                      <option key={recruiter.id} value={recruiter.id}>
                        {recruiter.first_name} {recruiter.last_name} (
                        {recruiter.email})
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                </div>
              </FormField>
            </div>
          </section>

          {/* DESCRIPTION */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeader
              icon={FileText}
              title={isInternship ? "Internship Overview" : "Job Description"}
              description={
                isInternship
                  ? "Explain what students will learn and experience."
                  : "Describe the position, responsibilities and requirements."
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
                rows={7}
                required
                placeholder={
                  isInternship
                    ? "Introduce the internship, what the intern will do, and what they can expect..."
                    : "Describe the role, responsibilities, qualifications, skills and requirements..."
                }
                className={textareaClass}
              />
            </FormField>

            <p className="mt-2 text-right text-xs text-zinc-400">
              {form.description.length} characters
            </p>
          </section>

          {/* WORK INFORMATION */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeader
              icon={Building2}
              title="Work Information"
              description="Define the location, arrangement and available positions."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FormField
                  label="Location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Yangon, Myanmar"
                />
              </div>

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
            <section className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeader
                icon={GraduationCap}
                title="Internship Details"
                description="Give students a clear picture of the learning opportunity."
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  label="Internship Duration"
                  name="internship_duration"
                  value={form.internship_duration}
                  onChange={handleChange}
                  required
                  error={errors.internship_duration}
                  options={[
                    { value: "1 month", label: "1 Month" },
                    { value: "2 months", label: "2 Months" },
                    { value: "3 months", label: "3 Months" },
                    { value: "4 months", label: "4 Months" },
                    { value: "5 months", label: "5 Months" },
                    { value: "6 months", label: "6 Months" },
                    { value: "9 months", label: "9 Months" },
                    { value: "12 months", label: "12 Months" },
                  ]}
                />

                <SelectField
                  label="Internship Compensation"
                  name="internship_payment_status"
                  value={form.internship_payment_status}
                  onChange={handleChange}
                  options={[
                    { value: "paid", label: "Paid Internship" },
                    { value: "unpaid", label: "Unpaid Internship" },
                  ]}
                  required
                />

                <div className="sm:col-span-2">
                  <FormField
                    label="Student Eligibility"
                    name="student_eligibility"
                    value={form.student_eligibility}
                    onChange={handleChange}
                    placeholder="e.g. Final-year CS students or recent graduates"
                  />
                </div>

                <div className="sm:col-span-2">
                  <FormField label="Learning Objectives">
                    <textarea
                      name="learning_objectives"
                      value={form.learning_objectives}
                      onChange={handleChange}
                      rows={4}
                      placeholder="What practical skills and knowledge will interns gain?"
                      className={textareaClass}
                    />
                  </FormField>
                </div>
              </div>
            </section>
          )}

          {/* RESPONSIBILITIES & QUALIFICATIONS */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeader
              icon={BookOpen}
              title="Responsibilities & Requirements"
              description="Help applicants understand what is expected of them."
            />

            <div className="grid gap-5">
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
          {(!isInternship || form.internship_payment_status === "paid") && (
            <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7">
              <SectionHeader
                icon={Wallet}
                title={
                  isInternship ? "Internship Stipend" : "Salary & Compensation"
                }
                description={
                  isInternship
                    ? "Provide the stipend details for this paid internship."
                    : "Provide the expected salary range and payment terms."
                }
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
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

                <FormField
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

              {getError("payment_max")}
            </section>
          )}

          {isInternship && form.internship_payment_status === "unpaid" && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <Info size={18} className="mt-0.5 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-bold text-amber-900">
                  Unpaid internship
                </p>
                <p className="mt-1 text-xs leading-5 text-amber-800">
                  Applicants will be informed that this internship does not
                  provide financial compensation.
                </p>
              </div>
            </div>
          )}

          {/* APPLICATION DETAILS */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7">
            <SectionHeader
              icon={CalendarDays}
              title="Application Details"
              description="Set the final date for candidates to apply."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <FormField
                  label="Application Deadline"
                  name="application_deadline"
                  value={form.application_deadline}
                  onChange={handleChange}
                  type="date"
                  min={new Date().toLocaleDateString("en-CA")}
                  error={errors.application_deadline}
                />
              </div>
            </div>
          </section>
        </div>

        {/* FORM ACTIONS */}
        <div className="mt-7 flex flex-col-reverse justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:px-7">
          <button
            type="button"
            onClick={() => navigate("/company/jobs")}
            className="h-12 rounded-xl px-5 text-sm font-semibold text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            Cancel
          </button>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={(event) => handleSubmit(event, "draft")}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-zinc-200 px-5 text-sm font-bold text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
            >
              <Save size={16} />
              Save as Draft
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={16} />
              {isSubmitting ? "Submitting..." : "Publish Opportunity"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
