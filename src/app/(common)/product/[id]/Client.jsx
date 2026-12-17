'use client';

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import ProductCard from "@/components/ProductCard";
import { confirmAction } from "@/utils/confirmAlert";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Phone,
  Minus,
  Plus,
  ShoppingCart,
  ShieldCheck,
  Truck,
  CheckCircle2,
  RotateCcw,
  AlertTriangle,
  Star,
  Package,
} from "lucide-react";
import { trackCategoryView, trackProductView } from "@/utils/interestTracker";
import { getCategoryPath } from "@/utils/seoUrls";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

function resolveImageUrl(rawUrl) {
  if (!rawUrl) return "";
  if (rawUrl.startsWith("http")) return rawUrl;
  return `${BACKEND_URL}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
}

function ProductDetailsSkeleton() {
  return (
    <div className="min-h-screen bg-[#f5f7fa] pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-4 sm:pt-6">
        <div className="h-4 w-56 rounded-[4px] bg-[#eceff4] mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
          <div className="lg:col-span-7 space-y-4">
            <div className="w-full aspect-[4/3] sm:aspect-[16/11] rounded-[16px] bg-[#eceff4] border border-[#111827]/[0.08]" />
            <div className="flex gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="w-16 h-16 rounded-[8px] bg-[#eceff4] border border-[#111827]/[0.08]"
                />
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#111827]/[0.08] rounded-[16px] p-5 sm:p-6 space-y-5">
              <div className="h-4 w-32 rounded-[4px] bg-[#eceff4]" />
              <div className="h-8 w-4/5 rounded-[6px] bg-[#eceff4]" />
              <div className="h-4 w-1/2 rounded-[4px] bg-[#f5f7fa]" />
              <div className="h-24 w-full rounded-[12px] bg-[#f5f7fa]" />
              <div className="h-11 w-full rounded-[8px] bg-[#eceff4]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailsClient({ id, initialProduct = null }) {
  const [product, setProduct] = useState(initialProduct);
  const [currentCategory, setCurrentCategory] = useState(
    initialProduct?.category?._id || initialProduct?.category || null
  );
  const [currentSubCategory, setCurrentSubCategory] = useState(
    initialProduct?.subCategory?._id || initialProduct?.subCategory || null
  );
  const [loading, setLoading] = useState(!initialProduct);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedTab, setSelectedTab] = useState("specs");
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [showAllClinical, setShowAllClinical] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ content: "", rating: 5 });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editRating, setEditRating] = useState(5);
  const [currentUser, setCurrentUser] = useState(null);

  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const checkAuth = useCallback(async () => {
    if (typeof window === "undefined") return;
    if (isAuthenticated) {
      try {
        const res = await axiosClient.get("/user/profile");
        if (res.data.success) {
          setCurrentUser(res.data.data);
        }
      } catch {
        setCurrentUser(null);
      }
    } else {
      setCurrentUser(null);
    }
  }, [isAuthenticated]);

  const fetchReviews = useCallback(
    async (realProdId) => {
      const targetId = realProdId || product?._id || id;
      try {
        const res = await axiosClient.get(`/user/comment/${targetId}`);
        if (res.data.success) {
          setReviews(res.data.data || []);
        }
      } catch {
        // silent
      }
    },
    [id, product?._id]
  );

  const fetchProduct = useCallback(async () => {
    setLoading(true);
    setActiveImageIndex(0);
    const encodedId = encodeURIComponent(id);
    try {
      let res;
      try {
        res = await axiosClient.get(`/product/slug/${encodedId}`);
      } catch {
        res = await axiosClient.get(`/product/getproduct/${encodedId}`);
      }

      if (res.data?.success && res.data.product) {
        const prod = res.data.product;
        setProduct(prod);
        const catId = prod.category?._id || prod.category;
        const subId = prod.subCategory?._id || prod.subCategory;
        setCurrentCategory(catId);
        setCurrentSubCategory(subId);
        trackCategoryView({ categoryId: catId, subCategoryId: subId });
        trackProductView({
          productId: prod._id,
          genericName: prod.productGeneric,
          categoryId: catId,
          subCategoryId: subId,
        });
        fetchReviews(prod._id);
      } else {
        toast.error(res.data?.message || "Product not found");
      }
    } catch {
      toast.error("Failed to fetch product details");
    } finally {
      setLoading(false);
    }
  }, [id, fetchReviews]);

  const fetchRelatedProducts = useCallback(async () => {
    if (!product?._id) return;
    const TARGET_LIMIT = 10;
    const collected = [];
    const seenIds = new Set([String(product._id)]);

    const appendUnique = (items = []) => {
      for (const item of items) {
        const pid = String(item?._id || "");
        if (!pid || seenIds.has(pid)) continue;
        seenIds.add(pid);
        collected.push(item);
        if (collected.length >= TARGET_LIMIT) break;
      }
    };

    try {
      // Priority 1: Same Generic Name (Alternative brands)
      if (product.productGeneric) {
        const genericVal =
          typeof product.productGeneric === "object"
            ? product.productGeneric._id || product.productGeneric.name
            : product.productGeneric;
        if (genericVal) {
          const res = await axiosClient.get(
            `/product/getproduct?productGeneric=${encodeURIComponent(genericVal)}&exclude=${product._id}&limit=10`
          );
          if (res.data?.success) appendUnique(res.data.products || []);
        }
      }

      // Priority 2: Same Subcategory
      if (collected.length < TARGET_LIMIT && currentSubCategory) {
        const res = await axiosClient.get(
          `/product/getproduct?subCategory=${encodeURIComponent(currentSubCategory)}&exclude=${product._id}&limit=10`
        );
        if (res.data?.success) appendUnique(res.data.products || []);
      }

      // Priority 3: Same Category
      if (collected.length < TARGET_LIMIT && currentCategory) {
        const res = await axiosClient.get(
          `/product/getproduct?category=${encodeURIComponent(currentCategory)}&exclude=${product._id}&limit=10`
        );
        if (res.data?.success) appendUnique(res.data.products || []);
      }

      // Priority 4: Popular / In-Stock Fallback so section is never empty
      if (collected.length < TARGET_LIMIT) {
        const res = await axiosClient.get(
          `/product/getproduct?exclude=${product._id}&limit=10`
        );
        if (res.data?.success) appendUnique(res.data.products || []);
      }

      // Keep In-Stock products first while preserving priority order
      const sorted = [
        ...collected.filter((p) => p.isAvailable !== false),
        ...collected.filter((p) => p.isAvailable === false),
      ].slice(0, TARGET_LIMIT);

      setRelatedProducts(sorted);
    } catch {
      setRelatedProducts([]);
    }
  }, [product, currentCategory, currentSubCategory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      checkAuth();
      if (initialProduct) {
        const catId = initialProduct.category?._id || initialProduct.category;
        const subId = initialProduct.subCategory?._id || initialProduct.subCategory;
        trackCategoryView({ categoryId: catId, subCategoryId: subId });
        trackProductView({
          productId: initialProduct._id,
          genericName: initialProduct.productGeneric,
          categoryId: catId,
          subCategoryId: subId,
        });
        fetchReviews(initialProduct._id);
        return;
      }
      fetchProduct();
    }, 0);
    return () => clearTimeout(timer);
  }, [checkAuth, fetchProduct, initialProduct, fetchReviews]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRelatedProducts();
    }, 0);
    return () => clearTimeout(timer);
  }, [currentCategory, currentSubCategory, fetchRelatedProducts]);

  if (loading) return <ProductDetailsSkeleton />;

  if (!product) {
    return (
      <div className="min-h-screen bg-[#f5f7fa] text-[#111827] py-16 px-4">
        <div className="bg-white rounded-[16px] p-10 text-center border border-[#111827]/[0.08] max-w-md mx-auto">
          <div className="w-12 h-12 bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[12px] flex items-center justify-center mx-auto mb-4 text-[#4b5565]">
            <Package className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <h1 className="text-[18px] leading-6 font-medium text-[#111827]">
            Product not found
          </h1>
          <p className="text-[14px] leading-5 text-[#4b5565] mt-2 mb-6">
            This item may have been removed or is no longer listed.
          </p>
          <Link
            href="/products"
            className="h-10 px-4 inline-flex items-center justify-center bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[14px] font-medium transition-colors duration-150"
          >
            Browse all products
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      toast.error("Please login to submit a review");
      return;
    }
    if (!newReview.rating) {
      toast.error("Please select a rating");
      return;
    }
    if (!newReview.content.trim()) {
      toast.error("Please write a review");
      return;
    }
    if (newReview.content.length < 5) {
      toast.error("Review must be at least 5 characters");
      return;
    }

    setIsSubmittingReview(true);
    try {
      const res = await axiosClient.post("/user/comment", {
        productId: product._id,
        content: newReview.content,
        rating: newReview.rating,
      });
      if (res.data.success) {
        toast.success("Review submitted successfully");
        setNewReview({ content: "", rating: 5 });
        fetchReviews(product._id);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleUpdateReview = async (reviewId) => {
    if (!editRating) {
      toast.error("Please select a rating");
      return;
    }
    if (!editContent.trim()) {
      toast.error("Please write a review");
      return;
    }
    if (editContent.length < 5) {
      toast.error("Review must be at least 5 characters");
      return;
    }

    try {
      const res = await axiosClient.put(`/user/comment/${reviewId}`, {
        content: editContent,
        rating: editRating,
      });
      if (res.data.success) {
        toast.success("Review updated successfully");
        setEditingReviewId(null);
        fetchReviews();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update review");
    }
  };

  const handleDeleteReview = async (reviewId) => {
    const confirmed = await confirmAction({
      title: "Delete review?",
      text: "Are you sure you want to delete this review?",
      confirmButtonText: "Yes, delete",
    });
    if (!confirmed) {
      return;
    }

    try {
      const res = await axiosClient.delete(`/user/comment/${reviewId}`);
      if (res.data.success) {
        toast.success("Review deleted successfully");
        fetchReviews();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete review");
    }
  };

  const startEditing = (review) => {
    setEditingReviewId(review._id);
    setEditContent(review.content);
    setEditRating(review.rating);
  };

  const galleryImages =
    product.images && product.images.length > 0
      ? product.images.map(resolveImageUrl).filter(Boolean)
      : product.productImgUrl
      ? [resolveImageUrl(product.productImgUrl)]
      : [];

  const safeImageIndex =
    activeImageIndex < galleryImages.length ? activeImageIndex : 0;
  const activeImageSrc = galleryImages[safeImageIndex] || "";

  const unitPrice = Number(product?.productPrice) || 0;
  const discountPct = Number(product?.discountPercentage) || 0;
  const effectiveUnitPrice =
    discountPct > 0
      ? Number((unitPrice * (1 - discountPct / 100)).toFixed(2))
      : unitPrice;
  const totalPrice = Number((effectiveUnitPrice * quantity).toFixed(2));
  const totalSavings = Number(((unitPrice - effectiveUnitPrice) * quantity).toFixed(2));

  const genericLabel =
    typeof product.productGeneric === "object"
      ? product.productGeneric?.name || ""
      : product.productGeneric || "";
  const categoryName = product.category?.name || "";
  const subCategoryName = product.subCategory?.name || "";

  const handlePrevImage = () => {
    if (galleryImages.length <= 1) return;
    setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleNextImage = () => {
    if (galleryImages.length <= 1) return;
    setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-4 sm:pt-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px] leading-5 text-[#6b7487] flex-wrap mb-5 sm:mb-6"
        >
          <Link href="/" className="hover:text-[#111827] transition-colors duration-150">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#6b7487]" strokeWidth={1.5} />
          <Link
            href="/products"
            className="hover:text-[#111827] transition-colors duration-150"
          >
            All products
          </Link>
          {categoryName && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-[#6b7487]" strokeWidth={1.5} />
              <Link
                href={getCategoryPath(product.category || categoryName)}
                className="hover:text-[#111827] transition-colors duration-150 capitalize"
              >
                {categoryName}
              </Link>
            </>
          )}
          {categoryName && subCategoryName && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-[#6b7487]" strokeWidth={1.5} />
              <Link
                href={getCategoryPath(
                  product.category || categoryName,
                  product.subCategory || subCategoryName
                )}
                className="hover:text-[#111827] transition-colors duration-150 capitalize"
              >
                {subCategoryName}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-[#6b7487]" strokeWidth={1.5} />
          <span className="text-[#111827] font-medium line-clamp-1">
            {product.productName}
          </span>
        </nav>

        {/* Main 2-Column Product Sheet (Buy Box appears right after gallery on mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* 1. Image Gallery */}
          <div className="lg:col-span-7 order-1 space-y-3">
              <div className="relative w-full aspect-[16/10] sm:aspect-[16/11] bg-white border border-[#111827]/[0.08] rounded-[16px] overflow-hidden shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
                {activeImageSrc ? (
                  <Image
                    src={activeImageSrc}
                    alt={`${product.productName} view ${safeImageIndex + 1}`}
                    fill
                    priority
                    quality={90}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-contain sm:object-cover bg-[#ffffff]"
                    unoptimized={activeImageSrc.startsWith("data:") || activeImageSrc.startsWith("blob:")}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#f5f7fa] text-[#6b7487]">
                    <Package className="w-10 h-10" strokeWidth={1.5} />
                  </div>
                )}

                {discountPct > 0 && unitPrice > 0 && (
                  <span className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-white/95 text-[#dc2626] border border-[#111827]/[0.08] font-mono text-[12px] leading-4 font-medium tabular-nums px-2.5 py-1 rounded-[6px] shadow-[0_1px_2px_rgba(17,24,39,0.05)]">
                    -{Math.round(discountPct)}%
                  </span>
                )}

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      aria-label="Previous image"
                      className="absolute top-1/2 left-3 -translate-y-1/2 w-9 h-9 bg-white/95 hover:bg-white text-[#111827] border border-[#111827]/[0.12] rounded-[8px] shadow-[0_1px_2px_rgba(17,24,39,0.08)] inline-flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                    >
                      <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      aria-label="Next image"
                      className="absolute top-1/2 right-3 -translate-y-1/2 w-9 h-9 bg-white/95 hover:bg-white text-[#111827] border border-[#111827]/[0.12] rounded-[8px] shadow-[0_1px_2px_rgba(17,24,39,0.08)] inline-flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                    >
                      <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </>
                )}
              </div>

              {galleryImages.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-1">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`w-16 h-16 shrink-0 rounded-[8px] overflow-hidden bg-white border transition-colors duration-150 cursor-pointer ${
                        idx === safeImageIndex
                          ? "border-[#047857] ring-2 ring-[#047857]/20"
                          : "border-[#111827]/[0.08] hover:border-[#111827]/[0.2]"
                      }`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${product.productName} thumbnail ${idx + 1}`}
                        width={64}
                        height={64}
                        quality={80}
                        className="w-full h-full object-cover block"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

          {/* 3. Details & Clinical Information (below Buy Box on mobile, below Gallery on desktop) */}
          <div className="lg:col-span-7 order-3 space-y-6">
            {/* Group 1: Overview & Key Specifications */}
            <div className="bg-white border border-[#111827]/[0.08] rounded-[16px] overflow-hidden shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
              <div className="px-5 py-3.5 border-b border-[#111827]/[0.08] bg-[#f5f7fa] flex items-center justify-between gap-2">
                <h2 className="text-[15px] font-semibold text-[#111827]">
                  Specifications &amp; Overview
                </h2>
                <div className="flex items-center gap-1.5" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedTab === "specs"}
                    onClick={() => setSelectedTab("specs")}
                    className={`px-3 py-1 rounded-[8px] text-[12px] font-medium transition-colors cursor-pointer ${
                      selectedTab === "specs"
                        ? "bg-[#047857] text-white"
                        : "bg-white text-[#4b5565] border border-[#111827]/[0.08] hover:text-[#111827]"
                    }`}
                  >
                    Specifications
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedTab === "description"}
                    onClick={() => setSelectedTab("description")}
                    className={`px-3 py-1 rounded-[8px] text-[12px] font-medium transition-colors cursor-pointer ${
                      selectedTab === "description"
                        ? "bg-[#047857] text-white"
                        : "bg-white text-[#4b5565] border border-[#111827]/[0.08] hover:text-[#111827]"
                    }`}
                  >
                    Overview
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-5">
                {selectedTab === "description" ? (
                  <>
                    {product.productDescription && product.productDescription.trim() && (
                      <p className="text-[14px] sm:text-[15px] leading-6 text-[#374151] whitespace-pre-line">
                        {product.productDescription}
                      </p>
                    )}

                    {/* Quick Spec Pills Grid */}
                    {(genericLabel ||
                      product.strength ||
                      product.dosageForm ||
                      product.dose ||
                      product.packSize ||
                      product.sellingUnit ||
                      product.manufacturer ||
                      product.productSuplier ||
                      product.productSupplierName) && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
                        {genericLabel && (
                          <div className="rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] p-3">
                            <span className="text-[11px] text-[#6b7487] block">Generic</span>
                            <span className="text-[13px] font-medium text-[#111827]">{genericLabel}</span>
                          </div>
                        )}
                        {product.strength && (
                          <div className="rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] p-3">
                            <span className="text-[11px] text-[#6b7487] block">Strength</span>
                            <span className="text-[13px] font-mono font-medium text-[#111827]">{product.strength}</span>
                          </div>
                        )}
                        {(product.dosageForm || product.dose) && (
                          <div className="rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] p-3">
                            <span className="text-[11px] text-[#6b7487] block">Dosage Form</span>
                            <span className="text-[13px] font-medium text-[#111827]">
                              {product.dosageForm || product.dose}
                            </span>
                          </div>
                        )}
                        {product.packSize && (
                          <div className="rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] p-3">
                            <span className="text-[11px] text-[#6b7487] block">Pack Size</span>
                            <span className="text-[13px] font-medium text-[#111827]">{product.packSize}</span>
                          </div>
                        )}
                        {product.sellingUnit && (
                          <div className="rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] p-3">
                            <span className="text-[11px] text-[#6b7487] block">Selling Unit</span>
                            <span className="text-[13px] font-medium text-[#111827]">{product.sellingUnit}</span>
                          </div>
                        )}
                        {(product.manufacturer || product.productSuplier || product.productSupplierName) && (
                          <div className="rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] p-3">
                            <span className="text-[11px] text-[#6b7487] block">Manufacturer</span>
                            <span className="text-[13px] font-medium text-[#111827]">
                              {product.manufacturer || product.productSuplier || product.productSupplierName}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {product.storageConditions && product.storageConditions.trim() && (
                      <div className="bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[12px] p-4 space-y-2">
                        <h3 className="text-[13px] font-semibold text-[#111827]">
                          Storage &amp; Safe Handling
                        </h3>
                        <p className="text-[13px] leading-5 text-[#4b5565] whitespace-pre-line">
                          {product.storageConditions}
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="border border-[#111827]/[0.08] rounded-[12px] overflow-hidden divide-y divide-[#111827]/[0.08] text-[13px] sm:text-[14px]">
                    <div className="px-4 py-3 flex justify-between gap-4 bg-[#f5f7fa]">
                      <span className="text-[#6b7487]">Product name</span>
                      <span className="font-medium text-[#111827] text-right">
                        {product.productName}
                      </span>
                    </div>
                    {genericLabel && (
                      <div className="px-4 py-3 flex justify-between gap-4 bg-white">
                        <span className="text-[#6b7487]">Active generic component</span>
                        <span className="font-medium text-[#111827] text-right">
                          {genericLabel}
                        </span>
                      </div>
                    )}
                    {(product.manufacturer || product.productSuplier || product.productSupplierName) && (
                      <div className="px-4 py-3 flex justify-between gap-4 bg-[#f5f7fa]">
                        <span className="text-[#6b7487]">Manufacturer / Supplier</span>
                        <span className="font-medium text-[#111827] text-right">
                          {product.manufacturer || product.productSuplier || product.productSupplierName}
                        </span>
                      </div>
                    )}
                    {product.sellingUnit && (
                      <div className="px-4 py-3 flex justify-between gap-4 bg-white">
                        <span className="text-[#6b7487]">Selling unit</span>
                        <span className="font-medium text-[#111827] text-right">
                          {product.sellingUnit}
                        </span>
                      </div>
                    )}
                    {product.strength && (
                      <div className="px-4 py-3 flex justify-between gap-4 bg-white">
                        <span className="text-[#6b7487]">Strength</span>
                        <span className="font-mono tabular-nums font-medium text-[#111827] text-right">
                          {product.strength}
                        </span>
                      </div>
                    )}
                    {(product.dosageForm || product.dose) && (
                      <div className="px-4 py-3 flex justify-between gap-4 bg-[#f5f7fa]">
                        <span className="text-[#6b7487]">Dosage form</span>
                        <span className="font-medium text-[#111827] text-right">
                          {product.dosageForm || product.dose}
                        </span>
                      </div>
                    )}
                    {product.packSize && (
                      <div className="px-4 py-3 flex justify-between gap-4 bg-white">
                        <span className="text-[#6b7487]">Pack size</span>
                        <span className="font-medium text-[#111827] text-right">
                          {product.packSize}
                        </span>
                      </div>
                    )}
                    <div className="px-4 py-3 flex justify-between gap-4 bg-[#f5f7fa]">
                      <span className="text-[#6b7487]">Stock availability</span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            product.isAvailable ? "bg-[#16a34a]" : "bg-[#dc2626]"
                          }`}
                          aria-hidden="true"
                        />
                        {product.isAvailable ? "Available in stock" : "Out of stock"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* MedEx-style Clinical & Medical Monograph Sections */}
            {(() => {
              const allClinicalSections = [
                { title: "Indications", value: product.indications },
                { title: "Dosage & Administration", value: product.dosageAdministration },
                { title: "Side Effects", value: product.sideEffect },
                { title: "Pharmacology", value: product.pharmacology },
                { title: "Drug Interactions", value: product.drugInteractions },
                { title: "Contraindications", value: product.contraindications },
                { title: "Precautions & Warnings", value: product.precautionsWarnings },
                { title: "Pregnancy & Lactation", value: product.pregnancyLactation },
                { title: "Storage Conditions", value: product.storageConditions },
              ].filter((sec) => sec.value && String(sec.value).trim());

              if (allClinicalSections.length === 0) return null;

              const INITIAL_COUNT = 2;
              const hasMore = allClinicalSections.length > INITIAL_COUNT;
              const visibleSections = showAllClinical
                ? allClinicalSections
                : allClinicalSections.slice(0, INITIAL_COUNT);

              return (
                <div className="bg-white border border-[#111827]/[0.08] rounded-[16px] overflow-hidden shadow-[0_1px_2px_rgba(17,24,39,0.04)]">
                  <div className="px-5 py-3.5 border-b border-[#111827]/[0.08] bg-[#f5f7fa] flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-[15px] font-semibold text-[#111827]">
                      Clinical &amp; Medicine Information
                    </h2>
                    {product.isMedicine && (
                      <span className="text-[11px] font-medium text-[#047857] bg-[#047857]/10 px-2.5 py-0.5 rounded-full">
                        রেজিস্টার্ড চিকিৎসকের পরামর্শ মোতাবেক ঔষধ সেবন করুন
                      </span>
                    )}
                  </div>
                  <div className="divide-y divide-[#111827]/[0.08]">
                    {visibleSections.map((sec) => (
                      <div key={sec.title} className="p-4 sm:p-5 space-y-1.5">
                        <h3 className="text-[14px] font-semibold text-[#047857]">
                          {sec.title}
                        </h3>
                        <p className="text-[13.5px] leading-6 text-[#374151] whitespace-pre-line">
                          {sec.value}
                        </p>
                      </div>
                    ))}
                  </div>
                  {hasMore && (
                    <div className="px-5 py-3 border-t border-[#111827]/[0.08] bg-[#f5f7fa]/60 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setShowAllClinical((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-[#047857]/30 bg-white hover:bg-[#047857]/5 text-[13px] font-semibold text-[#047857] transition-colors cursor-pointer"
                      >
                        {showAllClinical
                          ? "Show Less"
                          : `See More (${allClinicalSections.length - INITIAL_COUNT} more details)`}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* 2. Unified Sticky Dispensary Buy Box (Appears right below image on mobile, sticky right column on desktop) */}
          <div className="lg:col-span-5 lg:row-span-2 lg:sticky lg:top-24 order-2">
            <div className="bg-white border border-[#111827]/[0.08] rounded-[16px] p-3.5 sm:p-6 shadow-[0_1px_2px_rgba(17,24,39,0.04)] space-y-3 sm:space-y-4">
              {/* Category & Supplier Meta */}
              <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#eceff4] text-[#4b5565] text-[11px] sm:text-[12px] leading-4 font-medium rounded-[6px]">
                    {categoryName || "Healthcare"}
                  </span>
                  {subCategoryName && (
                    <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#6b7487] text-[11px] sm:text-[12px] leading-4 font-medium rounded-[6px]">
                      {subCategoryName}
                    </span>
                  )}
                </div>

                <span className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] leading-4 text-[#4b5565]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      product.isAvailable ? "bg-[#16a34a]" : "bg-[#dc2626]"
                    }`}
                    aria-hidden="true"
                  />
                  {product.isAvailable ? "In stock" : "Out of stock"}
                </span>
              </div>

              {/* Title, Generic, Manufacturer */}
              <div className="space-y-1">
                <h1 className="text-[19px] sm:text-[26px] lg:text-[28px] leading-[1.2] tracking-[-0.015em] font-medium text-[#111827]">
                  {product.productName}
                </h1>
                {genericLabel && (
                  <p className="text-[13px] sm:text-[14px] leading-5 text-[#047857] font-medium">
                    Generic: {genericLabel}
                  </p>
                )}
                {(product.manufacturer || product.productSupplierName || product.productSuplier) && (
                  <div className="flex items-center gap-1.5 text-[12px] sm:text-[13px] leading-4 text-[#4b5565]">
                    <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6b7487] shrink-0" strokeWidth={1.5} />
                    <span className="truncate">{product.manufacturer || product.productSupplierName || product.productSuplier}</span>
                  </div>
                )}
              </div>

              {/* Pricing & Add to Cart Controls */}
              <div className="pt-2.5 sm:pt-4 border-t border-[#111827]/[0.08] flex flex-col gap-2.5 sm:gap-4">
                {unitPrice <= 0 ? (
                  <div className="space-y-2.5 sm:space-y-3">
                    <div className="bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[12px] p-3 sm:p-4 space-y-1">
                      <div className="flex items-center gap-2 text-[#111827] font-medium text-[14px] sm:text-[15px]">
                        <Phone className="w-4 h-4 text-[#6b7487]" strokeWidth={1.5} />
                        Price on call
                      </div>
                      <p className="text-[12.5px] sm:text-[13px] leading-5 text-[#4b5565]">
                        This medical item or kit requires quotation or prescription review. Call our hotline for pricing and availability.
                      </p>
                    </div>

                    <a
                      href="tel:+8801714153444"
                      className="w-full h-11 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.08] font-medium px-4 rounded-[8px] transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] flex items-center justify-center gap-2 text-[13.5px] sm:text-[14px]"
                    >
                      <Phone className="w-4 h-4 text-[#4b5565]" strokeWidth={1.5} />
                      Call hotline: +880 1714-153444
                    </a>
                    <p className="font-mono text-[11.5px] sm:text-[12px] text-[#6b7487] text-center tabular-nums">
                      Available 9:00 AM – 11:00 PM for medical inquiries
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Unit / Strip / Pack Breakdown: below Add to Cart on phone, above price on laptop */}
                    {(product.unitPrice > 0 || product.stripPrice > 0 || product.packPriceInfo) && (
                      <div className="order-3 lg:order-1 grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] p-2.5 sm:p-3 text-[12px]">
                        {product.unitPrice > 0 && (
                          <div>
                            <span className="text-[#6b7487] block text-[11px]">Unit Price</span>
                            <span className="font-mono font-semibold text-[#111827] tabular-nums">
                              ৳ {Number(product.unitPrice).toFixed(2)}
                            </span>
                          </div>
                        )}
                        {product.stripPrice > 0 && (
                          <div>
                            <span className="text-[#6b7487] block text-[11px]">Strip Price</span>
                            <span className="font-mono font-semibold text-[#111827] tabular-nums">
                              ৳ {Number(product.stripPrice).toFixed(2)}
                            </span>
                          </div>
                        )}
                        {product.packPriceInfo && (
                          <div className="col-span-2 sm:col-span-1">
                            <span className="text-[#6b7487] block text-[11px]">Pack / Box</span>
                            <span className="font-mono font-semibold text-[#047857] tabular-nums">
                              {product.packPriceInfo}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="order-1 lg:order-2">
                      {discountPct > 0 ? (
                        <div className="flex items-baseline justify-between gap-2 sm:gap-3">
                          <div className="space-y-0.5">
                            <span className="hidden lg:block text-[12px] text-[#6b7487]">
                              Sale price {product.sellingUnit ? `per ${product.sellingUnit}` : "per unit"}
                            </span>
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <span className="font-mono tabular-nums text-[22px] sm:text-[28px] leading-7 sm:leading-8 font-semibold lg:font-medium text-[#111827]">
                                ৳{effectiveUnitPrice.toFixed(2)}
                              </span>
                              <span className="font-mono tabular-nums text-[13px] sm:text-[15px] line-through text-[#6b7487]">
                                ৳{unitPrice.toFixed(2)}
                              </span>
                              {product.sellingUnit && (
                                <span className="text-[12px] sm:text-[13px] text-[#6b7487]">
                                  / {product.sellingUnit}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="hidden lg:block text-[12px] text-[#6b7487]">
                              You save
                            </span>
                            <span className="font-mono tabular-nums text-[12px] sm:text-[15px] font-medium text-[#16a34a] shrink-0">
                              <span className="lg:hidden">Save </span>৳{totalSavings.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono tabular-nums text-[22px] sm:text-[28px] leading-7 sm:leading-8 font-semibold lg:font-medium text-[#111827]">
                            ৳{unitPrice.toFixed(2)}
                          </span>
                          <span className="text-[12.5px] sm:text-[13px] text-[#6b7487]">
                            / {product.sellingUnit || "unit"}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Quantity Stepper + Add to Cart: side-by-side on phone, stacked full-width on laptop */}
                    <div className="order-2 lg:order-3 flex items-center gap-2 lg:flex-col lg:items-stretch lg:gap-4">
                      <div className="inline-flex items-center justify-between bg-[#f5f7fa] rounded-[10px] lg:rounded-[12px] p-1 lg:p-3 border border-[#111827]/[0.1] lg:border-[#111827]/[0.08] shrink-0 h-11 lg:h-auto">
                        <div className="inline-flex items-center bg-white rounded-[8px] p-0.5 lg:p-1 border border-[#111827]/[0.06] lg:border-[#111827]/[0.08]">
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center rounded-[7px] lg:rounded-[6px] bg-white hover:bg-[#eceff4] text-[#111827] transition-colors duration-150 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                          <input
                            type="number"
                            value={quantity}
                            onChange={(e) => {
                              const newQty = Math.max(1, parseInt(e.target.value) || 1);
                              setQuantity(newQty);
                            }}
                            min="1"
                            aria-label="Item quantity"
                            className="w-10 sm:w-12 text-center font-mono tabular-nums text-[13.5px] sm:text-[14px] font-semibold lg:font-medium text-[#111827] outline-none bg-transparent"
                          />
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => q + 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center rounded-[7px] lg:rounded-[6px] bg-white hover:bg-[#eceff4] text-[#111827] transition-colors duration-150 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                        </div>

                        <div className="hidden lg:block text-right">
                          <span className="text-[12px] text-[#6b7487] block">
                            Total ({quantity} {quantity > 1 ? "units" : "unit"})
                          </span>
                          <span className="font-mono tabular-nums text-[18px] leading-6 font-medium text-[#047857]">
                            ৳{totalPrice.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!product.isAvailable}
                        onClick={() =>
                          addToCart({
                            productId: product._id,
                            quantity,
                            price: effectiveUnitPrice,
                            name: product.productName,
                            image: product.productImgUrl,
                            sellingUnit: product.sellingUnit || "",
                          })
                        }
                        className="flex-1 lg:flex-none lg:w-full min-w-0 h-11 bg-[#047857] hover:bg-[#065f46] text-white font-medium px-3 sm:px-4 rounded-[10px] lg:rounded-[8px] transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100 flex items-center justify-center gap-1.5 sm:gap-2 text-[13px] sm:text-[14px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 focus-visible:ring-offset-1"
                      >
                        <ShoppingCart className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        {product.isAvailable ? (
                          <span className="truncate">
                            Add to cart ·{" "}
                            <span className="font-mono tabular-nums">
                              ৳{totalPrice.toFixed(2)}
                            </span>
                          </span>
                        ) : (
                          "Out of stock"
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Compact Strength / Dosage Summary */}
              {(product.strength || product.dose || product.dosageForm) && (
                <div className="grid grid-cols-2 gap-2.5 bg-[#f5f7fa] p-3 rounded-[12px] border border-[#111827]/[0.08] text-[12.5px] sm:text-[13px]">
                  {product.strength && (
                    <div className="min-w-0">
                      <span className="text-[#6b7487] block text-[11px]">
                        Strength / potency
                      </span>
                      <span className="font-mono tabular-nums font-medium text-[#111827] break-words">
                        {product.strength}
                      </span>
                    </div>
                  )}
                  {(product.dosageForm || product.dose) && (
                    <div className="min-w-0">
                      <span className="text-[#6b7487] block text-[11px]">
                        Dosage form
                      </span>
                      <span className="font-medium text-[#111827] break-words">
                        {product.dosageForm || product.dose}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Clinical Trust Assurances (2x2 compact grid on all screen sizes) */}
              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#111827]/[0.08] text-[11.5px] sm:text-[12px] leading-4 text-[#4b5565]">
                <div className="flex items-center gap-1.5 sm:gap-2 bg-[#f5f7fa] px-2.5 sm:px-3 py-2 rounded-[8px]">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#047857] shrink-0" strokeWidth={1.5} />
                  <span className="truncate">100% genuine</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 bg-[#f5f7fa] px-2.5 sm:px-3 py-2 rounded-[8px]">
                  <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#047857] shrink-0" strokeWidth={1.5} />
                  <span className="truncate">Fast delivery</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 bg-[#f5f7fa] px-2.5 sm:px-3 py-2 rounded-[8px]">
                  <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#047857] shrink-0" strokeWidth={1.5} />
                  <span className="truncate">Pharmacist check</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 bg-[#f5f7fa] px-2.5 sm:px-3 py-2 rounded-[8px]">
                  <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#047857] shrink-0" strokeWidth={1.5} />
                  <span className="truncate">7-day return</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-12" aria-labelledby="related-heading">
          <div className="flex items-baseline justify-between gap-4 mb-4 sm:mb-5">
            <h2
              id="related-heading"
              className="text-[18px] sm:text-[22px] leading-6 sm:leading-7 tracking-[-0.015em] font-medium text-[#111827]"
            >
              Related products
            </h2>
            {relatedProducts.length > 0 && (
              <span className="font-mono text-[12px] text-[#6b7487] tabular-nums">
                {relatedProducts.length}{" "}
                {relatedProducts.length === 1 ? "item" : "items"}
              </span>
            )}
          </div>

          {relatedProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4">
              {relatedProducts.map((p) => (
                <ProductCard key={p._id} product={p} showDiscountBadge={true} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#111827]/[0.08] rounded-[12px] py-8 text-center text-[14px] text-[#6b7487]">
              No related products found
            </div>
          )}
        </section>

        {/* Customer Reviews */}
        <section className="mt-12" aria-labelledby="reviews-heading">
          <div className="flex items-baseline gap-3 mb-5">
            <h2
              id="reviews-heading"
              className="text-[18px] sm:text-[22px] leading-6 sm:leading-7 tracking-[-0.015em] font-medium text-[#111827]"
            >
              Customer reviews
            </h2>
            <span className="font-mono text-[13px] text-[#6b7487] tabular-nums">
              {reviews.length}
            </span>
          </div>

          <div className="max-w-3xl space-y-6">
            {currentUser ? (
              <form
                onSubmit={handleSubmitReview}
                className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-4 sm:p-5 space-y-4"
              >
                <h3 className="text-[15px] font-medium text-[#111827]">
                  Write a review
                </h3>
                <div>
                  <label className="block text-[13px] font-medium text-[#4b5565] mb-2">
                    Rating
                  </label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReview({ ...newReview, rating: star })}
                        aria-label={`Rate ${star} out of 5`}
                        className="p-1 rounded-[6px] hover:bg-[#f5f7fa] transition-colors duration-150 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= newReview.rating
                              ? "fill-[#f59e0b] text-[#f59e0b]"
                              : "text-[#6b7487]/40"
                          }`}
                          strokeWidth={1.5}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#4b5565] mb-2">
                    Your review
                  </label>
                  <textarea
                    value={newReview.content}
                    onChange={(e) =>
                      setNewReview({ ...newReview, content: e.target.value })
                    }
                    className="w-full bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[8px] p-3 text-[14px] text-[#111827] placeholder:text-[#6b7487] focus:outline-none focus:ring-2 focus:ring-[#047857]/30 focus:bg-white transition-colors duration-150"
                    rows={4}
                    placeholder="Share your experience with this product"
                    minLength={5}
                    maxLength={500}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="h-10 px-5 bg-[#047857] hover:bg-[#065f46] text-white text-[14px] font-medium rounded-[8px] transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmittingReview ? "Submitting..." : "Submit review"}
                </button>
              </form>
            ) : (
              <div className="bg-white border border-[#111827]/[0.08] rounded-[12px] p-4 flex items-center justify-between gap-4 flex-wrap">
                <p className="text-[14px] text-[#4b5565]">
                  Sign in to share your experience with this product
                </p>
                <Link
                  href="/login"
                  className="h-9 px-4 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.08] text-[13px] font-medium rounded-[8px] inline-flex items-center justify-center transition-colors duration-150"
                >
                  Sign in
                </Link>
              </div>
            )}

            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div
                    key={r._id}
                    className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-4 sm:p-5 space-y-3"
                  >
                    {editingReviewId === r._id ? (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[13px] font-medium text-[#4b5565] mb-1.5">
                            Rating
                          </label>
                          <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setEditRating(star)}
                                aria-label={`Rate ${star} out of 5`}
                                className="p-1 rounded-[6px] hover:bg-[#f5f7fa] transition-colors duration-150 cursor-pointer"
                              >
                                <Star
                                  className={`w-5 h-5 ${
                                    star <= editRating
                                      ? "fill-[#f59e0b] text-[#f59e0b]"
                                      : "text-[#6b7487]/40"
                                  }`}
                                  strokeWidth={1.5}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[8px] p-3 text-[14px] text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#047857]/30 focus:bg-white transition-colors duration-150"
                          rows={4}
                          minLength={5}
                          maxLength={500}
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateReview(r._id)}
                            className="h-9 px-4 bg-[#047857] hover:bg-[#065f46] text-white text-[13px] font-medium rounded-[8px] transition-colors duration-150 cursor-pointer"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingReviewId(null)}
                            className="h-9 px-4 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.08] text-[13px] font-medium rounded-[8px] transition-colors duration-150 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="text-[14px] font-medium text-[#111827]">
                              {r.userId?.username || "Anonymous"}
                            </span>
                            <div
                              className="flex items-center gap-0.5"
                              aria-label={`${r.rating} out of 5 stars`}
                            >
                              {Array.from({ length: 5 }).map((_, idx) => (
                                <Star
                                  key={idx}
                                  className={`w-3.5 h-3.5 ${
                                    idx < r.rating
                                      ? "fill-[#f59e0b] text-[#f59e0b]"
                                      : "text-[#6b7487]/30"
                                  }`}
                                  strokeWidth={1.5}
                                />
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[12px] text-[#6b7487] tabular-nums">
                              {new Date(r.createdAt).toLocaleDateString()}
                            </span>
                            {currentUser && currentUser._id === r.userId?._id && (
                              <div className="flex items-center gap-2.5 text-[13px] font-medium">
                                <button
                                  type="button"
                                  onClick={() => startEditing(r)}
                                  className="text-[#047857] hover:text-[#065f46] transition-colors duration-150 cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReview(r._id)}
                                  className="text-[#dc2626] hover:text-[#b91c1c] transition-colors duration-150 cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <p className="text-[14px] leading-6 text-[#4b5565]">
                          {r.content}
                        </p>

                        {r.adminReply?.content && (
                          <div className="pt-3 border-t border-[#111827]/[0.08]">
                            <div className="bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[10px] p-3.5 space-y-1">
                              <p className="text-[13px] font-medium text-[#047857]">
                                MediSynthia pharmacist reply
                              </p>
                              <p className="text-[13px] leading-5 text-[#4b5565]">
                                {r.adminReply.content}
                              </p>
                              {r.adminReply.repliedAt && (
                                <p className="font-mono text-[11px] text-[#6b7487] tabular-nums pt-1">
                                  {new Date(r.adminReply.repliedAt).toLocaleString()}
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-[#111827]/[0.08] rounded-[12px] py-8 text-center text-[14px] text-[#6b7487]">
                No reviews yet. Be the first to review this product
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
