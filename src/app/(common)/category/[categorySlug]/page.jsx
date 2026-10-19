import CategoryDetailsClient from "./Client";

export async function generateMetadata({ params }) {
  const { categorySlug } = await params;
  const decodedCategory = decodeURIComponent(categorySlug || "").replace(/-/g, " ");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const title = `${decodedCategory} - Buy Medicines & Medical Supplies Online | MediSynthia`;
  const description = `Shop genuine ${decodedCategory} products online at MediSynthia Bangladesh. Fast doorstep delivery, verified pharmacists, and secure checkout.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${siteUrl}/category/${categorySlug}`,
      siteName: "MediSynthia",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CategoryPage({ params }) {
  const { categorySlug } = await params;
  return <CategoryDetailsClient categorySlug={categorySlug} />;
}
