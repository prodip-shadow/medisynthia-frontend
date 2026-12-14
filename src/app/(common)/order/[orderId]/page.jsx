import OrderDetailsClient from "./Client";

export async function generateMetadata({ params }) {
  const { orderId } = await params;
  return {
    title: `Order ${orderId}`,
    description: `View details for order ${orderId} on MediSynthia.`,
    robots: { index: false, follow: false },
  };
}

export default async function OrderDetailsPage({ params }) {
  const { orderId } = await params;
  return <OrderDetailsClient orderId={orderId} />;
}
