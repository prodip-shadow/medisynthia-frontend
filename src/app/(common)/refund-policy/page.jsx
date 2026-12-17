import Link from "next/link";
import {
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  CreditCard,
  PackageCheck,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
} from "lucide-react";

export const metadata = {
  title: "Refund & Return Policy",
  description:
    "Learn about MediSynthia's medicine return eligibility, non-returnable items, cancellation windows, and refund processing timelines.",
  alternates: {
    canonical: "/refund-policy",
  },
  openGraph: {
    title: "Refund & Return Policy | MediSynthia",
    description:
      "Learn about MediSynthia's medicine return eligibility, non-returnable items, cancellation windows, and refund processing timelines.",
    url: "/refund-policy",
    type: "website",
  },
};

const sections = [
  {
    id: "overview",
    title: "1. Overview",
    icon: RotateCcw,
    content: [
      "At MediSynthia, patient safety and medicine quality are our highest priorities. Because pharmaceuticals and healthcare products are subject to strict storage and safety regulations, returns and refunds are governed by the guidelines below.",
    ],
  },
  {
    id: "eligible-returns",
    title: "2. Eligible Return Cases",
    icon: CheckCircle2,
    list: [
      {
        label: "Wrong Item Delivered",
        text: "You received a different medicine, strength, or quantity than what was confirmed in your order.",
      },
      {
        label: "Damaged or Tampered Package",
        text: "The outer seal or primary packaging was visibly damaged, broken, or leaking at the time of delivery.",
      },
      {
        label: "Expired or Near-Expiry Product",
        text: "Any medicine delivered past its expiration date or with an unexpectedly short shelf life without prior disclosure.",
      },
      {
        label: "Missing Items",
        text: "Items billed in your invoice were missing from the delivered package.",
      },
    ],
  },
  {
    id: "non-returnable",
    title: "3. Non-Returnable Items",
    icon: XCircle,
    list: [
      {
        label: "Cold-Chain & Temperature-Sensitive Items",
        text: "Insulin, vaccines, biologics, and refrigerated products cannot be returned once delivered unless damaged or incorrect upon arrival.",
      },
      {
        label: "Opened or Partially Used Packs",
        text: "Medicines whose blister packs, bottles, or tamper-evident seals have been opened or partially consumed.",
      },
      {
        label: "Hygiene & Personal Care",
        text: "Baby care items, diagnostic strips, surgical consumables, and personal hygiene products once unsealed.",
      },
    ],
  },
  {
    id: "return-window",
    title: "4. Return Window & Conditions",
    icon: Clock,
    content: [
      "Return or replacement requests must be submitted within 48 hours of delivery. Products must be unused, in their original manufacturer packaging, with batch numbers and labels intact, accompanied by the original invoice.",
      "Our support team may request clear photos of the delivered item, batch number, and invoice to verify your claim quickly.",
    ],
  },
  {
    id: "order-cancellation",
    title: "5. Order Cancellation",
    icon: PackageCheck,
    content: [
      "You may cancel an order before it is dispatched from our pharmacy. Once an order is out for delivery, cancellation requests are handled as a return upon delivery refusal for eligible items.",
    ],
  },
  {
    id: "refund-process",
    title: "6. Refund Processing & Timelines",
    icon: CreditCard,
    list: [
      {
        label: "Online Payments (SSLCommerz / Cards / MFS)",
        text: "Approved refunds are credited back to your original payment method within 5 to 10 business days, depending on your bank or mobile financial service provider.",
      },
      {
        label: "Cash on Delivery (COD)",
        text: "Refunds for COD orders are issued via bKash, Nagad, or bank transfer within 3 to 5 business days after return verification, or as store credit upon request.",
      },
    ],
  },
];

export default function RefundPolicyPage() {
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
          <span className="text-[#111827] font-medium">Refund &amp; Return Policy</span>
        </nav>

        <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] shadow-[0_1px_2px_rgba(17,24,39,0.04)] p-6 sm:p-8 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ecfdf5] border border-[#047857]/20 text-[#047857] text-[12px] font-medium">
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
              MediSynthia Customer Care
            </div>
            <h1 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#111827] leading-tight">
              Refund &amp; Return Policy
            </h1>
            <p className="text-[14px] sm:text-[15px] text-[#4b5565] leading-relaxed">
              Clear and fair guidelines for medicine returns, replacements, order cancellations, and refund timelines.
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
                7. Request a Return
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
                7. Request a Return
              </h2>
              <p className="text-[14px] text-[#4b5565] mb-4">
                To initiate a return or refund request, please reach out with your Order ID within 48 hours of delivery:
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
