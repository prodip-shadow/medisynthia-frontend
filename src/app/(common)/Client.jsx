"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight, Grid } from "lucide-react";
import Link from "next/link";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import ProductCard from "@/components/ProductCard";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";
const ITEMS_PER_PAGE = 24;

export default function HomeClient() {
  const [ads, setAds] = useState([]);
  const [currentAd, setCurrentAd] = useState(0);
  const [loadingAds, setLoadingAds] = useState(true);

  const fetchAds = async () => {
    try {
      const res = await axiosClient.get("/banneradd/getallBanner");
      if (res.data.success) {
        const activeAds = res.data.banners.filter((ad) => ad.activeStatus);
        setAds(activeAds);
      } else {
        toast.error(res.data.message || "Failed to fetch ads");
      }
    } catch (error) {
      toast.error("Something went wrong while fetching ads!");
    } finally {
      setLoadingAds(false);
    }
  };

  useEffect(() => {
    fetchAds();
  }, []);

  useEffect(() => {
    if (ads.length === 0) return;
    const interval = setInterval(() => {
      setCurrentAd((prev) => (prev + 1) % ads.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [ads]);

  const prevAd = () =>
    setCurrentAd((prev) => (prev - 1 + ads.length) % ads.length);
  const nextAd = () => setCurrentAd((prev) => (prev + 1) % ads.length);

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const fetchCategories = async () => {
    try {
      const res = await axiosClient.get("/category");
      if (res.data.success) setCategories(res.data.categories || []);
      else throw new Error(res.data.message || "Failed to fetch categories");
    } catch (error) {
      toast.error("Failed to fetch categories");
    } finally {
      setLoadingCategories(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const productsSectionRef = useRef(null);

  const totalPages = Math.ceil(totalProducts / ITEMS_PER_PAGE) || 1;

  const fetchProducts = useCallback(async (pageNum) => {
    setLoading(true);
    try {
      const res = await axiosClient.get(
        `/product/getproduct?page=${pageNum}&limit=${ITEMS_PER_PAGE}`,
      );

      if (res.data.success) {
        setProducts(res.data.products || []);
        setTotalProducts(res.data.totalProducts || 0);
      } else {
        setProducts([]);
        setTotalProducts(0);
      }
    } catch (error) {
      toast.error("Something went wrong while fetching products!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(page);
  }, [page, fetchProducts]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;
    setPage(newPage);
    if (productsSectionRef.current) {
      productsSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div>
      {loadingAds ? (
        <div className="relative max-w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-16 lg:mt-8 mt-4">
          <div className="w-full aspect-[7/3] lg:aspect-[9/2] rounded-2xl bg-gray-100 animate-pulse flex items-center justify-center">
            <span className="text-sm text-gray-400">Loading offers & banners...</span>
          </div>
        </div>
      ) : ads?.length > 0 ? (
        <div className="relative max-w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-16 lg:mt-8 mt-4">
          <div className="relative w-full mx-auto aspect-[7/3] lg:aspect-[9/2] overflow-hidden rounded-2xl shadow-md border border-gray-100 bg-gray-50">
            {(() => {
              const currentItem = ads[currentAd];
              const rawImg = currentItem?.addImgUrl || "";
              const imgSrc = rawImg.startsWith("http")
                ? rawImg
                : `${BACKEND_URL}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`;

              return (
                <img
                  src={imgSrc}
                  alt={currentItem?.addDescription || `Banner ${currentAd + 1}`}
                  className="w-full h-full object-cover transition-all duration-700"
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1600&q=80";
                  }}
                />
              );
            })()}
            {ads.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevAd}
                  className="absolute top-1/2 left-3 transform -translate-y-1/2 bg-white/80 hover:bg-white text-gray-700 rounded-full p-2 shadow-md transition backdrop-blur-xs"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
                <button
                  type="button"
                  onClick={nextAd}
                  className="absolute top-1/2 right-3 transform -translate-y-1/2 bg-white/80 hover:bg-white text-gray-700 rounded-full p-2 shadow-md transition backdrop-blur-xs"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
                <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-2">
                  {ads.map((ad, idx) => (
                    <span
                      key={ad._id || idx}
                      className={`h-2 rounded-full cursor-pointer transition-all duration-300 ${
                        idx === currentAd ? "w-6 bg-emerald-600" : "w-2 bg-white/80"
                      }`}
                      onClick={() => setCurrentAd(idx)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="relative max-w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-16 lg:mt-8 mt-4">
          <div className="relative w-full mx-auto aspect-[7/3] lg:aspect-[9/2] overflow-hidden rounded-2xl shadow-md bg-gradient-to-r from-emerald-800 via-teal-700 to-cyan-800 p-6 sm:p-10 flex flex-col justify-center text-white">
            <div className="max-w-2xl">
              <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-xs rounded-full text-xs font-semibold uppercase tracking-wider mb-2 text-emerald-100">
                100% Genuine & Verified Healthcare
              </span>
              <h2 className="text-xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
                Your Trusted Online Pharmacy & Medical Supplies
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/90 mt-2 max-w-lg hidden sm:block">
                Order genuine prescription medicines, surgical items, and hospital-grade tools with express doorstep delivery.
              </p>
              <div className="mt-4 flex items-center gap-3">
                <Link
                  href="/products"
                  className="px-4 py-2 bg-white text-emerald-700 hover:bg-emerald-50 text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition"
                >
                  Browse Catalog
                </Link>
                <Link
                  href="/products?isMedicine=true"
                  className="px-4 py-2 bg-emerald-600/60 hover:bg-emerald-600 text-white text-xs sm:text-sm font-medium rounded-xl border border-white/20 transition"
                >
                  Medicines
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shop by Category Reformatted (#13) */}
      <section className="max-w-full mx-auto px-4 sm:px-6 lg:px-14 xl:px-20 2xl:px-28 mt-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Grid className="w-5 h-5 text-emerald-600" />
              Shop by Category
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Browse genuine medicines & supplies categorized for quick access
            </p>
          </div>
          <Link
            href="/products"
            className="text-xs sm:text-sm font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 group"
          >
            All Products
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loadingCategories ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-28 rounded-2xl bg-gray-100 animate-pulse"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-center text-gray-500 py-6 text-sm">
            No categories available
          </p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <Link
                href={`/category/${encodeURIComponent(cat.name)}`}
                key={cat._id}
                className="flex flex-col items-center text-center"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-emerald-50 flex items-center justify-center mb-2 border border-emerald-100 shadow-sm">
                  <img
                    src={`${BACKEND_URL}${cat.imageUrl}`}
                    alt={cat.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-gray-800 line-clamp-1">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div ref={productsSectionRef} className="max-w-full mx-auto px-4 sm:px-6 lg:px-14 xl:px-20 2xl:px-28 mt-8 mb-12 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Featured Products</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Showing {totalProducts > 0 ? (page - 1) * ITEMS_PER_PAGE + 1 : 0}–{Math.min(page * ITEMS_PER_PAGE, totalProducts)} of {totalProducts} genuine medicines & supplies
            </p>
          </div>

          <div className="text-xs sm:text-sm text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full font-medium w-fit">
            Page {page} of {totalPages}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-gray-500 text-sm">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-gray-50 rounded-2xl p-10 text-center">
            <p className="text-gray-500">No products available at the moment.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 md:gap-5">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {/* Pagination Component */}
            {totalPages > 1 && (
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-gray-200">
                <span className="text-xs sm:text-sm text-gray-500">
                  Page <strong className="text-gray-800">{page}</strong> of <strong className="text-gray-800">{totalPages}</strong>
                </span>

                <div className="flex items-center gap-1 sm:gap-2">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page <= 1}
                    className="p-2 sm:px-3 sm:py-2 border border-gray-300 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1"
                    aria-label="Previous Page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  {/* Render Page Numbers */}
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
                    aria-label="Next Page"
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
