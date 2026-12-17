"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  HeartPulse,
  Stethoscope,
  Truck,
  ShieldCheck,
  Award,
  BadgeCheck,
  ArrowRight,
} from "lucide-react";

function getInitials(name) {
  return name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function TeamAvatar({ name, img }) {
  const [imgError, setImgError] = useState(false);

  if (!img || imgError) {
    return (
      <div className="relative aspect-[4/3] bg-[#ecfdf5] border-b border-[#111827]/[0.06] flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-[#065f46] text-white flex items-center justify-center text-[20px] font-medium tracking-wide select-none">
          {getInitials(name)}
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] bg-[#eceff4] border-b border-[#111827]/[0.06]">
      <Image
        src={img}
        alt={name}
        fill
        quality={85}
        sizes="(max-width: 1024px) 50vw, 25vw"
        className="object-cover block"
        onError={() => setImgError(true)}
      />
    </div>
  );
}

export default function AboutUsClient() {
  const teamMembers = [
    { name: "Dr. Ahsunul Ahmed", role: "Chief pharmacist" },
    { name: "Sara Khan", role: "Operations manager" },
    { name: "Rafiq Islam", role: "Logistics head" },
    { name: "Nadia Rahman", role: "Customer support lead" },
  ];

  const features = [
    {
      icon: HeartPulse,
      title: "Quality medicines",
      desc: "Authentic medicines delivered safely to your doorstep.",
    },
    {
      icon: Stethoscope,
      title: "Expert guidance",
      desc: "Certified pharmacists available for online consultation.",
    },
    {
      icon: Truck,
      title: "Fast delivery",
      desc: "Reliable delivery across Bangladesh with tracking support.",
    },
    {
      icon: ShieldCheck,
      title: "Secure payments",
      desc: "Encrypted, safe, and multiple payment options.",
    },
  ];

  // TODO: replace with verified business metrics
  const statistics = [
    { label: "Medicines delivered", value: "12,000+" },
    { label: "Happy customers", value: "8,000+" },
    { label: "Certified pharmacists", value: "25+" },
    { label: "Cities covered", value: "50+" },
  ];

  const testimonials = [
    {
      name: "Farhana Akter",
      feedback: "MediSynthia is super reliable. Fast delivery and genuine medicines.",
    },
    {
      name: "Rashed Khan",
      feedback: "Great customer service and excellent guidance from pharmacists.",
    },
    {
      name: "Sabbir Ahmed",
      feedback: "User-friendly platform, and I trust the quality completely.",
    },
  ];

  // TODO: replace with verified business metrics
  const awards = [
    { title: "Best Online Pharmacy 2025", icon: Award },
    { title: "Certified Safe Delivery", icon: BadgeCheck },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-6 space-y-12 sm:space-y-16">
        {/* Hero */}
        <section className="bg-[#065f46] text-white rounded-[16px] p-8 sm:p-12 lg:p-16">
          <div className="max-w-2xl space-y-4">
            <h1 className="text-[28px] sm:text-[40px] leading-[1.1] tracking-[-0.02em] font-medium">
              About MediSynthia
            </h1>
            <p className="text-[15px] sm:text-[17px] leading-6 text-white/85">
              Your trusted online pharmacy in Bangladesh. Authentic medicines, certified pharmacist guidance, and reliable delivery at your fingertips.
            </p>
            <div className="pt-2">
              <Link
                href="/products"
                className="h-10 px-5 bg-white hover:bg-[#f5f7fa] text-[#111827] text-[14px] font-medium rounded-[8px] inline-flex items-center gap-2 transition-colors duration-150"
              >
                Explore catalog
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section aria-label="Key figures">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {statistics.map((stat, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-5 sm:p-6"
              >
                <p className="font-mono text-[26px] sm:text-[32px] leading-none font-medium text-[#047857] tabular-nums">
                  {stat.value}
                </p>
                <p className="text-[13px] sm:text-[14px] text-[#4b5565] mt-2">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Why Choose MediSynthia */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-[22px] sm:text-[26px] leading-7 tracking-[-0.015em] font-medium text-[#111827]">
              Why choose MediSynthia
            </h2>
            <p className="text-[14px] text-[#4b5565]">
              Clinical standards across sourcing, verification, and delivery
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-5 space-y-3"
                >
                  <div className="w-10 h-10 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-center text-[#047857]">
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-[16px] font-medium text-[#111827]">
                    {feature.title}
                  </h3>
                  <p className="text-[13px] sm:text-[14px] leading-5 text-[#4b5565]">
                    {feature.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-6 sm:p-8 space-y-2">
            <h2 className="text-[18px] font-medium text-[#111827]">Our mission</h2>
            <p className="text-[14px] leading-6 text-[#4b5565]">
              Make healthcare accessible, safe, and convenient for everyone with verified medicines and expert pharmacist guidance.
            </p>
          </div>
          <div className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-6 sm:p-8 space-y-2">
            <h2 className="text-[18px] font-medium text-[#111827]">Our vision</h2>
            <p className="text-[14px] leading-6 text-[#4b5565]">
              To be the most reliable online pharmacy in Bangladesh, empowering people to live healthier lives.
            </p>
          </div>
        </section>

        {/* Team */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-[22px] sm:text-[26px] leading-7 tracking-[-0.015em] font-medium text-[#111827]">
              Leadership and pharmacy team
            </h2>
            <p className="text-[14px] text-[#4b5565]">
              Dedicated pharmacists and operations specialists
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {teamMembers.map((member, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#111827]/[0.08] rounded-[14px] overflow-hidden"
              >
                <TeamAvatar name={member.name} img={member.img} />
                <div className="p-4">
                  <h3 className="text-[15px] font-medium text-[#111827]">
                    {member.name}
                  </h3>
                  <p className="text-[13px] text-[#6b7487] mt-0.5 capitalize">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Awards & Testimonials */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-[20px] font-medium text-[#111827]">
              Recognition
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {awards.map((award, idx) => {
                const Icon = award.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-5 flex items-center gap-4"
                  >
                    <div className="w-10 h-10 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-center text-[#047857] shrink-0">
                      <Icon className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-[15px] font-medium text-[#111827]">
                      {award.title}
                    </h3>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-[20px] font-medium text-[#111827]">
              Customer feedback
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {testimonials.map((t, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-5 flex flex-col justify-between gap-4"
                >
                  <p className="text-[13px] sm:text-[14px] leading-5 text-[#4b5565]">
                    {t.feedback}
                  </p>
                  <p className="text-[13px] font-medium text-[#047857]">
                    {t.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-white border border-[#111827]/[0.08] rounded-[16px] p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[20px] sm:text-[24px] font-medium text-[#111827]">
              Ready to order from MediSynthia?
            </h2>
            <p className="text-[14px] text-[#4b5565]">
              Browse verified medicines and healthcare products with doorstep delivery.
            </p>
          </div>
          <Link
            href="/products"
            className="h-10 px-5 bg-[#047857] hover:bg-[#065f46] text-white text-[14px] font-medium rounded-[8px] inline-flex items-center justify-center gap-2 shrink-0 transition-colors duration-150"
          >
            Shop now
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </section>
      </div>
    </div>
  );
}
