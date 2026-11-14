'use client';

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import axiosClient from "@/api/axiosClient";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";
import Swal from "sweetalert2";
import {
  Building2,
  Store,
  Plus,
  Trash2,
  Pencil,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Package,
  Layers,
  ArrowRight,
  RefreshCw,
  Search,
  Filter,
  Truck,
  Check,
  Printer,
  ShieldCheck,
  X,
  Phone,
  MapPin,
  Calendar,
  AlertCircle,
  Eye,
  FileCheck,
  TrendingUp,
} from "lucide-react";

export default function RetailerDashboardClient() {
  const { user, isAuthenticated, isInitialized, loadingRetailerStatus, isRetailer, retailerData, retailerStatus, refreshRetailerStatus } = useAuth();

  // Navigation tabs
  const [activeTab, setActiveTab] = useState("overview");

  // Loading states
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Data states
  const [myRequisitions, setMyRequisitions] = useState([]);
  const [openFeed, setOpenFeed] = useState([]);
  const [myProducts, setMyProducts] = useState([]);
  const [productStats, setProductStats] = useState(null);
  const [categories, setCategories] = useState([]);

  // Search & Filter
  const [feedSearch, setFeedSearch] = useState("");
  const [feedUrgency, setFeedUrgency] = useState("all");
  const [feedTargetFilter, setFeedTargetFilter] = useState("all");
  const [myReqTargetFilter, setMyReqTargetFilter] = useState("all");

  // Selected Challan for Modal View
  const [selectedChallan, setSelectedChallan] = useState(null);
  const [loadingChallan, setLoadingChallan] = useState(false);

  // Fulfill Requisition Modal
  const [fulfillingRequisition, setFulfillingRequisition] = useState(null);
  const [fulfillmentForm, setFulfillmentForm] = useState([]);
  const [fulfillmentNotes, setFulfillmentNotes] = useState("");
  const [submittingFulfillment, setSubmittingFulfillment] = useState(false);

  // Create Requisition Form State
  const [createReqItems, setCreateReqItems] = useState([
    {
      medicineName: "",
      genericName: "",
      strength: "",
      quantityRequired: 1,
      unit: "box",
      urgency: "normal",
      notes: "",
    },
  ]);
  const [createReqNotes, setCreateReqNotes] = useState("");
  const [createReqTargetType, setCreateReqTargetType] = useState("store_owner");
  const [submittingCreateReq, setSubmittingCreateReq] = useState(false);

  // Edit Requisition Modal State
  const [editingRequisition, setEditingRequisition] = useState(null);
  const [editReqItems, setEditReqItems] = useState([]);
  const [editReqNotes, setEditReqNotes] = useState("");
  const [submittingEditReq, setSubmittingEditReq] = useState(false);
  const [deletingRequisitionId, setDeletingRequisitionId] = useState(null);

  // Apply as Retailer Form State (for unverified users)
  const [applyForm, setApplyForm] = useState({
    sellerType: "retailer",
    storeName: "",
    ownerName: "",
    phone: "",
    tradeLicenseNo: "",
    drugLicenseNo: "",
    nidNo: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
  });
  const [submittingApply, setSubmittingApply] = useState(false);

  // Add / Edit Product Form State
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productImageFile, setProductImageFile] = useState(null);
  const [newProduct, setNewProduct] = useState({
    productName: "",
    productGeneric: "",
    productDescription: "",
    productPrice: "",
    discountPercentage: 0,
    category: "",
    strength: "",
    dose: "",
    totalQuantity: 100,
    productSuplier: "",
  });
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // Medicine Applications State (Criteria #4)
  const [medicineApps, setMedicineApps] = useState([]);
  const [loadingMedicineApps, setLoadingMedicineApps] = useState(false);
  const [showApplyMedicineModal, setShowApplyMedicineModal] = useState(false);
  const [medicineAppForm, setMedicineAppForm] = useState({
    medicineName: "",
    genericName: "",
    manufacturer: "",
    dosageForm: "Tablet",
    strength: "",
    drugLicenseNo: "",
    prescriptionRequired: false,
    notes: "",
  });
  const [submittingMedicineApp, setSubmittingMedicineApp] = useState(false);

  // 1. Initial Data Fetching
  const fetchMyRequisitions = useCallback(async () => {
    setLoadingRequests(true);
    try {
      const res = await axiosClient.get("/requisition/my-requests");
      if (res.data?.success) {
        setMyRequisitions(res.data.data || []);
      }
    } catch (err) {
      // silent catch
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  const fetchOpenFeed = useCallback(async () => {
    setLoadingFeed(true);
    try {
      const res = await axiosClient.get("/requisition/feed");
      if (res.data?.success) {
        setOpenFeed(res.data.data || []);
      }
    } catch (err) {
      // silent catch
    } finally {
      setLoadingFeed(false);
    }
  }, []);

  const fetchMyProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const [prodRes, statsRes] = await Promise.allSettled([
        axiosClient.get("/store-owner-product/my-products"),
        axiosClient.get("/store-owner-product/stats"),
      ]);
      if (prodRes.status === "fulfilled" && prodRes.value.data?.success) {
        setMyProducts(prodRes.value.data.products || []);
      }
      if (statsRes.status === "fulfilled" && statsRes.value.data?.success) {
        setProductStats(statsRes.value.data.stats || null);
      }
    } catch (err) {
      // silent catch
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const fetchMedicineApps = useCallback(async () => {
    setLoadingMedicineApps(true);
    try {
      const res = await axiosClient.get("/medicine-application/my-applications");
      if (res.data?.success) {
        setMedicineApps(res.data.data || []);
      }
    } catch (e) {
      // silent
    } finally {
      setLoadingMedicineApps(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axiosClient.get("/category");
      if (res.data?.success) {
        setCategories(res.data.categories || []);
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCategories();
      if (isRetailer) {
        fetchMyRequisitions();
        fetchOpenFeed();
        fetchMyProducts();
        fetchMedicineApps();
      }
    }
    setLoadingInitial(false);
  }, [isAuthenticated, isRetailer, fetchCategories, fetchMyRequisitions, fetchOpenFeed, fetchMyProducts, fetchMedicineApps]);

  // Handle Apply Form
  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyForm.storeName || !applyForm.ownerName || !applyForm.phone || !applyForm.tradeLicenseNo || !applyForm.nidNo) {
      toast.error("Please fill in all required fields marked with *");
      return;
    }
    setSubmittingApply(true);
    try {
      const payload = {
        sellerType: applyForm.sellerType,
        storeName: applyForm.storeName,
        ownerName: applyForm.ownerName,
        phone: applyForm.phone,
        tradeLicenseNo: applyForm.tradeLicenseNo,
        drugLicenseNo: applyForm.drugLicenseNo,
        nidNo: applyForm.nidNo,
        storeAddress: {
          street: applyForm.street,
          city: applyForm.city,
          state: applyForm.state,
          postalCode: applyForm.postalCode,
          country: "Bangladesh",
        },
      };
      const res = await axiosClient.post("/retailer/apply", payload);
      if (res.data?.success) {
        toast.success(res.data.message || "Application submitted successfully!");
        await refreshRetailerStatus();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit application");
    } finally {
      setSubmittingApply(false);
    }
  };

  // Handle Create Requisition
  const handleAddReqItem = () => {
    setCreateReqItems([
      ...createReqItems,
      {
        medicineName: "",
        genericName: "",
        strength: "",
        quantityRequired: 1,
        unit: "box",
        urgency: "normal",
        notes: "",
      },
    ]);
  };

  const handleRemoveReqItem = (index) => {
    if (createReqItems.length === 1) return;
    setCreateReqItems(createReqItems.filter((_, i) => i !== index));
  };

  const handleReqItemChange = (index, field, value) => {
    const updated = [...createReqItems];
    updated[index][field] = value;
    setCreateReqItems(updated);
  };

  const handleCreateRequisitionSubmit = async (e) => {
    e.preventDefault();
    for (let i = 0; i < createReqItems.length; i++) {
      if (!createReqItems[i].medicineName.trim()) {
        toast.error(`Please enter medicine name for item #${i + 1}`);
        return;
      }
      if (!createReqItems[i].quantityRequired || createReqItems[i].quantityRequired < 1) {
        toast.error(`Please enter valid quantity for item #${i + 1}`);
        return;
      }
    }

    setSubmittingCreateReq(true);
    try {
      const res = await axiosClient.post("/requisition/create", {
        targetType: createReqTargetType,
        items: createReqItems,
        notes: createReqNotes,
      });
      if (res.data?.success) {
        toast.success("Medicine requisition broadcasted to network successfully!");
        setCreateReqItems([
          {
            medicineName: "",
            genericName: "",
            strength: "",
            quantityRequired: 1,
            unit: "box",
            urgency: "normal",
            notes: "",
          },
        ]);
        setCreateReqNotes("");
        fetchMyRequisitions();
        setActiveTab("my-requests");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to broadcast requisition");
    } finally {
      setSubmittingCreateReq(false);
    }
  };

  // Handle Edit Requisition
  const handleOpenEditRequisition = (reqItem) => {
    setEditingRequisition(reqItem);
    setEditReqNotes(reqItem.notes || "");
    setEditReqItems(
      (reqItem.items || []).map((it) => ({
        medicineName: it.medicineName || "",
        genericName: it.genericName || "",
        strength: it.strength || "",
        quantityRequired: it.quantityRequired || 1,
        quantitySupplied: it.quantitySupplied || 0,
        unit: it.unit || "box",
        urgency: it.urgency || "normal",
        notes: it.notes || "",
      }))
    );
  };

  const handleAddEditReqItem = () => {
    setEditReqItems([
      ...editReqItems,
      {
        medicineName: "",
        genericName: "",
        strength: "",
        quantityRequired: 1,
        quantitySupplied: 0,
        unit: "box",
        urgency: "normal",
        notes: "",
      },
    ]);
  };

  const handleRemoveEditReqItem = (index) => {
    const item = editReqItems[index];
    if (item.quantitySupplied > 0) {
      toast.error(`Cannot remove "${item.medicineName}" because it has already been partially supplied.`);
      return;
    }
    if (editReqItems.length === 1) {
      toast.error("Requisition must have at least one medicine item.");
      return;
    }
    setEditReqItems(editReqItems.filter((_, i) => i !== index));
  };

  const handleEditReqItemChange = (index, field, value) => {
    const updated = [...editReqItems];
    updated[index][field] = value;
    setEditReqItems(updated);
  };

  const handleEditRequisitionSubmit = async (e) => {
    e.preventDefault();
    if (!editingRequisition) return;

    for (let i = 0; i < editReqItems.length; i++) {
      if (!editReqItems[i].medicineName?.trim()) {
        toast.error(`Please enter medicine name for item #${i + 1}`);
        return;
      }
      if (Number(editReqItems[i].quantityRequired) <= 0) {
        toast.error(`Quantity for item #${i + 1} must be at least 1`);
        return;
      }
      if (
        editReqItems[i].quantitySupplied > 0 &&
        Number(editReqItems[i].quantityRequired) < editReqItems[i].quantitySupplied
      ) {
        toast.error(
          `Quantity for "${editReqItems[i].medicineName}" cannot be less than ${editReqItems[i].quantitySupplied} (already supplied)`
        );
        return;
      }
    }

    setSubmittingEditReq(true);
    try {
      const res = await axiosClient.put(`/requisition/${editingRequisition._id}`, {
        items: editReqItems,
        notes: editReqNotes,
      });

      if (res.data?.success) {
        toast.success(res.data.message || "Requisition updated successfully!");
        setEditingRequisition(null);
        fetchMyRequisitions();
        fetchOpenFeed();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update requisition");
    } finally {
      setSubmittingEditReq(false);
    }
  };

  const handleDeleteRequisition = async (reqItem) => {
    const hasFulfillments = reqItem.fulfillments && reqItem.fulfillments.length > 0;
    const confirmMessage = hasFulfillments
      ? `This requisition has ${reqItem.fulfillments.length} fulfilled challan(s). Cancelling it will close the requisition while preserving existing challans. Do you want to cancel?`
      : `Are you sure you want to delete requisition ${reqItem.requisitionId}? This action cannot be undone.`;

    const result = await Swal.fire({
      title: hasFulfillments ? "Cancel Requisition?" : "Delete Requisition?",
      text: confirmMessage,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: hasFulfillments ? "Yes, Cancel" : "Yes, Delete",
      cancelButtonText: "Keep It",
    });

    if (!result.isConfirmed) return;

    setDeletingRequisitionId(reqItem._id);
    try {
      const res = await axiosClient.delete(`/requisition/${reqItem._id}`);
      if (res.data?.success) {
        await Swal.fire({
          title: hasFulfillments ? "Cancelled!" : "Deleted!",
          text: res.data.message || "Requisition removed successfully!",
          icon: "success",
          confirmButtonColor: "#10b981",
          timer: 1800,
          showConfirmButton: false,
        });
        fetchMyRequisitions();
        fetchOpenFeed();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete requisition");
    } finally {
      setDeletingRequisitionId(null);
    }
  };

  // Open Fulfill Modal
  const openFulfillModal = (reqItem) => {
    setFulfillingRequisition(reqItem);
    // Initialize fulfillment items with requested data
    const initialItems = (reqItem.items || []).map((it) => ({
      medicineName: it.medicineName,
      quantityRequired: it.quantityRequired,
      quantitySupplied: it.quantityRequired,
      unitPrice: 0,
      isConfirmed: true,
      unit: it.unit || "box",
    }));
    setFulfillmentForm(initialItems);
    setFulfillmentNotes("");
  };

  const handleFulfillmentSubmit = async (e) => {
    e.preventDefault();
    if (!fulfillingRequisition) return;

    const confirmed = fulfillmentForm.filter((it) => it.isConfirmed && Number(it.quantitySupplied) > 0);
    if (confirmed.length === 0) {
      toast.error("Please check and provide quantity for at least one medicine");
      return;
    }

    setSubmittingFulfillment(true);
    try {
      const res = await axiosClient.post(`/requisition/fulfill/${fulfillingRequisition._id}`, {
        items: confirmed,
        notes: fulfillmentNotes,
      });

      if (res.data?.success) {
        toast.success(res.data.message || "Medicines fulfilled and Invoice generated!");
        setFulfillingRequisition(null);
        fetchOpenFeed();
        fetchMyRequisitions();
        if (res.data.challanNumber) {
          viewChallan(res.data.challanNumber);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fulfill requisition");
    } finally {
      setSubmittingFulfillment(false);
    }
  };

  // View Challan Modal
  const viewChallan = async (challanNumber) => {
    setLoadingChallan(true);
    try {
      const res = await axiosClient.get(`/requisition/challan/${challanNumber}`);
      if (res.data?.success) {
        setSelectedChallan(res.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load challan");
    } finally {
      setLoadingChallan(false);
    }
  };

  // Update Challan Delivery Status
  const handleUpdateChallanStatus = async (challanNumber, newStatus) => {
    try {
      const res = await axiosClient.patch(`/requisition/challan/${challanNumber}/status`, {
        deliveryStatus: newStatus,
      });
      if (res.data?.success) {
        toast.success(`Invoice #${String(challanNumber).replace(/^CHAL-/i, "INV-")} status updated to ${newStatus}!`);
        fetchMyRequisitions();
        if (selectedChallan && selectedChallan.challan?.challanNumber === challanNumber) {
          setSelectedChallan({
            ...selectedChallan,
            fulfillment: { ...selectedChallan.fulfillment, deliveryStatus: newStatus },
          });
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  // Add Product to Store (Criteria #15)
  const openEditProductModal = (product) => {
    setEditingProduct(product);
    setProductImageFile(null);
    setNewProduct({
      productName: product.productName || "",
      productGeneric: product.productGeneric || "",
      productDescription: product.productDescription || "",
      productPrice: product.productPrice ?? "",
      discountPercentage: product.discountPercentage ?? 0,
      category: typeof product.category === "object" ? product.category?._id || "" : product.category || "",
      strength: product.strength || "",
      dose: product.dose || "",
      totalQuantity: product.totalQuantity ?? 100,
      isAvailable: product.isAvailable !== false,
      productSuplier: retailerData?.storeName || "",
    });
    setShowAddProductModal(true);
  };

  const handleAddProductSubmit = async (e) => {
    e.preventDefault();
    if (!newProduct.productName.trim() || newProduct.productPrice === "") {
      toast.error("Product name and price are required");
      return;
    }
    setSubmittingProduct(true);
    try {
      const formData = new FormData();
      if (productImageFile) {
        formData.append("productImgUrl", productImageFile);
      }
      formData.append("productName", newProduct.productName.trim());
      if (newProduct.productGeneric) formData.append("productGeneric", newProduct.productGeneric.trim());
      formData.append("productPrice", newProduct.productPrice);
      formData.append("discountPercentage", newProduct.discountPercentage || 0);
      if (newProduct.category) formData.append("category", newProduct.category);
      if (newProduct.strength) formData.append("strength", newProduct.strength.trim());
      if (newProduct.dose) formData.append("dose", newProduct.dose.trim());
      if (newProduct.productDescription) formData.append("productDescription", newProduct.productDescription.trim());
      formData.append("productSupplierName", retailerData?.storeName || user?.username || "Verified Pharmacy");
      if (editingProduct) {
        formData.append("isAvailable", String(newProduct.isAvailable !== false));
      }

      const res = editingProduct
        ? await axiosClient.put(`/store-owner-product/update/${editingProduct._id}`, formData)
        : await axiosClient.post("/store-owner-product/add", formData);
      if (res.data?.success) {
        toast.success(editingProduct ? "Product updated successfully!" : "Product added to your pharmacy catalog!");
        setShowAddProductModal(false);
        setEditingProduct(null);
        setProductImageFile(null);
        setNewProduct({
          productName: "",
          productGeneric: "",
          productDescription: "",
          productPrice: "",
          discountPercentage: 0,
          category: "",
          strength: "",
          dose: "",
          totalQuantity: 100,
          isAvailable: true,
          productSuplier: retailerData?.storeName || "",
        });
        fetchMyProducts();
      } else {
        toast.error(res.data?.message || (editingProduct ? "Failed to update product" : "Failed to add product"));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || (editingProduct ? "Failed to update product" : "Failed to add product"));
    } finally {
      setSubmittingProduct(false);
    }
  };

  // Submit Medicine Permission Application (Criteria #4)
  const handleApplyMedicineSubmit = async (e) => {
    e.preventDefault();
    if (!medicineAppForm.medicineName.trim()) {
      toast.error("Medicine name is required");
      return;
    }
    const drugLicense = medicineAppForm.drugLicenseNo || retailerData?.drugLicenseNo || "";
    if (!drugLicense.trim()) {
      toast.error("Drug License number is required for medicine permission");
      return;
    }

    setSubmittingMedicineApp(true);
    try {
      const res = await axiosClient.post("/medicine-application/submit", {
        ...medicineAppForm,
        drugLicenseNo: drugLicense.trim(),
      });
      if (res.data?.success) {
        toast.success("Medicine application submitted for admin review!");
        setShowApplyMedicineModal(false);
        setMedicineAppForm({
          medicineName: "",
          genericName: "",
          manufacturer: "",
          dosageForm: "Tablet",
          strength: "",
          drugLicenseNo: "",
          prescriptionRequired: false,
          notes: "",
        });
        fetchMedicineApps();
      } else {
        toast.error(res.data?.message || "Failed to submit application");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit medicine application");
    } finally {
      setSubmittingMedicineApp(false);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id) => {
    const result = await Swal.fire({
      title: "Remove Product?",
      text: "Are you sure you want to remove this product from your store?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      const res = await axiosClient.delete(`/store-owner-product/delete/${id}`);
      if (res.data?.success) {
        await Swal.fire({
          title: "Deleted!",
          text: "Product removed from your store.",
          icon: "success",
          confirmButtonColor: "#10b981",
          timer: 1800,
          showConfirmButton: false,
        });
        fetchMyProducts();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete product");
    }
  };

  // Filtered Feed
  const filteredFeed = openFeed.filter((item) => {
    // Exclude own store's requisitions from market feed
    const myStoreId = retailerData?._id ? String(retailerData._id) : null;
    const itemStoreId = item.requestingStore?._id
      ? String(item.requestingStore._id)
      : item.requestingStore
        ? String(item.requestingStore)
        : null;
    if (myStoreId && itemStoreId && myStoreId === itemStoreId) {
      return false;
    }

    const myUserId = user?._id ? String(user._id) : null;
    const itemUserId = item.requestedBy?._id
      ? String(item.requestedBy._id)
      : item.requestedBy
        ? String(item.requestedBy)
        : null;
    if (myUserId && itemUserId && myUserId === itemUserId) {
      return false;
    }

    const matchesSearch =
      !feedSearch.trim() ||
      (item.requestingStore?.storeName || "").toLowerCase().includes(feedSearch.toLowerCase()) ||
      (item.items || []).some(
        (it) =>
          it.medicineName?.toLowerCase().includes(feedSearch.toLowerCase()) ||
          it.genericName?.toLowerCase().includes(feedSearch.toLowerCase()),
      );
    const matchesUrgency =
      feedUrgency === "all" || (item.items || []).some((it) => it.urgency === feedUrgency);
    const effectiveTarget = item.targetType || "store_owner";
    const matchesTarget = feedTargetFilter === "all" || effectiveTarget === feedTargetFilter;
    return matchesSearch && matchesUrgency && matchesTarget;
  });

  const filteredMyRequisitions = myRequisitions.filter((req) => {
    if (myReqTargetFilter === "all") return true;
    const effectiveTarget = req.targetType || "store_owner";
    return effectiveTarget === myReqTargetFilter;
  });

  // ================= RENDER GUARDS =================
  // Loading & Verification Guard: Prevent flash of registration form while checking credentials
  if (!isInitialized || (isAuthenticated && loadingRetailerStatus && !isRetailer && !retailerData)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-4 shadow-sm">
          <Store className="w-8 h-8 animate-pulse text-emerald-600" />
        </div>
        <h3 className="text-lg font-bold text-gray-900">Loading Pharmacy Portal...</h3>
        <p className="text-xs text-gray-500 mt-1 max-w-sm">
          Verifying pharmacy store credentials and connecting to MediSynthia B2B network...
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs text-emerald-600 font-semibold bg-emerald-50/80 px-3 py-1.5 rounded-full border border-emerald-100">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          Synchronizing portal
        </div>
      </div>
    );
  }

  // Not logged in guard
  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center border border-gray-100">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center mb-4">
            <Store className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">Pharmacy Portal Login</h2>
          <p className="text-gray-600 text-sm mb-6">
            Please log in with your verified retailer or store owner credentials to access the MediSynthia B2B Pharmacy Portal.
          </p>
          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition shadow-md"
          >
            Go to Login
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  // Not a verified retailer (Pending, Rejected, or Not Applied)
  if (!isRetailer) {
    return (
      <div className="max-w-4xl mx-auto py-6">
        {retailerStatus === "pending" ? (
          <div className="bg-white rounded-2xl shadow-sm border border-amber-200 p-6 sm:p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center mb-4">
              <Clock className="w-8 h-8 animate-pulse" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2">Application Under Review</h2>
            <p className="text-gray-600 text-sm max-w-xl mx-auto mb-6">
              Your pharmacy partner application for <strong>{retailerData?.storeName || "your store"}</strong> has been submitted and is currently being verified by the MediSynthia medical compliance team.
            </p>
            <div className="bg-amber-50 rounded-xl p-4 max-w-md mx-auto text-left text-xs space-y-1.5 border border-amber-100 text-amber-900">
              <p><strong>Trade License:</strong> {retailerData?.tradeLicenseNo || "Submitted"}</p>
              <p><strong>Drug License:</strong> {retailerData?.drugLicenseNo || "N/A"}</p>
              <p><strong>Owner Name:</strong> {retailerData?.ownerName}</p>
              <p><strong>Status:</strong> <span className="font-bold uppercase tracking-wider text-amber-700">Pending Verification</span></p>
            </div>
            <p className="text-xs text-gray-500 mt-6">
              Verification typically takes 12–24 business hours. You will receive an email and notification once approved.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b">
              <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900">
                  Join MediSynthia Pharmacy & Retailer Network
                </h2>
                <p className="text-xs sm:text-sm text-gray-600">
                  Register your licensed pharmacy store to order wholesale medicines, exchange requisitions with other pharmacies, and sell verified medicines.
                </p>
              </div>
            </div>

            {retailerStatus === "rejected" && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600 mt-0.5" />
                <div>
                  <p className="font-bold">Previous Application Rejected</p>
                  <p className="text-xs mt-0.5">{retailerData?.rejectionReason || "Documents could not be verified. Please provide valid Trade & Drug license numbers to re-apply."}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Store / Pharmacy Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Popular Model Pharmacy"
                    value={applyForm.storeName}
                    onChange={(e) => setApplyForm({ ...applyForm, storeName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Owner / Pharmacist Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Full legal name"
                    value={applyForm.ownerName}
                    onChange={(e) => setApplyForm({ ...applyForm, ownerName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Contact Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="017XXXXXXXX"
                    value={applyForm.phone}
                    onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">National ID (NID) Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="NID number of owner"
                    value={applyForm.nidNo}
                    onChange={(e) => setApplyForm({ ...applyForm, nidNo: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Trade License Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="Govt Trade License number"
                    value={applyForm.tradeLicenseNo}
                    onChange={(e) => setApplyForm({ ...applyForm, tradeLicenseNo: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Drug License Number (If available)</label>
                  <input
                    type="text"
                    placeholder="DGDA Drug License number"
                    value={applyForm.drugLicenseNo}
                    onChange={(e) => setApplyForm({ ...applyForm, drugLicenseNo: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-bold text-gray-700 mb-1">Store Address (Street, City, State)</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Street / Market Address"
                    value={applyForm.street}
                    onChange={(e) => setApplyForm({ ...applyForm, street: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none sm:col-span-2"
                  />
                  <input
                    type="text"
                    placeholder="City (e.g. Dhaka)"
                    value={applyForm.city}
                    onChange={(e) => setApplyForm({ ...applyForm, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-sm outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingApply}
                className="w-full mt-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-md flex items-center justify-center gap-2"
              >
                {submittingApply ? "Submitting Application..." : "Submit Pharmacy Partner Application"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  // ================= MAIN VERIFIED RETAILER DASHBOARD =================

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 pointer-events-none transform skew-x-12" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-bold uppercase tracking-wider text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              Verified Pharmacy Partner
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {retailerData?.storeName || "My Pharmacy Dashboard"}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl leading-relaxed">
              License #{retailerData?.tradeLicenseNo || "N/A"} • Owner: {retailerData?.ownerName || user?.username} • B2B Pharmacy Exchange & Requisitions
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              onClick={() => setActiveTab("new-request")}
              className="px-4 py-2.5 rounded-xl bg-white text-emerald-800 font-bold text-xs sm:text-sm hover:bg-emerald-50 transition shadow flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-emerald-600" />
              New Requisition
            </button>
            <button
              onClick={() => setActiveTab("market-feed")}
              className="px-4 py-2.5 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm transition border border-white/20 flex items-center gap-2"
            >
              <Layers className="w-4 h-4" />
              Market Feed ({openFeed.length})
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-gray-200 text-sm font-semibold">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition flex items-center gap-2 ${
            activeTab === "overview"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          }`}
        >
          <Building2 className="w-4 h-4" />
          Overview
        </button>

        <button
          onClick={() => setActiveTab("my-requests")}
          className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition flex items-center gap-2 ${
            activeTab === "my-requests"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          }`}
        >
          <FileText className="w-4 h-4" />
          My Requisitions ({myRequisitions.length})
        </button>

        <button
          onClick={() => setActiveTab("new-request")}
          className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition flex items-center gap-2 ${
            activeTab === "new-request"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          }`}
        >
          <Plus className="w-4 h-4" />
          Create Requisition
        </button>

        <button
          onClick={() => setActiveTab("market-feed")}
          className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition flex items-center gap-2 ${
            activeTab === "market-feed"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          }`}
        >
          <Layers className="w-4 h-4" />
          Market Feed
          {openFeed.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[11px] font-bold flex items-center justify-center">
              {openFeed.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("products")}
          className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition flex items-center gap-2 ${
            activeTab === "products"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          }`}
        >
          <Package className="w-4 h-4" />
          Store Products ({myProducts.length})
        </button>

        <button
          onClick={() => setActiveTab("medicine-apps")}
          className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition flex items-center gap-2 ${
            activeTab === "medicine-apps"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Medicine Applications ({medicineApps.length})
        </button>
      </div>

      {/* ================= TAB 1: OVERVIEW ================= */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* 4 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase">My Requisitions</p>
                <p className="text-2xl font-black text-gray-900 mt-1">{myRequisitions.length}</p>
                <p className="text-[11px] text-emerald-600 font-medium mt-0.5">
                  {myRequisitions.filter((r) => r.status === "open").length} open requests
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase">Network Feed</p>
                <p className="text-2xl font-black text-gray-900 mt-1">{openFeed.length}</p>
                <p className="text-[11px] text-amber-600 font-medium mt-0.5">Available to supply</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Layers className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase">Store Products</p>
                <p className="text-2xl font-black text-gray-900 mt-1">{productStats?.totalProducts || myProducts.length}</p>
                <p className="text-[11px] text-teal-600 font-medium mt-0.5">Listed for customers</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Package className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase">Invoice History</p>
                <p className="text-2xl font-black text-gray-900 mt-1">
                  {myRequisitions.reduce((acc, r) => acc + (r.fulfillments?.length || 0), 0)}
                </p>
                <p className="text-[11px] text-blue-600 font-medium mt-0.5">Dispatched / Received</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Truck className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Quick Actions & Recent Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Recent Requisitions */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600" />
                  Recent Requisitions
                </h3>
                <button
                  onClick={() => setActiveTab("my-requests")}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  View All
                </button>
              </div>

              {myRequisitions.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">
                  <p>You haven't created any medicine requisitions yet.</p>
                  <button
                    onClick={() => setActiveTab("new-request")}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Create First Requisition
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {myRequisitions.slice(0, 4).map((req) => (
                    <div key={req._id} className="py-3 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-gray-800">{req.requisitionId}</span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                              req.status === "fulfilled"
                                ? "bg-green-100 text-green-800"
                                : req.status === "partially_fulfilled"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {req.items?.length || 0} items: {req.items?.map((it) => it.medicineName).slice(0, 3).join(", ")}
                          {req.items?.length > 3 ? "..." : ""}
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab("my-requests")}
                        className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right 1 Col: Store Information Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Store className="w-5 h-5 text-emerald-600" />
                Store Credentials
              </h3>
              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="text-gray-500 block">Pharmacy Name</span>
                  <p className="font-bold text-gray-900">{retailerData?.storeName}</p>
                </div>
                <div>
                  <span className="text-gray-500 block">Owner / Pharmacist</span>
                  <p className="font-bold text-gray-900">{retailerData?.ownerName}</p>
                </div>
                <div>
                  <span className="text-gray-500 block">Trade License</span>
                  <p className="font-mono font-semibold text-emerald-700">{retailerData?.tradeLicenseNo}</p>
                </div>
                {retailerData?.drugLicenseNo && (
                  <div>
                    <span className="text-gray-500 block">Drug License</span>
                    <p className="font-mono font-semibold text-emerald-700">{retailerData?.drugLicenseNo}</p>
                  </div>
                )}
                <div>
                  <span className="text-gray-500 block">Phone</span>
                  <p className="font-bold text-gray-900">{retailerData?.phone}</p>
                </div>
                <div>
                  <span className="text-gray-500 block">Location</span>
                  <p className="text-gray-700">
                    {retailerData?.storeAddress?.street ? `${retailerData.storeAddress.street}, ` : ""}
                    {retailerData?.storeAddress?.city || "Dhaka, Bangladesh"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: MY REQUISITIONS ================= */}
      {activeTab === "my-requests" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-600" />
              My Medicine Requisitions
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all", label: "All" },
                { id: "retailer", label: "Retailer → Retailer" },
                { id: "store_owner", label: "Retailer → Store Owner" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMyReqTargetFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    myReqTargetFilter === opt.id
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              <button
                onClick={fetchMyRequisitions}
                disabled={loadingRequests}
                className="p-2 hover:bg-white rounded-lg text-gray-600 border border-gray-200 transition"
                title="Refresh"
              >
                <RefreshCw className={`w-4 h-4 ${loadingRequests ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {loadingRequests ? (
            <div className="text-center py-12 text-gray-500">Loading requisitions...</div>
          ) : filteredMyRequisitions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">No requisitions found</p>
              <p className="text-xs text-gray-500 mt-1">Need medicines for your store? Broadcast a requisition to the network.</p>
              <button
                onClick={() => setActiveTab("new-request")}
                className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition"
              >
                Create New Requisition
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMyRequisitions.map((req) => (
                <div key={req._id} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-sm text-gray-900">{req.requisitionId}</span>
                        <span
                          className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            req.targetType === "retailer"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-teal-100 text-teal-800"
                          }`}
                        >
                          {req.targetType === "retailer" ? "Retailer → Retailer" : "Retailer → Store Owner"}
                        </span>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            req.status === "fulfilled"
                              ? "bg-green-100 text-green-800"
                              : req.status === "partially_fulfilled"
                              ? "bg-amber-100 text-amber-800"
                              : req.status === "cancelled"
                              ? "bg-red-100 text-red-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {req.status?.replace("_", " ")}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Created on {new Date(req.createdAt).toLocaleDateString()} at{" "}
                        {new Date(req.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {req.notes && (
                        <p className="text-xs text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 max-w-xs truncate" title={req.notes}>
                          <strong>Note:</strong> {req.notes}
                        </p>
                      )}

                      {/* Edit Requisition Button */}
                      {req.status !== "fulfilled" && req.status !== "cancelled" && (
                        <button
                          type="button"
                          onClick={() => handleOpenEditRequisition(req)}
                          className="px-2.5 py-1.5 bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
                          title="Edit Requisition details"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      )}

                      {/* Delete / Cancel Requisition Button */}
                      {req.status !== "fulfilled" && req.status !== "cancelled" && (
                        <button
                          type="button"
                          disabled={deletingRequisitionId === req._id}
                          onClick={() => handleDeleteRequisition(req)}
                          className="px-2.5 py-1.5 bg-white hover:bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
                          title={req.fulfillments?.length > 0 ? "Cancel Requisition" : "Delete Requisition"}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>
                            {deletingRequisitionId === req._id
                              ? "Removing..."
                              : req.fulfillments?.length > 0
                              ? "Cancel Req"
                              : "Delete"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Requested Items Table */}
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Requested Medicines:</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-gray-50 text-gray-600 uppercase font-bold text-[10px]">
                          <tr>
                            <th className="p-2.5">Medicine Name</th>
                            <th className="p-2.5">Generic</th>
                            <th className="p-2.5">Strength</th>
                            <th className="p-2.5">Quantity</th>
                            <th className="p-2.5">Urgency</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-gray-700">
                          {req.items?.map((it, idx) => (
                            <tr key={idx} className="hover:bg-gray-50/50">
                              <td className="p-2.5 font-bold text-gray-900">{it.medicineName}</td>
                              <td className="p-2.5 text-gray-600">{it.genericName || "—"}</td>
                              <td className="p-2.5 font-mono">{it.strength || "—"}</td>
                              <td className="p-2.5 font-bold text-emerald-700">
                                {it.quantityRequired} {it.unit || "box"}
                              </td>
                              <td className="p-2.5">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                    it.urgency === "emergency"
                                      ? "bg-red-100 text-red-700"
                                      : it.urgency === "urgent"
                                      ? "bg-amber-100 text-amber-700"
                                      : "bg-gray-100 text-gray-600"
                                  }`}
                                >
                                  {it.urgency || "normal"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Fulfillments / Challans list */}
                  {req.fulfillments && req.fulfillments.length > 0 && (
                    <div className="pt-3 border-t border-gray-100">
                      <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                        Supplied Invoices ({req.fulfillments.length})
                      </h4>
                      <div className="space-y-2">
                        {req.fulfillments.map((ful) => (
                          <div
                            key={ful.fulfillmentId || ful.challanNumber}
                            className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-gray-900">
                                  Supplied by: {ful.supplyingStore?.storeName || "Pharmacy Partner"}
                                </span>
                                <span className="font-mono text-emerald-800 font-bold bg-white px-2 py-0.5 rounded border border-emerald-200">
                                  #{String(ful.challanNumber || "").replace(/^CHAL-/i, "INV-")}
                                </span>
                              </div>
                              <p className="text-gray-600 mt-0.5">
                                Total: ৳{ful.totalAmount} • Status:{" "}
                                <span className="font-semibold text-emerald-700 capitalize">
                                  {ful.deliveryStatus?.replace(/_/g, " ")}
                                </span>
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => viewChallan(ful.challanNumber)}
                                className="px-3 py-1.5 bg-white hover:bg-gray-50 border border-emerald-200 text-emerald-800 font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition"
                              >
                                <Eye className="w-3.5 h-3.5 text-emerald-600" />
                                View Invoice
                              </button>

                              {ful.deliveryStatus !== "received" && (
                                <button
                                  onClick={() => handleUpdateChallanStatus(ful.challanNumber, "received")}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Confirm Received
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: CREATE REQUISITION ================= */}
      {activeTab === "new-request" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm max-w-4xl mx-auto space-y-6">
          <div className="pb-4 border-b">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-600" />
              Broadcast Medicine Requisition
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Add the medicines your pharmacy urgently requires. This requisition will be broadcast to all verified pharmacies and central MediSynthia.
            </p>
          </div>

          <form onSubmit={handleCreateRequisitionSubmit} className="space-y-6">
            {/* Separate Request Type Selector */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-2">
                Select Medicine Request Type *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCreateReqTargetType("retailer")}
                  className={`p-4 rounded-xl border-2 text-left transition ${
                    createReqTargetType === "retailer"
                      ? "border-purple-600 bg-purple-50/70 shadow-sm"
                      : "border-gray-200 hover:border-purple-300 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-gray-900">Retailer → Retailer</span>
                    <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${createReqTargetType === "retailer" ? "border-purple-600" : "border-gray-300"}`}>
                      {createReqTargetType === "retailer" && <span className="w-2 h-2 rounded-full bg-purple-600" />}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Request medicines directly from other verified Retailers.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCreateReqTargetType("store_owner")}
                  className={`p-4 rounded-xl border-2 text-left transition ${
                    createReqTargetType === "store_owner"
                      ? "border-emerald-600 bg-emerald-50/70 shadow-sm"
                      : "border-gray-200 hover:border-emerald-300 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-gray-900">Retailer → Store Owner</span>
                    <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${createReqTargetType === "store_owner" ? "border-emerald-600" : "border-gray-300"}`}>
                      {createReqTargetType === "store_owner" && <span className="w-2 h-2 rounded-full bg-emerald-600" />}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Request medicines from verified Store Owners / Pharmacies.
                  </p>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {createReqItems.map((item, index) => (
                <div key={index} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3 relative">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-700">Medicine #{index + 1}</span>
                    {createReqItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveReqItem(index)}
                        className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Medicine Brand Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Napa Extra, Seclo, Sergel"
                        value={item.medicineName}
                        onChange={(e) => handleReqItemChange(index, "medicineName", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-xs outline-none bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Active Generic Component</label>
                      <input
                        type="text"
                        placeholder="e.g. Paracetamol"
                        value={item.genericName}
                        onChange={(e) => handleReqItemChange(index, "genericName", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-xs outline-none bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Strength / Potency</label>
                      <input
                        type="text"
                        placeholder="e.g. 500mg, 20mg"
                        value={item.strength}
                        onChange={(e) => handleReqItemChange(index, "strength", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-xs outline-none bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Quantity *</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={item.quantityRequired}
                        onChange={(e) => handleReqItemChange(index, "quantityRequired", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-xs outline-none bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Unit</label>
                      <select
                        value={item.unit}
                        onChange={(e) => handleReqItemChange(index, "unit", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-xs outline-none bg-white"
                      >
                        <option value="box">Box</option>
                        <option value="strip">Strip</option>
                        <option value="piece">Piece</option>
                        <option value="bottle">Bottle</option>
                        <option value="vial">Vial</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Urgency Level</label>
                      <select
                        value={item.urgency}
                        onChange={(e) => handleReqItemChange(index, "urgency", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-xs outline-none bg-white font-semibold"
                      >
                        <option value="normal">Normal</option>
                        <option value="urgent">Urgent</option>
                        <option value="emergency">Emergency</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddReqItem}
                className="w-full py-2.5 border-2 border-dashed border-emerald-300 text-emerald-700 hover:bg-emerald-50 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add Another Medicine to this Requisition
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Delivery / Special Instructions (Optional)</label>
              <textarea
                rows={2}
                placeholder="Mention any delivery address notes or urgency details..."
                value={createReqNotes}
                onChange={(e) => setCreateReqNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 text-xs outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submittingCreateReq}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition shadow-md flex items-center justify-center gap-2"
            >
              {submittingCreateReq ? "Broadcasting Requisition..." : "Submit & Broadcast Requisition"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* ================= TAB 4: MARKET REQUISITION FEED ================= */}
      {activeTab === "market-feed" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-600" />
                Pharmacy Exchange Market Feed
              </h2>
              <p className="text-xs text-gray-500">
                Browse open medicine requisitions from other pharmacies. Supply medicines from your store stock and generate automated Invoices.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all", label: "All" },
                { id: "retailer", label: "Retailer → Retailer" },
                { id: "store_owner", label: "Retailer → Store Owner" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFeedTargetFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    feedTargetFilter === opt.id
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              <input
                type="text"
                placeholder="Search medicine or store..."
                value={feedSearch}
                onChange={(e) => setFeedSearch(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-gray-300 text-xs outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              />
              <select
                value={feedUrgency}
                onChange={(e) => setFeedUrgency(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-gray-300 text-xs outline-none bg-white font-semibold"
              >
                <option value="all">All Urgency</option>
                <option value="emergency">Emergency Only</option>
                <option value="urgent">Urgent</option>
                <option value="normal">Normal</option>
              </select>
              <button
                onClick={fetchOpenFeed}
                className="p-2 hover:bg-white rounded-lg text-gray-600 border border-gray-200 transition"
                title="Refresh Feed"
              >
                <RefreshCw className={`w-4 h-4 ${loadingFeed ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {loadingFeed ? (
            <div className="text-center py-12 text-gray-500">Loading market feed...</div>
          ) : filteredFeed.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500">
              <Layers className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">No open requisitions right now</p>
              <p className="text-xs text-gray-500 mt-1">When neighboring pharmacies request medicines, they will appear here live.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFeed.map((req) => (
                <div key={req._id} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Store className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          <h3 className="font-bold text-sm text-gray-900">{req.requestingStore?.storeName || "Verified Pharmacy"}</h3>
                        </div>
                        <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          {req.requestingStore?.storeAddress?.city || "Dhaka"}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                          {req.requisitionId}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            req.targetType === "retailer"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-teal-100 text-teal-800"
                          }`}
                        >
                          {req.targetType === "retailer" ? "Retailer → Retailer" : "Retailer → Store Owner"}
                        </span>
                      </div>
                    </div>

                    {/* Items requested summary */}
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 divide-y divide-gray-200/60">
                      {req.items?.map((it, idx) => (
                        <div key={idx} className="py-1.5 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-gray-800">{it.medicineName}</span>
                            {it.strength && <span className="text-gray-500 ml-1">({it.strength})</span>}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-emerald-700">
                              {it.quantityRequired} {it.unit}
                            </span>
                            {it.urgency === "emergency" && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-100 text-red-700 font-black uppercase">
                                SOS
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {req.notes && (
                      <p className="text-xs text-gray-500 italic bg-emerald-50/50 p-2 rounded-lg border border-emerald-100/50">
                        "{req.notes}"
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[11px] text-gray-400">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      onClick={() => openFulfillModal(req)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      Fulfill Requisition
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 5: STORE PRODUCTS ================= */}
      {activeTab === "products" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-600" />
                Store Products & Inventory
              </h2>
              <p className="text-xs text-gray-500">
                Medicines you list here will be showcased to customers on the MediSynthia online pharmacy under your store.
              </p>
            </div>

            <button
              onClick={() => {
                setEditingProduct(null);
                setProductImageFile(null);
                setNewProduct({
                  productName: "",
                  productGeneric: "",
                  productDescription: "",
                  productPrice: "",
                  discountPercentage: 0,
                  category: "",
                  strength: "",
                  dose: "",
                  totalQuantity: 100,
                  isAvailable: true,
                  productSuplier: retailerData?.storeName || "",
                });
                setShowAddProductModal(true);
              }}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add New Medicine
            </button>
          </div>

          {loadingProducts ? (
            <div className="text-center py-12 text-gray-500">Loading catalog...</div>
          ) : myProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">No products listed in your store yet</p>
              <p className="text-xs text-gray-500 mt-1">Start listing your pharmacy medicines to sell online to retail customers.</p>
              <button
                onClick={() => setShowAddProductModal(true)}
                className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition"
              >
                Add First Medicine
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-gray-50 text-gray-600 uppercase font-bold text-[10px] border-b">
                    <tr>
                      <th className="p-3">Product Name</th>
                      <th className="p-3">Generic</th>
                      <th className="p-3">Price</th>
                      <th className="p-3">Stock Qty</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700">
                    {myProducts.map((p) => (
                      <tr key={p._id} className="hover:bg-gray-50/50">
                        <td className="p-3">
                          <p className="font-bold text-gray-900">{p.productName}</p>
                          {p.strength && <span className="text-[11px] text-gray-500">{p.strength}</span>}
                        </td>
                        <td className="p-3 text-gray-600">{p.productGeneric || "—"}</td>
                        <td className="p-3 font-bold text-emerald-700">
                          ৳{p.productPrice}
                          {p.discountPercentage > 0 && (
                            <span className="text-[10px] ml-1 text-red-600 font-normal">
                              ({p.discountPercentage}% OFF)
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-mono">{p.totalQuantity || 100}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.isAvailable ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }`}
                          >
                            {p.isAvailable ? "In Stock" : "Out of Stock"}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => openEditProductModal(p)}
                              className="p-1.5 text-gray-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition"
                              title="Edit Product"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p._id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition"
                              title="Remove Product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 6: MEDICINE APPLICATIONS (Criteria #4) ================= */}
      {activeTab === "medicine-apps" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Store Medicine Applications
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Apply for authorization to list and sell regulated or prescription medicines in your pharmacy.
              </p>
            </div>
            <button
              onClick={() => setShowApplyMedicineModal(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow"
            >
              <Plus className="w-4 h-4" />
              Apply to Sell Medicine
            </button>
          </div>

          {loadingMedicineApps ? (
            <div className="text-center py-12 text-gray-500 text-xs">Loading medicine applications...</div>
          ) : medicineApps.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500">
              <FileCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="font-semibold text-gray-700">No medicine applications submitted yet</p>
              <p className="text-xs text-gray-500 mt-1">Submit an application with your Drug License to get authorization to sell prescription medicines.</p>
              <button
                onClick={() => setShowApplyMedicineModal(true)}
                className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition"
              >
                Apply for Medicine Authorization
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-gray-50 text-gray-600 uppercase font-bold text-[10px] border-b">
                    <tr>
                      <th className="p-3">Medicine Name</th>
                      <th className="p-3">Generic</th>
                      <th className="p-3">Dosage / Strength</th>
                      <th className="p-3">Drug License</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700">
                    {medicineApps.map((app) => (
                      <tr key={app._id} className="hover:bg-gray-50/50">
                        <td className="p-3">
                          <p className="font-bold text-gray-900">{app.medicineName}</p>
                          {app.manufacturer && <span className="text-[11px] text-gray-400">{app.manufacturer}</span>}
                        </td>
                        <td className="p-3 text-gray-600">{app.genericName || "—"}</td>
                        <td className="p-3 text-gray-600">
                          {app.dosageForm} {app.strength ? `(${app.strength})` : ""}
                        </td>
                        <td className="p-3 font-mono font-medium">{app.drugLicenseNo}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              app.status === "approved"
                                ? "bg-green-100 text-green-800"
                                : app.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="p-3 text-gray-400 text-[11px]">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= MODAL: FULFILL REQUISITION ================= */}
      {fulfillingRequisition && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b">
              <div>
                <h3 className="font-bold text-base text-gray-900">
                  Fulfill Requisition #{fulfillingRequisition.requisitionId}
                </h3>
                <p className="text-xs text-gray-500">
                  Requesting Store: <strong>{fulfillingRequisition.requestingStore?.storeName}</strong>
                </p>
              </div>
              <button
                onClick={() => setFulfillingRequisition(null)}
                className="p-1 text-gray-400 hover:text-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFulfillmentSubmit} className="space-y-4">
              <div className="space-y-3">
                <p className="text-xs font-bold text-gray-700">
                  Select medicines and specify supply quantity & unit price:
                </p>

                {fulfillmentForm.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border transition ${
                      item.isConfirmed ? "border-emerald-300 bg-emerald-50/30" : "border-gray-200 bg-gray-50/50 opacity-60"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.isConfirmed}
                          onChange={(e) => {
                            const updated = [...fulfillmentForm];
                            updated[idx].isConfirmed = e.target.checked;
                            setFulfillmentForm(updated);
                          }}
                          className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                        />
                        <span className="font-bold text-xs text-gray-900">{item.medicineName}</span>
                      </label>
                      <span className="text-[11px] text-gray-500">
                        Requested: {item.quantityRequired} {item.unit}
                      </span>
                    </div>

                    {item.isConfirmed && (
                      <div className="grid grid-cols-2 gap-3 mt-2 pt-2 border-t border-emerald-100">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-600 mb-0.5">Quantity to Supply</label>
                          <input
                            type="number"
                            min="1"
                            max={item.quantityRequired}
                            value={item.quantitySupplied}
                            onChange={(e) => {
                              const updated = [...fulfillmentForm];
                              updated[idx].quantitySupplied = Number(e.target.value);
                              setFulfillmentForm(updated);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-600 mb-0.5">Unit Price (৳)</label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Unit rate"
                            value={item.unitPrice}
                            onChange={(e) => {
                              const updated = [...fulfillmentForm];
                              updated[idx].unitPrice = Number(e.target.value);
                              setFulfillmentForm(updated);
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs bg-white"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Invoice Notes / Remarks (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Dispatched via courier or rider express"
                  value={fulfillmentNotes}
                  onChange={(e) => setFulfillmentNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs outline-none"
                />
              </div>

              <div className="pt-3 border-t flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800">
                  Total Supply Value: ৳
                  {fulfillmentForm
                    .filter((it) => it.isConfirmed)
                    .reduce((sum, it) => sum + (Number(it.quantitySupplied) || 0) * (Number(it.unitPrice) || 0), 0)
                    .toFixed(2)}
                </span>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfillingRequisition(null)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingFulfillment}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow flex items-center gap-1.5"
                  >
                    {submittingFulfillment ? "Generating Invoice..." : "Confirm & Issue Invoice"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: DIGITAL INVOICE VIEWER (A4) ================= */}
      {selectedChallan && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div
            id="b2b-a4-invoice"
            className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-6 sm:p-10 space-y-8 max-h-[95vh] overflow-y-auto border border-gray-200 flex flex-col justify-between"
          >
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between border-b-2 border-emerald-600 pb-5">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl sm:text-3xl font-black tracking-tight text-emerald-800">
                      MediSynthia
                    </span>
                    <span className="text-xs uppercase font-bold tracking-widest bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-md">
                      B2B Pharmacy Invoice
                    </span>
                  </div>
                  <p className="font-mono font-bold text-lg sm:text-xl text-gray-900 mt-2">
                    Invoice #{String(selectedChallan.challan?.challanNumber || "").replace(/^CHAL-/i, "INV-")}
                  </p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Issued on: {new Date(selectedChallan.challan?.createdAt || Date.now()).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 print:hidden">
                  <button
                    onClick={() => {
                      document.body.classList.add("printing-b2b-invoice");
                      window.print();
                      setTimeout(() => {
                        document.body.classList.remove("printing-b2b-invoice");
                      }, 500);
                    }}
                    className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl text-sm font-bold flex items-center gap-1.5 shadow-sm"
                    title="Print A4 Invoice"
                  >
                    <Printer className="w-4 h-4" />
                    Print A4
                  </button>
                  <button
                    onClick={() => setSelectedChallan(null)}
                    className="p-2 text-gray-400 hover:text-gray-700 rounded-lg"
                    title="Close"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* From & To Stores Grid */}
              {(() => {
                const supplying = selectedChallan.challan?.supplyingStore || selectedChallan.supplyingStore;
                const requesting = selectedChallan.challan?.requestingStore || selectedChallan.requestingStore;
                const formatAddr = (addr) => {
                  if (!addr) return null;
                  if (typeof addr === "string") return addr;
                  return [addr.street, addr.city, addr.state, addr.country].filter(Boolean).join(", ");
                };

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm bg-gray-50 p-5 sm:p-6 rounded-xl border border-gray-200">
                    <div>
                      <span className="text-xs uppercase font-bold text-emerald-700 block mb-1">
                        Supplied By (Issuing Store):
                      </span>
                      <p className="font-bold text-gray-900 text-base">
                        {supplying?.storeName || selectedChallan.challan?.supplyingStoreName || "Pharmacy Partner"}
                      </p>
                      <p className="text-gray-700 mt-1">Owner: {supplying?.ownerName || "Platform Administrator"}</p>
                      <p className="text-gray-700">Phone: {supplying?.phone || "N/A"}</p>
                      {supplying?.tradeLicenseNo && (
                        <p className="text-gray-700">Trade Lic: {supplying.tradeLicenseNo}</p>
                      )}
                      {supplying?.drugLicenseNo && (
                        <p className="text-gray-700">Drug Lic: {supplying.drugLicenseNo}</p>
                      )}
                      {formatAddr(supplying?.storeAddress) && (
                        <p className="text-gray-600 text-xs mt-1.5">
                          📍 {formatAddr(supplying.storeAddress)}
                        </p>
                      )}
                    </div>

                    <div>
                      <span className="text-xs uppercase font-bold text-teal-700 block mb-1">
                        Supplied To (Receiving Store):
                      </span>
                      <p className="font-bold text-gray-900 text-base">
                        {requesting?.storeName || "Receiving Pharmacy"}
                      </p>
                      <p className="text-gray-700 mt-1">Owner: {requesting?.ownerName || "N/A"}</p>
                      <p className="text-gray-700">Phone: {requesting?.phone || "N/A"}</p>
                      {requesting?.tradeLicenseNo && (
                        <p className="text-gray-700">Trade Lic: {requesting.tradeLicenseNo}</p>
                      )}
                      {requesting?.drugLicenseNo && (
                        <p className="text-gray-700">Drug Lic: {requesting.drugLicenseNo}</p>
                      )}
                      {formatAddr(requesting?.storeAddress) && (
                        <p className="text-gray-600 text-xs mt-1.5">
                          📍 {formatAddr(requesting.storeAddress)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Items Table */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 text-gray-700 uppercase font-bold text-xs border-b border-gray-200">
                    <tr>
                      <th className="p-3.5 w-12">#</th>
                      <th className="p-3.5">Medicine</th>
                      <th className="p-3.5">Qty Supplied</th>
                      <th className="p-3.5">Unit Price</th>
                      <th className="p-3.5 text-right">Total (৳)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-gray-800">
                    {(selectedChallan.challan?.items || selectedChallan.fulfillment?.items)?.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-3.5 text-gray-500 font-mono">{idx + 1}</td>
                        <td className="p-3.5 font-bold">{it.medicineName}</td>
                        <td className="p-3.5 font-mono">{it.quantitySupplied}</td>
                        <td className="p-3.5">৳{it.unitPrice}</td>
                        <td className="p-3.5 font-bold text-right">৳{it.totalPrice}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-gray-300 font-bold text-base bg-emerald-50/50">
                      <td colSpan={4} className="p-3.5 text-right text-gray-900">Grand Total:</td>
                      <td className="p-3.5 text-right text-emerald-800 text-lg">
                        ৳{(selectedChallan.challan?.totalAmount ?? selectedChallan.fulfillment?.totalAmount ?? 0).toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Status & A4 Signature Footer */}
            <div className="space-y-8 pt-6 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 font-medium">Delivery Status:</span>
                  <span className="font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-md border border-emerald-200">
                    {(selectedChallan.challan?.deliveryStatus || selectedChallan.fulfillment?.deliveryStatus)?.replace(/_/g, " ") || "Delivered"}
                  </span>
                </div>

                {(selectedChallan.challan?.deliveryStatus || selectedChallan.fulfillment?.deliveryStatus) !== "received" && (
                  <button
                    onClick={() => handleUpdateChallanStatus(selectedChallan.challan?.challanNumber || selectedChallan.fulfillment?.challanNumber, "received")}
                    className="print:hidden px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow"
                  >
                    Confirm Goods Received
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-8 pt-8 text-xs text-gray-500">
                <div className="border-t border-gray-300 pt-2 text-center">
                  Authorized Signature (Issuing Store)
                </div>
                <div className="border-t border-gray-300 pt-2 text-center">
                  Receiver Signature &amp; Stamp (Receiving Store)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD PRODUCT ================= */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-600" />
                {editingProduct ? "Edit Store Medicine" : "Add Medicine to Store Catalog"}
              </h3>
              <button
                onClick={() => {
                  setShowAddProductModal(false);
                  setEditingProduct(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Product / Brand Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Napa Extra Tablet"
                  value={newProduct.productName}
                  onChange={(e) => setNewProduct({ ...newProduct, productName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Generic Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Paracetamol + Caffeine"
                    value={newProduct.productGeneric}
                    onChange={(e) => setNewProduct({ ...newProduct, productGeneric: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Price (৳) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    placeholder="Regular price"
                    value={newProduct.productPrice}
                    onChange={(e) => setNewProduct({ ...newProduct, productPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Discount %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="0"
                    value={newProduct.discountPercentage}
                    onChange={(e) => setNewProduct({ ...newProduct, discountPercentage: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    value={newProduct.totalQuantity}
                    onChange={(e) => setNewProduct({ ...newProduct, totalQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Strength (e.g. 500mg)</label>
                  <input
                    type="text"
                    placeholder="500mg"
                    value={newProduct.strength}
                    onChange={(e) => setNewProduct({ ...newProduct, strength: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Dose Form</label>
                  <input
                    type="text"
                    placeholder="Tablet, Syrup, Capsule"
                    value={newProduct.dose}
                    onChange={(e) => setNewProduct({ ...newProduct, dose: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Product Image {editingProduct ? "(optional)" : "*"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  required={!editingProduct}
                  onChange={(e) => setProductImageFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-1.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none text-xs file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-emerald-50 file:text-emerald-700 file:font-semibold"
                />
              </div>

              {editingProduct && (
                <div className="flex items-center gap-2">
                  <input
                    id="editProductAvailable"
                    type="checkbox"
                    checked={newProduct.isAvailable !== false}
                    onChange={(e) => setNewProduct({ ...newProduct, isAvailable: e.target.checked })}
                    className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <label htmlFor="editProductAvailable" className="font-bold text-gray-700">
                    Available (In Stock)
                  </label>
                </div>
              )}

              <div>
                <label className="block font-bold text-gray-700 mb-1">Short Description & Instructions</label>
                <textarea
                  rows={2}
                  placeholder="Usage instructions, precautions..."
                  value={newProduct.productDescription}
                  onChange={(e) => setNewProduct({ ...newProduct, productDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddProductModal(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow"
                >
                  {submittingProduct ? "Saving..." : editingProduct ? "Save Changes" : "Add to Catalog"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: APPLY TO SELL MEDICINE (Criteria #4) ================= */}
      {showApplyMedicineModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Apply for Medicine Permission
              </h3>
              <button
                onClick={() => setShowApplyMedicineModal(false)}
                className="p-1 text-gray-400 hover:text-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApplyMedicineSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Medicine / Brand Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ceevit 500mg"
                  value={medicineAppForm.medicineName}
                  onChange={(e) => setMedicineAppForm({ ...medicineAppForm, medicineName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Generic Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ascorbic Acid"
                    value={medicineAppForm.genericName}
                    onChange={(e) => setMedicineAppForm({ ...medicineAppForm, genericName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Manufacturer</label>
                  <input
                    type="text"
                    placeholder="e.g. Square Pharmaceuticals"
                    value={medicineAppForm.manufacturer}
                    onChange={(e) => setMedicineAppForm({ ...medicineAppForm, manufacturer: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Dosage Form</label>
                  <select
                    value={medicineAppForm.dosageForm}
                    onChange={(e) => setMedicineAppForm({ ...medicineAppForm, dosageForm: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Injection">Injection</option>
                    <option value="Suspension">Suspension</option>
                    <option value="Ointment">Ointment / Gel</option>
                    <option value="Eye Drops">Eye Drops</option>
                    <option value="Medical Tool">Medical Tool / Kit</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Strength (e.g. 500mg, 10ml)</label>
                  <input
                    type="text"
                    placeholder="500mg"
                    value={medicineAppForm.strength}
                    onChange={(e) => setMedicineAppForm({ ...medicineAppForm, strength: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">DGDA Drug License Number *</label>
                <input
                  type="text"
                  required
                  placeholder={retailerData?.drugLicenseNo || "Enter official Drug License No"}
                  value={medicineAppForm.drugLicenseNo}
                  onChange={(e) => setMedicineAppForm({ ...medicineAppForm, drugLicenseNo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="prescriptionRequired"
                  checked={medicineAppForm.prescriptionRequired}
                  onChange={(e) => setMedicineAppForm({ ...medicineAppForm, prescriptionRequired: e.target.checked })}
                  className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                />
                <label htmlFor="prescriptionRequired" className="font-semibold text-gray-700">
                  Prescription required for dispensing
                </label>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Additional Notes / Remarks</label>
                <textarea
                  rows={2}
                  placeholder="Pharmacist reg number or licensing authority notes..."
                  value={medicineAppForm.notes}
                  onChange={(e) => setMedicineAppForm({ ...medicineAppForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowApplyMedicineModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingMedicineApp}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow"
                >
                  {submittingMedicineApp ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT REQUISITION ================= */}
      {editingRequisition && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-7 space-y-4 max-h-[90vh] overflow-y-auto border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b">
              <div>
                <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                  <Pencil className="w-5 h-5 text-emerald-600" />
                  Edit Requisition ({editingRequisition.requisitionId})
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Update quantities, medicines, or instructions for this requisition
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRequisition(null)}
                className="p-1 text-gray-400 hover:text-gray-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditRequisitionSubmit} className="space-y-4 text-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-gray-700">Requested Medicines</label>
                  <button
                    type="button"
                    onClick={handleAddEditReqItem}
                    className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg font-bold flex items-center gap-1 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Another Medicine
                  </button>
                </div>

                {editReqItems.map((item, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-700 text-[11px]">
                        Medicine #{idx + 1}
                        {item.quantitySupplied > 0 && (
                          <span className="ml-2 text-emerald-700 font-semibold text-[10px] bg-emerald-100 px-2 py-0.5 rounded-full">
                            {item.quantitySupplied} already supplied
                          </span>
                        )}
                      </span>
                      {editReqItems.length > 1 && item.quantitySupplied === 0 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveEditReqItem(idx)}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">Medicine Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Napa Extra 500mg"
                          value={item.medicineName}
                          onChange={(e) => handleEditReqItemChange(idx, "medicineName", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">Generic Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Paracetamol"
                          value={item.genericName}
                          onChange={(e) => handleEditReqItemChange(idx, "genericName", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">Strength</label>
                        <input
                          type="text"
                          placeholder="e.g. 500mg"
                          value={item.strength}
                          onChange={(e) => handleEditReqItemChange(idx, "strength", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">
                          Quantity Required *
                          {item.quantitySupplied > 0 && ` (Min: ${item.quantitySupplied})`}
                        </label>
                        <input
                          type="number"
                          required
                          min={item.quantitySupplied > 0 ? item.quantitySupplied : 1}
                          value={item.quantityRequired}
                          onChange={(e) => handleEditReqItemChange(idx, "quantityRequired", Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">Packaging Unit</label>
                        <select
                          value={item.unit}
                          onChange={(e) => handleEditReqItemChange(idx, "unit", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                        >
                          <option value="box">Box</option>
                          <option value="strip">Strip</option>
                          <option value="bottle">Bottle</option>
                          <option value="vial">Vial</option>
                          <option value="tube">Tube</option>
                          <option value="piece">Piece</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">Urgency</label>
                        <select
                          value={item.urgency}
                          onChange={(e) => handleEditReqItemChange(idx, "urgency", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                        >
                          <option value="normal">Normal</option>
                          <option value="urgent">Urgent</option>
                          <option value="emergency">Emergency</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Special Notes / Delivery Instructions</label>
                <textarea
                  rows={2}
                  placeholder="Additional notes for supplying pharmacies..."
                  value={editReqNotes}
                  onChange={(e) => setEditReqNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t">
                <button
                  type="button"
                  onClick={() => setEditingRequisition(null)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingEditReq}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow flex items-center gap-1.5"
                >
                  {submittingEditReq ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
