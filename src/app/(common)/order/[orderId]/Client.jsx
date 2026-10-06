'use client';

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import PrivateRoute from "@/components/PrivateRoute";
import {
  ArrowLeft,
  Package,
  Truck,
  CreditCard,
  Calendar,
  AlertCircle,
  Check,
  XCircle,
  Edit2,
  Save,
  X,
} from "lucide-react";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

export default function OrderDetailsClient({ orderId }) {
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const [isAddressEditing, setIsAddressEditing] = useState(false);
  const [isItemsEditing, setIsItemsEditing] = useState(false);
  const [editData, setEditData] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: ""
  });
  const [editItems, setEditItems] = useState([]);
  const [saving, setSaving] = useState(false);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get(`/order/orders/${orderId}`);
      if (res.data.success) {
        setOrder(res.data.order);
        setEditData({
          street: res.data.order.shippingAddress?.street || "",
          city: res.data.order.shippingAddress?.city || "",
          state: res.data.order.shippingAddress?.state || "",
          zipCode: res.data.order.shippingAddress?.zipCode || "",
          country: res.data.order.shippingAddress?.country || ""
        });
        setEditItems(res.data.order.items?.map(item => ({
          _id: item._id,
          productId: item.productId,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          image: item.image
        })) || []);
      } else {
        toast.error(res.data.message || "Failed to fetch order details");
        router.push("/profile");
      }
    } catch (err) {
      if (err.response?.status === 404) {
        toast.error("Order not found");
        router.push("/profile");
      } else {
        toast.error("Failed to load order details");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const handleCancelOrder = async () => {
    try {
      setCancelling(true);
      const res = await axiosClient.put(`/order/orders/${orderId}`, {
        orderStatus: "Cancelled"
      });
      if (res.data.success) {
        toast.success("Order cancelled successfully");
        setOrder(res.data.order);
        setShowCancelModal(false);
      } else {
        toast.error(res.data.message || "Failed to cancel order");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel order");
    } finally {
      setCancelling(false);
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveAddress = async () => {
    if (!editData.street || !editData.city || !editData.state || !editData.zipCode || !editData.country) {
      toast.error("All address fields are required");
      return;
    }

    try {
      setSaving(true);
      const res = await axiosClient.put(`/order/orders/${orderId}/address`, {
        shippingAddress: {
          street: editData.street,
          city: editData.city,
          state: editData.state,
          zipCode: editData.zipCode,
          country: editData.country
        }
      });
      
      if (res.data.success) {
        setOrder(res.data.order);
        toast.success("Shipping address updated successfully");
        setIsAddressEditing(false);
      } else {
        toast.error(res.data.message || "Failed to update address");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update address");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditData({
      street: order.shippingAddress?.street || "",
      city: order.shippingAddress?.city || "",
      state: order.shippingAddress?.state || "",
      zipCode: order.shippingAddress?.zipCode || "",
      country: order.shippingAddress?.country || ""
    });
    setIsAddressEditing(false);
  };

  const handleItemQuantityChange = (index, newQuantity) => {
    const qty = Math.max(1, parseInt(newQuantity) || 1);
    setEditItems(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], quantity: qty };
      return updated;
    });
  };

  const handleRemoveItem = (index) => {
    setEditItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveItems = async () => {
    if (editItems.length === 0) {
      toast.error("Order must have at least one item");
      return;
    }

    try {
      setSaving(true);
      const res = await axiosClient.put(`/order/orders/${orderId}/items`, {
        items: editItems
      });
      
      if (res.data.success) {
        setOrder(res.data.order);
        toast.success("Order items updated successfully");
        setIsItemsEditing(false);
      } else {
        toast.error(res.data.message || "Failed to update items");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update items");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelItemsEdit = () => {
    setEditItems(order.items?.map(item => ({
      _id: item._id,
      productId: item.productId,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      image: item.image
    })) || []);
    setIsItemsEditing(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-800 border-green-200";
      case "processing":
      case "confirmed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      case "pending":
      default:
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
    }
  };

  const canEdit = order?.orderStatus?.toLowerCase() === "pending";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm sm:text-base">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) return null;

  return (
    <PrivateRoute>
      <div className="min-h-screen bg-gray-50 py-4 sm:py-8 lg:py-12 px-3 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-4 sm:mb-6">
            <button
              onClick={() => router.push("/profile")}
              className="inline-flex items-center gap-2 text-xs sm:text-sm text-gray-600 hover:text-emerald-600 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to My Orders
            </button>
          </div>

          <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm overflow-hidden mb-6">
            <div className="p-4 sm:p-6 lg:p-8 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold font-mono">{order.orderId}</h1>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(order.orderStatus)}`}>
                      {order.orderStatus?.charAt(0).toUpperCase() + order.orderStatus?.slice(1)}
                    </span>
                  </div>
                  <p className="text-emerald-100 text-xs sm:text-sm mt-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Ordered on {formatDate(order.createdAt)}
                  </p>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowCancelModal(true)}
                      className="px-3 sm:px-4 py-2 bg-red-500/80 hover:bg-red-600 text-white text-xs sm:text-sm rounded-lg transition"
                    >
                      Cancel Order
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 sm:p-6 lg:p-8 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <Package className="w-5 h-5 text-emerald-600" />
                    Order Items ({order.items?.length || 0})
                  </h2>

                  {canEdit && !isItemsEditing && (
                    <button
                      onClick={() => setIsItemsEditing(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit Items
                    </button>
                  )}
                </div>

                {isItemsEditing ? (
                  <div className="space-y-4 bg-gray-50 p-4 rounded-xl border">
                    <p className="text-xs text-gray-500">Modify quantity or remove items before processing</p>

                    <div className="divide-y bg-white rounded-lg border">
                      {editItems.map((item, index) => (
                        <div key={index} className="p-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.image?.startsWith('http') ? item.image : `${BACKEND_URL}${item.image}`}
                              alt={item.name}
                              className="w-12 h-12 object-cover rounded border flex-shrink-0"
                            />
                            <div className="min-w-0">
                              <h4 className="font-medium text-gray-800 text-sm truncate">{item.name}</h4>
                              <p className="text-xs text-emerald-600 font-semibold">৳{item.price?.toFixed(2)} each</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 flex-shrink-0">
                            <div className="flex items-center gap-1 border rounded bg-gray-50">
                              <button
                                type="button"
                                onClick={() => handleItemQuantityChange(index, item.quantity - 1)}
                                className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-l"
                              >
                                -
                              </button>
                              <span className="w-8 text-center text-xs font-semibold">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => handleItemQuantityChange(index, item.quantity + 1)}
                                className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-r"
                              >
                                +
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(index)}
                              className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={handleCancelItemsEdit}
                        className="px-3 py-1.5 border text-xs font-medium text-gray-700 rounded-lg hover:bg-gray-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveItems}
                        disabled={saving}
                        className="px-4 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {saving ? "Saving..." : "Save Items"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y border rounded-xl overflow-hidden">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="p-3 sm:p-4 flex items-center justify-between gap-3 bg-white hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.image?.startsWith('http') ? item.image : `${BACKEND_URL}${item.image}`}
                            alt={item.name}
                            className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg border flex-shrink-0"
                            onError={(e) => {
                              e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="%23f3f4f6"/><text x="50%" y="50%" text-anchor="middle" fill="%239ca3af" font-size="10" dy=".3em">Item</text></svg>';
                            }}
                          />
                          <div className="min-w-0">
                            <h4 className="font-semibold text-gray-800 text-sm sm:text-base truncate">{item.name}</h4>
                            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                              Qty: {item.quantity} × ৳{item.price?.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div className="text-right flex-shrink-0">
                          <p className="font-bold text-gray-800 text-sm sm:text-base">
                            ৳{(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-800 text-sm sm:text-base flex items-center gap-2">
                      <Truck className="w-4 h-4 text-emerald-600" />
                      Shipping Address
                    </h3>

                    {canEdit && !isAddressEditing && (
                      <button
                        onClick={() => setIsAddressEditing(true)}
                        className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        <Edit2 className="w-3 h-3" /> Edit
                      </button>
                    )}
                  </div>

                  {isAddressEditing ? (
                    <div className="space-y-3 bg-gray-50 p-4 rounded-xl border">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Street Address</label>
                        <input
                          type="text"
                          name="street"
                          value={editData.street}
                          onChange={handleEditChange}
                          className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">City</label>
                          <input
                            type="text"
                            name="city"
                            value={editData.city}
                            onChange={handleEditChange}
                            className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">District/State</label>
                          <input
                            type="text"
                            name="state"
                            value={editData.state}
                            onChange={handleEditChange}
                            className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Postal Code</label>
                          <input
                            type="text"
                            name="zipCode"
                            value={editData.zipCode}
                            onChange={handleEditChange}
                            className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Country</label>
                          <input
                            type="text"
                            name="country"
                            value={editData.country}
                            onChange={handleEditChange}
                            className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          className="px-3 py-1 border text-xs font-medium text-gray-700 rounded hover:bg-gray-100"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveAddress}
                          disabled={saving}
                          className="px-3 py-1 bg-emerald-600 text-white text-xs font-medium rounded hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {saving ? "Saving..." : "Save Address"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 p-4 rounded-xl text-xs sm:text-sm text-gray-600 space-y-1">
                      <p className="font-medium text-gray-800">{order.shippingAddress?.street}</p>
                      <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}</p>
                      <p>{order.shippingAddress?.country || "Bangladesh"}</p>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-emerald-600" />
                    Payment Details
                  </h3>
                  <div className="bg-gray-50 p-4 rounded-xl text-xs sm:text-sm text-gray-600 space-y-2">
                    <div className="flex justify-between">
                      <span>Payment Method:</span>
                      <span className="font-semibold text-gray-800 capitalize">
                        {order.paymentMethod?.replace(/_/g, ' ') || "Cash on Delivery"}
                      </span>
                    </div>
                    <div className="flex justify-between border-t pt-2 mt-2">
                      <span>Total Amount:</span>
                      <span className="font-bold text-emerald-600 text-base">
                        ৳{order.totalAmount?.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {showCancelModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
              <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-gray-800">Cancel Order?</h3>
                <p className="text-xs sm:text-sm text-gray-500">
                  Are you sure you want to cancel order <strong>{order.orderId}</strong>? This action cannot be undone.
                </p>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowCancelModal(false)}
                    className="flex-1 py-2 text-xs sm:text-sm border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Keep Order
                  </button>
                  <button
                    onClick={handleCancelOrder}
                    disabled={cancelling}
                    className="flex-1 py-2 text-xs sm:text-sm bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 disabled:opacity-50"
                  >
                    {cancelling ? "Cancelling..." : "Yes, Cancel"}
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
