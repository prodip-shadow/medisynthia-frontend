"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Minus,
  Truck,
  FileText,
  Stethoscope,
  ShieldCheck,
  ArrowRight,
  Search,
} from "lucide-react";

const faqsData = [
  {
    id: "delivery",
    category: "Orders and delivery",
    icon: Truck,
    items: [
      {
        q: "How long does delivery take?",
        a: "We deliver medicines within 24–48 hours inside Dhaka and 2–4 working days outside Dhaka.",
      },
      {
        q: "Can I track my order?",
        a: "Yes, you can track your order from your profile under the Order History section.",
      },
    ],
  },
  {
    id: "prescriptions",
    category: "Medicines and prescriptions",
    icon: FileText,
    items: [
      {
        q: "Do I need a prescription to order medicines?",
        a: "A prescription is required for certain prescription-only medicines. You can upload it anytime using Upload Prescription.",
      },
      {
        q: "Are medicines authentic?",
        a: "Yes, all medicines are sourced from licensed pharmacies and verified suppliers.",
      },
    ],
  },
  {
    id: "support",
    category: "Medical support",
    icon: Stethoscope,
    items: [
      {
        q: "Can I consult a pharmacist?",
        a: "Yes. Our certified pharmacists are available for online consultation through support chat.",
      },
      {
        q: "Is medical advice free?",
        a: "Basic consultations are free. Specialized consultations may have a minimal charge.",
      },
    ],
  },
  {
    id: "privacy",
    category: "Privacy and security",
    icon: ShieldCheck,
    items: [
      {
        q: "Is my personal data secure?",
        a: "We use industry-standard encryption to protect your personal and medical data.",
      },
      {
        q: "Do you share user information?",
        a: "No. Your data is never shared with third parties without your consent.",
      },
    ],
  },
];

export default function FaqsClient() {
  const [openIndex, setOpenIndex] = useState("delivery-0");
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqsData
      .filter((sec) => activeCategory === "all" || sec.id === activeCategory)
      .map((sec) => ({
        ...sec,
        items: q
          ? sec.items.filter(
              (item) =>
                item.q.toLowerCase().includes(q) ||
                item.a.toLowerCase().includes(q)
            )
          : sec.items,
      }))
      .filter((sec) => sec.items.length > 0);
  }, [activeCategory, query]);

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-8 sm:pt-12">
        {/* Centered Header */}
        <header className="max-w-2xl mx-auto text-center space-y-3 mb-8 sm:mb-10">
          <span className="inline-flex items-center px-2.5 py-1 rounded-[6px] bg-white border border-[#111827]/[0.08] text-[#047857] text-[12px] font-medium">
            Help center
          </span>
          <h1 className="text-[28px] sm:text-[36px] leading-[1.15] tracking-[-0.02em] font-medium text-[#111827]">
            Frequently asked questions
          </h1>
          <p className="text-[14px] sm:text-[15px] leading-6 text-[#4b5565]">
            Clear answers about orders, delivery timelines, prescriptions, privacy, and pharmacist support.
          </p>

          {/* Search Input */}
          <div className="pt-2 max-w-md mx-auto">
            <div className="flex items-center h-10 bg-white border border-[#111827]/[0.12] focus-within:border-[#047857] focus-within:ring-2 focus-within:ring-[#047857]/15 rounded-[8px] px-3 transition-colors">
              <Search className="w-4 h-4 text-[#6b7487] shrink-0" strokeWidth={1.5} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions"
                className="w-full h-full pl-2.5 text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-transparent outline-none"
              />
            </div>
          </div>
        </header>

        {/* Centered Category Filter Pills */}
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-2 mb-8 sm:mb-10">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`h-8 px-3.5 rounded-[8px] text-[13px] font-medium border transition-colors cursor-pointer ${
              activeCategory === "all"
                ? "bg-[#047857] text-white border-[#047857]"
                : "bg-white text-[#4b5565] border-[#111827]/[0.08] hover:text-[#111827]"
            }`}
          >
            All topics
          </button>
          {faqsData.map((sec) => {
            const Icon = sec.icon;
            const isActive = activeCategory === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveCategory(sec.id)}
                className={`h-8 px-3.5 rounded-[8px] text-[13px] font-medium border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#047857] text-white border-[#047857]"
                    : "bg-white text-[#4b5565] border-[#111827]/[0.08] hover:text-[#111827]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                {sec.category}
              </button>
            );
          })}
        </div>

        {/* Centered FAQ Sections */}
        <div className="max-w-3xl mx-auto space-y-8">
          {filteredSections.length === 0 ? (
            <div className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-8 text-center">
              <p className="text-[14px] text-[#4b5565]">
                No matching questions found for &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveCategory("all");
                }}
                className="mt-3 text-[13px] font-medium text-[#047857] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredSections.map((section) => {
              const Icon = section.icon;
              return (
                <section key={section.id} className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-[8px] bg-white border border-[#111827]/[0.08] flex items-center justify-center text-[#047857]">
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <h2 className="text-[17px] sm:text-[19px] font-medium text-[#111827]">
                      {section.category}
                    </h2>
                  </div>

                  <div className="space-y-2.5">
                    {section.items.map((faq, faqIndex) => {
                      const index = `${section.id}-${faqIndex}`;
                      const isOpen = openIndex === index;

                      return (
                        <div
                          key={index}
                          className={`bg-white border rounded-[12px] overflow-hidden transition-colors duration-150 ${
                            isOpen
                              ? "border-[#047857]/40"
                              : "border-[#111827]/[0.08] hover:border-[#111827]/[0.16]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleFAQ(index)}
                            aria-expanded={isOpen}
                            className="w-full flex justify-between items-center gap-4 px-5 py-4 text-left cursor-pointer"
                          >
                            <span className="text-[14px] sm:text-[15px] font-medium text-[#111827]">
                              {faq.q}
                            </span>
                            <span className="w-7 h-7 rounded-[6px] bg-[#f5f7fa] border border-[#111827]/[0.08] inline-flex items-center justify-center text-[#047857] shrink-0">
                              {isOpen ? (
                                <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                              ) : (
                                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                              )}
                            </span>
                          </button>

                          {isOpen && (
                            <div className="px-5 pb-4 pt-0 text-[13px] sm:text-[14px] leading-6 text-[#4b5565] border-t border-[#111827]/[0.06] mt-0 pt-3">
                              {faq.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>

        {/* Centered Support CTA */}
        <section className="max-w-3xl mx-auto mt-10 bg-white border border-[#111827]/[0.08] rounded-[16px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[18px] sm:text-[20px] font-medium text-[#111827]">
              Still have questions?
            </h2>
            <p className="text-[14px] text-[#4b5565]">
              Our support team and certified pharmacists are available to help.
            </p>
          </div>
          <Link
            href="/contact"
            className="h-10 px-5 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[14px] font-medium inline-flex items-center justify-center gap-2 shrink-0 transition-colors duration-150"
          >
            Contact support
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </section>
      </div>
    </div>
  );
}
