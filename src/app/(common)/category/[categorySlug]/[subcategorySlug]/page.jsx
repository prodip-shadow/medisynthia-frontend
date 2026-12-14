import CategoryDetailsClient from "../Client";
import {
  getBackendUrl,
  getCategoryPath,
  getSiteUrl,
} from "@/utils/seoUrls";

async function resolveCategoryAndSub(categorySlug, subcategorySlug) {
  const backendUrl = getBackendUrl();
  try {
    const catRes = await fetch(`${backendUrl}/category`, {
      next: { revalidate: 300 },
    });
    if (!catRes.ok) return { category: null, subcategory: null };
    const catData = await catRes.json();
    const list = catData.categories || catData.data || [];
    const rawCat = decodeURIComponent(categorySlug || "").toLowerCase().trim();
    const decodedCat = rawCat.replace(/-/g, " ");
    const category =
      list.find(
        (c) =>
          (c.slug && c.slug.toLowerCase().trim() === rawCat) ||
          String(c._id) === String(categorySlug) ||
          c.name?.toLowerCase().trim() === rawCat ||
          c.name?.toLowerCase().trim() === decodedCat
      ) || null;

    if (!category?._id) return { category: null, subcategory: null };

    const subRes = await fetch(
      `${backendUrl}/subcategory/by-category/${category._id}`,
      { next: { revalidate: 300 } }
    );
    if (!subRes.ok) return { category, subcategory: null };
    const subData = await subRes.json();
    const subs = subData.subCategories || subData.subcategories || [];
    const rawSub = decodeURIComponent(subcategorySlug || "").toLowerCase().trim();
    const decodedSub = rawSub.replace(/-/g, " ");
    const subcategory =
      subs.find(
        (s) =>
          (s.slug && s.slug.toLowerCase().trim() === rawSub) ||
          String(s._id) === String(subcategorySlug) ||
          s.name?.toLowerCase().trim() === rawSub ||
          s.name?.toLowerCase().trim() === decodedSub
      ) || null;

    return { category, subcategory };
  } catch {
    return { category: null, subcategory: null };
  }
}

export async function generateMetadata({ params }) {
  const { categorySlug, subcategorySlug } = await params;
  const siteUrl = getSiteUrl();
  const { category, subcategory } = await resolveCategoryAndSub(
    categorySlug,
    subcategorySlug
  );

  const decodedCat =
    category?.name || decodeURIComponent(categorySlug || "").replace(/-/g, " ");
  const decodedSub =
    subcategory?.name ||
    decodeURIComponent(subcategorySlug || "").replace(/-/g, " ");

  const canonicalPath =
    category && subcategory
      ? getCategoryPath(category, subcategory)
      : `/category/${encodeURIComponent(categorySlug || "")}/${encodeURIComponent(
          subcategorySlug || ""
        )}`;
  const canonicalUrl = `${siteUrl}${canonicalPath}`;

  const title = `${decodedSub} (${decodedCat}) - Buy Online in Bangladesh`;
  const ogTitle = `${title} | MediSynthia`;
  const description =
    subcategory?.description?.trim() ||
    `Shop verified ${decodedSub} products under ${decodedCat} at MediSynthia. Fast doorstep delivery, 100% genuine products and best prices.`;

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

export default async function SubcategoryPage({ params }) {
  const { categorySlug, subcategorySlug } = await params;
  return (
    <CategoryDetailsClient
      categorySlug={categorySlug}
      subcategorySlug={subcategorySlug}
    />
  );
}
