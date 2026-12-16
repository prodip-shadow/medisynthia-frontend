import { Suspense } from "react";
import RetailerDashboardClient from "./Client";

export const metadata = {
  title: "Retailer & Pharmacy Dashboard",
  description:
    "Manage pharmacy medicine requisitions, B2B wholesale exchange, store products and challans on MediSynthia.",
  robots: { index: false, follow: false },
};

export default function RetailerDashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <RetailerDashboardClient />
    </Suspense>
  );
}
