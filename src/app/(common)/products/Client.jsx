"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import axiosClient from "@/api/axiosClient.js";
import { toast } from "react-hot-toast";
import ProductCard from "@/components/ProductCard.jsx";
import SearchableSelect from "@/components/SearchableSelect.jsx";
import { Filter, X, ChevronLeft, ChevronRight, Package, RotateCcw } from "lucide-react";
import { trackSearch } from "@/utils/interestTracker";

const ITEMS_PER_PAGE = 120;

function ProductCardSkeleton() {
  return (
    <div className="bg-white border border-[#111827]/[0.08] rounded-[14px] overflow-hidden flex flex-col">
      <div className="w-full aspect-[4/3] bg-[#eceff4] border-b border-[#111827]/[0.06]" />
      <div className="p-3 sm:p-4 flex flex-col gap-3 sm:gap-4">
        <div className="space-y-2">
          <div className="h-4 w-4/5 rounded-[4px] bg-[#eceff4]" />
          <div className="h-3.5 w-3/5 rounded-[4px] bg-[#f5f7fa]" />
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="h-5 w-20 rounded-[4px] bg-[#eceff4]" />
            <div className="h-3.5 w-14 rounded-[4px] bg-[#f5f7fa]" />
          </div>
          <div className="h-9 sm:h-10 w-full rounded-[8px] bg-[#eceff4]" />
        </div>
      </div>
    </div>
  );
}

export default function ProductsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState([]);
  const [generics, setGenerics] = useState([]);
  const productsTopRef = useRef(null);

  const category = searchParams.get("category");
  const subcategory = searchParams.get("sub");
  const searchQuery = searchParams.get("search");
  const genericParam = searchParams.get("generic");
  const isMedicineParam = searchParams.get("isMedicine");
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axiosClient.get("/category");
      if (res.data.success) {
        setCategories(res.data.categories || []);
      }
    } catch {
      // Silent catch
    }
  }, []);

  const fetchGenerics = useCallback(async () => {
    try {
      const res = await axiosClient.get("/generic");
      if (res.data.success) {
        setGenerics(res.data.generics || []);
      }
    } catch {
      // Silent catch
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(ITEMS_PER_PAGE));
      if (category) params.set("category", category);
      if (subcategory) params.set("subCategory", subcategory);
      if (searchQuery) params.set("search", searchQuery.trim());
      if (genericParam) params.set("productGeneric", genericParam);
      if (isMedicineParam === "true") params.set("isMedicine", "true");

      const res = await axiosClient.get(`/product/getproduct?${params.toString()}`);

      if (res.data.success) {
        const list = res.data.products || [];
        const total = res.data.totalProducts ?? list.length;
        setProducts(list);
        setTotalProducts(total);
        setTotalPages(Math.max(1, res.data.totalPages || Math.ceil(total / ITEMS_PER_PAGE)));
      } else {
        setProducts([]);
        setTotalProducts(0);
        setTotalPages(1);
      }
    } catch {
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }, [page, category, subcategory, searchQuery, genericParam, isMedicineParam]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCategories();
      fetchGenerics();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchCategories, fetchGenerics]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
      if (searchQuery && searchQuery.trim()) {
        trackSearch(searchQuery.trim());
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchProducts, searchQuery]);

  const filteredProducts = products;
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + filteredProducts.length, totalProducts);
  const currentProducts = filteredProducts;

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;
    const params = new URLSearchParams(searchParams.toString());
    if (newPage === 1) {
      params.delete("page");
    } else {
      params.set("page", String(newPage));
    }
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products", { scroll: false });
    if (productsTopRef.current) {
      productsTopRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (page <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }
    if (page >= totalPages - 3) {
      return [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }
    return [1, "...", page - 1, page, page + 1, "...", totalPages];
  };

  const clearFilters = () => {
    router.push("/products");
  };

  const removeFilterParam = (key) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);
    if (key === "category") params.delete("sub");
    const queryString = params.toString();
    router.push(queryString ? `/products?${queryString}` : "/products");
  };

  const getPageTitle = () => {
    if (subcategory) return subcategory;
    if (category) return category;
    return "All medicines and products";
  };

  const getPageSubtitle = () => {
    if (subcategory && category) {
      return `Products in ${subcategory} under ${category}`;
    }
    if (category) {
      return `Products in ${category} category`;
    }
    return "Browse our complete collection of verified medicines and healthcare essentials";
  };

  const hasFilters = Boolean(
    category || subcategory || searchQuery || genericParam || isMedicineParam === "true"
  );

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16" ref={productsTopRef}>
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-4 sm:pt-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px] leading-5 text-[#6b7487] flex-wrap mb-4"
        >
          <Link href="/" className="hover:text-[#111827] transition-colors duration-150">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#6b7487]" strokeWidth={1.5} />
          <span className="text-[#111827] font-medium">Products</span>
        </nav>

        {/* Header & Generic Filter Toolbar */}
        <header className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-baseline gap-3 flex-wrap">
                <h1 className="text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] font-medium text-[#111827] capitalize">
                  {getPageTitle()}
                </h1>
                {!loading && (
                  <span className="font-mono text-[13px] text-[#6b7487] tabular-nums">
                    {totalProducts}{" "}
                    {totalProducts === 1 ? "item" : "items"}
                  </span>
                )}
              </div>
              <p className="text-[14px] leading-5 text-[#4b5565]">
                {getPageSubtitle()}
              </p>
            </div>

            <div className="flex flex-wrap items-end gap-3 shrink-0 w-full sm:w-auto">
              {categories.length > 0 && (
                <div className="w-full sm:w-56">
                  <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                    Filter by category
                  </label>
                  <SearchableSelect
                    value={category || ""}
                    onChange={(val) => {
                      const params = new URLSearchParams(searchParams.toString());
                      params.delete("page");
                      params.delete("sub");
                      if (val) {
                        params.set("category", val);
                      } else {
                        params.delete("category");
                      }
                      const qs = params.toString();
                      router.push(qs ? `/products?${qs}` : "/products");
                    }}
                    options={categories.map((c) => ({ value: c.name, label: c.name }))}
                    placeholder="All categories"
                    searchPlaceholder="Search category..."
                    allLabel="All categories"
                  />
                </div>
              )}

              {generics.length > 0 && (
                <div className="w-full sm:w-64">
                  <label className="block text-[12px] font-medium text-[#6b7487] mb-1">
                    Filter by generic
                  </label>
                  <SearchableSelect
                    value={genericParam || ""}
                    onChange={(val) => {
                      const params = new URLSearchParams(searchParams.toString());
                      params.delete("page");
                      if (val) {
                        params.set("generic", val);
                      } else {
                        params.delete("generic");
                      }
                      const qs = params.toString();
                      router.push(qs ? `/products?${qs}` : "/products");
                    }}
                    options={generics.map((g) => ({ value: g.name, label: g.name }))}
                    placeholder="All generics"
                    searchPlaceholder="Search generic..."
                    allLabel="All generics"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Active Filters Bar */}
          {hasFilters && (
            <div className="flex flex-wrap items-center gap-2 py-2.5 px-3.5 bg-white border border-[#111827]/[0.08] rounded-[12px]">
              <span className="text-[12px] font-medium text-[#6b7487] inline-flex items-center gap-1.5 mr-1">
                <Filter className="w-3.5 h-3.5" strokeWidth={1.5} />
                Active filters:
              </span>
              {category && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#eceff4] border border-[#111827]/[0.08] text-[#111827] rounded-[6px] text-[12px] font-medium">
                  Category: {category}
                  <button
                    type="button"
                    onClick={() => removeFilterParam("category")}
                    aria-label="Remove category filter"
                    className="text-[#6b7487] hover:text-[#111827] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </span>
              )}
              {subcategory && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#eceff4] border border-[#111827]/[0.08] text-[#111827] rounded-[6px] text-[12px] font-medium">
                  Subcategory: {subcategory}
                  <button
                    type="button"
                    onClick={() => removeFilterParam("sub")}
                    aria-label="Remove subcategory filter"
                    className="text-[#6b7487] hover:text-[#111827] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </span>
              )}
              {genericParam && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#eceff4] border border-[#111827]/[0.08] text-[#111827] rounded-[6px] text-[12px] font-medium">
                  Generic: {genericParam}
                  <button
                    type="button"
                    onClick={() => removeFilterParam("generic")}
                    aria-label="Remove generic filter"
                    className="text-[#6b7487] hover:text-[#111827] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </span>
              )}
              {searchQuery && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#eceff4] border border-[#111827]/[0.08] text-[#111827] rounded-[6px] text-[12px] font-medium">
                  Search: {searchQuery}
                  <button
                    type="button"
                    onClick={() => removeFilterParam("search")}
                    aria-label="Remove search filter"
                    className="text-[#6b7487] hover:text-[#111827] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-[#dc2626] hover:text-[#b91c1c] ml-auto cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
                Clear all
              </button>
            </div>
          )}
        </header>

        {/* Product Grid */}
        {loading ? (
          <div
            aria-label="Loading products"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4"
          >
            {Array.from({ length: 12 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#111827]/[0.08] rounded-[16px] p-10 text-center max-w-md mx-auto mt-8">
            <div className="w-12 h-12 bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[12px] flex items-center justify-center mx-auto mb-4 text-[#4b5565]">
              <Package className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h2 className="text-[18px] leading-6 font-medium text-[#111827]">
              No matching products
            </h2>
            <p className="text-[14px] leading-5 text-[#4b5565] mt-1.5 mb-6">
              {category || subcategory
                ? "No products found matching your selected filters."
                : "No products available right now."}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="h-10 px-5 bg-[#047857] hover:bg-[#065f46] text-white text-[14px] font-medium rounded-[8px] transition-colors duration-150 cursor-pointer"
            >
              View all products
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 mb-4">
              <p className="font-mono text-[12px] text-[#6b7487] tabular-nums">
                Showing {filteredProducts.length > 0 ? startIndex + 1 : 0}–{endIndex} of{" "}
                {totalProducts || filteredProducts.length}
              </p>
              {totalPages > 1 && (
                <span className="font-mono text-[12px] text-[#6b7487] tabular-nums">
                  Page {page} of {totalPages}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
              {currentProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-10 pt-6 border-t border-[#111827]/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                  className="h-9 px-3 bg-white border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] rounded-[8px] text-[13px] font-medium text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-[#6b7487]" strokeWidth={1.5} />
                  Previous
                </button>

                <div className="flex items-center gap-1.5 flex-wrap justify-center">
                  {getPageNumbers().map((item, idx) =>
                    item === "..." ? (
                      <span
                        key={`dots-${idx}`}
                        className="px-2 font-mono text-[12px] text-[#6b7487]"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        type="button"
                        key={item}
                        onClick={() => handlePageChange(item)}
                        aria-current={page === item ? "page" : undefined}
                        className={`w-9 h-9 rounded-[8px] font-mono text-[13px] font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                          page === item
                            ? "bg-[#047857] text-white border border-[#047857]"
                            : "bg-white text-[#4b5565] hover:text-[#111827] border border-[#111827]/[0.08] hover:border-[#111827]/[0.18]"
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages}
                  className="h-9 px-3 bg-white border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] rounded-[8px] text-[13px] font-medium text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4 text-[#6b7487]" strokeWidth={1.5} />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
