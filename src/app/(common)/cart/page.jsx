import CartClient from "./Client";

export const metadata = {
  title: "Cart - MediSynthia",
  description: "View and manage items in your MediSynthia shopping cart.",
};

export default function CartPage() {
  return <CartClient />;
}
