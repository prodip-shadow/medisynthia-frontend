'use client';

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import { confirmAction } from "@/utils/confirmAlert";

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
    const timer = setTimeout(() => {
      fetchCart();
      if (typeof window !== "undefined") {
        const storedCoupon = sessionStorage.getItem("applied_coupon");
        if (storedCoupon) {
          try {
            const parsed = JSON.parse(storedCoupon);
            if (parsed?.code) {
              setAppliedCoupon({ code: parsed.code });
              setCouponDiscount(Number(parsed.discountAmount) || 0);
              setCouponCode(parsed.code);
            }
          } catch (e) {}
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchCart]);

  useEffect(() => {
    if (cart && cart.length > 0) {
      const timer = setTimeout(() => {
        setSelected(new Set(cart.map((it) => it._id || it.id)));
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [cart]);

  const subtotal = useMemo(
    () =>
      cart
        .filter((it) => selected.has(it._id || it.id))
        .reduce((s, it) => s + Number(it.price || 0) * (it.quantity || 1), 0),
    [cart, selected]
  );

  const shipping = selected.size > 0 ? 120 : cart.length > 0 ? 120 : 0;
  const total =
    selected.size > 0
      ? Math.max(0, +(subtotal + shipping - couponDiscount).toFixed(2))
      : 0;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }
    if (subtotal <= 0) {
      toast.error("Please select items before applying a coupon");
      return;
    }
    try {
      setApplyingCoupon(true);
      const res = await axiosClient.post("/coupon/apply", {
        code: couponCode.trim().toUpperCase(),
        subtotal,
      });
      if (res.data?.success) {
        const discountAmt = Number(res.data.discountAmount || 0);
        const applied = res.data.coupon || { code: couponCode.trim().toUpperCase() };
        setAppliedCoupon(applied);
        setCouponDiscount(discountAmt);
        if (typeof window !== "undefined") {
          sessionStorage.setItem(
            "applied_coupon",
            JSON.stringify({
              code: applied.code,
              discountAmount: discountAmt,
            })
          );
        }
        toast.success(
          res.data.message || `Coupon '${applied.code}' applied! Saved ৳${discountAmt.toFixed(2)}`
        );
      } else {
        toast.error(res.data?.message || "Invalid coupon");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired coupon code");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setCouponCode("");
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("applied_coupon");
    }
    toast.success("Coupon removed");
  };

  const toggleSelected = (itemId) => {
    setSelected((prev) => {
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
      setSelected(new Set(cart.map((it) => it._id || it.id)));
    }
  };

  const handleCheckout = () => {
    let itemsToCheckout = cart.filter((it) => selected.has(it._id || it.id));
    if (itemsToCheckout.length === 0 && cart.length > 0) {
      itemsToCheckout = cart;
    }
    if (itemsToCheckout.length === 0) {
      toast.error("Please select at least one item to checkout");
      return;
    }
    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        "checkout_selected_items",
        JSON.stringify(itemsToCheckout)
      );
    }
    router.push("/checkout");
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-4 sm:pt-6">
        {/* Page Header */}
        <header className="flex flex-wrap items-baseline justify-between gap-3 mb-5 sm:mb-6">
          <div className="flex items-baseline gap-3">
            <h1 className="text-[24px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] font-medium text-[#111827]">
              Shopping cart
            </h1>
            <span className="font-mono text-[13px] text-[#6b7487] tabular-nums">
              {cart.length} {cart.length === 1 ? "item" : "items"}
            </span>
          </div>

          <Link
            href="/products"
            className="text-[13px] sm:text-[14px] font-medium text-[#047857] hover:text-[#065f46] inline-flex items-center gap-1.5 transition-colors duration-150"
          >
            Continue shopping
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Cart Items Column */}
          <section className="lg:col-span-8">
            {cart.length === 0 ? (
              <div className="bg-white border border-[#111827]/[0.08] rounded-[16px] p-10 sm:p-12 text-center">
                <div className="w-12 h-12 bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[12px] flex items-center justify-center mx-auto mb-4 text-[#4b5565]">
                  <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h2 className="text-[18px] leading-6 font-medium text-[#111827]">
                  Your cart is empty
                </h2>
                <p className="text-[14px] leading-5 text-[#4b5565] mt-1.5 mb-6 max-w-sm mx-auto">
                  Add medicines or healthcare essentials from the catalog to proceed with your order.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/products")}
                  className="h-10 px-5 inline-flex items-center justify-center gap-2 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[14px] font-medium transition-colors duration-150 cursor-pointer"
                >
                  Browse catalog
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <div className="bg-white border border-[#111827]/[0.08] rounded-[16px] overflow-hidden shadow-[0_1px_2px_rgba(17,24,39,0.03)]">
                {/* Select All Bar */}
                <div className="px-4 sm:px-5 py-3.5 border-b border-[#111827]/[0.08] bg-[#f5f7fa] flex items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-[13px] sm:text-[14px] font-medium text-[#111827]">
                    <input
                      type="checkbox"
                      checked={selected.size === cart.length && cart.length > 0}
                      onChange={selectAll}
                      className="w-4 h-4 accent-[#047857] cursor-pointer rounded-[4px]"
                    />
                    <span>
                      Select all{" "}
                      <span className="font-mono text-[#6b7487] tabular-nums">
                        ({selected.size}/{cart.length})
                      </span>
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={async () => {
                      const confirmed = await confirmAction({
                        title: "Clear cart?",
                        text: "Are you sure you want to clear all items from your cart?",
                        confirmButtonText: "Yes, clear cart",
                      });
                      if (confirmed) {
                        clearCart();
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6b7487] hover:text-[#dc2626] transition-colors duration-150 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Clear cart
                  </button>
                </div>

                {/* Item Rows */}
                <div className="divide-y divide-[#111827]/[0.08]">
                  {cart.map((item) => {
                    const itemId = item._id || item.id;
                    const isChecked = selected.has(itemId);
                    const qty = item.quantity || 1;
                    const unit = Number(item.price || 0);
                    const lineTotal = unit * qty;

                    return (
                      <div
                        key={itemId}
                        className={`flex flex-row items-stretch md:items-start gap-3 sm:gap-4 p-3.5 sm:p-5 transition-colors duration-150 ${
                          isChecked ? "bg-white" : "bg-[#f5f7fa]/50 opacity-75"
                        }`}
                      >
                        {/* Far left: Checkbox */}
                        <div className="shrink-0 flex items-center md:pt-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelected(itemId)}
                            aria-label={`Select ${item.name}`}
                            className="w-4 h-4 accent-[#047857] cursor-pointer rounded-[4px]"
                          />
                        </div>

                        {/* Next to checkbox: Product Image */}
                        <div className="shrink-0 flex items-center md:items-start">
                          {item.image ? (
                            <Image
                              src={
                                item.image.startsWith("http")
                                  ? item.image
                                  : `${BACKEND_URL}${item.image}`
                              }
                              alt={item.name || "Product"}
                              width={80}
                              height={80}
                              quality={85}
                              className="w-16 h-16 sm:w-20 sm:h-20 rounded-[10px] object-cover border border-[#111827]/[0.08] bg-[#f5f7fa] block"
                            />
                          ) : null}
                          <div
                            className="w-16 h-16 sm:w-20 sm:h-20 rounded-[10px] border border-[#111827]/[0.08] bg-[#f5f7fa] items-center justify-center text-[#6b7487]"
                            style={{ display: item.image ? "none" : "flex" }}
                          >
                            <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
                          </div>
                        </div>

                        {/* Middle: Name + Mobile Price + Desktop Controls */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2 md:gap-3">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                            <div className="min-w-0 space-y-0.5">
                              <h2 className="text-[14px] sm:text-[16px] leading-5 font-medium text-[#111827] break-words">
                                {item.name}
                              </h2>
                              <p className="hidden md:block font-mono text-[12px] text-[#6b7487] tabular-nums">
                                ৳{unit.toFixed(2)} {item.sellingUnit ? `/ ${item.sellingUnit}` : "each"}
                              </p>
                            </div>

                            <div className="hidden md:block font-mono text-[16px] leading-6 font-medium text-[#111827] tabular-nums shrink-0">
                              ৳{lineTotal.toFixed(2)}
                            </div>
                          </div>

                          {/* Mobile price & each price below name */}
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 md:hidden">
                            <span className="font-mono text-[14px] font-medium text-[#047857] tabular-nums whitespace-nowrap">
                              ৳{lineTotal.toFixed(2)}
                            </span>
                            <span className="font-mono text-[11px] text-[#6b7487] tabular-nums whitespace-nowrap">
                              ৳{unit.toFixed(2)} {item.sellingUnit ? `/ ${item.sellingUnit}` : "each"}
                            </span>
                          </div>

                          {/* Desktop Stepper + Remove */}
                          <div className="hidden md:flex flex-wrap items-center justify-between gap-3">
                            <div className="inline-flex items-center bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[8px] p-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(itemId, Math.max(1, qty - 1))
                                }
                                aria-label="Decrease quantity"
                                className="w-8 h-8 inline-flex items-center justify-center rounded-[6px] hover:bg-white text-[#111827] transition-colors duration-150 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </button>
                              <input
                                type="number"
                                value={qty}
                                onChange={(e) => {
                                  const newQty = Math.max(
                                    1,
                                    parseInt(e.target.value) || 1
                                  );
                                  updateQuantity(itemId, newQty);
                                }}
                                min="1"
                                aria-label="Item quantity"
                                style={{ width: `${Math.max(4, String(qty).length + 1.5)}ch` }}
                                className="min-w-[3.25rem] max-w-[7.5rem] px-1.5 text-center font-mono text-[13px] font-medium tabular-nums text-[#111827] bg-transparent outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <button
                                type="button"
                                onClick={() => updateQuantity(itemId, qty + 1)}
                                aria-label="Increase quantity"
                                className="w-8 h-8 inline-flex items-center justify-center rounded-[6px] hover:bg-white text-[#111827] transition-colors duration-150 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFromCart(itemId)}
                              aria-label="Remove item"
                              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6b7487] hover:text-[#dc2626] px-2 py-1 rounded-[6px] hover:bg-[#fef2f2] transition-colors duration-150 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>

                        {/* Mobile Right Side: Delete on top, +/- stepper below */}
                        <div className="flex md:hidden flex-col items-end justify-between gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => removeFromCart(itemId)}
                            aria-label="Remove item"
                            className="p-1.5 text-[#6b7487] hover:text-[#dc2626] hover:bg-[#fef2f2] rounded-[6px] transition-colors duration-150"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                          </button>

                          <div className="flex items-center bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[8px] p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(itemId, Math.max(1, qty - 1))
                              }
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center rounded-[6px] hover:bg-white text-[#111827] transition-colors duration-150"
                            >
                              <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                            <input
                              type="number"
                              value={qty}
                              onChange={(e) => {
                                const newQty = Math.max(
                                  1,
                                  parseInt(e.target.value) || 1
                                );
                                updateQuantity(itemId, newQty);
                              }}
                              min="1"
                              aria-label="Item quantity"
                              style={{ width: `${Math.max(3.5, String(qty).length + 1.5)}ch` }}
                              className="min-w-[2.75rem] max-w-[6.5rem] px-1 text-center font-mono text-[12px] font-medium tabular-nums text-[#111827] bg-transparent outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <button
                              type="button"
                              onClick={() => updateQuantity(itemId, qty + 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center rounded-[6px] hover:bg-white text-[#111827] transition-colors duration-150"
                            >
                              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white border border-[#111827]/[0.08] rounded-[16px] p-5 sm:p-6 shadow-[0_1px_2px_rgba(17,24,39,0.03)] space-y-5">
              <h2 className="text-[16px] sm:text-[18px] leading-6 font-medium text-[#111827]">
                Order summary
              </h2>

              <div className="space-y-3 text-[14px] pb-4 border-b border-[#111827]/[0.08]">
                <div className="flex justify-between gap-4">
                  <span className="text-[#4b5565]">Subtotal</span>
                  <span className="font-mono font-medium text-[#111827] tabular-nums">
                    ৳{subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#4b5565]">Delivery charge</span>
                  <span className="font-mono font-medium text-[#111827] tabular-nums">
                    ৳{shipping.toFixed(2)}
                  </span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between gap-4 text-[#047857] font-medium">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span className="font-mono tabular-nums">
                      -৳{couponDiscount.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>

              {/* Coupon Input */}
              {cart.length > 0 && (
                <div className="pb-4 border-b border-[#111827]/[0.08]">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between bg-[#f5f7fa] border border-[#047857]/30 rounded-[8px] px-3 py-2 text-[13px]">
                      <span className="font-medium text-[#047857] inline-flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span className="font-mono">{appliedCoupon.code}</span> applied
                      </span>
                      <button
                        type="button"
                        disabled={applyingCoupon}
                        onClick={handleRemoveCoupon}
                        aria-label="Remove coupon"
                        className="text-[#6b7487] hover:text-[#dc2626] p-0.5 cursor-pointer"
                      >
                        <X className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Coupon code"
                        className="flex-1 min-w-0 h-9 px-3 text-[13px] bg-[#f5f7fa] border border-[#111827]/[0.12] rounded-[8px] text-[#111827] placeholder:text-[#6b7487] focus:outline-none focus:bg-white focus:border-[#047857]"
                      />
                      <button
                        type="submit"
                        disabled={applyingCoupon}
                        className="h-9 px-3.5 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.12] text-[13px] font-medium rounded-[8px] transition-colors duration-150 disabled:opacity-45 cursor-pointer shrink-0"
                      >
                        {applyingCoupon ? "..." : "Apply"}
                      </button>
                    </form>
                  )}
                </div>
              )}

              <div className="flex justify-between items-baseline">
                <span className="text-[15px] font-medium text-[#111827]">Total</span>
                <span className="font-mono text-[22px] sm:text-[24px] leading-7 font-medium text-[#111827] tabular-nums">
                  ৳{total.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="w-full h-11 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer"
              >
                <span>Proceed to checkout</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
