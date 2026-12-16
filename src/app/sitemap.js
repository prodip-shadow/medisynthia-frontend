import {
  getBackendUrl,
  getCategoryPath,
  getProductPath,
  getSiteUrl,
} from "@/utils/seoUrls";

export default async function sitemap() {
  const baseUrl = getSiteUrl();
  const backendUrl = getBackendUrl();
  const now = new Date().toISOString();

  const staticRoutes = [
    { route: "", changeFrequency: "daily", priority: 1.0 },
    { route: "/products", changeFrequency: "daily", priority: 0.9 },
    { route: "/categories", changeFrequency: "weekly", priority: 0.8 },
    { route: "/aboutUs", changeFrequency: "monthly", priority: 0.7 },
    { route: "/contact", changeFrequency: "monthly", priority: 0.7 },
    { route: "/faqs", changeFrequency: "monthly", priority: 0.7 },
    { route: "/privacy-policy", changeFrequency: "yearly", priority: 0.5 },
    { route: "/retailer-register", changeFrequency: "monthly", priority: 0.6 },
  ].map(({ route, changeFrequency, priority }) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));

  // Dynamically fetch categories for sitemap
  let categoryRoutes = [];
  try {
    const catRes = await fetch(`${backendUrl}/category`, {
      next: { revalidate: 3600 },
    });
    if (catRes.ok) {
      const catData = await catRes.json();
      const categories = catData.categories || catData.data || [];
      categoryRoutes = categories
        .filter((cat) => cat && (cat.slug || cat.name || cat._id))
        .map((cat) => ({
          url: `${baseUrl}${getCategoryPath(cat)}`,
          lastModified: cat.updatedAt || now,
          changeFrequency: "weekly",
          priority: 0.8,
        }));
    }
  } catch {
    // If backend unreachable during build time, fallback silently
  }

  // Dynamically fetch products for sitemap using canonical /product/{slug || _id}
  let productRoutes = [];
  try {
    const res = await fetch(`${backendUrl}/product/getall?page=1&limit=1000`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      const products =
        data.products || data.data || (Array.isArray(data) ? data : []);
      productRoutes = products
        .filter((prod) => prod && (prod.slug || prod._id))
        .map((prod) => ({
          url: `${baseUrl}${getProductPath(prod)}`,
          lastModified: prod.updatedAt || now,
          changeFrequency: "weekly",
          priority: 0.8,
        }));
    }
  } catch {
    // If backend unreachable during build time, fallback silently
  }

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
