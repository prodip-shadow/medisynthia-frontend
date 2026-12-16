import SetupDeliveryClient from "./Client";

export const metadata = {
  title: "Complete Delivery Address",
  description: "Set up your delivery address for fast medicine checkout on MediSynthia.",
  robots: { index: false, follow: false },
};

export default function SetupDeliveryPage() {
  return <SetupDeliveryClient />;
}
