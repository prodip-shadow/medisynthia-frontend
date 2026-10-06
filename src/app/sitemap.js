export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/products",
    "/aboutUs",
    "/contact",
    "/faqs",
    "/login",
    "/register",
    "/forgot-password",
    "/resend-verification",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: route === "" || route === "/products" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : route === "/products" ? 0.9 : 0.7,
  }));

  // Attempt to fetch products dynamically for sitemap if backend is reachable
  let productRoutes = [];
  try {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
    const res = await fetch(`${backendUrl}/product/getall`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      const products = data.products || data.data || (Array.isArray(data) ? data : []);
      productRoutes = products.map((prod) => ({
        url: `${baseUrl}/product/${prod._id}`,
        lastModified: prod.updatedAt || new Date().toISOString(),
        changeFrequency: "weekly",
        priority: 0.8,
      }));
    }
  } catch (e) {
    // If backend unreachable during build time, fallback silently
  }

  return [...staticRoutes, ...productRoutes];
}
