"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import axiosClient from "@/api/axiosClient";
import ProductCard from "@/components/ProductCard";
import SearchableSelect from "@/components/SearchableSelect";
import { toast } from "react-hot-toast";
import {
  ChevronRight,
  ChevronLeft,
  ArrowUpDown,
  Package,
  RotateCcw,
} from "lucide-react";
import { trackCategoryView } from "@/utils/interestTracker";
import { getCategoryPath } from "@/utils/seoUrls";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";
const ITEMS_PER_PAGE = 20;

function ProductCardSkeleton() {
  return (
    <div className="bg-white border border-[#111827]/[0.08] rounded-[14px] overflow-hidden flex flex-col">
      <div className="w-full aspect-[4/3] bg-[#eceff4] border-b border-[#111827]/[0.06]" />
      <div className="p-4 flex flex-col gap-4">
        <div className="space-y-2">
          <div className="h-4 w-4/5 rounded-[4px] bg-[#eceff4]" />
          <div className="h-3.5 w-3/5 rounded-[4px] bg-[#f5f7fa]" />
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="h-5 w-20 rounded-[4px] bg-[#eceff4]" />
            <div className="h-3.5 w-14 rounded-[4px] bg-[#f5f7fa]" />
          </div>
          <div className="h-10 w-full rounded-[8px] bg-[#eceff4]" />
        </div>
      </div>
    </div>
  );
}

export default function CategoryDetailsClient({ categorySlug, subcategorySlug }) {
  const decodedCategory = useMemo(() => {
    if (!categorySlug) return "";
    try {
      return decodeURIComponent(categorySlug).replace(/-/g, " ");
    } catch {
      return categorySlug.replace(/-/g, " ");
    }
  }, [categorySlug]);

  const decodedSubcategory = useMemo(() => {
    if (!subcategorySlug) return "";
    try {
      return decodeURIComponent(subcategorySlug).replace(/-/g, " ");
    } catch {
      return subcategorySlug.replace(/-/g, " ");
    }
  }, [subcategorySlug]);

  const [currentCategoryObj, setCurrentCategoryObj] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Sorting
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sortBy, setSortBy] = useState("default");
  const [inStockOnly, setInStockOnly] = useState(false);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  // 1. Fetch all categories to locate current category by slug, ID, or name
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await axiosClient.get("/category");
        if (res.data?.success) {
          const list = res.data.categories || [];
          const rawSlug = decodeURIComponent(categorySlug || "").toLowerCase().trim();
          const decodedNorm = decodedCategory.toLowerCase().trim();
          const found = list.find(
            (c) =>
              (c.slug && c.slug.toLowerCase().trim() === rawSlug) ||
              c._id === categorySlug ||
              c.name?.toLowerCase().trim() === decodedNorm ||
              c.name?.toLowerCase().trim() === rawSlug
          );
          if (found) {
            setCurrentCategoryObj(found);
            trackCategoryView({ categoryId: found._id });
          }
        }
      } catch {
        // silent
      }
    };
    fetchCats();
  }, [decodedCategory, categorySlug]);

  // 2. Fetch subcategories for this category
  useEffect(() => {
    if (!currentCategoryObj?._id) return;

    const fetchSubs = async () => {
      try {
        const res = await axiosClient.get(
          `/subcategory/by-category/${currentCategoryObj._id}`
        );
        if (res.data?.success) {
          setSubcategories(res.data.subCategories || res.data.subcategories || []);
        }
      } catch {
        // silent
      }
    };

    fetchSubs();
  }, [currentCategoryObj]);

  // 3. Fetch products for this category/subcategory
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/product/getproduct?page=1&limit=1000");
      if (res.data?.success) {
        setProducts(res.data.products || []);
      } else {
        setProducts([]);
      }
    } catch {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const currentSubcategoryObj = useMemo(() => {
    if (!subcategorySlug || subcategories.length === 0) return null;
    const rawSub = decodeURIComponent(subcategorySlug).toLowerCase().trim();
    const decodedSubNorm = decodedSubcategory.toLowerCase().trim();
    return (
      subcategories.find(
        (s) =>
          (s.slug && s.slug.toLowerCase().trim() === rawSub) ||
          s._id === subcategorySlug ||
          s.name?.toLowerCase().trim() === decodedSubNorm ||
          s.name?.toLowerCase().trim() === rawSub
      ) || null
    );
  }, [subcategories, subcategorySlug, decodedSubcategory]);

  // 4. Filter products matching current category and optional subcategory
  const filteredProducts = useMemo(() => {
    const rawCatSlug = decodeURIComponent(categorySlug || "").toLowerCase().trim();
    const rawSubSlug = decodeURIComponent(subcategorySlug || "").toLowerCase().trim();

    return products.filter((p) => {
      const pCatName = p.category?.name || (typeof p.category === "string" ? p.category : "");
      const pCatSlug = p.category?.slug || "";
      const pCatId = p.category?._id || p.category;

      const catMatches =
        (currentCategoryObj && String(pCatId) === String(currentCategoryObj._id)) ||
        (pCatSlug && pCatSlug.toLowerCase().trim() === rawCatSlug) ||
        pCatName.toLowerCase().trim() === decodedCategory.toLowerCase().trim() ||
        pCatName.toLowerCase().trim() === rawCatSlug;

      if (!catMatches) return false;

      if (subcategorySlug) {
        const pSubName =
          p.subCategory?.name || (typeof p.subCategory === "string" ? p.subCategory : "");
        const pSubSlug = p.subCategory?.slug || "";
        const pSubId = p.subCategory?._id || p.subCategory;
        const subMatches =
          (currentSubcategoryObj && String(pSubId) === String(currentSubcategoryObj._id)) ||
          (pSubSlug && pSubSlug.toLowerCase().trim() === rawSubSlug) ||
          pSubName.toLowerCase().trim() === decodedSubcategory.toLowerCase().trim() ||
          pSubName.toLowerCase().trim() === rawSubSlug;
        if (!subMatches) return false;
      }

      if (inStockOnly && !p.isAvailable) {
        return false;
      }

      return true;
    });
  }, [
    products,
    categorySlug,
    subcategorySlug,
    decodedCategory,
    decodedSubcategory,
    currentCategoryObj,
    currentSubcategoryObj,
    inStockOnly,
  ]);

  // 5. Sorted Products
  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (sortBy === "price-low") {
      list.sort((a, b) => (Number(a.productPrice) || 0) - (Number(b.productPrice) || 0));
    } else if (sortBy === "price-high") {
      list.sort((a, b) => (Number(b.productPrice) || 0) - (Number(a.productPrice) || 0));
    } else if (sortBy === "discount") {
      list.sort((a, b) => (Number(b.discountPercentage) || 0) - (Number(a.discountPercentage) || 0));
    } else if (sortBy === "name") {
      list.sort((a, b) => a.productName.localeCompare(b.productName));
    }
    return list;
  }, [filteredProducts, sortBy]);

  // 6. Pagination
  const totalPages = Math.ceil(sortedProducts.length / ITEMS_PER_PAGE) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return sortedProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedProducts, page]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;
    const params = new URLSearchParams(searchParams.toString());
    if (newPage === 1) {
      params.delete("page");
    } else {
      params.set("page", String(newPage));
    }
    const qs = params.toString();
    const basePath = getCategoryPath(currentCategoryObj || categorySlug, subcategorySlug);
    router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hasActiveControls = inStockOnly || sortBy !== "default";
  const displayCategoryName = currentCategoryObj?.name || decodedCategory;
  const displaySubcategoryName = currentSubcategoryObj?.name || decodedSubcategory;
  const activeTitle = displaySubcategoryName || displayCategoryName;
  const categoryHref = getCategoryPath(currentCategoryObj || categorySlug);

  const handleResetControls = () => {
    setInStockOnly(false);
    setSortBy("default");
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-4 sm:pt-6">
        {/* Category Banner */}
        {currentCategoryObj?.bannerUrl && (
          <div className="mb-6">
            <div className="relative w-full aspect-[7/3] lg:aspect-[9/2] overflow-hidden rounded-[16px] border border-[#111827]/[0.08] bg-[#eceff4]">
              <Image
                src={
                  currentCategoryObj.bannerUrl.startsWith("http")
                    ? currentCategoryObj.bannerUrl
                    : `${BACKEND_URL}${
                        currentCategoryObj.bannerUrl.startsWith("/") ? "" : "/"
                      }${currentCategoryObj.bannerUrl}`
                }
                alt={activeTitle}
                fill
                priority
                quality={95}
                sizes="100vw"
                className="object-cover block"
              />
            </div>
          </div>
        )}

        {/* Category Header & Controls */}
        <header className="mb-6 space-y-5">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[13px] leading-5 text-[#6b7487] flex-wrap"
          >
            <Link
              href="/"
              className="hover:text-[#111827] transition-colors duration-150"
            >
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#6b7487]" strokeWidth={1.5} />
            <Link
              href="/products"
              className="hover:text-[#111827] transition-colors duration-150"
            >
              All products
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#6b7487]" strokeWidth={1.5} />
            {decodedSubcategory ? (
              <>
                <Link
                  href={categoryHref}
                  className="hover:text-[#111827] transition-colors duration-150 capitalize"
                >
                  {displayCategoryName}
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-[#6b7487]" strokeWidth={1.5} />
                <span className="text-[#111827] font-medium capitalize">
                  {displaySubcategoryName}
                </span>
              </>
            ) : (
              <span className="text-[#111827] font-medium capitalize">
                {displayCategoryName}
              </span>
            )}
          </nav>

          {/* Title Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-baseline gap-3 flex-wrap">
                <h1 className="text-[28px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] font-medium text-[#111827] capitalize">
                  {activeTitle}
                </h1>
                {!loading && (
                  <span className="font-mono text-[13px] leading-5 text-[#6b7487] tabular-nums">
                    {sortedProducts.length}{" "}
                    {sortedProducts.length === 1 ? "item" : "items"}
                  </span>
                )}
              </div>
              <p className="text-[14px] leading-5 text-[#4b5565]">
                Verified medicines and pharmacy essentials in{" "}
                <span className="capitalize">{activeTitle}</span>
              </p>
            </div>
          </div>

          {/* Subcategory Tabs */}
          {subcategories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
              <Link
                href={categoryHref}
                className={`h-8 px-3 rounded-[8px] text-[13px] font-medium whitespace-nowrap inline-flex items-center border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 ${
                  !decodedSubcategory
                    ? "bg-[#047857] text-white border-[#047857]"
                    : "bg-white text-[#4b5565] border-[#111827]/[0.08] hover:border-[#111827]/[0.18] hover:text-[#111827]"
                }`}
              >
                All <span className="capitalize ml-1">{displayCategoryName}</span>
              </Link>
              {subcategories.map((sub) => {
                const isActive =
                  (currentSubcategoryObj && String(currentSubcategoryObj._id) === String(sub._id)) ||
                  decodedSubcategory.toLowerCase().trim() ===
                    sub.name?.toLowerCase().trim();
                return (
                  <Link
                    key={sub._id}
                    href={getCategoryPath(currentCategoryObj || categorySlug, sub)}
                    className={`h-8 px-3 rounded-[8px] text-[13px] font-medium whitespace-nowrap inline-flex items-center border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 ${
                      isActive
                        ? "bg-[#047857] text-white border-[#047857]"
                        : "bg-white text-[#4b5565] border-[#111827]/[0.08] hover:border-[#111827]/[0.18] hover:text-[#111827]"
                    }`}
                  >
                    {sub.name}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Integrated Filter & Sort Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 px-4 bg-white border border-[#111827]/[0.08] rounded-[12px]">
            <div className="flex items-center gap-4 flex-wrap">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[14px] text-[#111827]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#047857] rounded-[4px] border-[#111827]/20 cursor-pointer"
                />
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" aria-hidden="true" />
                  In stock only
                </span>
              </label>

              {hasActiveControls && (
                <button
                  type="button"
                  onClick={handleResetControls}
                  className="inline-flex items-center gap-1.5 text-[13px] text-[#6b7487] hover:text-[#111827] transition-colors duration-150 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Reset
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4">
              {!loading && sortedProducts.length > 0 && (
                <span className="font-mono text-[12px] leading-4 text-[#6b7487] tabular-nums">
                  Showing {paginatedProducts.length} of {sortedProducts.length}
                </span>
              )}

              <div className="inline-flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-[#6b7487] shrink-0" strokeWidth={1.5} />
                <SearchableSelect
                  value={sortBy}
                  onChange={(val) => setSortBy(val || "default")}
                  options={[
                    { value: "default", label: "Sort: Default" },
                    { value: "price-low", label: "Price: low to high" },
                    { value: "price-high", label: "Price: high to low" },
                    { value: "discount", label: "Highest discount" },
                    { value: "name", label: "Name (A–Z)" },
                  ]}
                  placeholder="Sort: Default"
                  searchPlaceholder="Search sort option..."
                  allLabel=""
                  className="w-48"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Product Grid */}
        {loading ? (
          <div
            aria-label="Loading products"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4"
          >
            {Array.from({ length: 12 }, (_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="bg-white rounded-[16px] p-10 text-center border border-[#111827]/[0.08] max-w-md mx-auto mt-8">
            <div className="w-12 h-12 bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[12px] flex items-center justify-center mx-auto mb-4 text-[#4b5565]">
              <Package className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h2 className="text-[18px] leading-6 font-medium text-[#111827]">
              No products in this category
            </h2>
            <p className="text-[#4b5565] text-[14px] leading-5 mt-2 mb-6">
              {inStockOnly
                ? `No in-stock items match your filter for ${activeTitle}. Try showing out-of-stock items or browse other categories.`
                : `We are currently restocking ${activeTitle}. Check back soon or browse other categories.`}
            </p>
            <div className="flex items-center justify-center gap-3">
              {inStockOnly && (
                <button
                  type="button"
                  onClick={handleResetControls}
                  className="h-10 px-4 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.08] rounded-[8px] text-[14px] font-medium transition-colors duration-150 cursor-pointer"
                >
                  Show all items
                </button>
              )}
              <Link
                href="/products"
                className="h-10 px-4 inline-flex items-center justify-center bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[14px] font-medium transition-colors duration-150"
              >
                Browse all products
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4">
              {paginatedProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-10 pt-6 border-t border-[#111827]/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <span className="font-mono text-[12px] leading-4 text-[#6b7487] tabular-nums">
                  {(page - 1) * ITEMS_PER_PAGE + 1}–
                  {Math.min(page * ITEMS_PER_PAGE, sortedProducts.length)} of{" "}
                  {sortedProducts.length} items
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page <= 1}
                    className="h-9 px-3 bg-white border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] rounded-[8px] text-[13px] font-medium text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#6b7487]" strokeWidth={1.5} />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                    .map((pageNum, idx, arr) => {
                      const prev = arr[idx - 1];
                      return (
                        <React.Fragment key={pageNum}>
                          {prev && pageNum - prev > 1 && (
                            <span className="px-2 font-mono text-[12px] text-[#6b7487]">
                              ...
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handlePageChange(pageNum)}
                            aria-current={page === pageNum ? "page" : undefined}
                            className={`w-9 h-9 rounded-[8px] font-mono text-[13px] font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                              page === pageNum
                                ? "bg-[#047857] text-white border border-[#047857]"
                                : "bg-white text-[#4b5565] hover:text-[#111827] border border-[#111827]/[0.08] hover:border-[#111827]/[0.18]"
                            }`}
                          >
                            {pageNum}
                          </button>
                        </React.Fragment>
                      );
                    })}

                  <button
                    type="button"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page >= totalPages}
                    className="h-9 px-3 bg-white border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] rounded-[8px] text-[13px] font-medium text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="w-4 h-4 text-[#6b7487]" strokeWidth={1.5} />
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
