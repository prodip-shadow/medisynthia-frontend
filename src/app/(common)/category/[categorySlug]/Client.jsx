"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axiosClient from "@/api/axiosClient";
import ProductCard from "@/components/ProductCard";
import { toast } from "react-hot-toast";
import {
  ChevronRight,
  ChevronLeft,
  ArrowUpDown,
  Package,
  Filter,
  X,
} from "lucide-react";
import { trackCategoryView } from "@/utils/interestTracker";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";
const ITEMS_PER_PAGE = 20;

export default function CategoryDetailsClient({ categorySlug, subcategorySlug }) {
  const router = useRouter();

  const decodedCategory = useMemo(() => {
    if (!categorySlug) return "";
    try {
      return decodeURIComponent(categorySlug).replace(/-/g, " ");
    } catch (e) {
      return categorySlug.replace(/-/g, " ");
    }
  }, [categorySlug]);

  const decodedSubcategory = useMemo(() => {
    if (!subcategorySlug) return "";
    try {
      return decodeURIComponent(subcategorySlug).replace(/-/g, " ");
    } catch (e) {
      return subcategorySlug.replace(/-/g, " ");
    }
  }, [subcategorySlug]);

  const [categories, setCategories] = useState([]);
  const [currentCategoryObj, setCurrentCategoryObj] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSubs, setLoadingSubs] = useState(false);

  // Filters & Sorting
  const [sortBy, setSortBy] = useState("default");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);

  // 1. Fetch all categories to locate current category by name
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await axiosClient.get("/category");
        if (res.data?.success) {
          const list = res.data.categories || [];
          setCategories(list);
          const found = list.find(
            (c) =>
              c.name?.toLowerCase().trim() === decodedCategory.toLowerCase().trim() ||
              c._id === categorySlug
          );
          if (found) {
            setCurrentCategoryObj(found);
            trackCategoryView({ categoryId: found._id });
          }
        }
      } catch (err) {
        // silent
      }
    };
    fetchCats();
  }, [decodedCategory, categorySlug]);

  // 2. Fetch subcategories for this category
  useEffect(() => {
    if (!currentCategoryObj?._id) return;

    const fetchSubs = async () => {
      setLoadingSubs(true);
      try {
        const res = await axiosClient.get(
          `/subcategory/by-category/${currentCategoryObj._id}`
        );
        if (res.data?.success) {
          setSubcategories(res.data.subCategories || res.data.subcategories || []);
        }
      } catch (err) {
        // silent
      } finally {
        setLoadingSubs(false);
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
        const all = res.data.products || [];
        setProducts(all);
      } else {
        setProducts([]);
      }
    } catch (err) {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // 4. Filter products matching current category and optional subcategory
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category Match
      const pCatName = p.category?.name || (typeof p.category === "string" ? p.category : "");
      const pCatId = p.category?._id || p.category;

      const catMatches =
        pCatName.toLowerCase().trim() === decodedCategory.toLowerCase().trim() ||
        (currentCategoryObj && pCatId === currentCategoryObj._id);

      if (!catMatches) return false;

      // Subcategory Match (if specified)
      if (decodedSubcategory) {
        const pSubName = p.subCategory?.name || (typeof p.subCategory === "string" ? p.subCategory : "");
        const subMatches = pSubName.toLowerCase().trim() === decodedSubcategory.toLowerCase().trim();
        if (!subMatches) return false;
      }

      // In-stock Filter
      if (inStockOnly && !p.isAvailable) {
        return false;
      }

      return true;
    });
  }, [products, decodedCategory, decodedSubcategory, currentCategoryObj, inStockOnly]);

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
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Reset page when category or subcategory changes
  useEffect(() => {
    setPage(1);
  }, [categorySlug, subcategorySlug, sortBy, inStockOnly]);

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-16">
      {/* Category Banner (matches Homepage Banner proportions, right below Navbar) */}
      {currentCategoryObj?.bannerUrl && (
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-14 xl:px-20 2xl:px-28 pt-4">
          <div className="relative w-full aspect-[7/3] lg:aspect-[9/2] overflow-hidden rounded-2xl shadow-md border border-gray-100 bg-gray-50">
            <img
              src={
                currentCategoryObj.bannerUrl.startsWith("http")
                  ? currentCategoryObj.bannerUrl
                  : `${BACKEND_URL}${currentCategoryObj.bannerUrl.startsWith("/") ? "" : "/"}${currentCategoryObj.bannerUrl}`
              }
              alt={decodedSubcategory || decodedCategory}
              className="w-full h-full object-cover block"
            />
          </div>
        </div>
      )}

      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-14 xl:px-20 2xl:px-28 pt-5">
        {/* Clean Category Header (matching reference layout) */}
        <div className="mb-5">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 capitalize">
            {decodedSubcategory || decodedCategory}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Products in {decodedSubcategory || decodedCategory} category
          </p>

          {/* Filter Chips & Controls Row */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-gray-500 font-medium">
                <Filter className="w-3.5 h-3.5 text-gray-400" />
                Filters:
              </span>

              <button
                type="button"
                onClick={() => router.push("/products")}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-medium hover:bg-emerald-200 transition"
                title="Remove category filter"
              >
                <span className="capitalize">Category: {decodedCategory}</span>
                <X className="w-3.5 h-3.5" />
              </button>

              {decodedSubcategory && (
                <button
                  type="button"
                  onClick={() => router.push(`/category/${encodeURIComponent(categorySlug)}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-medium hover:bg-emerald-200 transition"
                  title="Remove subcategory filter"
                >
                  <span className="capitalize">Subcategory: {decodedSubcategory}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <Link
                href="/products"
                className="text-xs sm:text-sm font-medium text-red-500 hover:text-red-600 ml-1 transition"
              >
                Clear all
              </Link>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-1.5 cursor-pointer select-none text-xs sm:text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500 cursor-pointer"
                />
                <span>In-Stock Only</span>
              </label>

              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-xs sm:text-sm bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-700 cursor-pointer"
                >
                  <option value="default">Default</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="discount">Biggest Discount</option>
                  <option value="name">Product Name (A-Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Subcategory Pills (if any) */}
          {subcategories.length > 0 && (
            <div className="mt-3 flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
              <Link
                href={`/category/${encodeURIComponent(categorySlug)}`}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition border ${
                  !decodedSubcategory
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white text-gray-700 border-gray-200 hover:border-emerald-300"
                }`}
              >
                All {decodedCategory}
              </Link>
              {subcategories.map((sub) => {
                const isActive =
                  decodedSubcategory.toLowerCase().trim() === sub.name?.toLowerCase().trim();
                return (
                  <Link
                    key={sub._id}
                    href={`/category/${encodeURIComponent(categorySlug)}/${encodeURIComponent(
                      sub.name
                    )}`}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition border ${
                      isActive
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white text-gray-700 border-gray-200 hover:border-emerald-300"
                    }`}
                  >
                    {sub.name}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Product Count */}
          <p className="text-xs sm:text-sm text-gray-500 mt-4">
            Showing {paginatedProducts.length} of {sortedProducts.length} products
          </p>
        </div>

        {/* Product Cards Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-gray-500 text-sm">Loading category products...</p>
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm max-w-lg mx-auto">
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-800">No Products in this Category</h3>
            <p className="text-gray-500 text-xs sm:text-sm mt-1 mb-6">
              We are currently updating our stock for {decodedSubcategory || decodedCategory}. Check back soon or browse other categories!
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition text-sm font-semibold shadow-sm"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {paginatedProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-200">
                <span className="text-xs sm:text-sm text-gray-500">
                  Showing {(page - 1) * ITEMS_PER_PAGE + 1}–
                  {Math.min(page * ITEMS_PER_PAGE, sortedProducts.length)} of {sortedProducts.length} items
                </span>

                <div className="flex items-center gap-1 sm:gap-2">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page <= 1}
                    className="p-2 sm:px-3 sm:py-2 border border-gray-300 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                    .map((pageNum, idx, arr) => {
                      const prev = arr[idx - 1];
                      return (
                        <React.Fragment key={pageNum}>
                          {prev && pageNum - prev > 1 && (
                            <span className="px-2 text-gray-400 text-xs">...</span>
                          )}
                          <button
                            onClick={() => handlePageChange(pageNum)}
                            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-xs sm:text-sm font-semibold transition ${
                              page === pageNum
                                ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                                : "text-gray-700 hover:bg-gray-100 border border-gray-200"
                            }`}
                          >
                            {pageNum}
                          </button>
                        </React.Fragment>
                      );
                    })}

                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page >= totalPages}
                    className="p-2 sm:px-3 sm:py-2 border border-gray-300 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
