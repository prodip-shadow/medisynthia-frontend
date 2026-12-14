import { Suspense } from "react";
import ConfirmationClient from "./Client";

export const metadata = {
  title: "Order Confirmed",
  description: "Your MediSynthia order has been placed successfully.",
  robots: { index: false, follow: false },
};

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f7fa]" />}>
      <ConfirmationClient />
    </Suspense>
  );
}
