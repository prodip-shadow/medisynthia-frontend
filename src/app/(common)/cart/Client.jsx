'use client';

import React, { useMemo, useState, useEffect } from "react";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import axiosClient from "@/api/axiosClient";
import PrivateRoute from "@/components/PrivateRoute";
import { toast } from "react-hot-toast";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

export default function CartClient() {
  const { cart, updateQuantity, removeFromCart, clearCart, fetchCart } = useCart();
  const [selected, setSelected] = useState(new Set());
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    if (cart && cart.length > 0) {
      setSelected(new Set(cart.map(it => it._id || it.id)));
    }
  }, [cart]);

  const subtotal = useMemo(
    () => cart.filter(it => selected.has(it._id || it.id)).reduce((s, it) => s + Number(it.price || 0) * (it.quantity || 1), 0),
    [cart, selected]
  );

  const shipping = selected.size > 0 ? 120 : (cart.length > 0 ? 120 : 0);
  const total = selected.size > 0 ? Math.max(0, +(subtotal + shipping - couponDiscount).toFixed(2)) : 0;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }
    try {
      setApplyingCoupon(true);
      const res = await axiosClient.post("/cart/apply-coupon", {
        code: couponCode.trim(),
      });
      if (res.data?.success) {
        setAppliedCoupon(res.data.appliedCoupon);
        setCouponDiscount(Number(res.data.discountAmount || 0));
        toast.success(res.data.message || "Coupon applied!");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to apply coupon");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = async () => {
    try {
      setApplyingCoupon(true);
      const res = await axiosClient.delete("/cart/remove-coupon");
      if (res.data?.success) {
        setAppliedCoupon(null);
        setCouponDiscount(0);
        setCouponCode("");
        toast.success(res.data.message || "Coupon removed");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove coupon");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const toggleSelected = (itemId) => {
    setSelected(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const selectAll = () => {
    if (selected.size === cart.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(cart.map(it => it._id || it.id)));
    }
  };

  const handleCheckout = () => {
    let itemsToCheckout = cart.filter(it => selected.has(it._id || it.id));
    if (itemsToCheckout.length === 0 && cart.length > 0) {
      itemsToCheckout = cart;
    }
    if (itemsToCheckout.length === 0) {
      alert("Please select at least one item to checkout");
      return;
    }
    if (typeof window !== "undefined") {
      sessionStorage.setItem("checkout_selected_items", JSON.stringify(itemsToCheckout));
    }
    router.push("/checkout");
  };

  return (
    <div className="pt-[var(--navbar-height)] min-h-screen bg-gray-50 px-3 md:px-6 lg:px-8 py-4 md:py-6 lg:py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 md:mb-6">
            <div className="flex items-center gap-2 md:gap-3">
              <ShoppingBag className="w-5 h-5 md:w-6 md:h-6 text-emerald-600" />
              <h1 className="text-xl md:text-2xl font-bold text-gray-800">Shopping Cart</h1>
            </div>
            <span className="text-sm text-gray-600 bg-white px-3 py-1.5 rounded-full shadow-sm inline-block">
              {cart.length} {cart.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
            <section className="xl:col-span-3">
              {cart.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-8 md:p-12 text-center">
                  <div className="w-20 h-20 md:w-24 md:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-10 h-10 md:w-12 md:h-12 text-gray-400" />
                  </div>
                  <h2 className="text-lg md:text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
                  <p className="text-gray-500 mb-6 text-sm md:text-base">Looks like you haven't added anything to your cart yet.</p>
                  <button
                    onClick={() => router.push("/products")}
                    className="inline-flex items-center gap-2 px-5 py-2.5 md:px-6 md:py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium text-sm md:text-base"
                  >
                    Continue Shopping
                    <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                  <div className="p-4 md:p-5 border-b bg-gray-50 flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      checked={selected.size === cart.length && cart.length > 0}
                      onChange={selectAll}
                      className="w-5 h-5 text-emerald-600 cursor-pointer rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Select {selected.size > 0 ? `${selected.size}/${cart.length}` : 'all'}
                    </span>
                  </div>

                  <div className="divide-y divide-gray-100">
                    {cart.map((item) => (
                      <div
                        key={item._id || item.id}
                        className={`flex flex-row items-stretch md:items-start gap-3 sm:gap-4 p-3.5 sm:p-5 min-h-[96px] hover:bg-gray-50 transition ${selected.has(item._id || item.id) ? 'bg-emerald-50' : ''}`}
                      >
                        {/* Far left: Checkbox */}
                        <div className="flex-shrink-0 flex items-center md:pt-2">
                          <input 
                            type="checkbox" 
                            checked={selected.has(item._id || item.id)}
                            onChange={() => toggleSelected(item._id || item.id)}
                            className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 cursor-pointer rounded"
                          />
                        </div>

                        {/* Next to checkbox: Product Image */}
                        <div className="flex-shrink-0 flex items-center md:items-start">
                          {item.image ? (
                            <img
                              src={item.image.startsWith('http') ? item.image : `${BACKEND_URL}${item.image}`}
                              alt={item.name}
                              className="w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-xl object-cover shadow-sm"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            className="w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-xl bg-emerald-50 flex items-center justify-center shadow-sm"
                            style={{ display: item.image ? 'none' : 'flex' }}
                          >
                            <ShoppingBag className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-emerald-400" />
                          </div>
                        </div>

                        {/* Middle: Full Name + Price & Each Price below it on mobile */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex flex-col">
                            <h3 className="font-semibold text-gray-800 text-sm sm:text-base md:text-lg leading-snug break-words">
                              {item.name}
                            </h3>
                            <p className="hidden md:block text-sm text-gray-500 mt-1">
                              {item.subtitle || "Good quality product"}
                            </p>
                          </div>

                          {/* Mobile price & each price below name */}
                          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 md:hidden">
                            <span className="text-sm sm:text-base font-bold text-emerald-600 whitespace-nowrap">
                              ৳{(item.price * (item.quantity || 1)).toFixed(2)}
                            </span>
                            <span className="text-[11px] sm:text-xs text-gray-400 whitespace-nowrap">
                              ৳{item.price?.toFixed(2)} each
                            </span>
                          </div>

                          {/* Desktop price & controls */}
                          <div className="hidden md:block">
                            <div className="mt-2 flex items-baseline gap-2">
                              <span className="text-xl font-bold text-emerald-600">
                                ৳{(item.price * (item.quantity || 1)).toFixed(2)}
                              </span>
                              <span className="text-sm text-gray-400">
                                ৳{item.price?.toFixed(2)} each
                              </span>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-3">
                              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                                <button
                                  onClick={() => updateQuantity(item._id || item.id, Math.max(1, (item.quantity || 1) - 1))}
                                  className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm transition"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="w-4 h-4 text-gray-600" />
                                </button>
                                <input
                                  type="number"
                                  value={item.quantity || 1}
                                  onChange={(e) => {
                                    const newQty = Math.max(1, parseInt(e.target.value) || 1);
                                    updateQuantity(item._id || item.id, newQty);
                                  }}
                                  min="1"
                                  className="w-12 text-center text-base font-medium bg-white border border-gray-200 rounded outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                  aria-label="Item quantity"
                                />
                                <button
                                  onClick={() => updateQuantity(item._id || item.id, (item.quantity || 1) + 1)}
                                  className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm transition"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="w-4 h-4 text-gray-600" />
                                </button>
                              </div>

                              <button
                                onClick={() => removeFromCart(item._id || item.id)}
                                className="flex items-center gap-1 text-red-500 hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 transition"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-5 h-5" />
                                <span className="text-sm">Remove</span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Mobile Right Side: Delete button on top, +/- quantity below */}
                        <div className="flex md:hidden flex-col items-end justify-between gap-2 flex-shrink-0">
                          <button
                            onClick={() => removeFromCart(item._id || item.id)}
                            className="p-1.5 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>

                          <div className="flex items-center bg-gray-100 rounded-lg p-1">
                            <button
                              onClick={() => updateQuantity(item._id || item.id, Math.max(1, (item.quantity || 1) - 1))}
                              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded hover:bg-white transition"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5 text-gray-600" />
                            </button>
                            <span className="w-6 sm:w-7 text-center text-xs sm:text-sm font-semibold text-gray-800">
                              {item.quantity || 1}
                            </span>
                            <button
                              onClick={() => updateQuantity(item._id || item.id, (item.quantity || 1) + 1)}
                              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded hover:bg-white transition"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5 text-gray-600" />
                            </button>
                          </div>
                        </div>

                        {/* Desktop Right Total */}
                        <div className="hidden md:block text-right flex-shrink-0">
                          <div className="font-bold text-gray-800 text-lg">
                            ৳{(item.price * (item.quantity || 1)).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {cart.length > 0 && (
                    <div className="p-4 border-t bg-gray-50">
                      <button
                        onClick={() => {
                          if (typeof window !== "undefined" && window.confirm('Are you sure you want to clear all items from your cart?')) {
                            clearCart();
                          }
                        }}
                        className="text-sm text-gray-500 hover:text-red-600 transition flex items-center gap-1"
                      >
                        <Trash2 className="w-4 h-4" />
                        Clear Cart
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>

            <aside className="xl:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm p-4 md:p-6 sticky top-24">
                <h2 className="text-lg font-semibold mb-4 text-gray-800">Order Summary</h2>

                <div className="space-y-3 text-sm text-gray-600 pb-4 border-b">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-800">৳{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery charge</span>
                    <span className="font-medium text-gray-800">৳{shipping.toFixed(2)}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Coupon ({appliedCoupon?.code})</span>
                      <span>-৳{couponDiscount.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                {/* Cart Coupon Box */}
                {cart.length > 0 && (
                  <div className="py-3 border-b">
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-xs">
                        <span className="font-semibold text-emerald-800 flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5" /> {appliedCoupon.code} applied
                        </span>
                        <button
                          type="button"
                          disabled={applyingCoupon}
                          onClick={handleRemoveCoupon}
                          className="text-red-500 hover:text-red-700 p-0.5"
                          title="Remove coupon"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyCoupon} className="flex gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Coupon code"
                          className="flex-1 px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <button
                          type="submit"
                          disabled={applyingCoupon}
                          className="px-3 py-2 bg-gray-800 hover:bg-gray-900 text-white text-xs font-semibold rounded-lg transition disabled:opacity-50"
                        >
                          {applyingCoupon ? "..." : "Apply"}
                        </button>
                      </form>
                    )}
                  </div>
                )}

                <div className="flex justify-between items-center py-4">
                  <span className="text-base font-semibold text-gray-800">Total</span>
                  <span className="text-xl md:text-2xl font-bold text-emerald-600">৳{total.toFixed(2)}</span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={cart.length === 0}
                  className={`w-full py-3 md:py-4 rounded-xl text-white font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                    cart.length === 0
                      ? "bg-gray-300 cursor-not-allowed"
                      : "bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg active:scale-[0.98]"
                  }`}
                >
                  Proceed to Checkout {selected.size > 0 ? `(${selected.size})` : ""}
                  <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                </button>

                <button
                  onClick={() => router.push("/products")}
                  className="w-full mt-3 py-2 text-gray-500 hover:text-emerald-600 text-sm transition"
                >
                  ← Continue Shopping
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>
  );
}
