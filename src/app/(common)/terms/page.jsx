import Link from "next/link";
import {
  FileText,
  ShieldCheck,
  UserCheck,
  ClipboardCheck,
  CreditCard,
  Truck,
  AlertTriangle,
  Scale,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
} from "lucide-react";

export const metadata = {
  title: "Terms & Conditions",
  description:
    "Read the Terms & Conditions governing your use of MediSynthia online pharmacy services, prescription uploads, orders, and deliveries.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms & Conditions | MediSynthia",
    description:
      "Read the Terms & Conditions governing your use of MediSynthia online pharmacy services, prescription uploads, orders, and deliveries.",
    url: "/terms",
    type: "website",
  },
};

const sections = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    icon: FileText,
    content: [
      'Welcome to MediSynthia ("we," "our," or "us"). By accessing or using our website, mobile services, or placing an order, you agree to be bound by these Terms & Conditions and all applicable laws and regulations of Bangladesh.',
      "If you do not agree with any part of these terms, please refrain from using our platform.",
    ],
  },
  {
    id: "eligibility-accounts",
    title: "2. Eligibility & User Accounts",
    icon: UserCheck,
    list: [
      {
        label: "Age & Capacity",
        text: "You must be at least 18 years old or using the platform under the supervision of a parent or legal guardian to place orders.",
      },
      {
        label: "Account Security",
        text: "You are responsible for maintaining the confidentiality of your account credentials and for all activities occurring under your account.",
      },
      {
        label: "Pharmacy & Retailer Partners",
        text: "Retailer and pharmacy partner accounts are subject to verification of valid Trade License, Drug License, and National ID (NID) documents.",
      },
    ],
  },
  {
    id: "prescriptions-dispensing",
    title: "3. Prescriptions & Medicine Dispensing",
    icon: ClipboardCheck,
    list: [
      {
        label: "Prescription Verification",
        text: "Schedule and prescription-only medicines require a valid, legible prescription issued by a registered medical practitioner (BMDC). Our pharmacists may contact you or your prescriber to verify authenticity.",
      },
      {
        label: "Right to Refuse",
        text: "MediSynthia reserves the right to cancel or hold any order containing restricted, expired, altered, or unverified prescriptions in accordance with Directorate General of Drug Administration (DGDA) guidelines.",
      },
      {
        label: "Medical Disclaimer",
        text: "Product descriptions and pharmacist chat guidance are for informational purposes only and do not substitute for professional medical diagnosis or treatment.",
      },
    ],
  },
  {
    id: "pricing-payments",
    title: "4. Pricing & Payments",
    icon: CreditCard,
    content: [
      "All medicine and healthcare product prices are listed in Bangladeshi Taka (BDT) and are subject to MRP regulations where applicable. We accept Cash on Delivery (COD) and secure online payments via SSLCommerz.",
      "In the event of a pricing or stock discrepancy, we will notify you prior to dispatch and offer the option to confirm at the corrected price or cancel for a full refund.",
    ],
  },
  {
    id: "delivery-fulfillment",
    title: "5. Delivery & Order Fulfillment",
    icon: Truck,
    content: [
      "Estimated delivery timelines depend on your location and product availability. Delivery OTP verification may be required upon handoff to ensure safe receipt of medicines.",
      "Please inspect your package upon delivery. Any tampering, missing items, or transit damage should be reported immediately to our support team.",
    ],
  },
  {
    id: "prohibited-use",
    title: "6. Prohibited Activities",
    icon: AlertTriangle,
    content: [
      "Users must not submit forged prescriptions, attempt unauthorized access to platform systems, resell regulated medicines without proper licensing, or misuse promotional offers.",
      "Violation of these rules may result in immediate account suspension and reporting to relevant regulatory authorities.",
    ],
  },
  {
    id: "limitation-of-liability",
    title: "7. Limitation of Liability",
    icon: ShieldCheck,
    content: [
      "MediSynthia sources medicines only from authorized distributors and manufacturers. To the maximum extent permitted by law, MediSynthia shall not be liable for indirect, incidental, or consequential damages arising from improper medication use, failure to follow dosage instructions, or events beyond our reasonable control.",
    ],
  },
  {
    id: "governing-law",
    title: "8. Governing Law & Changes",
    icon: Scale,
    content: [
      "These Terms & Conditions are governed by the laws of the People's Republic of Bangladesh. We may update these terms periodically, and continued use of MediSynthia after updates constitutes acceptance of the revised terms.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-4 sm:pt-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px] leading-5 text-[#6b7487] mb-4"
        >
          <Link href="/" className="hover:text-[#111827] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span className="text-[#111827] font-medium">Terms &amp; Conditions</span>
        </nav>

        <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] shadow-[0_1px_2px_rgba(17,24,39,0.04)] p-6 sm:p-8 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ecfdf5] border border-[#047857]/20 text-[#047857] text-[12px] font-medium">
              <FileText className="w-3.5 h-3.5" strokeWidth={1.75} />
              MediSynthia Service Agreement
            </div>
            <h1 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#111827] leading-tight">
              Terms &amp; Conditions
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#4b5565] leading-relaxed">
              Please read these terms carefully before ordering medicines, uploading prescriptions, or registering as a pharmacy partner on MediSynthia.
            </p>
          </div>
          <div className="shrink-0 flex flex-col sm:items-end gap-1 text-[12px] text-[#6b7487]">
            <span className="font-mono px-3 py-1.5 rounded-[8px] bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#111827]">
              Last updated: December 2026
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <aside className="lg:col-span-3 lg:sticky lg:top-24 bg-white rounded-[14px] border border-[#111827]/[0.08] shadow-[0_1px_2px_rgba(17,24,39,0.04)] p-4 sm:p-5 space-y-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[#6b7487]">
              Contents
            </h2>
            <nav className="flex flex-row lg:flex-col flex-wrap gap-1.5">
              {sections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="px-3 py-2 rounded-[8px] bg-[#f5f7fa] lg:bg-transparent hover:bg-[#ecfdf5] border border-[#111827]/[0.06] lg:border-transparent hover:border-[#047857]/20 text-[13px] font-medium text-[#4b5565] hover:text-[#047857] transition-colors"
                >
                  {sec.title}
                </a>
              ))}
              <a
                href="#contact-us"
                className="px-3 py-2 rounded-[8px] bg-[#f5f7fa] lg:bg-transparent hover:bg-[#ecfdf5] border border-[#111827]/[0.06] lg:border-transparent hover:border-[#047857]/20 text-[13px] font-medium text-[#4b5565] hover:text-[#047857] transition-colors"
              >
                9. Contact Us
              </a>
            </nav>
          </aside>

          <div className="lg:col-span-9 space-y-5">
            {sections.map((sec) => {
              const Icon = sec.icon;
              return (
                <section
                  key={sec.id}
                  id={sec.id}
                  className="scroll-mt-28 bg-white rounded-[14px] border border-[#111827]/[0.08] shadow-[0_1px_2px_rgba(17,24,39,0.04)] p-5 sm:p-6 space-y-3.5"
                >
                  <div className="flex items-center gap-2.5 pb-2 border-b border-[#111827]/[0.06]">
                    <div className="w-8 h-8 rounded-[8px] bg-[#ecfdf5] border border-[#047857]/20 flex items-center justify-center text-[#047857] shrink-0">
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <h2 className="text-[16px] sm:text-[18px] font-semibold text-[#111827]">
                      {sec.title}
                    </h2>
                  </div>

                  {sec.content?.map((para, idx) => (
                    <p
                      key={idx}
                      className="text-[14px] text-[#4b5565] leading-relaxed"
                    >
                      {para}
                    </p>
                  ))}

                  {sec.list && (
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      {sec.list.map((item, idx) => (
                        <li
                          key={idx}
                          className="p-3.5 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.06] text-[13.5px] text-[#4b5565] leading-relaxed"
                        >
                          <span className="font-semibold text-[#111827] block mb-0.5">
                            {item.label}
                          </span>
                          {item.text}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}

            <section
              id="contact-us"
              className="scroll-mt-28 bg-white rounded-[14px] border border-[#111827]/[0.08] shadow-[0_1px_2px_rgba(17,24,39,0.04)] p-5 sm:p-6"
            >
              <h2 className="text-[16px] sm:text-[18px] font-semibold text-[#111827] mb-1.5">
                9. Contact Us
              </h2>
              <p className="text-[14px] text-[#4b5565] mb-4">
                If you have questions regarding these Terms &amp; Conditions, please contact our team:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <a
                  href="mailto:support@medisynthia.com"
                  className="flex items-center gap-3 p-3.5 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] hover:border-[#047857]/40 transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#047857] shrink-0" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#6b7487]">Email</span>
                    <span className="text-[13px] font-medium text-[#111827] truncate block">
                      support@medisynthia.com
                    </span>
                  </div>
                </a>

                <a
                  href="tel:+8801714153444"
                  className="flex items-center gap-3 p-3.5 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] hover:border-[#047857]/40 transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#047857] shrink-0" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#6b7487]">Phone</span>
                    <span className="text-[13px] font-mono font-medium text-[#111827] block">
                      +880 1714-153444
                    </span>
                  </div>
                </a>

                <div className="flex items-center gap-3 p-3.5 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08]">
                  <MapPin className="w-4 h-4 text-[#047857] shrink-0" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#6b7487]">Address</span>
                    <span className="text-[13px] font-medium text-[#111827] block">
                      Jatrabari, Dhaka
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
