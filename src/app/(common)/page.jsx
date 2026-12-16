import { Suspense } from "react";
import HomeClient from "./Client";

export const metadata = {
  title: {
    absolute: "MediSynthia - Trusted Online Pharmacy in Bangladesh",
  },
  description:
    "MediSynthia is your trusted online pharmacy in Bangladesh delivering 100% authentic medicines, healthcare products, and wellness essentials right to your doorstep.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "MediSynthia - Trusted Online Pharmacy in Bangladesh",
    description:
      "Order 100% authentic medicines, upload prescriptions, and get fast doorstep delivery across Bangladesh with MediSynthia.",
    url: "/",
    type: "website",
  },
};

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fa]" />}>
      <HomeClient />
    </Suspense>
  );
}
