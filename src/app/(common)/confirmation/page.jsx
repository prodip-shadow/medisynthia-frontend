import ConfirmationClient from "./Client";

export const metadata = {
  title: "Order Confirmed - MediSynthia",
  description: "Your MediSynthia order has been placed successfully.",
};

export default function ConfirmationPage() {
  return <ConfirmationClient />;
}
