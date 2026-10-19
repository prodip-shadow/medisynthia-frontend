'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Slider from "react-slick";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";
import { FaBuilding } from "react-icons/fa";
import { trackCategoryView } from "@/utils/interestTracker";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

export default function ProductDetailsClient({ id }) {
  const [product, setProduct] = useState(null);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [currentSubCategory, setCurrentSubCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedTab, setSelectedTab] = useState("description");
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ content: "", rating: 5 });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editRating, setEditRating] = useState(5);
  const [currentUser, setCurrentUser] = useState(null);

  const { addToCart } = useCart();

  const checkAuth = async () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("accessToken");
    if (token) {
      try {
        const res = await axiosClient.get("/user/profile");
        if (res.data.success) {
          setCurrentUser(res.data.data);
        }
      } catch (err) {
        setCurrentUser(null);
      }
    }
  };

  const fetchProduct = async () => {
    try {
      let res;
      try {
        res = await axiosClient.get(`/product/slug/${id}`);
      } catch (e) {
        res = await axiosClient.get(`/product/getproduct/${id}`);
      }

      if (res.data?.success && res.data.product) {
        const prod = res.data.product;
        setProduct(prod);
        const catId = prod.category?._id || prod.category;
        const subId = prod.subCategory?._id || prod.subCategory;
        setCurrentCategory(catId);
        setCurrentSubCategory(subId);
        trackCategoryView({ categoryId: catId, subCategoryId: subId });
        fetchReviews(prod._id);
      } else {
        toast.error(res.data?.message || "Product not found");
      }
    } catch (err) {
      toast.error("Failed to fetch product details");
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async (realProdId) => {
    const targetId = realProdId || product?._id || id;
    try {
      const res = await axiosClient.get(`/user/comment/${targetId}`);
      if (res.data.success) {
        setReviews(res.data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch reviews");
    }
  };

  const fetchRelatedProducts = async () => {
    if (!product) return;
    try {
      if (product.productGeneric) {
        const genericId = typeof product.productGeneric === 'object'
          ? product.productGeneric._id
          : product.productGeneric;

        const relatedRes = await axiosClient.get(
          `/product/getproduct?productGeneric=${genericId}&exclude=${product._id}&limit=10`
        );

        if (relatedRes.data.success && relatedRes.data.products.length > 0) {
          setRelatedProducts(relatedRes.data.products);
        } else {
          setRelatedProducts([]);
        }
      } else {
        setRelatedProducts([]);
      }
    } catch (err) {
      setRelatedProducts([]);
    }
  };

  useEffect(() => {
    checkAuth();
    fetchProduct();
  }, [id]);

  useEffect(() => {
    fetchRelatedProducts();
  }, [currentCategory, currentSubCategory, product, id]);

  if (loading) return <p className="text-center mt-4">Loading...</p>;
  if (!product) return <p className="text-center mt-4">Product not found</p>;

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
    if (typeof window !== "undefined" && !window.confirm("Are you sure you want to delete this review?")) {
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

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
  };

  const unitPrice = Number(product?.productPrice) || 0;
  const effectiveUnitPrice = product?.discountPercentage > 0
    ? Number((unitPrice * (1 - product.discountPercentage / 100)).toFixed(2))
    : unitPrice;
  const totalPrice = Number((effectiveUnitPrice * quantity).toFixed(2));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="flex flex-col gap-4">
          <div className="relative">
            <Slider {...sliderSettings}>
              {product.images && product.images.length > 0
                ? product.images.map((img, idx) => (
                  <div key={idx}>
                    <img
                      src={img?.startsWith('http') ? img : `${BACKEND_URL}${img}`}
                      alt={`${product.productName} ${idx + 1}`}
                      className="w-full h-96 object-cover rounded-lg shadow-md"
                      onError={(e) => {
                        e.target.src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="0 0 384 384"><text x="50%" y="50%" text-anchor="middle" fill="%23ccc" font-size="24">${product.productName}</text></svg>`;
                      }}
                    />
                  </div>
                ))
                : (
                  <img
                    src={product.productImgUrl?.startsWith('http') ? product.productImgUrl : `${BACKEND_URL}${product.productImgUrl}`}
                    alt={product.productName}
                    className="w-full h-96 object-cover rounded-lg shadow-md"
                    onError={(e) => {
                      e.target.src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="0 0 384 384"><text x="50%" y="50%" text-anchor="middle" fill="%23ccc" font-size="24">${product.productName}</text></svg>`;
                    }}
                  />
                )}
            </Slider>
            {product.discountPercentage > 0 && (
              <div className="absolute top-4 left-4 bg-red-600 text-white font-bold px-3 py-2 rounded-lg shadow-lg">
                {Math.round(product.discountPercentage)}% OFF
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 mt-2 text-gray-700">
            <FaBuilding className="text-emerald-600 text-2xl" />
            <span className="font-medium">{product.productSuplier || "Certified Supplier"}</span>
          </div>

          {/* Desktop Pricing & Action Box */}
          <div className="hidden lg:block">
            <div className="border-t border-b py-4 my-4">
              {unitPrice <= 0 ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-amber-800 font-bold text-lg sm:text-xl">
                    <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    Call for Price
                  </div>
                  <p className="text-xs text-amber-700 mt-1">
                    This medical item or kit requires quotation or prescription review. Please call our official hotline for price, availability, and instant booking.
                  </p>
                </div>
              ) : product.discountPercentage > 0 ? (
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-gray-500 text-xs">Unit Price</p>
                    <p className="text-lg line-through text-gray-400">৳{unitPrice}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs">Sale Price (Per Unit)</p>
                    <p className="text-2xl sm:text-3xl font-bold text-emerald-600">
                      ৳{effectiveUnitPrice.toFixed(2)}
                    </p>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-xs text-gray-500">You Save</p>
                    <p className="text-base font-semibold text-red-600">
                      ৳{((unitPrice - effectiveUnitPrice) * quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl sm:text-3xl font-bold text-emerald-600">৳{unitPrice}</p>
                  <span className="text-xs text-gray-500 font-medium">/ unit</span>
                </div>
              )}
            </div>

            {unitPrice <= 0 ? (
              <div className="space-y-3">
                <a
                  href="tel:+8801800633479"
                  className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-center"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Call Hotline: +880 1800-MEDISYNTHIA
                </a>
                <p className="text-xs text-gray-500 text-center">Available 9:00 AM – 11:00 PM for medical inquiries</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mt-4 p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-gray-200 shadow-xs">
                    <button
                      className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-gray-100 transition text-gray-700 font-bold"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        const newQty = Math.max(1, parseInt(e.target.value) || 1);
                        setQuantity(newQty);
                      }}
                      min="1"
                      className="w-12 text-center font-bold text-gray-800 outline-none"
                      aria-label="Item quantity"
                    />
                    <button
                      className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-gray-100 transition text-gray-700 font-bold"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-gray-500 font-medium">Total Price ({quantity} {quantity > 1 ? 'units' : 'unit'}):</p>
                    <p className="text-xl font-bold text-emerald-700">৳{totalPrice.toFixed(2)}</p>
                  </div>
                </div>

                <button
                  className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 text-base"
                  disabled={!product.isAvailable}
                  onClick={() =>
                    addToCart({
                      productId: product._id,
                      quantity,
                      price: effectiveUnitPrice,
                      name: product.productName,
                      image: product.productImgUrl,
                    })
                  }
                >
                  {product.isAvailable
                    ? `Add to Cart • ৳${totalPrice.toFixed(2)}`
                    : "Out of Stock"}
                </button>
              </>
            )}

            {/* Quick Trust Badges */}
            <div className="grid grid-cols-2 gap-2 mt-6 pt-4 border-t text-xs text-gray-600">
              <div className="flex items-center gap-2 bg-gray-50 p-2.5 rounded-lg">
                <span className="text-emerald-600 font-bold">✓</span> 100% Genuine Certified
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-2.5 rounded-lg">
                <span className="text-emerald-600 font-bold">⚡</span> Fast Doorstep Delivery
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-2.5 rounded-lg">
                <span className="text-emerald-600 font-bold">🔒</span> Verified Pharmacist Check
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-2.5 rounded-lg">
                <span className="text-emerald-600 font-bold">↺</span> 7-Day Easy Return
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Pricing & Actions */}
        <div className="border-t border-b py-4 my-4 lg:hidden">
          {unitPrice <= 0 ? (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-3">
              <p className="text-amber-800 font-bold text-base flex items-center gap-1.5">
                <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Call for Price
              </p>
              <p className="text-xs text-amber-700 mt-0.5">Please contact hotline for quotation & ordering.</p>
            </div>
          ) : product.discountPercentage > 0 ? (
            <div className="flex items-center gap-4">
              <div>
                <p className="text-gray-500 text-xs">Unit Price</p>
                <p className="text-lg line-through text-gray-400">৳{unitPrice}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Sale Price (Per Unit)</p>
                <p className="text-2xl font-bold text-emerald-600">
                  ৳{effectiveUnitPrice.toFixed(2)}
                </p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-xs text-gray-500">You Save</p>
                <p className="text-base font-semibold text-red-600">
                  ৳{((unitPrice - effectiveUnitPrice) * quantity).toFixed(2)}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-bold text-emerald-600">৳{unitPrice}</p>
              <span className="text-xs text-gray-500 font-medium">/ unit</span>
            </div>
          )}

          {unitPrice <= 0 ? (
            <a
              href="tel:+8801800633479"
              className="mt-3 w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
            >
              Call for Price (+880 1800-MEDISYNTHIA)
            </a>
          ) : (
            <>
              <div className="flex items-center justify-between mt-4 p-3 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-gray-200 shadow-xs">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-gray-100 transition text-gray-700 font-bold"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => {
                      const newQty = Math.max(1, parseInt(e.target.value) || 1);
                      setQuantity(newQty);
                    }}
                    min="1"
                    className="w-12 text-center font-bold text-gray-800 outline-none"
                    aria-label="Item quantity"
                  />
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-gray-100 transition text-gray-700 font-bold"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <div className="text-right">
                  <p className="text-xs text-gray-500 font-medium">Total ({quantity} {quantity > 1 ? 'units' : 'unit'}):</p>
                  <p className="text-lg font-bold text-emerald-700">৳{totalPrice.toFixed(2)}</p>
                </div>
              </div>

              <button
                className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl shadow transition disabled:opacity-50 flex items-center justify-center gap-2 text-base"
                disabled={!product.isAvailable}
                onClick={() =>
                  addToCart({
                    productId: product._id,
                    quantity,
                    price: effectiveUnitPrice,
                    name: product.productName,
                    image: product.productImgUrl,
                  })
                }
              >
                {product.isAvailable
                  ? `Add to Cart • ৳${totalPrice.toFixed(2)}`
                  : "Out of Stock"}
              </button>
            </>
          )}
        </div>

        {/* Product Details Overview Header */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-full">
              {product.category?.name || "Healthcare"}
            </span>
            {product.subCategory?.name && (
              <span className="px-2.5 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                {product.subCategory.name}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{product.productName}</h1>
          
          {product.productGeneric && (
            <p className="text-emerald-700 font-medium text-sm sm:text-base">
              Generic: <span className="font-semibold">{product.productGeneric}</span>
            </p>
          )}

          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-2.5 py-1 rounded-full ${product.isAvailable ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
              <span className={`w-2 h-2 rounded-full ${product.isAvailable ? "bg-green-500" : "bg-red-500"}`} />
              {product.isAvailable ? "In Stock & Available" : "Currently Out of Stock"}
            </span>
          </div>

          {/* Differentiating Medicine vs Medical Tool / Kit */}
          {(product.strength || product.dose) ? (
            <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3.5 rounded-xl border border-gray-100 text-xs sm:text-sm">
              {product.strength && (
                <div>
                  <span className="text-gray-500 block">Strength / Potency</span>
                  <span className="font-semibold text-gray-800">{product.strength}</span>
                </div>
              )}
              {product.dose && (
                <div>
                  <span className="text-gray-500 block">Dosage Form</span>
                  <span className="font-semibold text-gray-800">{product.dose}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-emerald-50/60 p-3.5 rounded-xl border border-emerald-100 text-xs sm:text-sm space-y-1">
              <p className="font-semibold text-emerald-900">Medical Kit & Equipment Details</p>
              <p className="text-gray-600">
                Brand/Manufacturer: <span className="font-medium text-gray-800">{product.productSuplier || "Certified Standard"}</span>
              </p>
              <p className="text-gray-600">
                Sterility & Compliance: <span className="font-medium text-emerald-700">Hospital Grade & Certified</span>
              </p>
            </div>
          )}

          {product.sideEffect && (
            <div className="bg-red-50/70 border border-red-200 rounded-xl p-3.5 text-xs sm:text-sm">
              <p className="text-red-700 font-bold mb-1 flex items-center gap-1.5">
                <span>⚠️</span> Precaution / Side Effects:
              </p>
              <p className="text-gray-700 leading-relaxed">{product.sideEffect}</p>
            </div>
          )}
        </div>

        {/* Tabbed Specifications & Description Section */}
        <div className="mt-6 border-t pt-6 lg:col-start-1 lg:col-end-2">
          <div className="flex gap-4 border-b">
            <button
              className={`py-2.5 px-4 font-semibold text-sm transition-colors ${
                selectedTab === "description"
                  ? "border-b-2 border-emerald-600 text-emerald-700"
                  : "text-gray-500 hover:text-gray-800"
              }`}
              onClick={() => setSelectedTab("description")}
            >
              Description & Overview
            </button>
            <button
              className={`py-2.5 px-4 font-semibold text-sm transition-colors ${
                selectedTab === "specs"
                  ? "border-b-2 border-emerald-600 text-emerald-700"
                  : "text-gray-500 hover:text-gray-800"
              }`}
              onClick={() => setSelectedTab("specs")}
            >
              Detailed Specifications
            </button>
          </div>

          <div className="mt-4 text-gray-700">
            {selectedTab === "description" && (
              <div className="space-y-3 leading-relaxed text-sm sm:text-base">
                <p>{product.productDescription || "No specific description provided for this product."}</p>
                <div className="bg-gray-50 p-4 rounded-xl border space-y-2 mt-4 text-xs sm:text-sm">
                  <h4 className="font-bold text-gray-900">Storage & Safe Handling</h4>
                  <ul className="list-disc pl-5 text-gray-600 space-y-1">
                    <li>Keep out of reach of children.</li>
                    <li>Store in a cool, dry place away from direct sunlight (below 30°C).</li>
                    <li>Verify seal and packaging integrity prior to use.</li>
                  </ul>
                </div>
              </div>
            )}

            {selectedTab === "specs" && (
              <div className="bg-white border rounded-xl overflow-hidden divide-y text-xs sm:text-sm">
                <div className="p-3 flex justify-between bg-gray-50">
                  <span className="text-gray-500 font-medium">Product Name</span>
                  <span className="font-semibold text-gray-800 text-right">{product.productName}</span>
                </div>
                {product.productGeneric && (
                  <div className="p-3 flex justify-between">
                    <span className="text-gray-500 font-medium">Active Generic Component</span>
                    <span className="font-semibold text-gray-800 text-right">{product.productGeneric}</span>
                  </div>
                )}
                <div className="p-3 flex justify-between bg-gray-50">
                  <span className="text-gray-500 font-medium">Supplier / Manufacturer</span>
                  <span className="font-semibold text-gray-800 text-right">{product.productSuplier || "MediSynthia Certified"}</span>
                </div>
                {product.strength && (
                  <div className="p-3 flex justify-between">
                    <span className="text-gray-500 font-medium">Strength</span>
                    <span className="font-semibold text-gray-800 text-right">{product.strength}</span>
                  </div>
                )}
                {product.dose && (
                  <div className="p-3 flex justify-between bg-gray-50">
                    <span className="text-gray-500 font-medium">Dosage Formulation</span>
                    <span className="font-semibold text-gray-800 text-right">{product.dose}</span>
                  </div>
                )}
                <div className="p-3 flex justify-between">
                  <span className="text-gray-500 font-medium">Stock Availability</span>
                  <span className={`font-semibold ${product.isAvailable ? "text-green-600" : "text-red-600"}`}>
                    {product.isAvailable ? "Available in Stock" : "Out of Stock"}
                  </span>
                </div>
                {product.sideEffect && (
                  <div className="p-3 flex flex-col gap-1 bg-red-50/50">
                    <span className="text-red-700 font-medium">Side Effects & Contraindications</span>
                    <span className="text-gray-700">{product.sideEffect}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-xl sm:text-2xl font-bold mb-4">Related Products</h2>
        {relatedProducts.length > 0 ? (
          <div className="flex gap-4 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 py-2 pb-4">
            {relatedProducts.map((p) => (
              <div key={p._id} className="flex-none w-40 sm:w-48">
                <ProductCard product={p} showDiscountBadge={true} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No related products found</p>
        )}
      </div>

      <div className="mt-10">
        <h2 className="text-xl sm:text-2xl font-bold mb-4">Customer Reviews</h2>

        {currentUser ? (
          <form onSubmit={handleSubmitReview} className="bg-white border rounded-lg shadow p-4 mb-6">
            <h3 className="font-semibold mb-3">Write a Review</h3>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewReview({ ...newReview, rating: star })}
                    className="text-2xl transition-colors"
                  >
                    <span className={star <= newReview.rating ? "text-yellow-400" : "text-gray-300"}>
                      ★
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-2">Your Review</label>
              <textarea
                value={newReview.content}
                onChange={(e) => setNewReview({ ...newReview, content: e.target.value })}
                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                rows="4"
                placeholder="Share your experience with this product..."
                minLength="5"
                maxLength="500"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmittingReview}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-6 rounded transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        ) : (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800">
              Please <Link href="/login" className="font-semibold underline">login</Link> to write a review
            </p>
          </div>
        )}

        <div className="flex flex-col gap-6">
          {reviews.length > 0 ? (
            reviews.map((r) => (
              <div key={r._id} className="flex flex-col">
                <div className="flex justify-between items-center px-3 mb-2">
                  <p className="font-light text-gray-400">{r.userId?.username || "Anonymous"}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {editingReviewId === r._id ? (
                  <div className="w-full bg-white border rounded-lg shadow p-4">
                    <div className="mb-3">
                      <label className="block text-sm font-medium mb-2">Rating</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setEditRating(star)}
                            className="text-2xl transition-colors"
                          >
                            <span className={star <= editRating ? "text-yellow-400" : "text-gray-300"}>
                              ★
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full border rounded-lg p-3 mb-3 focus:ring-2 focus:ring-emerald-500"
                      rows="4"
                      minLength="5"
                      maxLength="500"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateReview(r._id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded transition"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingReviewId(null)}
                        className="bg-gray-400 hover:bg-gray-500 text-white font-semibold py-2 px-4 rounded transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="w-full bg-white border rounded-lg shadow p-4 hover:shadow-lg transition">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                      <div className="sm:w-3/4">
                        <p className="font-mono text-gray-700">{r.content}</p>
                      </div>

                      <div className="flex flex-col sm:items-end gap-2">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: r.rating }).map((_, idx) => (
                            <span key={idx} className="text-yellow-400">★</span>
                          ))}
                          {Array.from({ length: 5 - r.rating }).map((_, idx) => (
                            <span key={idx} className="text-gray-300">★</span>
                          ))}
                        </div>

                        {currentUser && currentUser._id === r.userId?._id && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => startEditing(r)}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteReview(r._id)}
                              className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {r.adminReply?.content && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                          <p className="text-sm font-semibold text-emerald-800 mb-1">Admin Reply</p>
                          <p className="text-sm text-emerald-700">{r.adminReply.content}</p>
                          {r.adminReply.repliedAt && (
                            <p className="text-xs text-emerald-600 mt-2">
                              {new Date(r.adminReply.repliedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review this product!</p>
          )}
        </div>
      </div>
    </div>
  );
}
