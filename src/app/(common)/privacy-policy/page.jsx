import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Database,
  UserCheck,
  Trash2,
  Share2,
  Cookie,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
} from "lucide-react";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Learn how MediSynthia collects, uses, protects, and manages your personal and health-related information.",
  alternates: {
    canonical: "/privacy-policy",
  },
  openGraph: {
    title: "Privacy Policy | MediSynthia",
    description:
      "Learn how MediSynthia collects, uses, protects, and manages your personal and health-related information.",
    url: "/privacy-policy",
    type: "website",
  },
};

const sections = [
  {
    id: "introduction",
    title: "1. Introduction",
    icon: ShieldCheck,
    content: [
      'Welcome to MediSynthia ("we," "our," or "us"). We are committed to protecting your privacy and ensuring that your personal, prescription, and order information is handled safely and responsibly.',
      "This Privacy Policy outlines how we collect, use, disclose, and safeguard your information when you visit our website, use our online pharmacy services, or communicate with our support team.",
    ],
  },
  {
    id: "information-we-collect",
    title: "2. Information We Collect",
    icon: Database,
    list: [
      {
        label: "Personal Information",
        text: "When you create an account, upload a prescription, or place an order, we may collect your name, email address, phone number, delivery address, and pharmacy/retailer verification details where applicable.",
      },
      {
        label: "Usage Data",
        text: "We collect information about how you access and interact with our platform, including IP address, browser type, pages visited, search queries, access times, and referring URLs.",
      },
      {
        label: "Device Information",
        text: "Technical details about the device you use to access MediSynthia, including device model, operating system, and browser configuration.",
      },
    ],
  },
  {
    id: "how-we-use",
    title: "3. How We Use Your Information",
    icon: UserCheck,
    list: [
      {
        label: "Provide and Maintain Services",
        text: "To process medicine orders, verify prescriptions, coordinate deliveries, and maintain reliable platform functionality.",
      },
      {
        label: "Personalization",
        text: "To remember your cart, recent searches, and medicine preferences so we can surface relevant healthcare products.",
      },
      {
        label: "Communication",
        text: "To send order confirmations, delivery OTPs, customer support responses, and important service updates.",
      },
      {
        label: "Analytics & Improvement",
        text: "To understand usage patterns, fix bugs, and improve the speed and accuracy of our catalog and search.",
      },
      {
        label: "Security & Compliance",
        text: "To prevent unauthorized access, fraud, and ensure compliance with healthcare and pharmacy regulations.",
      },
    ],
  },
  {
    id: "data-retention",
    title: "4. Data Retention Policy",
    icon: Lock,
    content: [
      "We retain your personal information only for as long as necessary to fulfill the purposes outlined in this Privacy Policy, deliver your orders, resolve disputes, and comply with applicable legal and regulatory obligations.",
      "When user data is no longer required, it is securely deleted or anonymized.",
    ],
  },
  {
    id: "data-deletion",
    title: "5. Data Deletion Rights & Request Process",
    icon: Trash2,
    content: [
      'You have the right to request the deletion of your account and associated personal data at any time. You can initiate a data deletion request by emailing us at support@medisynthia.com with the subject line "Data Deletion Request."',
      "Upon receiving and verifying your request, we will process and delete your personal data from our active databases within 30 days, except where retention is required by law.",
    ],
  },
  {
    id: "sharing-information",
    title: "6. Sharing Your Information",
    icon: Share2,
    content: [
      "We do not sell, trade, or rent your personal information to third parties. We only share data in limited circumstances:",
    ],
    list: [
      {
        label: "Service Providers",
        text: "With trusted delivery partners, payment gateways (such as SSLCommerz), and cloud infrastructure providers who assist in operating MediSynthia under strict confidentiality obligations.",
      },
      {
        label: "Legal Requirements",
        text: "When required by law, court order, or valid requests from public and regulatory authorities.",
      },
    ],
  },
  {
    id: "third-party-security",
    title: "7. Third-Party Services & Data Security",
    icon: Lock,
    content: [
      "Our website may contain links to third-party websites or payment portals that are not operated by us. We encourage you to review the privacy policies of any third-party sites you visit.",
      "We implement industry-standard security measures (including encrypted HTTPS transport, hashed credentials, and access controls) to protect your data. However, no method of electronic transmission or storage is 100% secure.",
    ],
  },
  {
    id: "tracking-technologies",
    title: "8. Tracking Technologies & Cookies",
    icon: Cookie,
    content: [
      "MediSynthia uses cookies and browser storage to keep you signed in, preserve your shopping cart, analyze site trends, and remember your medicine preferences for personalized recommendations.",
      "You can control or clear cookies at the browser level at any time; however, disabling cookies may limit certain features such as cart persistence or personalized recommendations.",
      "Third-party partners such as Google may use cookies to measure performance or display relevant ads. You can manage your Google ad personalization preferences at Google Ads Settings (https://www.google.com/settings/ads).",
    ],
  },
  {
    id: "policy-changes",
    title: "9. Changes to This Privacy Policy",
    icon: ShieldCheck,
    content: [
      "We may update this Privacy Policy periodically to reflect improvements to our services or changes in legal requirements. Any updates will be posted on this page with the revised effective date.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-4 sm:pt-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px] leading-5 text-[#6b7487] mb-4"
        >
          <Link href="/" className="hover:text-[#111827] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span className="text-[#111827] font-medium">Privacy Policy</span>
        </nav>

        {/* Hero Header Card */}
        <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] shadow-[0_1px_2px_rgba(17,24,39,0.04)] p-6 sm:p-8 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ecfdf5] border border-[#047857]/20 text-[#047857] text-[12px] font-medium">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              MediSynthia Trust &amp; Privacy
            </div>
            <h1 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#111827] leading-tight">
              Privacy Policy
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#4b5565] leading-relaxed">
              Your privacy and medical confidentiality matter to us. This policy explains how MediSynthia collects, uses, and protects your personal, prescription, and order information.
            </p>
          </div>
          <div className="shrink-0 flex flex-col sm:items-end gap-1 text-[12px] text-[#6b7487]">
            <span className="font-mono px-3 py-1.5 rounded-[8px] bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#111827]">
              Last updated: December 2026
            </span>
          </div>
        </div>

        {/* Main 2-Column Layout matching site width */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Sticky Table of Contents */}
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
                10. Contact Us
              </a>
            </nav>
          </aside>

          {/* Right Policy Sections */}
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

            {/* Contact Card using Footer Details */}
            <section
              id="contact-us"
              className="scroll-mt-28 bg-white rounded-[14px] border border-[#111827]/[0.08] shadow-[0_1px_2px_rgba(17,24,39,0.04)] p-5 sm:p-6"
            >
              <h2 className="text-[16px] sm:text-[18px] font-semibold text-[#111827] mb-1.5">
                10. Contact Us
              </h2>
              <p className="text-[14px] text-[#4b5565] mb-4">
                If you have any questions or concerns about this Privacy Policy or our data practices, please reach out to us:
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
