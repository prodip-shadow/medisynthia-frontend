'use client';

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { useCart } from "@/context/CartContext";
import axiosClient from "@/api/axiosClient";
import PrivateRoute from "@/components/PrivateRoute";
import { Package, ShoppingBag, ChevronRight, Plus, MapPin, Truck, DollarSign, CheckCircle, AlertCircle, Home, MapPinIcon, Edit2 } from "lucide-react";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

export default function CheckoutClient() {
  const { fetchCart } = useCart();
  const router = useRouter();
  const [userInfo, setUserInfo] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);

  const [newAddress, setNewAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "Bangladesh"
  });

  const [editingAddress, setEditingAddress] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("checkout_selected_items");
      if (stored) {
        try {
          setSelectedItems(JSON.parse(stored));
        } catch (e) {}
      }
    }
  }, []);

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        if (typeof window === "undefined") return;
        const token = localStorage.getItem("accessToken");
        if (!token) {
          setLoadingUser(false);
          return;
        }
        const res = await axiosClient.get("/user/profile");
        if (res.data.success && res.data.data) {
          const user = res.data.data;
          setUserInfo(user);
          
          if (user.deliveryAddress && user.deliveryAddress.street) {
            setSelectedAddress(user.deliveryAddress);
          } else if (user.address && user.address.street) {
            setSelectedAddress(user.address);
          }
        }
      } catch (err) {
        // Silent catch
      } finally {
        setLoadingUser(false);
      }
    };
    fetchUserInfo();
  }, []);

  const subtotal = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = 120;
  const total = subtotal + shipping;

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
      const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
      
      await axiosClient.put("/user/profile", {
        deliveryAddress: newAddress
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setUserInfo({...userInfo, deliveryAddress: newAddress});
      setSelectedAddress(newAddress);
      setEditingAddress(null);
      setShowNewAddressForm(false);
      toast.success("Address saved successfully!");
    } catch (err) {
      setSelectedAddress(newAddress);
      setShowNewAddressForm(false);
      toast.warning("Address saved locally but not synced to profile");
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
      const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
      const isDeliveryAddress = editingAddress === userInfo?.deliveryAddress;
      
      await axiosClient.put("/user/profile", {
        [isDeliveryAddress ? "deliveryAddress" : "address"]: newAddress
      }, {
        headers: { Authorization: `Bearer ${token}` }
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

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error("Please select or create a delivery address");
      return;
    }

    setPlacingOrder(true);
    
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
      if (!token) {
        toast.error("Please login to place an order");
        router.push("/login");
        return;
      }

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
          }, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (addressErr) {
          toast.warning("Address not saved to profile, but order will proceed");
        }
      }

      const formattedAddress = {
        street: selectedAddress.street || "",
        city: selectedAddress.city || "",
        state: selectedAddress.state || "",
        zipCode: selectedAddress.zipCode || selectedAddress.postalCode || "",
        country: selectedAddress.country || "Bangladesh"
      };
      
      const generateOrderId = () => {
        return `ORD${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      };
      
      const orderItems = selectedItems.map(item => {
        if (!item.productId && !item._id) {
          throw new Error(`Item "${item.name}" is missing product ID`);
        }
        return {
          productId: item._id || item.productId,
          quantity: item.quantity || 1,
          price: item.price || 0,
          name: item.name || "Unnamed Product",
          image: item.image || ""
        };
      });
      
      const res = await axiosClient.post("/order/orders", {
        orderId: generateOrderId(),
        items: orderItems,
        shippingAddress: formattedAddress,
        paymentMethod: "cash_on_delivery"
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        try {
          await fetchCart();
        } catch (cartErr) {}

        const orderDetails = {
          orderId: res.data.order?.orderId || res.data.order?._id || `ORD${Date.now()}`,
          totalAmount: total,
          shippingAddress: selectedAddress,
          paymentMethod: "cash_on_delivery",
          items: selectedItems
        };
        
        if (typeof window !== "undefined") {
          sessionStorage.setItem("confirmation_order_details", JSON.stringify(orderDetails));
        }
        
        setShowConfirm(false);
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
    if (!image) return null;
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
    <PrivateRoute>
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
            <p className="text-gray-600 text-sm mt-1">Review your order and confirm delivery address</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-emerald-600" />
                    Delivery Address
                  </h2>
                  {!showNewAddressForm && (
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

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                  Payment Method
                </h2>
                <div className="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold">
                      COD
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm">Cash on Delivery</h4>
                      <p className="text-gray-500 text-xs">Pay when you receive your order</p>
                    </div>
                  </div>
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                </div>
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
                        <img
                          src={getImageUrl(item.image)}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover bg-gray-50"
                          onError={(e) => {
                            e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect width="48" height="48" fill="%23f3f4f6"/><text x="50%" y="50%" text-anchor="middle" fill="%239ca3af" font-size="10" dy=".3em">Item</text></svg>';
                          }}
                        />
                        <div>
                          <h4 className="font-medium text-gray-800 text-sm">{item.name}</h4>
                          <p className="text-xs text-gray-500">Qty: {item.quantity} × ৳{item.price}</p>
                        </div>
                      </div>
                      <span className="font-semibold text-gray-800 text-sm">৳{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary</h2>
                <div className="space-y-3 text-sm text-gray-600 pb-4 border-b border-gray-100">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-800">৳{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Charge</span>
                    <span className="font-medium text-gray-800">৳{shipping.toFixed(2)}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center py-4">
                  <span className="text-base font-semibold text-gray-900">Total Payable</span>
                  <span className="text-xl font-bold text-emerald-600">৳{total.toFixed(2)}</span>
                </div>

                <button
                  onClick={() => setShowConfirm(true)}
                  disabled={placingOrder || !selectedAddress}
                  className={`w-full py-3.5 rounded-xl text-white font-semibold shadow-lg transition-all flex items-center justify-center gap-2 ${
                    placingOrder || !selectedAddress
                      ? "bg-gray-300 cursor-not-allowed shadow-none"
                      : "bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-200"
                  }`}
                >
                  {placingOrder ? "Placing Order..." : "Place Order"}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {showConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
              <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
                <h3 className="text-lg font-bold text-gray-900">Confirm Order Placement</h3>
                <p className="text-sm text-gray-600">
                  Are you sure you want to place this order of ৳{total.toFixed(2)} with Cash on Delivery?
                </p>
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
                    Confirm & Place Order
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </PrivateRoute>
  );
}
