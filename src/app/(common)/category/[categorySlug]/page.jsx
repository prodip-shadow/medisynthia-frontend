import CategoryDetailsClient from "./Client";
import {
  getBackendUrl,
  getCategoryPath,
  getSiteUrl,
} from "@/utils/seoUrls";

async function resolveCategory(categorySlug) {
  const backendUrl = getBackendUrl();
  try {
    const res = await fetch(`${backendUrl}/category`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const list = data.categories || data.data || [];
    const raw = decodeURIComponent(categorySlug || "").toLowerCase().trim();
    const decoded = raw.replace(/-/g, " ");
    return (
      list.find(
        (c) =>
          (c.slug && c.slug.toLowerCase().trim() === raw) ||
          String(c._id) === String(categorySlug) ||
          c.name?.toLowerCase().trim() === raw ||
          c.name?.toLowerCase().trim() === decoded
      ) || null
    );
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { categorySlug } = await params;
  const siteUrl = getSiteUrl();
  const category = await resolveCategory(categorySlug);

  const displayName =
    category?.name || decodeURIComponent(categorySlug || "").replace(/-/g, " ");
  const canonicalPath = category
    ? getCategoryPath(category)
    : `/category/${encodeURIComponent(categorySlug || "")}`;
  const canonicalUrl = `${siteUrl}${canonicalPath}`;

  const title = `${displayName} - Buy Medicines & Medical Supplies Online`;
  const ogTitle = `${title} | MediSynthia`;
  const description =
    category?.description?.trim() ||
    `Shop genuine ${displayName} products online at MediSynthia Bangladesh. Fast doorstep delivery, verified pharmacists, and secure checkout.`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: ogTitle,
      description,
      url: canonicalUrl,
      siteName: "MediSynthia",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
    },
  };
}

export default async function CategoryPage({ params }) {
  const { categorySlug } = await params;
  return <CategoryDetailsClient categorySlug={categorySlug} />;
}
