import axiosClient from "@/api/axiosClient";

const COOKIE_NAME = "user_interests";
const STORAGE_KEY = "medisynthia_user_interests";
const MAX_ITEMS = 18;
const COOKIE_DAYS = 30;
const VIEW_COOLDOWN_MS = 3000;
const recentViewTimestamps = new Map();

const EMPTY_INTERESTS = () => ({
  searchHistory: [],
  generics: [],
  categoryIds: [],
  subCategoryIds: [],
  viewedProductIds: [],
  cartProductIds: [],
  viewCounts: {},
});

const dedupe = (arr = [], limit = MAX_ITEMS, caseInsensitive = false) => {
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = caseInsensitive ? trimmed.toLowerCase() : trimmed;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed);
    if (out.length >= limit) break;
  }
  return out;
};

const normalizeViewCounts = (rawCounts = {}, viewedProductIds = [], limit = 18) => {
  const out = {};
  if (!rawCounts || typeof rawCounts !== "object" || Array.isArray(rawCounts)) {
    return out;
  }

  const orderedKeys = [
    ...(Array.isArray(viewedProductIds) ? viewedProductIds : []),
    ...Object.keys(rawCounts),
  ];

  for (const key of orderedKeys) {
    if (typeof key !== "string") continue;
    const trimmed = key.trim();
    if (!trimmed || Object.prototype.hasOwnProperty.call(out, trimmed)) continue;
    const num = Math.floor(Number(rawCounts[trimmed]));
    if (!Number.isFinite(num) || num < 1) continue;
    out[trimmed] = Math.min(99, num);
    if (Object.keys(out).length >= limit) break;
  }

  return out;
};

const normalizeInterests = (raw = {}) => {
  const viewedProductIds = dedupe(raw.viewedProductIds || [], 18, false);
  return {
    searchHistory: dedupe(raw.searchHistory || [], MAX_ITEMS, true),
    generics: dedupe(raw.generics || [], MAX_ITEMS, true),
    categoryIds: dedupe(raw.categoryIds || [], MAX_ITEMS, false),
    subCategoryIds: dedupe(raw.subCategoryIds || [], MAX_ITEMS, false),
    viewedProductIds,
    cartProductIds: dedupe(raw.cartProductIds || [], 18, false),
    viewCounts: normalizeViewCounts(raw.viewCounts || {}, viewedProductIds, 18),
  };
};

/**
 * Read and parse user_interests from localStorage / cookie on client
 */
export function getTrackedInterests() {
  if (typeof window === "undefined") {
    return EMPTY_INTERESTS();
  }

  try {
    const lsRaw = window.localStorage?.getItem(STORAGE_KEY);
    if (lsRaw) {
      return normalizeInterests(JSON.parse(lsRaw));
    }
  } catch {}

  try {
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${COOKIE_NAME}=`));

    if (!match) {
      return EMPTY_INTERESTS();
    }

    const value = decodeURIComponent(match.split("=").slice(1).join("="));
    return normalizeInterests(JSON.parse(value));
  } catch {
    return EMPTY_INTERESTS();
  }
}

/**
 * Write updated interests back to localStorage and document.cookie
 */
function saveInterestsToCache(interests) {
  if (typeof window === "undefined") return;
  const normalized = normalizeInterests(interests);

  try {
    window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {}

  try {
    const serialized = encodeURIComponent(JSON.stringify(normalized));
    const maxAge = COOKIE_DAYS * 24 * 60 * 60;
    document.cookie = `${COOKIE_NAME}=${serialized}; max-age=${maxAge}; path=/; SameSite=Lax`;
  } catch (err) {
    console.warn("Failed to save user_interests cookie:", err);
  }
}

/**
 * Build query params from current browser cache for /recommendation/products
 */
export function buildInterestQueryParams() {
  const interests = getTrackedInterests();
  const params = new URLSearchParams();
  if (interests.searchHistory.length > 0) params.set("searches", interests.searchHistory.join(","));
  if (interests.generics.length > 0) params.set("generics", interests.generics.join(","));
  if (interests.categoryIds.length > 0) params.set("categories", interests.categoryIds.join(","));
  if (interests.subCategoryIds.length > 0) params.set("subCategories", interests.subCategoryIds.join(","));
  if (interests.viewedProductIds.length > 0) params.set("viewed", interests.viewedProductIds.join(","));
  if (interests.cartProductIds.length > 0) params.set("cart", interests.cartProductIds.join(","));
  const viewCountEntries = Object.entries(interests.viewCounts || {});
  if (viewCountEntries.length > 0) {
    params.set(
      "viewCounts",
      viewCountEntries.map(([id, count]) => `${id}:${count}`).join(",")
    );
  }
  return params.toString();
}

/**
 * Sync browser cache interests with logged-in user's MongoDB account
 */
export async function syncInterestsWithBackend() {
  if (typeof window === "undefined") return null;
  const userEmail = window.localStorage?.getItem("userEmail");
  if (!userEmail) return null;

  try {
    const local = getTrackedInterests();
    const res = await axiosClient.post("/recommendation/sync", local);
    if (res.data?.success && res.data.userInterests) {
      saveInterestsToCache(res.data.userInterests);
      return res.data.userInterests;
    }
  } catch {}
  return null;
}

/**
 * Track search keyword into browser cache and backend (cookie + logged-in DB)
 */
export async function trackSearch(keyword) {
  if (!keyword || typeof keyword !== "string" || !keyword.trim()) return;
  const cleanKeyword = keyword.trim();

  const current = getTrackedInterests();
  saveInterestsToCache({
    ...current,
    searchHistory: [cleanKeyword, ...current.searchHistory],
  });

  try {
    await axiosClient.post("/recommendation/track-interest", {
      searchKeyword: cleanKeyword,
      actionType: "search",
    });
  } catch {}
}

/**
 * Track category and subcategory views
 */
export async function trackCategoryView({ categoryId, subCategoryId }) {
  if (!categoryId && !subCategoryId) return;

  const current = getTrackedInterests();
  saveInterestsToCache({
    ...current,
    categoryIds: categoryId ? [String(categoryId), ...current.categoryIds] : current.categoryIds,
    subCategoryIds: subCategoryId ? [String(subCategoryId), ...current.subCategoryIds] : current.subCategoryIds,
  });

  try {
    await axiosClient.post("/recommendation/track-interest", {
      categoryId: categoryId || undefined,
      subCategoryId: subCategoryId || undefined,
    });
  } catch {}
}

/**
 * Track product detail page view (product, generic, category, subcategory)
 */
export async function trackProductView({ productId, genericName, categoryId, subCategoryId }) {
  if (!productId && !genericName && !categoryId && !subCategoryId) return;

  const pid = productId ? String(productId).trim() : "";
  if (pid) {
    const now = Date.now();
    const lastTracked = recentViewTimestamps.get(pid) || 0;
    if (now - lastTracked < VIEW_COOLDOWN_MS) {
      return;
    }
    recentViewTimestamps.set(pid, now);
  }

  const current = getTrackedInterests();
  const nextViewCounts = { ...(current.viewCounts || {}) };
  let nextCount;

  if (pid) {
    const prevCount = nextViewCounts[pid] || (current.viewedProductIds.includes(pid) ? 1 : 0);
    nextCount = Math.min(99, prevCount + 1);
    nextViewCounts[pid] = nextCount;
  }

  saveInterestsToCache({
    ...current,
    viewedProductIds: pid ? [pid, ...current.viewedProductIds] : current.viewedProductIds,
    generics: genericName ? [String(genericName), ...current.generics] : current.generics,
    categoryIds: categoryId ? [String(categoryId), ...current.categoryIds] : current.categoryIds,
    subCategoryIds: subCategoryId ? [String(subCategoryId), ...current.subCategoryIds] : current.subCategoryIds,
    viewCounts: nextViewCounts,
  });

  try {
    await axiosClient.post("/recommendation/track-interest", {
      productId: pid || undefined,
      genericName: genericName || undefined,
      categoryId: categoryId || undefined,
      subCategoryId: subCategoryId || undefined,
      actionType: "view",
      viewCount: nextCount,
    });
  } catch {}
}

/**
 * Track add-to-cart action
 */
export async function trackCartProduct({ productId, genericName, categoryId, subCategoryId }) {
  if (!productId) return;

  const current = getTrackedInterests();
  saveInterestsToCache({
    ...current,
    cartProductIds: [String(productId), ...current.cartProductIds],
    generics: genericName ? [String(genericName), ...current.generics] : current.generics,
    categoryIds: categoryId ? [String(categoryId), ...current.categoryIds] : current.categoryIds,
    subCategoryIds: subCategoryId ? [String(subCategoryId), ...current.subCategoryIds] : current.subCategoryIds,
  });

  try {
    await axiosClient.post("/recommendation/track-interest", {
      productId,
      genericName: genericName || undefined,
      categoryId: categoryId || undefined,
      subCategoryId: subCategoryId || undefined,
      actionType: "cart",
    });
  } catch {}
}
