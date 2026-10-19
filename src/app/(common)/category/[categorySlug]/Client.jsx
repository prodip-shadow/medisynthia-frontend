"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axiosClient from "@/api/axiosClient";
import ProductCard from "@/components/ProductCard";
import { toast } from "react-hot-toast";
import {
  ChevronRight,
  Home,
  SlidersHorizontal,
  ChevronLeft,
  ArrowUpDown,
  CheckCircle2,
  Package,
  Layers,
  Sparkles,
} from "lucide-react";
import { trackCategoryView } from "@/utils/interestTracker";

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
    <div className="pt-[var(--navbar-height)] min-h-screen bg-gray-50 pb-16">
      {/* Category Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 text-white py-8 sm:py-12 px-4 sm:px-6 lg:px-8 shadow-sm">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs sm:text-sm text-emerald-100 mb-4 flex-wrap">
            <Link href="/" className="hover:text-white flex items-center gap-1 transition">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-emerald-300" />
            <Link href="/products" className="hover:text-white transition">
              Categories
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-emerald-300" />
            {decodedSubcategory ? (
              <>
                <Link
                  href={`/category/${encodeURIComponent(categorySlug)}`}
                  className="hover:text-white capitalize transition"
                >
                  {decodedCategory}
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-emerald-300" />
                <span className="text-white font-semibold capitalize">{decodedSubcategory}</span>
              </>
            ) : (
              <span className="text-white font-semibold capitalize">{decodedCategory}</span>
            )}
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-white/10 backdrop-blur-sm text-emerald-100">
                  <Layers className="w-6 h-6" />
                </span>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold capitalize">
                  {decodedSubcategory || decodedCategory}
                </h1>
              </div>
              <p className="text-emerald-100 text-xs sm:text-sm mt-2 max-w-xl">
                Explore authentic medicines, medical equipment, and healthcare essentials verified by certified pharmacists.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20 text-xs sm:text-sm">
              <Package className="w-4 h-4 text-emerald-200" />
              <span>
                <strong>{filteredProducts.length}</strong> Products Found
              </span>
            </div>
          </div>

          {/* Subcategory Pill Filters */}
          {subcategories.length > 0 && (
            <div className="mt-6 pt-6 border-t border-white/15">
              <p className="text-xs font-semibold text-emerald-100 uppercase tracking-wider mb-2.5">
                Subcategories in {decodedCategory}:
              </p>
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
                <Link
                  href={`/category/${encodeURIComponent(categorySlug)}`}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition shadow-sm ${
                    !decodedSubcategory
                      ? "bg-white text-emerald-800 font-bold shadow-md"
                      : "bg-white/15 text-white hover:bg-white/25"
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
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition shadow-sm ${
                        isActive
                          ? "bg-white text-emerald-800 font-bold shadow-md"
                          : "bg-white/15 text-white hover:bg-white/25"
                      }`}
                    >
                      {sub.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Products Grid & Toolbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Filter / Sort Control Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs sm:text-sm text-gray-700">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500 cursor-pointer"
              />
              <span className="font-medium">In-Stock Only</span>
            </label>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" /> Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-gray-700 cursor-pointer"
            >
              <option value="default">Default / Recommended</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="discount">Biggest Discount</option>
              <option value="name">Product Name (A-Z)</option>
            </select>
          </div>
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
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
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
