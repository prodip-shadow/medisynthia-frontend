import CheckoutClient from "./Client";

export const metadata = {
  title: "Checkout",
  description: "Complete your order on MediSynthia.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
