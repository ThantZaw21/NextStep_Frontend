import { useState } from "react";
import {
  Mail,
  MapPin,
  MessageCircle,
  ArrowUpRight,
  Send,
  Clock3,
  Headphones,
  CheckCircle2,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

import axiosClient from "../../../../services/axios";

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await axiosClient.post("/v1/contact", formData);

      if (response?.success === true) {
        setSubmitted(true);
      } else {
        throw new Error(
          response?.message || "Unable to send your message. Please try again.",
        );
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });

    setError("");
    setSubmitted(false);
  };

  const inputClass =
    "w-full rounded-xl border border-[#E4E4E7] bg-white/70 px-4 py-3.5 text-sm text-[#18181B] outline-none backdrop-blur-md transition-all duration-200 placeholder:text-[#A1A1AA] hover:border-[#C7C9D1] focus:border-[#1936B8] focus:bg-white focus:ring-4 focus:ring-[#1936B8]/[0.07]";

  const contactItems = [
    {
      icon: Mail,
      label: "Email address",
      value: "careerconnectmm.ucs@gmail.com",
      description: "Get in touch with our team",
    },
    {
      icon: MapPin,
      label: "Our location",
      value: "Yangon, Myanmar",
      description: "Based in Myanmar",
    },
    {
      icon: Clock3,
      label: "Response time",
      value: "1–2 business days",
      description: "We usually respond within this time",
    },
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFC] pb-16 pt-28 text-[#18181B] sm:pt-32">
      {/* PAGE HEADER */}
      <section className="mx-auto max-w-7xl px-5 sm:px-7 lg:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1936B8]/10 bg-[#1936B8]/[0.045] px-3.5 py-1.5 text-xs font-semibold text-[#1936B8]">
            <MessageCircle size={14} />
            Contact our team
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
            Let's start a <span className="text-[#1936B8]">conversation.</span>
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#71717A]">
            Have a question or need assistance? Send us a message. We're always
            happy to hear from you.
          </p>
        </div>
      </section>

      {/* CONTACT CONTENT */}
      <section className="mx-auto mt-10 max-w-6xl px-5 sm:px-7 lg:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.85fr_1.4fr]">
          {/* LEFT INFORMATION */}
          <div className="relative overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white p-7 shadow-sm sm:p-8">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#1936B8]/[0.045] blur-3xl" />

            <div className="relative">
              <h2 className="text-xl font-semibold tracking-tight">
                Get in touch
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#71717A]">
                Whether you're a job seeker, recruiter, or employer, our team is
                here to help.
              </p>

              <div className="mt-9 space-y-7">
                {contactItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1936B8]/[0.055] text-[#1936B8]">
                        <Icon size={18} strokeWidth={1.8} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#71717A]">
                          {item.label}
                        </p>
                        <p className="mt-1 break-words text-sm font-semibold text-[#18181B]">
                          {item.value}
                        </p>
                        <p className="mt-1 text-xs text-[#A1A1AA]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-9 rounded-xl border border-[#1936B8]/10 bg-[#F5F7FF] p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#1936B8] shadow-sm">
                    <Headphones size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">We're here to help</p>
                    <p className="mt-0.5 text-xs text-[#71717A]">
                      Your questions matter to us.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT CONTACT FORM */}
          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-7 shadow-sm sm:p-8 lg:p-9">
            <div className="mb-7">
              <h2 className="text-xl font-semibold tracking-tight">
                Send us a message
              </h2>
              <p className="mt-2 text-sm text-[#71717A]">
                Complete the form below and we'll get back to you.
              </p>
            </div>

            {submitted ? (
              <div className="flex min-h-[390px] flex-col items-center justify-center rounded-xl border border-[#1936B8]/10 bg-[#F7F8FF] px-6 py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#1936B8] shadow-sm">
                  <CheckCircle2 size={28} />
                </div>

                <h3 className="mt-5 text-xl font-semibold">
                  Message sent successfully!
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-7 text-[#71717A]">
                  Thank you for reaching out to NextStep. Our team will get back
                  to you as soon as possible.
                </p>

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-[#1936B8] px-5 text-sm font-semibold text-white transition hover:bg-[#142B91]"
                >
                  Send another message
                  <ArrowUpRight size={16} />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2 block text-xs font-semibold text-[#3F3F46]"
                    >
                      Full name <span className="text-[#1936B8]">*</span>
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      maxLength={255}
                      autoComplete="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-xs font-semibold text-[#3F3F46]"
                    >
                      Email address <span className="text-[#1936B8]">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      maxLength={255}
                      autoComplete="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="mb-2 block text-xs font-semibold text-[#3F3F46]"
                  >
                    Subject <span className="text-[#1936B8]">*</span>
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    maxLength={255}
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="What would you like to discuss?"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="mb-2 block text-xs font-semibold text-[#3F3F46]"
                  >
                    Your message <span className="text-[#1936B8]">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    maxLength={5000}
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us how we can help..."
                    className={`${inputClass} min-h-[150px] resize-y`}
                  />
                  <p className="mt-2 text-right text-[11px] text-[#A1A1AA]">
                    {formData.message.length}/5000 characters
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                  >
                    {error}
                  </div>
                )}

                <div className="flex flex-col gap-4 border-t border-[#E4E4E7] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-[220px] text-xs leading-5 text-[#A1A1AA]">
                    Your information will only be used to respond to your
                    inquiry.
                  </p>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1936B8] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#142B91] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send message
                        <ArrowUpRight size={17} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto mt-12 max-w-6xl px-5 sm:px-7 lg:px-6">
        <div className="flex flex-col justify-between gap-4 border-t border-[#E4E4E7] pt-7 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold">
              Ready for your next opportunity?
            </h3>
            <p className="mt-1 text-sm text-[#71717A]">
              Discover opportunities and take the next step in your career.
            </p>
          </div>

          <a
            href="/jobs"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-5 text-sm font-semibold transition hover:border-[#1936B8]/30 hover:text-[#1936B8]"
          >
            Explore jobs
            <ArrowUpRight size={16} />
          </a>
        </div>
      </section>
    </main>
  );
}
