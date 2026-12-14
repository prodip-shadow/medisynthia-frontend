import CartClient from "./Client";

export const metadata = {
  title: "Shopping Cart",
  description: "View and manage items in your MediSynthia shopping cart.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return <CartClient />;
}
