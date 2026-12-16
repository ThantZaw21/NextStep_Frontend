import { useState } from "react";
import {
  Mail,
  MapPin,
  MessageCircle,
  ArrowUpRight,
  Send,
  Clock,
  Headphones,
} from "lucide-react";

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Frontend placeholder
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA] pb-20 pt-28 text-[#18181B] sm:pt-32">
      {/* HERO */}
      <section className="mx-auto max-w-7xl px-5 sm:px-7 lg:px-1">
        <div className="relative overflow-hidden rounded-[32px] border border-[#27272A] bg-[#18181B] px-6 py-14 shadow-[0_12px_35px_rgba(24,24,27,0.10)] sm:px-10 sm:py-16 lg:px-14">
          {/* Decorations */}
          <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 -top-20 h-60 w-60 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-[#1936B8]/20 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-medium text-blue-200">
              <MessageCircle size={15} />
              We'd love to hear from you
            </div>

            <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Let's start a
              <span className="text-[#6685F0]"> conversation.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-zinc-400 sm:text-base">
              Have a question, suggestion, or need help using NextStep? We're
              here to help you move forward.
            </p>
          </div>

          <div className="pointer-events-none absolute bottom-8 right-10 hidden h-44 w-44 items-center justify-center rounded-[40px] border border-white/10 bg-white/[0.04] lg:flex">
            <MessageCircle
              size={90}
              strokeWidth={0.8}
              className="text-[#6685F0]/80"
            />
          </div>
        </div>
      </section>

      {/* CONTACT CONTENT */}
      <section className="mx-auto mt-12 max-w-7xl px-5 sm:px-7 lg:px-1">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
          {/* LEFT SIDE */}
          <div className="lg:col-span-2">
            <div className="h-full rounded-[28px] border border-[#E5E5E5] bg-white p-7 shadow-[0_4px_20px_rgba(24,24,27,0.025)] sm:p-9">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1936B8]">
                Contact information
              </span>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#18181B]">
                Get in touch
              </h2>

              <p className="mt-3 text-sm leading-7 text-zinc-500">
                Whether you're a job seeker, recruiter, or employer, feel free
                to reach out to us.
              </p>

              {/* Contact Details */}
              <div className="mt-8 space-y-6">
                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1936B8]/[0.07] text-[#1936B8]">
                    <Mail size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#18181B]">
                      Email
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
                      careerconnectmm.ucs@gmail.com
                    </p>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1936B8]/[0.07] text-[#1936B8]">
                    <MapPin size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#18181B]">
                      Location
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
                      Yangon, Myanmar
                    </p>
                  </div>
                </div>

                {/* Response Time */}
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1936B8]/[0.07] text-[#1936B8]">
                    <Clock size={20} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#18181B]">
                      Response time
                    </p>

                    <p className="mt-1 text-sm text-zinc-500">
                      Usually within 1–2 business days
                    </p>
                  </div>
                </div>
              </div>

              {/* Support Box */}
              <div className="mt-10 rounded-2xl border border-white/[0.06] bg-[#18181B] p-5">
                <div className="flex items-center gap-3">
                  <Headphones size={20} className="text-[#6685F0]" />

                  <p className="text-sm font-semibold text-white">
                    Need assistance?
                  </p>
                </div>

                <p className="mt-3 text-xs leading-6 text-zinc-400">
                  Send us a message and our team will help you with your
                  questions or concerns.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE FORM */}
          <div className="lg:col-span-3">
            <div className="rounded-[28px] border border-[#E5E5E5] bg-white p-7 shadow-[0_4px_20px_rgba(24,24,27,0.025)] sm:p-10">
              <div className="mb-8">
                <h2 className="text-2xl font-semibold tracking-tight text-[#18181B]">
                  Send us a message
                </h2>

                <p className="mt-2 text-sm text-zinc-500">
                  Fill out the form below and we'll get back to you.
                </p>
              </div>

              {submitted ? (
                <div className="rounded-2xl border border-[#1936B8]/15 bg-[#1936B8]/[0.04] px-6 py-12 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#1936B8] shadow-sm">
                    <Send size={28} />
                  </div>

                  <h3 className="mt-5 text-xl font-semibold text-[#18181B]">
                    Message submitted!
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-zinc-500">
                    Thank you for contacting NextStep. We'll get back to you as
                    soon as possible.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: "",
                        email: "",
                        subject: "",
                        message: "",
                      });
                    }}
                    className="mt-6 rounded-full bg-[#1936B8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#142B91]"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name & Email */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="name"
                        className="mb-2 block text-sm font-medium text-[#18181B]"
                      >
                        Full name
                      </label>

                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Your full name"
                        className="h-12 w-full rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-[#1936B8] focus:bg-white focus:ring-4 focus:ring-[#1936B8]/10"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="mb-2 block text-sm font-medium text-[#18181B]"
                      >
                        Email address
                      </label>

                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        className="h-12 w-full rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-[#1936B8] focus:bg-white focus:ring-4 focus:ring-[#1936B8]/10"
                      />
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label
                      htmlFor="subject"
                      className="mb-2 block text-sm font-medium text-[#18181B]"
                    >
                      Subject
                    </label>

                    <input
                      id="subject"
                      name="subject"
                      type="text"
                      required
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="What would you like to discuss?"
                      className="h-12 w-full rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-[#1936B8] focus:bg-white focus:ring-4 focus:ring-[#1936B8]/10"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label
                      htmlFor="message"
                      className="mb-2 block text-sm font-medium text-[#18181B]"
                    >
                      Message
                    </label>

                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={6}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us how we can help..."
                      className="w-full resize-none rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-4 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-[#1936B8] focus:bg-white focus:ring-4 focus:ring-[#1936B8]/10"
                    />
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1936B8] text-sm font-semibold text-white transition hover:bg-[#142B91] sm:w-auto sm:px-8"
                  >
                    Send message
                    <ArrowUpRight size={17} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto mt-16 max-w-7xl px-5 sm:px-7 lg:px-1">
        <div className="flex flex-col items-start justify-between gap-5 border-t border-[#E5E5E5] pt-8 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-semibold text-[#18181B]">
              Looking for career opportunities?
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
              Explore opportunities and take your next step.
            </p>
          </div>

          <a
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-white px-5 py-3 text-sm font-semibold text-[#18181B] transition hover:border-[#1936B8]/40 hover:bg-[#1936B8]/[0.04] hover:text-[#1936B8]"
          >
            Explore Jobs
            <ArrowUpRight size={16} />
          </a>
        </div>
      </section>
    </main>
  );
}
