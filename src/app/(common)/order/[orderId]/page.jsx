import OrderDetailsClient from "./Client";

export async function generateMetadata({ params }) {
  const { orderId } = await params;
  return {
    title: `Order ${orderId} - MediSynthia`,
    description: `View details for order ${orderId} on MediSynthia`,
  };
}

export default async function OrderDetailsPage({ params }) {
  const { orderId } = await params;
  return <OrderDetailsClient orderId={orderId} />;
}
