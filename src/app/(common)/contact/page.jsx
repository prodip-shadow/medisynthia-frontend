import ContactClient from "./Client";

export const metadata = {
  title: "Contact Us",
  description:
    "Contact MediSynthia support team for medicine inquiries, prescription assistance, and customer service in Bangladesh.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Us | MediSynthia",
    description:
      "Contact MediSynthia support team for assistance, inquiries, and customer service.",
    url: "/contact",
    type: "website",
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
