/**
 * Canonical URL helpers for MediSynthia frontend.
 * Ensures product, category, and site URLs stay 100% consistent across
 * links, metadata canonicals, OpenGraph, JSON-LD, and sitemap.
 */

export function getSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function getBackendUrl() {
  const raw = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
  return raw.replace(/\/+$/, "");
}

export function getProductIdentifier(product) {
  if (!product) return "";
  const slug = typeof product.slug === "string" ? product.slug.trim() : "";
  if (slug) return slug;
  return product._id ? String(product._id) : "";
}

export function getProductPath(product) {
  const identifier = getProductIdentifier(product);
  if (!identifier) return "/products";
  return `/product/${encodeURIComponent(identifier)}`;
}

export function getCategorySegment(category) {
  if (!category) return "";
  if (typeof category === "string") return category.trim();
  const slug = typeof category.slug === "string" ? category.slug.trim() : "";
  if (slug) return slug;
  const name = typeof category.name === "string" ? category.name.trim() : "";
  if (name) return name;
  return category._id ? String(category._id) : "";
}

export function getCategoryPath(category, subcategory) {
  const catSeg = getCategorySegment(category);
  if (!catSeg) return "/products";
  const subSeg = getCategorySegment(subcategory);
  if (subSeg) {
    return `/category/${encodeURIComponent(catSeg)}/${encodeURIComponent(subSeg)}`;
  }
  return `/category/${encodeURIComponent(catSeg)}`;
}
