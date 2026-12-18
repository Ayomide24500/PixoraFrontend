import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  MapPin,
  Send,
  HelpCircle,
  ChevronDown,
  ShieldCheck,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { contactSubmit } from "@/api";
import { getApiErrorMessage } from "@/api/client";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: "How are payments handled on Pixora?",
    answer:
      "Customers pay providers directly. Pixora can record a declared payment and the provider's confirmation, but Pixora does not hold, transfer, or refund funds.",
  },
  {
    question: "How do creators become Verified on Pixora?",
    answer:
      "Creators submit government-issued identification, proof of past portfolio work, and equipment ownership details. Our verification team audits submissions within 24 hours.",
  },
  {
    question: "What happens if a shoot gets cancelled or rescheduled?",
    answer:
      "Contact the provider through your booking conversation to discuss cancellation or rescheduling. Any payment already made is handled directly between the customer and provider.",
  },
];

export const ContactPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Booking & Payment Query");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const apiResult1 = await contactSubmit({ name, email, topic, message });
      if (apiResult1 instanceof Error) throw apiResult1;
      setFormSubmitted(true);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-pixora-dark text-white p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-12">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-pixora-gold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Pixora Home</span>
        </Link>
      </div>
      {/* Page Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="px-3 py-1 bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] rounded-full text-xs font-bold uppercase tracking-wider">
          24/7 Creator Support
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          How Can We Help You?
        </h1>
        <p className="text-sm text-gray-400">
          Have questions about booking escrow, account verification, or
          enterprise shoot requests? Reach out to our Lagos-based support team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Contact Form */}
        <div className="bg-[#16181E] border border-[#282C37] p-6 sm:p-8 rounded-3xl space-y-6">
          <h2 className="text-xl font-bold">Send Us a Direct Message</h2>

          {formSubmitted ? (
            <div className="p-6 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-2xl text-center space-y-2">
              <ShieldCheck className="w-10 h-10 text-[#D4AF37] mx-auto" />
              <h3 className="font-bold text-lg">Message Received</h3>
              <p className="text-xs text-gray-300">
                Our support team will respond to your email address within 2
                business hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {errorMsg}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ayo Adisa"
                    className="w-full bg-black/60 border border-[#282C37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-black/60 border border-[#282C37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">
                  Inquiry Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-black/60 border border-[#282C37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                >
                  <option>Booking & Payment Query</option>
                  <option>Provider Verification Request</option>
                  <option>Enterprise Production Partnership</option>
                  <option>Technical Platform Feedback</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">
                  Message Details
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you need assistance with..."
                  className="w-full bg-black/60 border border-[#282C37] rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#D4AF37] hover:bg-[#C5A028] text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#D4AF37]/10 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{submitting ? "Sending..." : "Submit Inquiry"}</span>
              </button>
            </form>
          )}
        </div>

        {/* FAQs Accordion Column */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#D4AF37]" /> Frequently Asked
            Questions
          </h2>

          <div className="space-y-3">
            {FAQS.map((faq, index) => (
              <div
                key={index}
                className="bg-[#16181E] border border-[#282C37] rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full p-4 text-left font-bold text-sm flex items-center justify-between text-white cursor-pointer hover:text-[#D4AF37]"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      openFaq === index
                        ? "rotate-180 text-[#D4AF37]"
                        : "text-gray-500"
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-4 pb-4 text-xs text-gray-400 font-light leading-relaxed border-t border-[#282C37]/50 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Direct Channels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <div className="p-4 bg-[#16181E] border border-[#282C37] rounded-2xl flex items-center gap-3">
              <Mail className="w-5 h-5 text-[#D4AF37]" />
              <div>
                <span className="text-[10px] text-gray-500 block font-bold uppercase">
                  Email Support
                </span>
                <span className="text-xs font-semibold text-white">
                  support@pixora.ng
                </span>
              </div>
            </div>

            <div className="p-4 bg-[#16181E] border border-[#282C37] rounded-2xl flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[#D4AF37]" />
              <div>
                <span className="text-[10px] text-gray-500 block font-bold uppercase">
                  Headquarters
                </span>
                <span className="text-xs font-semibold text-white">
                  Victoria Island, Lagos
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
