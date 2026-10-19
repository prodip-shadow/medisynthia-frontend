import CategoryDetailsClient from "../Client";

export async function generateMetadata({ params }) {
  const { categorySlug, subcategorySlug } = await params;
  const decodedCat = decodeURIComponent(categorySlug || "").replace(/-/g, " ");
  const decodedSub = decodeURIComponent(subcategorySlug || "").replace(/-/g, " ");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const title = `${decodedSub} (${decodedCat}) - Buy Online at MediSynthia Bangladesh`;
  const description = `Shop verified ${decodedSub} products under ${decodedCat} at MediSynthia. Fast doorstep delivery, 100% genuine products and best prices.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${siteUrl}/category/${categorySlug}/${subcategorySlug}`,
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

export default async function SubcategoryPage({ params }) {
  const { categorySlug, subcategorySlug } = await params;
  return (
    <CategoryDetailsClient
      categorySlug={categorySlug}
      subcategorySlug={subcategorySlug}
    />
  );
}
