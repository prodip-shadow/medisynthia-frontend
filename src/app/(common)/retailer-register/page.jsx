import RetailerRegisterClient from "./Client";

export const metadata = {
  title: "Register as Pharmacy Partner & Retailer",
  description:
    "Register your licensed pharmacy on MediSynthia to access wholesale medicine requisitions and sell authentic medicines.",
  alternates: {
    canonical: "/retailer-register",
  },
  openGraph: {
    title: "Register as Pharmacy Partner & Retailer | MediSynthia",
    description:
      "Register your licensed pharmacy on MediSynthia to access wholesale medicine requisitions and sell authentic medicines.",
    url: "/retailer-register",
    type: "website",
  },
};

export default function RetailerRegisterPage() {
  return <RetailerRegisterClient />;
}
