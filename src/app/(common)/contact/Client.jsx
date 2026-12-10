"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import axiosClient from "../../../api/axiosClient";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Headphones,
  BriefcaseMedical,
  Stethoscope,
  Building2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function ContactClient() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token && token !== "null" && token !== "undefined") {
        setIsLoggedIn(true);
      }
    }
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const token =
      typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      setError("Please login to send a message");
      setLoading(false);
      return;
    }

    try {
      let userId = null;
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        userId = payload.id;
      } catch (decodeErr) {
        console.warn("Could not decode token:", decodeErr);
      }

      const payload = {
        ...form,
        userId,
      };

      const response = await axiosClient.post("/contact", payload);

      if (response.data.success) {
        setSuccess(true);
        setForm({ name: "", email: "", subject: "", message: "" });
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(response.data.message || "Failed to send message");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to send message. Please try again."
      );
      console.error("Contact form error:", err);
    } finally {
      setLoading(false);
    }
  };

  const quickContacts = [
    { icon: Phone, title: "Call us", text: "+880 1714-153444", mono: true },
    { icon: Mail, title: "Email support", text: "support@medisynthia.com" },
    { icon: MapPin, title: "Head office", text: "Jatrabari, Dhaka, Bangladesh" },
    { icon: Clock, title: "Service hours", text: "Sun – Sat (24/7 support)" },
  ];

  const departments = [
    {
      icon: Headphones,
      title: "Customer support",
      desc: "Orders, payments, and delivery assistance",
    },
    {
      icon: BriefcaseMedical,
      title: "Pharmacy desk",
      desc: "Prescription and medicine verification",
    },
    {
      icon: Stethoscope,
      title: "Medical experts",
      desc: "Certified pharmacist consultation",
    },
    {
      icon: Building2,
      title: "Hospital partnerships",
      desc: "Institutional and bulk medicine supply",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-6 space-y-10 sm:space-y-12">
        {/* Header */}
        <header className="space-y-2 max-w-2xl">
          <h1 className="text-[28px] sm:text-[36px] leading-[1.15] tracking-[-0.02em] font-medium text-[#111827]">
            Contact MediSynthia
          </h1>
          <p className="text-[14px] sm:text-[15px] leading-6 text-[#4b5565]">
            Reliable healthcare support, pharmacist guidance, and direct communication with our team.
          </p>
        </header>

        {/* Quick Contact Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickContacts.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-5 space-y-2"
              >
                <div className="w-9 h-9 rounded-[8px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-center text-[#047857]">
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <h2 className="text-[14px] font-medium text-[#111827]">
                  {item.title}
                </h2>
                <p
                  className={`text-[13px] sm:text-[14px] text-[#4b5565] ${
                    item.mono ? "font-mono tabular-nums" : ""
                  }`}
                >
                  {item.text}
                </p>
              </div>
            );
          })}
        </section>

        {/* Form + Departments */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Form */}
          <div className="lg:col-span-7 bg-white border border-[#111827]/[0.08] rounded-[16px] p-5 sm:p-8">
            <h2 className="text-[20px] font-medium text-[#111827] mb-5">
              Send us a message
            </h2>

            {success && (
              <div className="bg-[#f5f7fa] border border-[#16a34a]/40 text-[#15803d] px-4 py-3 rounded-[8px] mb-5 flex items-center gap-2 text-[13px] font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>Message sent successfully</span>
              </div>
            )}

            {error && (
              <div className="bg-[#fef2f2] border border-[#dc2626]/30 text-[#dc2626] px-4 py-3 rounded-[8px] mb-5 flex items-center gap-2 text-[13px] font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{error}</span>
              </div>
            )}

            {!isLoggedIn ? (
              <div className="bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[12px] p-6 text-center space-y-4">
                <Mail className="w-8 h-8 text-[#6b7487] mx-auto" strokeWidth={1.5} />
                <p className="text-[14px] text-[#4b5565]">
                  Sign in to your MediSynthia account to send us a message.
                </p>
                <div className="flex gap-3 justify-center">
                  <Link
                    href="/login"
                    className="h-9 px-4 bg-[#047857] hover:bg-[#065f46] text-white text-[13px] font-medium rounded-[8px] inline-flex items-center justify-center transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className="h-9 px-4 bg-white hover:bg-[#eceff4] border border-[#111827]/[0.14] text-[#111827] text-[13px] font-medium rounded-[8px] inline-flex items-center justify-center transition-colors"
                  >
                    Create account
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      Full name
                    </label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      required
                      className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium text-[#111827] mb-1">
                      Email address
                    </label>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="user@example.com"
                      required
                      className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1">
                    Subject
                  </label>
                  <input
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Topic of your inquiry"
                    className="w-full h-10 px-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#111827] mb-1">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Write your message"
                    rows={5}
                    required
                    className="w-full p-3.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] focus:bg-white focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[14px] outline-none resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="h-10 px-5 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[14px] font-medium transition-colors duration-150 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Sending..." : "Send message"}
                </button>
              </form>
            )}
          </div>

          {/* Departments */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-[20px] font-medium text-[#111827]">
              Contact by department
            </h2>
            <div className="space-y-3">
              {departments.map((d, i) => {
                const Icon = d.icon;
                return (
                  <div
                    key={i}
                    className="flex items-start gap-3.5 bg-white border border-[#111827]/[0.08] p-4 rounded-[12px]"
                  >
                    <div className="w-9 h-9 rounded-[8px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-center text-[#047857] shrink-0">
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-medium text-[#111827]">
                        {d.title}
                      </h3>
                      <p className="text-[13px] text-[#4b5565] mt-0.5">
                        {d.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Map */}
        <section>
          <div className="rounded-[16px] overflow-hidden border border-[#111827]/[0.08] bg-white h-[360px]">
            <iframe
              title="MediSynthia Location"
              src="https://www.google.com/maps?q=Tony%20Tower,%20Dhaka&t=k&z=18&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
