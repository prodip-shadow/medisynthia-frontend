import FaqsClient from "./Client";

export const metadata = {
  title: "Frequently Asked Questions",
  description:
    "Frequently asked questions about orders, authentic medicines, prescription uploads, delivery, and pharmacy support at MediSynthia.",
  alternates: {
    canonical: "/faqs",
  },
  openGraph: {
    title: "Frequently Asked Questions | MediSynthia",
    description:
      "Frequently asked questions about orders, medicines, delivery, and medical support at MediSynthia.",
    url: "/faqs",
    type: "website",
  },
};

export default function FaqsPage() {
  return <FaqsClient />;
}
