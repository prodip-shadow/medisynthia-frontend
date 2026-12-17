'use client';

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "react-hot-toast";
import { useCart } from "@/context/CartContext";
import axiosClient from "@/api/axiosClient";
import {
  Package,
  ShoppingBag,
  ChevronRight,
  Plus,
  MapPin,
  Truck,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Home,
  MapPinIcon,
  Edit2,
  Tag,
  CreditCard,
  Award,
  X,
  Smartphone,
  FileText,
  Upload,
} from "lucide-react";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

export default function CheckoutClient() {
  const { cart, fetchCart } = useCart();
  const router = useRouter();
  const [userInfo, setUserInfo] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);

  const [isGuest, setIsGuest] = useState(false);
  const [guestInfo, setGuestInfo] = useState({
    name: "",
    phone: "",
    email: "",
  });

  const [newAddress, setNewAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "Bangladesh"
  });

  const [editingAddress, setEditingAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [loyalty, setLoyalty] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState("");
  const [loadingPrescriptions, setLoadingPrescriptions] = useState(false);
  const [uploadingPrescription, setUploadingPrescription] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const timer = setTimeout(() => {
      const stored = sessionStorage.getItem("checkout_selected_items");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSelectedItems(parsed);
          } else if (cart && cart.length > 0) {
            setSelectedItems(cart);
          }
        } catch (e) {
          if (cart && cart.length > 0) setSelectedItems(cart);
        }
      } else if (cart && cart.length > 0) {
        setSelectedItems(cart);
      }

      const storedCoupon = sessionStorage.getItem("applied_coupon");
      if (storedCoupon) {
        try {
          const parsed = JSON.parse(storedCoupon);
          setAppliedCoupon({ code: parsed.code });
          setCouponDiscount(Number(parsed.discountAmount) || 0);
          setCouponInput(parsed.code);
        } catch (e) {}
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [cart]);

  const fetchUserInfo = useCallback(async () => {
    if (typeof window === "undefined") return;
    setLoadingUser(true);
    setProfileError("");
    try {
      const res = await axiosClient.get("/user/profile");
      if (res.data.success && res.data.data) {
        setIsGuest(false);
        const user = res.data.data;
        setUserInfo(user);

        if (user.deliveryAddress && user.deliveryAddress.street) {
          setSelectedAddress(user.deliveryAddress);
        } else if (user.address && user.address.street) {
          setSelectedAddress(user.address);
        }

        try {
          const loyaltyRes = await axiosClient.get("/user-loyalty/my-status");
          if (loyaltyRes.data?.success) {
            setLoyalty(loyaltyRes.data.loyalty);
          }
        } catch (e) {}
      } else {
        setIsGuest(true);
        setSelectedAddress({ street: "", city: "", state: "", zipCode: "", country: "Bangladesh" });
      }
    } catch (err) {
      if (err.response?.status === 401) {
        setIsGuest(true);
        setSelectedAddress({ street: "", city: "", state: "", zipCode: "", country: "Bangladesh" });
      } else {
        setProfileError(
          err.response?.data?.message ||
            "Failed to load your account profile. Please check your connection and try again."
        );
      }
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUserInfo();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchUserInfo]);

  const hasPrescriptionRequired = selectedItems.some(
    (item) => Boolean(item.prescriptionRequired || item.productId?.prescriptionRequired)
  );

  const selectedPrescription = prescriptions.find((p) => p._id === selectedPrescriptionId);
  const selectedRxStatus = selectedPrescription?.status;
  const isSelectedRxBlocked =
    !isGuest &&
    hasPrescriptionRequired &&
    Boolean(selectedPrescriptionId) &&
    (selectedRxStatus === "Pending" || selectedRxStatus === "Rejected");

  useEffect(() => {
    const fetchPrescriptions = async () => {
      if (loadingUser || isGuest || !hasPrescriptionRequired) return;
      try {
        setLoadingPrescriptions(true);
        const res = await axiosClient.get("/prescription/get-prescription");
        const list = res.data?.prescriptions || res.data?.data || [];
        if (Array.isArray(list)) {
          setPrescriptions(list);
          if (list.length > 0 && !selectedPrescriptionId) {
            const approved = list.find((p) => p.status === "Approved") || list[0];
            setSelectedPrescriptionId(approved._id);
          }
        }
      } catch (e) {
      } finally {
        setLoadingPrescriptions(false);
      }
    };
    fetchPrescriptions();
  }, [loadingUser, isGuest, hasPrescriptionRequired, selectedPrescriptionId]);

  const handleInlinePrescriptionUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const guestPhone = guestInfo.phone?.trim() || newAddress.phone?.trim() || "";
    if (isGuest && !guestPhone) {
      toast.error("Please enter your contact mobile number before uploading a prescription.");
      e.target.value = "";
      return;
    }
    try {
      setUploadingPrescription(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("notes", "Uploaded at checkout");
      if (isGuest) {
        formData.append("guestPhone", guestPhone);
      }
      const uploadEndpoint = isGuest ? "/prescription/guest/upload" : "/prescription/upload";
      const res = await axiosClient.post(uploadEndpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const created = res.data?.prescription || res.data?.data;
      if (res.data?.success && created?._id) {
        setPrescriptions((prev) => [created, ...prev]);
        setSelectedPrescriptionId(created._id);
        toast.success(
          isGuest
            ? "Prescription uploaded (pending pharmacist review)"
            : "Prescription uploaded and attached"
        );
      } else {
        toast.error(res.data?.message || "Failed to upload prescription");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to upload prescription");
    } finally {
      setUploadingPrescription(false);
      e.target.value = "";
    }
  };

  const subtotal = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = 120;
  const loyaltyDiscount =
    loyalty && loyalty.discountPercentage > 0
      ? +(subtotal * (loyalty.discountPercentage / 100)).toFixed(2)
      : 0;
  const total = +(Math.max(0, subtotal - couponDiscount - loyaltyDiscount) + shipping).toFixed(2);

  const applyCheckoutCoupon = async () => {
    if (!couponInput.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }
    if (subtotal <= 0) {
      toast.error("Cart is empty");
      return;
    }
    try {
      setApplyingCoupon(true);
      const res = await axiosClient.post("/coupon/apply", {
        code: couponInput.trim().toUpperCase(),
        subtotal,
      });
      if (res.data?.success) {
        const discountAmt = res.data.discountAmount || 0;
        setCouponDiscount(discountAmt);
        setAppliedCoupon(res.data.coupon);
        sessionStorage.setItem(
          "applied_coupon",
          JSON.stringify({
            code: res.data.coupon.code,
            discountAmount: discountAmt,
          })
        );
        toast.success(
          `Coupon '${res.data.coupon.code}' applied! Saved ৳${discountAmt.toFixed(2)}`
        );
      } else {
        toast.error(res.data?.message || "Invalid coupon code");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired coupon");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const removeCheckoutCoupon = () => {
    setCouponDiscount(0);
    setAppliedCoupon(null);
    setCouponInput("");
    sessionStorage.removeItem("applied_coupon");
    toast.success("Coupon removed");
  };

  const validateNewAddress = () => {
    const { street, city, state } = newAddress;
    if (!street || !city || !state) {
      toast.error("Please fill required address fields (Street, City, State)");
      return false;
    }
    return true;
  };

  const handleAddNewAddress = async () => {
    if (!validateNewAddress()) return;

    try {
      await axiosClient.put("/user/profile", {
        deliveryAddress: newAddress
      });

      setUserInfo({...userInfo, deliveryAddress: newAddress});
      setSelectedAddress(newAddress);
      setEditingAddress(null);
      setShowNewAddressForm(false);
      toast.success("Address saved successfully!");
    } catch (err) {
      setSelectedAddress(newAddress);
      setShowNewAddressForm(false);
      toast("Address saved locally but not synced to profile");
    }
  };

  const handleEditAddress = (addressToEdit) => {
    setNewAddress(addressToEdit);
    setEditingAddress(addressToEdit);
    setShowNewAddressForm(true);
  };

  const handleUpdateAddress = async () => {
    if (!validateNewAddress()) return;

    try {
      const isDeliveryAddress = editingAddress === userInfo?.deliveryAddress;
      
      await axiosClient.put("/user/profile", {
        [isDeliveryAddress ? "deliveryAddress" : "address"]: newAddress
      });

      if (isDeliveryAddress) {
        setUserInfo({...userInfo, deliveryAddress: newAddress});
      } else {
        setUserInfo({...userInfo, address: newAddress});
      }

      setSelectedAddress(newAddress);
      setEditingAddress(null);
      setShowNewAddressForm(false);
      toast.success("Address updated successfully!");
    } catch (err) {
      toast.error("Failed to update address");
    }
  };

  const handlePlaceOrderClick = () => {
    const currentIsGuest = isGuest;

    if (currentIsGuest) {
      if (!guestInfo.name.trim()) {
        toast.error("Please enter your full name for guest delivery");
        return;
      }
      if (!guestInfo.phone.trim()) {
        toast.error("Please enter your contact mobile number");
        return;
      }
      if (!newAddress.street.trim() || !newAddress.city.trim() || !newAddress.state.trim()) {
        toast.error("Please provide street address, city, and district");
        return;
      }
    } else {
      if (!selectedAddress) {
        toast.error("Please select or create a delivery address");
        return;
      }
    }

    if (hasPrescriptionRequired && !selectedPrescriptionId) {
      toast.error("Please select or upload a prescription before placing this order.");
      return;
    }

    if (isSelectedRxBlocked) {
      toast.error(
        selectedRxStatus === "Rejected"
          ? "Selected prescription was rejected. Please select an approved prescription or upload a new one."
          : "Selected prescription is pending pharmacist approval. Please wait for approval or select an approved prescription."
      );
      return;
    }

    if (paymentMethod === "cash_on_delivery") {
      setShowConfirm(true);
    } else {
      handlePlaceOrder();
    }
  };

  const handlePlaceOrder = async () => {
    const currentIsGuest = isGuest;

    if (currentIsGuest) {
      if (!guestInfo.name.trim()) {
        toast.error("Please enter your full name for guest delivery");
        return;
      }
      if (!guestInfo.phone.trim()) {
        toast.error("Please enter your contact mobile number");
        return;
      }
      if (!newAddress.street.trim() || !newAddress.city.trim() || !newAddress.state.trim()) {
        toast.error("Please provide street address, city, and district");
        return;
      }
    } else {
      if (!selectedAddress) {
        toast.error("Please select or create a delivery address");
        return;
      }
    }

    if (hasPrescriptionRequired && !selectedPrescriptionId) {
      toast.error("Please select or upload a prescription before placing this order.");
      return;
    }

    if (isSelectedRxBlocked) {
      toast.error(
        selectedRxStatus === "Rejected"
          ? "Selected prescription was rejected. Please select an approved prescription or upload a new one."
          : "Selected prescription is pending pharmacist approval. Please wait for approval or select an approved prescription."
      );
      return;
    }

    setPlacingOrder(true);
    
    try {
      const orderItems = selectedItems.map(item => {
        const resolvedProductId = item.productId?._id || item.productId || item._id;
        if (!resolvedProductId) {
          throw new Error(`Item "${item.name}" is missing product ID`);
        }
        return {
          productId: resolvedProductId,
          quantity: item.quantity || 1,
          price: item.price || 0,
          name: item.name || "Unnamed Product",
          image: item.image || ""
        };
      });

      let res;
      let finalShippingAddress;

      if (currentIsGuest) {
        finalShippingAddress = {
          street: newAddress.street.trim(),
          city: newAddress.city.trim(),
          state: newAddress.state.trim(),
          zipCode: newAddress.zipCode?.trim() || "",
          country: newAddress.country || "Bangladesh"
        };

        res = await axiosClient.post("/order/guest/create", {
          guestInfo: {
            name: guestInfo.name.trim(),
            phone: guestInfo.phone.trim(),
            email: guestInfo.email?.trim() || "",
          },
          shippingAddress: finalShippingAddress,
          paymentMethod: paymentMethod,
          items: orderItems,
          couponCode: appliedCoupon?.code || undefined,
          prescriptionId: selectedPrescriptionId || null,
        });
      } else {
        if (showNewAddressForm && newAddress.street) {
          try {
            const addressToSave = {
              street: newAddress.street,
              city: newAddress.city,
              state: newAddress.state,
              zipCode: newAddress.zipCode,
              country: newAddress.country || "Bangladesh"
            };
            
            await axiosClient.put("/user/profile", {
              deliveryAddress: addressToSave
            });
          } catch (addressErr) {
            toast("Address not saved to profile, but order will proceed");
          }
        }

        finalShippingAddress = {
          street: selectedAddress.street || "",
          city: selectedAddress.city || "",
          state: selectedAddress.state || "",
          zipCode: selectedAddress.zipCode || selectedAddress.postalCode || "",
          country: selectedAddress.country || "Bangladesh"
        };
        
        const generateOrderId = () => {
          return `ORD${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        };

        res = await axiosClient.post("/order/orders", {
          orderId: generateOrderId(),
          items: orderItems,
          shippingAddress: finalShippingAddress,
          paymentMethod: paymentMethod,
          couponCode: appliedCoupon?.code || undefined,
          prescriptionId: selectedPrescriptionId || undefined,
        });
      }

      if (res.data.success) {
        try {
          await fetchCart();
        } catch (cartErr) {}

        const orderDetails = {
          orderId: res.data.order?.orderId || res.data.order?._id || `ORD${Date.now()}`,
          totalAmount: res.data.order?.totalAmount ?? total,
          shippingAddress: finalShippingAddress,
          paymentMethod: paymentMethod,
          items: selectedItems,
          isGuest: currentIsGuest,
          guestPhone: currentIsGuest ? guestInfo.phone.trim() : undefined,
          requiresPrescriptionVerification: Boolean(res.data?.requiresPrescriptionVerification),
          prescriptionVerificationStatus: res.data?.order?.prescriptionVerificationStatus,
        };
        
        if (typeof window !== "undefined") {
          sessionStorage.setItem("confirmation_order_details", JSON.stringify(orderDetails));
          sessionStorage.removeItem("applied_coupon");
          sessionStorage.removeItem("checkout_selected_items");
        }
        
        setShowConfirm(false);

        if (res.data?.requiresPrescriptionVerification) {
          toast.success("Order placed! Awaiting prescription verification before payment.");
          router.push(`/confirmation?orderId=${encodeURIComponent(orderDetails.orderId)}&pendingRx=1`);
          return;
        }

        // If SSLCommerz returned payment gateway URL, redirect to SSLCommerz
        if (res.data.paymentUrl) {
          toast.success("Order created! Redirecting to SSLCOMMERZ payment gateway...");
          window.location.href = res.data.paymentUrl;
          return;
        }

        toast.success("Order placed successfully!");
        router.push("/confirmation");
      } else {
        toast.error(res.data.message || "Failed to place order");
      }
    } catch (err) {
      if (err.response) {
        toast.error(`Error: ${err.response.data?.message || `Server error (${err.response.status})`}`);
      } else if (err.request) {
        toast.error("Network error. Check your connection.");
      } else {
        toast.error(err.message || "Failed to place order");
      }
    } finally {
      setPlacingOrder(false);
    }
  };

  const getImageUrl = (image) => {
    if (!image) return "/assets/products1.png";
    if (image.startsWith('http')) return image;
    return `${BACKEND_URL}${image}`;
  };

  if (loadingUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-6 shadow-sm border border-red-100 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-lg font-semibold text-gray-900">Could Not Load Profile</h2>
          <p className="text-sm text-gray-600">{profileError}</p>
          <button
            type="button"
            onClick={fetchUserInfo}
            className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition text-sm font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-4">Add some products to place an order</p>
          <button onClick={() => router.push("/products")} className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition">
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-8 px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20">
      <div className="w-full max-w-[2400px] mx-auto">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
            <p className="text-gray-600 text-sm mt-1">Review your order and confirm delivery address</p>
          </div>
          {isGuest && (
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3.5 py-2 rounded-xl">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Checking out as <strong>Guest</strong> (No login required)</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Guest Contact Details Card */}
            {isGuest && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-100 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b">
                  <div>
                    <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                      <Smartphone className="w-5 h-5 text-emerald-600" />
                      Guest Contact Information
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">We will send SMS order updates and delivery OTP to this number.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push("/login")}
                    className="text-xs text-emerald-600 hover:underline font-semibold flex-shrink-0"
                  >
                    Log In instead
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={guestInfo.name}
                      onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })}
                      placeholder="e.g. Asaduzzaman"
                      className="w-full text-sm p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      value={guestInfo.phone}
                      onChange={(e) => {
                        const nextPhone = e.target.value;
                        setGuestInfo({ ...guestInfo, phone: nextPhone });
                        if (isGuest && selectedPrescriptionId) {
                          setSelectedPrescriptionId("");
                          setPrescriptions([]);
                          toast("Mobile number changed. Please re-upload your prescription for this number.");
                        }
                      }}
                      placeholder="01XXXXXXXXX"
                      className="w-full text-sm p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address (Optional)</label>
                    <input
                      type="email"
                      value={guestInfo.email}
                      onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })}
                      placeholder="user@example.com (for digital invoice)"
                      className="w-full text-sm p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {hasPrescriptionRequired && (
              <div className="bg-amber-50 rounded-2xl p-6 shadow-sm border border-amber-200 space-y-3">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-semibold text-amber-900">
                      Prescription Required
                    </h3>
                    <p className="text-xs text-amber-800 mt-1">
                      One or more items in your order require a valid prescription before dispatch.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {isGuest ? (
                    selectedPrescriptionId ? (
                      <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 font-medium">
                        Prescription uploaded (pending pharmacist review).
                      </p>
                    ) : (
                      <p className="text-xs text-amber-800">
                        Please enter your mobile number above and upload a valid prescription to continue.
                      </p>
                    )
                  ) : loadingPrescriptions ? (
                    <p className="text-xs text-amber-800">Loading your prescriptions...</p>
                  ) : prescriptions.length > 0 ? (
                    <div>
                      <label className="block text-xs font-medium text-amber-900 mb-1.5">
                        Select an uploaded prescription
                      </label>
                      <select
                        value={selectedPrescriptionId}
                        onChange={(e) => {
                          const nextId = e.target.value;
                          setSelectedPrescriptionId(nextId);
                          const picked = prescriptions.find((p) => p._id === nextId);
                          if (picked?.status === "Pending" || picked?.status === "Rejected") {
                            toast.error(
                              picked.status === "Rejected"
                                ? "This prescription was rejected. Please select an approved prescription or upload a new one."
                                : "This prescription is still pending pharmacist approval before you can place this order."
                            );
                          }
                        }}
                        className="w-full px-3 py-2 text-xs bg-white border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">-- Select Prescription --</option>
                        {prescriptions.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.title || p.notes || `Prescription (${new Date(p.createdAt).toLocaleDateString()})`} — {p.status || "Pending"}
                          </option>
                        ))}
                      </select>
                      {isSelectedRxBlocked && (
                        <div className="mt-2 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                          <span>
                            {selectedRxStatus === "Rejected"
                              ? "This prescription was rejected. Please choose an approved prescription or upload a new one."
                              : "Pharmacist approval is required before placing an order with this pending prescription."}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-amber-800">
                      No prescriptions found on your account yet. Upload one below to continue.
                    </p>
                  )}

                  <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-amber-300 rounded-lg text-xs font-medium text-amber-900 hover:bg-amber-100 cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingPrescription ? "Uploading..." : "Upload New Prescription"}
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleInlinePrescriptionUpload}
                      disabled={uploadingPrescription}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                  {isGuest ? "Shipping & Delivery Address *" : "Delivery Address"}
                </h2>
                {!isGuest && !showNewAddressForm && (
                  <button
                    onClick={() => {
                      setEditingAddress(null);
                      setNewAddress({ street: "", city: "", state: "", zipCode: "", country: "Bangladesh" });
                      setShowNewAddressForm(true);
                    }}
                    className="text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add New Address
                  </button>
                )}
              </div>

              {/* Direct Address Input Form for Guests */}
              {isGuest ? (
                <div className="space-y-3 bg-gray-50/80 p-4 rounded-xl border border-gray-200">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Street Address (House, Road, Area) *</label>
                    <input
                      type="text"
                      value={newAddress.street}
                      onChange={(e) => {
                        const updated = { ...newAddress, street: e.target.value };
                        setNewAddress(updated);
                        setSelectedAddress(updated);
                      }}
                      placeholder="e.g. House #12, Road #4, Dhanmondi"
                      className="w-full text-sm p-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">City / Upazila *</label>
                      <input
                        type="text"
                        value={newAddress.city}
                        onChange={(e) => {
                          const updated = { ...newAddress, city: e.target.value };
                          setNewAddress(updated);
                          setSelectedAddress(updated);
                        }}
                        placeholder="e.g. Dhaka"
                        className="w-full text-sm p-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">District / State *</label>
                      <input
                        type="text"
                        value={newAddress.state}
                        onChange={(e) => {
                          const updated = { ...newAddress, state: e.target.value };
                          setNewAddress(updated);
                          setSelectedAddress(updated);
                        }}
                        placeholder="e.g. Dhaka"
                        className="w-full text-sm p-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Postal Code (Optional)</label>
                      <input
                        type="text"
                        value={newAddress.zipCode}
                        onChange={(e) => {
                          const updated = { ...newAddress, zipCode: e.target.value };
                          setNewAddress(updated);
                          setSelectedAddress(updated);
                        }}
                        placeholder="e.g. 1205"
                        className="w-full text-sm p-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Country</label>
                      <input
                        type="text"
                        disabled
                        value="Bangladesh"
                        className="w-full text-sm p-2.5 bg-gray-100 border border-gray-300 rounded-lg text-gray-600"
                      />
                    </div>
                  </div>
                </div>
              ) : null}

                {userInfo?.deliveryAddress && userInfo.deliveryAddress.street && !showNewAddressForm && (
                  <div
                    onClick={() => setSelectedAddress(userInfo.deliveryAddress)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all mb-3 ${
                      selectedAddress === userInfo.deliveryAddress
                        ? "border-emerald-500 bg-emerald-50/30"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-emerald-600" />
                        <span className="font-semibold text-gray-800 text-sm">Delivery Address (Default)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditAddress(userInfo.deliveryAddress);
                          }}
                          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                        >
                          <Edit2 className="w-3 h-3" /> Edit
                        </button>
                        {selectedAddress === userInfo.deliveryAddress && (
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                        )}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm mt-2">
                      {userInfo.deliveryAddress.street}, {userInfo.deliveryAddress.city}, {userInfo.deliveryAddress.state} - {userInfo.deliveryAddress.zipCode || userInfo.deliveryAddress.postalCode}
                    </p>
                  </div>
                )}

                {userInfo?.address && userInfo.address.street && !showNewAddressForm && (
                  <div
                    onClick={() => setSelectedAddress(userInfo.address)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedAddress === userInfo.address
                        ? "border-emerald-500 bg-emerald-50/30"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <Home className="w-4 h-4 text-emerald-600" />
                        <span className="font-semibold text-gray-800 text-sm">Home Address</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditAddress(userInfo.address);
                          }}
                          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                        >
                          <Edit2 className="w-3 h-3" /> Edit
                        </button>
                        {selectedAddress === userInfo.address && (
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                        )}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm mt-2">
                      {userInfo.address.street}, {userInfo.address.city}, {userInfo.address.state} - {userInfo.address.zipCode || userInfo.address.postalCode}
                    </p>
                  </div>
                )}

                {showNewAddressForm && (
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                    <h3 className="text-sm font-semibold text-gray-800">
                      {editingAddress ? "Edit Address" : "New Address Details"}
                    </h3>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Street Address *</label>
                      <input
                        type="text"
                        value={newAddress.street}
                        onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                        placeholder="House/Holding no, Road no, Area"
                        className="w-full text-sm p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">City/Upazila *</label>
                        <input
                          type="text"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                          placeholder="City"
                          className="w-full text-sm p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">State/District *</label>
                        <input
                          type="text"
                          value={newAddress.state}
                          onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                          placeholder="District"
                          className="w-full text-sm p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Postal Code</label>
                        <input
                          type="text"
                          value={newAddress.zipCode}
                          onChange={(e) => setNewAddress({...newAddress, zipCode: e.target.value})}
                          placeholder="Postal Code"
                          className="w-full text-sm p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Country</label>
                        <input
                          type="text"
                          value={newAddress.country}
                          onChange={(e) => setNewAddress({...newAddress, country: e.target.value})}
                          className="w-full text-sm p-2 border border-gray-300 rounded-lg bg-gray-100"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={editingAddress ? handleUpdateAddress : handleAddNewAddress}
                        className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700"
                      >
                        {editingAddress ? "Update Address" : "Save & Use Address"}
                      </button>
                      <button
                        onClick={() => {
                          setShowNewAddressForm(false);
                          setEditingAddress(null);
                        }}
                        className="px-4 py-1.5 bg-gray-200 text-gray-700 text-xs font-medium rounded-lg hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Payment Methods Selection (#26) */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-600" />
                  Select Payment Method
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Cash on Delivery */}
                  <div
                    onClick={() => setPaymentMethod("cash_on_delivery")}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      paymentMethod === "cash_on_delivery"
                        ? "border-emerald-500 bg-emerald-50/50 shadow-sm"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs">
                        COD
                      </div>
                      {paymentMethod === "cash_on_delivery" && (
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 text-base">Cash on Delivery</h4>
                      <p className="text-gray-500 text-xs mt-1">Pay with cash when your parcel arrives</p>
                    </div>
                  </div>

                  {/* SSLCOMMERZ */}
                  <div
                    onClick={() => setPaymentMethod("sslcommerz")}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      paymentMethod === "sslcommerz"
                        ? "border-emerald-500 bg-emerald-50/50 shadow-sm"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                        SSL
                      </div>
                      {paymentMethod === "sslcommerz" && (
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 text-base">SSLCOMMERZ</h4>
                      <p className="text-gray-500 text-xs mt-1">Cards, bKash, Nagad, Rocket, Net Banking</p>
                    </div>
                  </div>
                </div>

                {paymentMethod === "sslcommerz" ? (
                  <p className="text-xs text-blue-700 bg-blue-50 border border-blue-200 p-3 rounded-xl mt-4 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 flex-shrink-0 text-blue-600" />
                    You will be securely redirected to SSLCOMMERZ gateway to complete your payment with cards, mobile banking (bKash/Nagad) or net banking.
                  </p>
                ) : (
                  <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-xl mt-4 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                    Cash on Delivery selected. You will pay in cash upon receiving your order.
                  </p>
                )}
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-emerald-600" />
                  Order Items ({selectedItems.length})
                </h2>
                <div className="divide-y divide-gray-100">
                  {selectedItems.map((item, idx) => (
                    <div key={idx} className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Image
                          src={getImageUrl(item.image) || "/assets/products1.png"}
                          alt={item.name || "Item"}
                          width={48}
                          height={48}
                          quality={80}
                          className="w-12 h-12 rounded-lg object-cover bg-gray-50"
                        />
                        <div>
                          <h4 className="font-medium text-gray-800 text-sm">{item.name}</h4>
                          <p className="text-xs text-gray-500">
                            Qty: {item.quantity} × ৳{item.price}
                            {item.sellingUnit ? ` / ${item.sellingUnit}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-gray-800 text-sm">৳{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24 space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">Summary</h2>

                {/* Loyalty Tier Banner in Checkout */}
                {loyalty && loyalty.discountPercentage > 0 && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>
                      <strong>{loyalty.currentTier} Member:</strong> You earn {loyalty.discountPercentage}% automatic reward on your orders!
                    </span>
                  </div>
                )}

                {/* Coupon Code Input in Checkout */}
                <div className="pt-1">
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Have a Coupon Code?
                  </label>
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                      <div className="flex items-center gap-1.5 text-emerald-800 font-semibold truncate">
                        <Tag className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        <span className="truncate">{appliedCoupon.code} (-৳{couponDiscount.toFixed(2)})</span>
                      </div>
                      <button
                        onClick={removeCheckoutCoupon}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Remove coupon"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && applyCheckoutCoupon()}
                        placeholder="Coupon code"
                        className="flex-1 px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 uppercase"
                      />
                      <button
                        onClick={applyCheckoutCoupon}
                        disabled={applyingCoupon}
                        className="px-3 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition"
                      >
                        {applyingCoupon ? "..." : "Apply"}
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-3 text-sm text-gray-600 pb-4 border-b border-gray-100">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-800">৳{subtotal.toFixed(2)}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Coupon Discount</span>
                      <span>-৳{couponDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  {loyaltyDiscount > 0 && (
                    <div className="flex justify-between text-amber-700 font-semibold">
                      <span>Loyalty Discount ({loyalty?.discountPercentage}%)</span>
                      <span>-৳{loyaltyDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery Charge</span>
                    <span className="font-medium text-gray-800">৳{shipping.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center py-2">
                  <span className="text-base font-semibold text-gray-900">Total Payable</span>
                  <span className="text-xl font-bold text-emerald-600">৳{total.toFixed(2)}</span>
                </div>

                <button
                  onClick={handlePlaceOrderClick}
                  disabled={
                    placingOrder ||
                    (isGuest
                      ? !guestInfo.name || !guestInfo.phone || !newAddress.street || !newAddress.city || !newAddress.state
                      : !selectedAddress)
                  }
                  className={`w-full py-3.5 rounded-xl text-white font-semibold shadow-lg transition-all flex items-center justify-center gap-2 ${
                    placingOrder ||
                    (isGuest
                      ? !guestInfo.name || !guestInfo.phone || !newAddress.street || !newAddress.city || !newAddress.state
                      : !selectedAddress)
                      ? "bg-gray-300 cursor-not-allowed shadow-none"
                      : "bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-200"
                  }`}
                >
                  {placingOrder
                    ? (paymentMethod === "sslcommerz" ? "Connecting to SSLCOMMERZ..." : "Placing Order...")
                    : paymentMethod === "sslcommerz"
                    ? `Pay ৳${total.toFixed(2)} via SSLCOMMERZ`
                    : isGuest
                    ? "Place Guest Order (COD)"
                    : "Place Order (COD)"}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {showConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900">Confirm Order Placement</h3>
                <p className="text-sm text-gray-600">
                  Are you sure you want to place this order of <strong className="text-emerald-700">৳{total.toFixed(2)}</strong> with <strong>Cash on Delivery</strong>?
                </p>
                <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100 text-xs text-emerald-800 space-y-1">
                  <p>• Delivery Address: <strong>{selectedAddress?.street || newAddress.street}, {selectedAddress?.city || newAddress.city}</strong></p>
                  <p>• Payment Method: <strong>Cash on Delivery</strong></p>
                  <p>• Total Amount: <strong>৳{total.toFixed(2)}</strong></p>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={() => setShowConfirm(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={placingOrder}
                    className="px-5 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
                  >
                    {placingOrder ? "Placing..." : "Confirm & Place Order"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
  );
}
