"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import axiosClient from "@/api/axiosClient.js";
import { toast } from "react-hot-toast";
import ProductCard from "@/components/ProductCard.jsx";
import { Filter, X, ChevronLeft, ChevronRight } from "lucide-react";
import { trackSearch, trackCategoryView } from "@/utils/interestTracker";

const ITEMS_PER_PAGE = 20;

export default function ProductsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [allProducts, setAllProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [categories, setCategories] = useState([]);
  const [generics, setGenerics] = useState([]);
  const productsTopRef = useRef(null);

  const category = searchParams.get("category");
  const subcategory = searchParams.get("sub");
  const searchQuery = searchParams.get("search");
  const genericParam = searchParams.get("generic");

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axiosClient.get("/category");
      if (res.data.success) {
        setCategories(res.data.categories || []);
      }
    } catch (err) {
      // Silent catch
    }
  }, []);

  const fetchGenerics = useCallback(async () => {
    try {
      const res = await axiosClient.get("/generic");
      if (res.data.success) {
        setGenerics(res.data.generics || []);
      }
    } catch (err) {
      // Silent catch
    }
  }, []);

  const fetchAllProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(
        `/product/getproduct?page=1&limit=1000`,
      );

      if (res.data.success) {
        const products = res.data.products || [];
        setAllProducts(products);
        setTotalProducts(products.length);
      } else {
        setAllProducts([]);
        setTotalProducts(0);
      }
    } catch (err) {
      toast.error("Something went wrong while fetching products!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      await Promise.all([fetchCategories(), fetchGenerics(), fetchAllProducts()]);
    };
    init();

    if (searchQuery && searchQuery.trim()) {
      trackSearch(searchQuery.trim());
    }
  }, [fetchCategories, fetchGenerics, fetchAllProducts, searchQuery]);

  useEffect(() => {
    if (allProducts.length === 0) return;

    let result = [...allProducts];

    if (category) {
      const categoryFromUrl = decodeURIComponent(category).trim().toLowerCase();
      result = result.filter((p) => {
        if (p.category && typeof p.category === "object") {
          const catName = p.category.name?.trim().toLowerCase() || "";
          return (
            catName === categoryFromUrl ||
            catName.includes(categoryFromUrl) ||
            categoryFromUrl.includes(catName)
          );
        }
        return false;
      });
    }

    if (subcategory) {
      const subcategoryFromUrl = decodeURIComponent(subcategory)
        .trim()
        .toLowerCase();
      result = result.filter((p) => {
        if (p.subCategory && typeof p.subCategory === "object") {
          const subCatName = p.subCategory.name?.trim().toLowerCase() || "";
          return (
            subCatName === subcategoryFromUrl ||
            subCatName.includes(subcategoryFromUrl) ||
            subcategoryFromUrl.includes(subCatName)
          );
        }
        return false;
      });
    }

    if (searchQuery) {
      const search = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.productName?.toLowerCase().includes(search) ||
          (typeof p.productGeneric === "object"
            ? p.productGeneric?.name?.toLowerCase().includes(search)
            : p.productGeneric?.toLowerCase().includes(search)),
      );
    }

    if (genericParam) {
      const targetGeneric = decodeURIComponent(genericParam).trim().toLowerCase();
      result = result.filter((p) => {
        if (!p.productGeneric) return false;
        if (typeof p.productGeneric === "object") {
          return (
            String(p.productGeneric._id || "").toLowerCase() === targetGeneric ||
            String(p.productGeneric.name || "").trim().toLowerCase() === targetGeneric
          );
        }
        return String(p.productGeneric).trim().toLowerCase() === targetGeneric;
      });
    }

    setFilteredProducts(result);
    setTotalProducts(result.length);
    setPage(1);
  }, [category, subcategory, searchQuery, genericParam, allProducts]);

  useEffect(() => {
    setPage(1);
  }, [category, subcategory, searchQuery, genericParam]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length);
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    setPage(newPage);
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
    return "All Medicines";
  };

  const getPageSubtitle = () => {
    if (subcategory && category) {
      return `Products in ${subcategory} under ${category}`;
    }
    if (category) {
      return `Products in ${category} category`;
    }
    return "Browse our complete collection of genuine medicines and healthcare products";
  };

  return (
    <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-8" ref={productsTopRef}>
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
              {getPageTitle()}
            </h1>
            <p className="text-gray-600 text-sm md:text-base">
              {getPageSubtitle()}
            </p>
          </div>

          {generics.length > 0 && (
            <div className="w-full sm:w-64">
              <label className="block text-xs font-medium text-gray-500 mb-1">
                Filter by Generic
              </label>
              <select
                value={genericParam || ""}
                onChange={(e) => {
                  const params = new URLSearchParams(searchParams.toString());
                  if (e.target.value) {
                    params.set("generic", e.target.value);
                  } else {
                    params.delete("generic");
                  }
                  const qs = params.toString();
                  router.push(qs ? `/products?${qs}` : "/products");
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="">All Generics</option>
                {generics.map((g) => (
                  <option key={g._id} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {(category || subcategory || searchQuery || genericParam) && (
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <Filter className="w-4 h-4" /> Filters:
            </span>
            {category && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm">
                Category: {category}
                <button
                  onClick={() => removeFilterParam("category")}
                  className="hover:text-emerald-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </span>
            )}
            {subcategory && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                Subcategory: {subcategory}
                <button
                  onClick={() => removeFilterParam("sub")}
                  className="hover:text-blue-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </span>
            )}
            {genericParam && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                Generic: {genericParam}
                <button
                  onClick={() => removeFilterParam("generic")}
                  className="hover:text-purple-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm">
                Search: {searchQuery}
                <button
                  onClick={() => removeFilterParam("search")}
                  className="hover:text-amber-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </span>
            )}
            <button
              onClick={clearFilters}
              className="text-sm text-red-600 hover:text-red-700 ml-2"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-12 h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          </div>
          <p className="text-gray-500 text-lg mb-4">
            {category || subcategory
              ? `No products found in this category`
              : "No products available"}
          </p>
          <button
            onClick={clearFilters}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            View All Products
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <p className="text-sm text-gray-500">
              Showing{" "}
              <span className="font-semibold text-gray-700">
                {filteredProducts.length > 0 ? startIndex + 1 : 0}–{endIndex}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-700">
                {filteredProducts.length}
              </span>{" "}
              products
            </p>
            {totalPages > 1 && (
              <span className="text-xs text-gray-400">
                Page {page} of {totalPages}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 md:gap-6">
            {currentProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-200">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
                {getPageNumbers().map((item, idx) =>
                  item === "..." ? (
                    <span
                      key={`dots-${idx}`}
                      className="px-2 py-1 text-gray-400 text-sm font-medium"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      onClick={() => handlePageChange(item)}
                      className={`min-w-[38px] h-[38px] px-3 flex items-center justify-center rounded-xl text-sm font-medium transition shadow-sm ${
                        page === item
                          ? "bg-emerald-600 text-white shadow-emerald-200"
                          : "bg-white border border-gray-200 text-gray-700 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700"
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>

              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
