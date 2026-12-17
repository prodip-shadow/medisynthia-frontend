"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, ArrowRight, Package, History } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import ProductCard from "@/components/ProductCard";
import { buildInterestQueryParams, syncInterestsWithBackend } from "@/utils/interestTracker";
import { getCategoryPath } from "@/utils/seoUrls";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";
const ITEMS_PER_PAGE = 90;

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
        toast.error(res.data.message || "Failed to fetch banners");
      }
    } catch {
      toast.error("Failed to fetch banners");
    } finally {
      setLoadingAds(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAds();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ads.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentAd((prev) => (prev + 1) % ads.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [ads.length]);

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
    } catch {
      toast.error("Failed to fetch categories");
    } finally {
      setLoadingCategories(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCategories();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const router = useRouter();
  const searchParams = useSearchParams();
  const categoriesScrollRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPagesState, setTotalPagesState] = useState(1);
  const productsSectionRef = useRef(null);

  const [recentPicks, setRecentPicks] = useState([]);
  const [hasRecentInterests, setHasRecentInterests] = useState(false);

  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const totalPages = Math.max(1, totalPagesState || Math.ceil(totalProducts / ITEMS_PER_PAGE) || 1);

  const fetchRecentPicks = useCallback(async () => {
    try {
      await syncInterestsWithBackend();
      const interestQs = buildInterestQueryParams();
      const query = `limit=6${interestQs ? `&${interestQs}` : ""}`;
      const res = await axiosClient.get(`/recommendation/products?${query}`);
      if (res.data?.success && res.data.isPersonalized) {
        setHasRecentInterests(true);
        setRecentPicks((res.data.products || []).slice(0, 6));
      } else {
        setHasRecentInterests(false);
        setRecentPicks([]);
      }
    } catch {
      setHasRecentInterests(false);
      setRecentPicks([]);
    }
  }, []);

  const fetchProducts = useCallback(async (pageNum) => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`/product/getproduct?page=${pageNum}&limit=${ITEMS_PER_PAGE}`);

      if (res.data.success) {
        setProducts(res.data.products || []);
        setTotalProducts(res.data.totalProducts || 0);
        setTotalPagesState(res.data.totalPages || Math.ceil((res.data.totalProducts || 0) / ITEMS_PER_PAGE) || 1);
      } else {
        setProducts([]);
        setTotalProducts(0);
        setTotalPagesState(1);
      }
    } catch {
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecentPicks();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchRecentPicks]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(page);
    }, 0);
    return () => clearTimeout(timer);
  }, [page, fetchProducts]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;
    const params = new URLSearchParams(searchParams.toString());
    if (newPage === 1) {
      params.delete("page");
    } else {
      params.set("page", String(newPage));
    }
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : "/", { scroll: false });
    if (productsSectionRef.current) {
      productsSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollCategories = (dir) => {
    if (!categoriesScrollRef.current) return;
    categoriesScrollRef.current.scrollBy({
      left: dir * 320,
      behavior: "smooth",
    });
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-12 sm:pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-4 sm:pt-6">
        {/* Hero Banner Stage */}
        <section aria-label="Featured offers" className="w-full">
          {loadingAds ? (
            <div className="w-full h-[220px] sm:h-[320px] md:h-[380px] lg:h-[440px] xl:h-[500px] rounded-[12px] sm:rounded-[16px] bg-[#eceff4] border border-[#111827]/[0.08]" />
          ) : ads?.length > 0 ? (
            <div className="relative w-full h-[220px] sm:h-[320px] md:h-[380px] lg:h-[440px] xl:h-[500px] overflow-hidden rounded-[12px] sm:rounded-[16px] border border-[#111827]/[0.08] bg-[#eceff4]">
              <h1 className="sr-only">
                MediSynthia — Online Pharmacy &amp; Healthcare Store in Bangladesh
              </h1>
              {(() => {
                const currentItem = ads[currentAd];
                const rawImg = currentItem?.addImgUrl || "";
                const imgSrc = rawImg
                  ? rawImg.startsWith("http")
                    ? rawImg
                    : `${BACKEND_URL}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`
                  : "/assets/ad1.jpg";

                return (
                  <>
                    <Image
                      src={imgSrc}
                      alt={currentItem?.addDescription || `Banner ${currentAd + 1}`}
                      fill
                      priority
                      quality={95}
                      sizes="100vw"
                      className="object-cover"
                      unoptimized={imgSrc.startsWith("data:") || imgSrc.startsWith("blob:")}
                    />
                    <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                    {currentItem?.addDescription && (
                      <div className="pointer-events-none absolute z-[2] bottom-10 sm:bottom-12 left-4 sm:left-8 right-4 sm:right-16 max-w-2xl">
                        <p className="text-white text-[14px] sm:text-[20px] lg:text-[24px] font-semibold leading-snug drop-shadow-sm line-clamp-2">
                          {currentItem.addDescription}
                        </p>
                      </div>
                    )}
                  </>
                );
              })()}

              {ads.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevAd}
                    aria-label="Previous banner"
                    className="absolute z-10 top-1/2 left-2.5 sm:left-4 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 bg-white/95 hover:bg-white text-[#111827] border border-[#111827]/[0.12] rounded-[8px] shadow-[0_1px_2px_rgba(17,24,39,0.08)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={nextAd}
                    aria-label="Next banner"
                    className="absolute z-10 top-1/2 right-2.5 sm:right-4 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 bg-white/95 hover:bg-white text-[#111827] border border-[#111827]/[0.12] rounded-[8px] shadow-[0_1px_2px_rgba(17,24,39,0.08)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                  </button>

                  <div
                    className="absolute z-10 bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#111827]/45 px-2 py-1.5 rounded-[8px]"
                    role="tablist"
                    aria-label="Banner slides"
                  >
                    {ads.map((ad, idx) => (
                      <button
                        key={ad._id || idx}
                        type="button"
                        role="tab"
                        aria-selected={idx === currentAd}
                        aria-label={`Slide ${idx + 1}`}
                        onClick={() => setCurrentAd(idx)}
                        className={`w-4 sm:w-6 h-1 rounded-[2px] transition-colors duration-150 cursor-pointer ${
                          idx === currentAd
                            ? "bg-white"
                            : "bg-white/40 hover:bg-white/70"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="relative w-full min-h-[240px] sm:h-[340px] md:h-[420px] lg:h-[480px] xl:h-[540px] overflow-hidden rounded-[12px] sm:rounded-[16px] bg-[#111827] border border-[#111827]/[0.12] p-5 sm:p-10 flex flex-col justify-center">
              <div className="max-w-xl space-y-2.5 sm:space-y-3">
                <h1 className="text-[20px] sm:text-[32px] lg:text-[36px] leading-[1.15] tracking-[-0.02em] font-medium text-[#eef0f5]">
                  Verified medicines and medical supplies, delivered
                </h1>
                <p className="text-[13px] sm:text-[15px] leading-5 sm:leading-6 text-[#a3a9b8] max-w-lg">
                  Order authentic prescription medicines, OTC essentials, and clinical supplies across Bangladesh.
                </p>
                <div className="pt-1.5 sm:pt-2 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <Link
                    href="/products"
                    className="h-9 sm:h-10 px-3.5 sm:px-4 bg-[#eef0f5] hover:bg-white text-[#111827] text-[13px] sm:text-[14px] font-medium rounded-[8px] transition-colors duration-150 inline-flex items-center justify-center"
                  >
                    Browse catalog
                  </Link>
                  <Link
                    href="/products?isMedicine=true"
                    className="h-9 sm:h-10 px-3.5 sm:px-4 bg-[#1a1e28] hover:bg-[#232836] text-[#eef0f5] text-[13px] sm:text-[14px] font-medium rounded-[8px] border border-white/[0.12] transition-colors duration-150 inline-flex items-center justify-center"
                  >
                    Medicines
                  </Link>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Shop by Category */}
        <section className="mt-8 sm:mt-10" aria-labelledby="categories-heading">
          <div className="flex items-end justify-between gap-3 mb-4 sm:mb-5">
            <div className="space-y-1 min-w-0">
              <h2
                id="categories-heading"
                className="text-[18px] sm:text-[22px] leading-6 sm:leading-7 tracking-[-0.015em] font-medium text-[#111827]"
              >
                Shop by category
              </h2>
              <p className="text-[13px] sm:text-[14px] leading-5 text-[#4b5565]">
                Browse authentic medicines and healthcare supplies by category
              </p>
            </div>
            <Link
              href="/categories"
              className="text-[13px] sm:text-[14px] font-medium text-[#047857] hover:text-[#065f46] inline-flex items-center gap-1 shrink-0 whitespace-nowrap group transition-colors duration-150"
            >
              All categories
              <ArrowRight
                className="w-4 h-4 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                strokeWidth={1.5}
              />
            </Link>
          </div>

          {loadingCategories ? (
            <div className="flex items-start gap-4 sm:gap-6 overflow-x-auto scrollbar-hide pb-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-2 shrink-0 w-[84px] sm:w-[104px]">
                  <div className="w-[72px] h-[72px] min-[400px]:w-20 min-[400px]:h-20 sm:w-24 sm:h-24 rounded-full bg-[#eceff4] border border-[#111827]/[0.06]" />
                  <div className="h-3.5 w-16 rounded-[4px] bg-[#eceff4]" />
                </div>
              ))}
            </div>
          ) : categories.length === 0 ? (
            <div className="bg-white border border-[#111827]/[0.08] rounded-[12px] py-8 text-center text-[14px] text-[#6b7487]">
              No categories available
            </div>
          ) : (
            <div className="relative group/cat">
              <button
                type="button"
                onClick={() => scrollCategories(-1)}
                aria-label="Scroll categories left"
                className="hidden md:inline-flex items-center justify-center absolute -left-3 top-9 z-10 w-8 h-8 rounded-full bg-white border border-[#111827]/[0.12] shadow-sm text-[#111827] hover:border-[#047857] opacity-0 group-hover/cat:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>

              <div
                ref={categoriesScrollRef}
                className="flex items-start gap-4 sm:gap-6 overflow-x-auto scrollbar-hide pb-2 scroll-smooth"
              >
                {categories.map((cat) => (
                  <Link
                    href={getCategoryPath(cat)}
                    key={cat._id}
                    className="group flex flex-col items-center text-center shrink-0 w-[84px] sm:w-[104px] focus-visible:outline-none"
                  >
                    <div className="w-[72px] h-[72px] min-[400px]:w-20 min-[400px]:h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-white border border-[#111827]/[0.08] group-hover:border-[#047857]/50 group-focus-visible:ring-2 group-focus-visible:ring-[#047857]/40 shadow-[0_1px_2px_rgba(17,24,39,0.04)] mb-2 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]">
                      <Image
                        src={
                          cat.imageUrl
                            ? cat.imageUrl.startsWith("http")
                              ? cat.imageUrl
                              : `${BACKEND_URL}${cat.imageUrl}`
                            : "/assets/catagory1.jpeg"
                        }
                        alt={cat.name}
                        width={96}
                        height={96}
                        quality={90}
                        className="w-full h-full object-cover rounded-full block"
                      />
                    </div>
                    <span className="text-[12px] sm:text-[13px] leading-[16px] sm:leading-[18px] font-medium text-[#111827] group-hover:text-[#047857] line-clamp-2 px-0.5 transition-colors duration-150">
                      {cat.name}
                    </span>
                  </Link>
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollCategories(1)}
                aria-label="Scroll categories right"
                className="hidden md:inline-flex items-center justify-center absolute -right-3 top-9 z-10 w-8 h-8 rounded-full bg-white border border-[#111827]/[0.12] shadow-sm text-[#111827] hover:border-[#047857] opacity-0 group-hover/cat:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          )}
        </section>

        {/* Based on Your Recent Searches (1 Row Personalized Section) */}
        {hasRecentInterests && recentPicks.length > 0 && (
          <section className="mt-10 sm:mt-12" aria-labelledby="recent-picks-heading">
            <div className="flex items-end justify-between gap-3 mb-4 sm:mb-5">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-[#047857] shrink-0" strokeWidth={1.75} />
                  <h2
                    id="recent-picks-heading"
                    className="text-[18px] sm:text-[22px] leading-6 sm:leading-7 tracking-[-0.015em] font-medium text-[#111827]"
                  >
                    Based on your recent searches
                  </h2>
                </div>
                <p className="text-[13px] sm:text-[14px] leading-5 text-[#4b5565]">
                  Medicines and alternatives matched to your latest searches
                </p>
              </div>
              <Link
                href="/recommended"
                className="text-[13px] sm:text-[14px] font-medium text-[#047857] hover:text-[#065f46] inline-flex items-center gap-1 shrink-0 whitespace-nowrap group transition-colors duration-150"
              >
                All recent picks
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {recentPicks.map((product) => (
                <ProductCard key={product._id} product={{ ...product, isRecommended: false }} />
              ))}
            </div>
          </section>
        )}

        {/* Featured Products */}
        <section
          ref={productsSectionRef}
          className="mt-10 sm:mt-12 scroll-mt-24"
          aria-labelledby="featured-heading"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4 sm:mb-5">
            <div className="space-y-1">
              <div className="flex items-baseline gap-2.5 sm:gap-3 flex-wrap">
                <h2
                  id="featured-heading"
                  className="text-[18px] sm:text-[22px] leading-6 sm:leading-7 tracking-[-0.015em] font-medium text-[#111827]"
                >
                  Featured products
                </h2>
                {!loading && totalProducts > 0 && (
                  <span className="font-mono text-[12px] sm:text-[13px] leading-5 text-[#6b7487] tabular-nums">
                    {(page - 1) * ITEMS_PER_PAGE + 1}–
                    {Math.min(page * ITEMS_PER_PAGE, totalProducts)} of {totalProducts}
                  </span>
                )}
              </div>
              <p className="text-[13px] sm:text-[14px] leading-5 text-[#4b5565]">
                Verified medicines and healthcare essentials ready for delivery
              </p>
            </div>

            <div className="flex items-center gap-4">
              {!loading && totalPages > 1 && (
                <span className="font-mono text-[12px] leading-4 text-[#6b7487] tabular-nums">
                  Page {page} of {totalPages}
                </span>
              )}
              <Link
                href="/products"
                className="text-[13px] sm:text-[14px] font-medium text-[#047857] hover:text-[#065f46] inline-flex items-center gap-1 shrink-0 whitespace-nowrap group transition-colors duration-150"
              >
                All products
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </div>

          {loading ? (
            <div
              aria-label="Loading products"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4"
            >
              {Array.from({ length: 12 }, (_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-[16px] p-8 sm:p-10 text-center border border-[#111827]/[0.08] max-w-md mx-auto">
              <div className="w-12 h-12 bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[12px] flex items-center justify-center mx-auto mb-4 text-[#4b5565]">
                <Package className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h3 className="text-[16px] leading-6 font-medium text-[#111827]">
                No products available right now
              </h3>
              <p className="text-[14px] leading-5 text-[#4b5565] mt-1">
                Check back shortly as our catalog updates
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-8 sm:mt-10 pt-6 border-t border-[#111827]/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <span className="font-mono text-[12px] leading-4 text-[#6b7487] tabular-nums">
                    Page {page} of {totalPages}
                  </span>

                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page <= 1}
                      aria-label="Previous page"
                      className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] rounded-[8px] text-[13px] font-medium text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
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
                              <span className="px-1.5 sm:px-2 font-mono text-[12px] text-[#6b7487]">
                                ...
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handlePageChange(pageNum)}
                              aria-current={page === pageNum ? "page" : undefined}
                              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-[8px] font-mono text-[12px] sm:text-[13px] font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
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
                      aria-label="Next page"
                      className="h-8 sm:h-9 px-2.5 sm:px-3 bg-white border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] rounded-[8px] text-[13px] font-medium text-[#111827] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="w-4 h-4 text-[#6b7487]" strokeWidth={1.5} />
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
