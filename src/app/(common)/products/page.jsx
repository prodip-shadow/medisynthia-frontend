import { Suspense } from "react";
import ProductsClient from "./Client";

export const metadata = {
  title: "All Medicines & Healthcare Products",
  description:
    "Browse our complete collection of 100% genuine prescription medicines, OTC drugs, and healthcare products with fast doorstep delivery across Bangladesh.",
  alternates: {
    canonical: "/products",
  },
  openGraph: {
    title: "All Medicines & Healthcare Products | MediSynthia",
    description:
      "Browse our complete collection of genuine medicines and healthcare products at MediSynthia.",
    url: "/products",
    type: "website",
  },
};

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-20">
        <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <ProductsClient />
    </Suspense>
  );
}
