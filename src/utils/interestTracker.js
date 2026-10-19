import axiosClient from "@/api/axiosClient";

const COOKIE_NAME = "user_interests";
const MAX_ITEMS = 10;
const COOKIE_DAYS = 30;

/**
 * Read and parse user_interests cookie on client
 */
export function getTrackedInterests() {
  if (typeof document === "undefined") {
    return { searchHistory: [], categoryIds: [], subCategoryIds: [] };
  }

  try {
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${COOKIE_NAME}=`));

    if (!match) {
      return { searchHistory: [], categoryIds: [], subCategoryIds: [] };
    }

    const value = decodeURIComponent(match.split("=").slice(1).join("="));
    const parsed = JSON.parse(value);

    return {
      searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory : [],
      categoryIds: Array.isArray(parsed.categoryIds) ? parsed.categoryIds : [],
      subCategoryIds: Array.isArray(parsed.subCategoryIds) ? parsed.subCategoryIds : [],
    };
  } catch (err) {
    return { searchHistory: [], categoryIds: [], subCategoryIds: [] };
  }
}

/**
 * Write updated interests back to document.cookie
 */
function saveInterestsToCookie(interests) {
  if (typeof document === "undefined") return;

  try {
    const payload = {
      searchHistory: (interests.searchHistory || []).slice(0, MAX_ITEMS),
      categoryIds: (interests.categoryIds || []).slice(0, MAX_ITEMS),
      subCategoryIds: (interests.subCategoryIds || []).slice(0, MAX_ITEMS),
    };

    const serialized = encodeURIComponent(JSON.stringify(payload));
    const maxAge = COOKIE_DAYS * 24 * 60 * 60;
    document.cookie = `${COOKIE_NAME}=${serialized}; max-age=${maxAge}; path=/; SameSite=Lax`;
  } catch (err) {
    console.warn("Failed to save user_interests cookie:", err);
  }
}

/**
 * Track search keyword into cookie and backend recommendation engine
 */
export async function trackSearch(keyword) {
  if (!keyword || typeof keyword !== "string" || !keyword.trim()) return;
  const cleanKeyword = keyword.trim();

  // 1. Update client-side cookie immediately
  const current = getTrackedInterests();
  const updatedSearches = [
    cleanKeyword,
    ...current.searchHistory.filter((k) => k.toLowerCase() !== cleanKeyword.toLowerCase()),
  ].slice(0, MAX_ITEMS);

  saveInterestsToCookie({
    ...current,
    searchHistory: updatedSearches,
  });

  // 2. Notify backend track-interest endpoint
  try {
    await axiosClient.post("/recommendation/track-interest", {
      searchKeyword: cleanKeyword,
    });
  } catch (err) {
    // Non-critical background call, silent catch
  }
}

/**
 * Track category and subcategory views into cookie and backend recommendation engine
 */
export async function trackCategoryView({ categoryId, subCategoryId }) {
  if (!categoryId && !subCategoryId) return;

  // 1. Update client-side cookie immediately
  const current = getTrackedInterests();
  let updatedCats = [...current.categoryIds];
  let updatedSubs = [...current.subCategoryIds];

  if (categoryId) {
    updatedCats = [categoryId, ...updatedCats.filter((id) => id !== categoryId)].slice(0, MAX_ITEMS);
  }

  if (subCategoryId) {
    updatedSubs = [subCategoryId, ...updatedSubs.filter((id) => id !== subCategoryId)].slice(0, MAX_ITEMS);
  }

  saveInterestsToCookie({
    ...current,
    categoryIds: updatedCats,
    subCategoryIds: updatedSubs,
  });

  // 2. Notify backend track-interest endpoint
  try {
    await axiosClient.post("/recommendation/track-interest", {
      categoryId: categoryId || undefined,
      subCategoryId: subCategoryId || undefined,
    });
  } catch (err) {
    // Non-critical background call, silent catch
  }
}
