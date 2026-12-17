'use client';

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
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
  ChevronDown,
} from "lucide-react";

function GenericSearchDropdown({
  value,
  onChange,
  generics = [],
  allowCustom = false,
  placeholder = "Search or select generic...",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(value || "");
  const wrapperRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(value || ""), 0);
    return () => clearTimeout(timer);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
        if (!allowCustom) {
          const exact = generics.find(
            (g) => g.name?.toLowerCase() === (query || "").trim().toLowerCase()
          );
          if (exact) {
            setQuery(exact.name);
            onChange(exact.name);
          } else {
            setQuery(value || "");
          }
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [allowCustom, generics, query, value, onChange]);

  const trimmed = (query || "").trim();
  const filtered = generics.filter((g) =>
    (g.name || "").toLowerCase().includes(trimmed.toLowerCase())
  );
  const hasExactMatch = generics.some(
    (g) => g.name?.toLowerCase() === trimmed.toLowerCase()
  );

  const handleSelect = (name) => {
    setQuery(name);
    onChange(name);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <div className="relative">
        <input
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setIsOpen(true);
            if (allowCustom) {
              onChange(val);
            } else if (!val.trim()) {
              onChange("");
            }
          }}
          placeholder={placeholder}
          className="w-full h-9 pl-3 pr-8 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-xs text-[#111827] outline-none bg-white"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setIsOpen((prev) => !prev)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6b7487] hover:text-[#111827]"
          aria-label="Toggle generic dropdown"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      {isOpen && (
        <div className="absolute z-40 w-full mt-1 bg-white border border-[#111827]/[0.12] rounded-[8px] shadow-[0_8px_20px_rgba(17,24,39,0.1)] max-h-48 overflow-y-auto p-1">
          {filtered.length > 0 ? (
            filtered.slice(0, 50).map((g) => (
              <button
                key={g._id || g.name}
                type="button"
                onClick={() => handleSelect(g.name)}
                className={`w-full px-2.5 py-1.5 rounded-[6px] text-left text-xs flex items-center justify-between transition-colors ${
                  value?.toLowerCase() === g.name?.toLowerCase()
                    ? "bg-[#ecfdf5] text-[#047857] font-medium"
                    : "text-[#111827] hover:bg-[#f5f7fa]"
                }`}
              >
                <span className="truncate">{g.name}</span>
                {value?.toLowerCase() === g.name?.toLowerCase() && (
                  <Check className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                )}
              </button>
            ))
          ) : (
            <div className="px-2.5 py-2 text-[11px] text-[#6b7487]">
              {allowCustom ? "No matching generic in list" : "No matching generic found"}
            </div>
          )}

          {allowCustom && trimmed && !hasExactMatch && (
            <button
              type="button"
              onClick={() => handleSelect(trimmed)}
              className="w-full px-2.5 py-1.5 mt-0.5 rounded-[6px] text-left text-xs text-[#047857] hover:bg-[#ecfdf5] font-medium flex items-center gap-1.5 border-t border-[#111827]/[0.06]"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Use &quot;{trimmed}&quot;</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function MedicineSearchDropdown({
  value,
  onChange,
  onSelectMedicine,
  medicines = [],
  placeholder = "Search or select medicine...",
  required = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(value || "");
  const wrapperRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(value || ""), 0);
    return () => clearTimeout(timer);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const trimmed = (query || "").trim();
  const filtered = medicines.filter((m) => {
    const name = (m.productName || "").toLowerCase();
    const generic = (m.productGeneric || "").toLowerCase();
    const q = trimmed.toLowerCase();
    return name.includes(q) || generic.includes(q);
  });
  const hasExactMatch = medicines.some(
    (m) => (m.productName || "").toLowerCase() === trimmed.toLowerCase()
  );

  const handleSelect = (med) => {
    const name = med.productName || "";
    setQuery(name);
    onChange(name);
    if (onSelectMedicine) {
      onSelectMedicine(med);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <div className="relative">
        <input
          type="text"
          required={required}
          value={query}
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            onChange(val);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          className="w-full h-9 pl-3 pr-8 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-xs text-[#111827] outline-none bg-white"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setIsOpen((prev) => !prev)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6b7487] hover:text-[#111827]"
          aria-label="Toggle medicine dropdown"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      {isOpen && (
        <div className="absolute z-40 w-full mt-1 bg-white border border-[#111827]/[0.12] rounded-[8px] shadow-[0_8px_20px_rgba(17,24,39,0.1)] max-h-56 overflow-y-auto p-1">
          {filtered.length > 0 ? (
            filtered.slice(0, 50).map((m) => (
              <button
                key={m._id || m.productName}
                type="button"
                onClick={() => handleSelect(m)}
                className={`w-full px-2.5 py-1.5 rounded-[6px] text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                  value?.toLowerCase() === m.productName?.toLowerCase()
                    ? "bg-[#ecfdf5] text-[#047857] font-medium"
                    : "text-[#111827] hover:bg-[#f5f7fa]"
                }`}
              >
                <div className="min-w-0">
                  <span className="truncate block">{m.productName}</span>
                  {(m.productGeneric || m.strength) && (
                    <span className="text-[10.5px] text-[#6b7487] truncate block">
                      {[m.productGeneric, m.strength].filter(Boolean).join(" • ")}
                    </span>
                  )}
                </div>
                {value?.toLowerCase() === m.productName?.toLowerCase() && (
                  <Check className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                )}
              </button>
            ))
          ) : (
            <div className="px-2.5 py-2 text-[11px] text-[#6b7487]">
              No matching medicine in catalog
            </div>
          )}

          {trimmed && !hasExactMatch && (
            <button
              type="button"
              onClick={() => {
                setQuery(trimmed);
                onChange(trimmed);
                setIsOpen(false);
              }}
              className="w-full px-2.5 py-1.5 mt-0.5 rounded-[6px] text-left text-xs text-[#047857] hover:bg-[#ecfdf5] font-medium flex items-center gap-1.5 border-t border-[#111827]/[0.06]"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Use &quot;{trimmed}&quot;</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function StoreSearchDropdown({
  value,
  onChange,
  stores = [],
  placeholder = "Search and select a retailer store...",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedStore = stores.find((s) => s._id === value);
  const q = searchTerm.trim().toLowerCase();
  const filteredStores = stores.filter((s) => {
    const name = (s.storeName || "").toLowerCase();
    const city = (s.storeAddress?.city || "").toLowerCase();
    const owner = (s.ownerName || "").toLowerCase();
    return name.includes(q) || city.includes(q) || owner.includes(q);
  });

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev);
          setSearchTerm("");
        }}
        className={`w-full h-10 px-3 rounded-[8px] border border-[#047857]/30 focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/20 text-[13px] font-medium bg-white flex items-center justify-between gap-2 cursor-pointer text-left ${
          selectedStore ? "text-[#111827]" : "text-[#6b7487]"
        }`}
      >
        <span className="truncate">
          {selectedStore
            ? `${selectedStore.storeName}${selectedStore.storeAddress?.city ? ` — ${selectedStore.storeAddress.city}` : ""}`
            : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#047857] shrink-0 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1.5 bg-white border border-[#111827]/[0.12] rounded-[10px] shadow-[0_10px_28px_rgba(17,24,39,0.12)] overflow-hidden">
          <div className="p-2 border-b border-[#111827]/[0.08] bg-[#f9fafb]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6b7487] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search store name, owner, or city..."
                className="w-full h-8 pl-8 pr-3 rounded-[6px] border border-[#111827]/[0.12] bg-white text-xs text-[#111827] placeholder:text-[#6b7487] outline-none focus:border-[#047857]"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto p-1">
            {filteredStores.length > 0 ? (
              filteredStores.map((store) => {
                const isSelected = store._id === value;
                return (
                  <button
                    key={store._id}
                    type="button"
                    onClick={() => {
                      onChange(store._id);
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                    className={`w-full px-3 py-2 rounded-[6px] text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? "bg-[#ecfdf5] text-[#047857] font-medium"
                        : "text-[#111827] hover:bg-[#f5f7fa]"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="truncate block">{store.storeName}</span>
                      {(store.ownerName || store.storeAddress?.city) && (
                        <span className="text-[10.5px] text-[#6b7487] truncate block">
                          {[store.ownerName, store.storeAddress?.city].filter(Boolean).join(" • ")}
                        </span>
                      )}
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#047857] shrink-0" />}
                  </button>
                );
              })
            ) : (
              <div className="px-3 py-3 text-[11.5px] text-[#6b7487] text-center">
                No matching retailer store found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function RetailerDashboardClient() {
  const { user, isAuthenticated, isInitialized, loadingRetailerStatus, isRetailer, retailerData, retailerStatus, refreshRetailerStatus } = useAuth();

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Navigation tabs (URL-synced so refresh stays on the same tab)
  const rawMainTab = searchParams.get("tab") || "overview";
  const validMainTabs = ["overview", "my-requests", "new-request", "market-feed", "products"];
  const activeTab = validMainTabs.includes(rawMainTab) ? rawMainTab : "overview";

  const rawReqStatus = searchParams.get("reqStatus") || "all";
  const validReqStatuses = ["all", "pending", "supplied", "delivered", "cancelled"];
  const myReqStatusTab = validReqStatuses.includes(rawReqStatus) ? rawReqStatus : "all";

  const rawTarget = searchParams.get("target") || "all";
  const myReqTargetFilter = ["all", "retailer", "store_owner"].includes(rawTarget) ? rawTarget : "all";

  const updateUrlParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, val]) => {
        if (!val || val === "all" || (key === "tab" && val === "overview")) {
          next.delete(key);
        } else {
          next.set(key, val);
        }
      });
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [searchParams, pathname, router]
  );

  const setActiveTab = useCallback(
    (nextTab) => {
      updateUrlParams({ tab: nextTab });
    },
    [updateUrlParams]
  );

  // Loading states
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Data states
  const [myRequisitions, setMyRequisitions] = useState([]);
  const [myReqTabCounts, setMyReqTabCounts] = useState({
    all: 0,
    pending: 0,
    supplied: 0,
    delivered: 0,
    cancelled: 0,
  });
  const [openFeed, setOpenFeed] = useState([]);
  const [myProducts, setMyProducts] = useState([]);
  const [productStats, setProductStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [genericsList, setGenericsList] = useState([]);
  const [medicinesList, setMedicinesList] = useState([]);

  // Search & Filter
  const [feedSearch, setFeedSearch] = useState("");
  const [feedUrgency, setFeedUrgency] = useState("all");
  const [feedTargetFilter, setFeedTargetFilter] = useState("all");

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
  const [createReqTargetStore, setCreateReqTargetStore] = useState("");
  const [approvedRetailers, setApprovedRetailers] = useState([]);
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
    isMedicine: false,
    productName: "",
    productGeneric: "",
    productDescription: "",
    productPrice: "",
    sellingUnit: "Piece",
    discountPercentage: 0,
    category: "",
    strength: "",
    dose: "",
    totalQuantity: 100,
    productSuplier: "",
    unitPrice: "",
    stripPrice: "",
    packPriceInfo: "",
    indications: "",
    pharmacology: "",
    dosageAdministration: "",
    drugInteractions: "",
    contraindications: "",
    sideEffect: "",
    precautionsWarnings: "",
    pregnancyLactation: "",
    storageConditions: "",
  });
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // 1. Initial Data Fetching
  const fetchMyRequisitions = useCallback(async () => {
    setLoadingRequests(true);
    try {
      const params = new URLSearchParams();
      if (myReqStatusTab && myReqStatusTab !== "all") {
        params.set("statusTab", myReqStatusTab);
      }
      if (myReqTargetFilter && myReqTargetFilter !== "all") {
        params.set("targetType", myReqTargetFilter);
      }
      const qs = params.toString();
      const res = await axiosClient.get(`/requisition/my-requests${qs ? `?${qs}` : ""}`);
      if (res.data?.success) {
        setMyRequisitions(res.data.data || []);
        if (res.data.tabCounts) {
          setMyReqTabCounts(res.data.tabCounts);
        }
      }
    } catch (err) {
      // silent catch
    } finally {
      setLoadingRequests(false);
    }
  }, [myReqStatusTab, myReqTargetFilter]);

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

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axiosClient.get("/category");
      if (res.data?.success) {
        setCategories(res.data.categories || []);
      }
    } catch (e) {}
  }, []);

  const fetchGenerics = useCallback(async () => {
    try {
      const res = await axiosClient.get("/generic");
      const list = res.data?.generics || res.data?.data || (Array.isArray(res.data) ? res.data : []);
      if (Array.isArray(list)) {
        setGenericsList(list);
      }
    } catch (e) {}
  }, []);

  const fetchMedicinesList = useCallback(async () => {
    try {
      const res = await axiosClient.get("/product/getAll?limit=200");
      const list = res.data?.products || res.data?.data || [];
      if (Array.isArray(list)) {
        setMedicinesList(list);
      }
    } catch (e) {}
  }, []);

  const fetchApprovedRetailers = useCallback(async () => {
    try {
      const res = await axiosClient.get("/retailer/approved-stores");
      if (res.data?.success && Array.isArray(res.data.retailers)) {
        setApprovedRetailers(res.data.retailers);
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        fetchCategories();
        fetchGenerics();
        fetchMedicinesList();
        if (isRetailer) {
          fetchMyRequisitions();
          fetchOpenFeed();
          fetchMyProducts();
          fetchApprovedRetailers();
        }
      }
      setLoadingInitial(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [isAuthenticated, isRetailer, fetchCategories, fetchGenerics, fetchMedicinesList, fetchApprovedRetailers, fetchMyRequisitions, fetchOpenFeed, fetchMyProducts]);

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
    if (createReqTargetType === "retailer" && !createReqTargetStore) {
      toast.error("Please select a target retailer store");
      return;
    }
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
        targetStore:
          createReqTargetType === "retailer" && createReqTargetStore
            ? createReqTargetStore
            : undefined,
        items: createReqItems,
        notes: createReqNotes,
      });
      if (res.data?.success) {
        toast.success(
          createReqTargetType === "retailer" && createReqTargetStore
            ? "Requisition sent to selected retailer!"
            : "Medicine requisition broadcasted to network successfully!"
        );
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
        setCreateReqTargetStore("");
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
        fetchOpenFeed();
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

  // Requesting Retailer: Confirm or Decline a Supply Offer before Dispatch
  const handleRespondToOffer = async (requisitionId, fulfillmentId, action) => {
    let reason = "";
    if (action === "reject") {
      const resSwal = await Swal.fire({
        title: "Decline Supply Offer?",
        input: "text",
        inputLabel: "Reason (optional)",
        inputPlaceholder: "e.g. Price too high or found another supplier",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#dc2626",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Decline Offer",
        cancelButtonText: "Cancel",
      });
      if (!resSwal.isConfirmed) return;
      reason = resSwal.value || "";
    } else {
      const resSwal = await Swal.fire({
        title: "Confirm Supply Offer?",
        text: "Once confirmed, the supplier will be notified to dispatch these medicines to your store.",
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#047857",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Yes, Confirm Offer",
        cancelButtonText: "Cancel",
      });
      if (!resSwal.isConfirmed) return;
    }

    try {
      const res = await axiosClient.patch(
        `/requisition/${requisitionId}/fulfillment/${fulfillmentId}/respond`,
        { action, reason }
      );
      if (res.data?.success) {
        toast.success(res.data.message || (action === "confirm" ? "Offer confirmed!" : "Offer declined."));
        fetchMyRequisitions();
        fetchOpenFeed();
      } else {
        toast.error(res.data?.message || "Failed to respond to offer");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to respond to offer");
    }
  };

  // Add Product to Store (Criteria #15)
  const openEditProductModal = (product) => {
    setEditingProduct(product);
    setProductImageFile(null);
    setNewProduct({
      isMedicine: Boolean(product.isMedicine),
      productName: product.productName || "",
      productGeneric: product.productGeneric || "",
      productDescription: product.productDescription || "",
      productPrice: product.productPrice ?? "",
      sellingUnit: product.sellingUnit || "",
      discountPercentage: product.discountPercentage ?? 0,
      category: typeof product.category === "object" ? product.category?._id || "" : product.category || "",
      strength: product.strength || "",
      dose: product.dose || "",
      totalQuantity: product.totalQuantity ?? 100,
      isAvailable: product.isAvailable !== false,
      productSuplier: retailerData?.storeName || "",
      unitPrice: product.unitPrice ?? "",
      stripPrice: product.stripPrice ?? "",
      packPriceInfo: product.packPriceInfo || "",
      indications: product.indications || "",
      pharmacology: product.pharmacology || "",
      dosageAdministration: product.dosageAdministration || "",
      drugInteractions: product.drugInteractions || "",
      contraindications: product.contraindications || "",
      sideEffect: product.sideEffect || "",
      precautionsWarnings: product.precautionsWarnings || "",
      pregnancyLactation: product.pregnancyLactation || "",
      storageConditions: product.storageConditions || "",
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
      formData.append("isMedicine", String(Boolean(newProduct.isMedicine)));
      if (newProduct.sellingUnit) formData.append("sellingUnit", newProduct.sellingUnit.trim());
      if (newProduct.productGeneric) formData.append("productGeneric", newProduct.productGeneric.trim());
      formData.append("productPrice", newProduct.productPrice);
      formData.append("discountPercentage", newProduct.discountPercentage || 0);
      if (newProduct.category) formData.append("category", newProduct.category);
      if (newProduct.strength) formData.append("strength", newProduct.strength.trim());
      if (newProduct.dose) formData.append("dose", newProduct.dose.trim());
      if (newProduct.productDescription) formData.append("productDescription", newProduct.productDescription.trim());
      if (newProduct.unitPrice !== "" && newProduct.unitPrice !== undefined) formData.append("unitPrice", newProduct.unitPrice);
      if (newProduct.stripPrice !== "" && newProduct.stripPrice !== undefined) formData.append("stripPrice", newProduct.stripPrice);
      if (newProduct.packPriceInfo) formData.append("packPriceInfo", newProduct.packPriceInfo.trim());
      if (newProduct.indications) formData.append("indications", newProduct.indications.trim());
      if (newProduct.pharmacology) formData.append("pharmacology", newProduct.pharmacology.trim());
      if (newProduct.dosageAdministration) formData.append("dosageAdministration", newProduct.dosageAdministration.trim());
      if (newProduct.drugInteractions) formData.append("drugInteractions", newProduct.drugInteractions.trim());
      if (newProduct.contraindications) formData.append("contraindications", newProduct.contraindications.trim());
      if (newProduct.sideEffect) formData.append("sideEffect", newProduct.sideEffect.trim());
      if (newProduct.precautionsWarnings) formData.append("precautionsWarnings", newProduct.precautionsWarnings.trim());
      if (newProduct.pregnancyLactation) formData.append("pregnancyLactation", newProduct.pregnancyLactation.trim());
      if (newProduct.storageConditions) formData.append("storageConditions", newProduct.storageConditions.trim());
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
          isMedicine: false,
          productName: "",
          productGeneric: "",
          productDescription: "",
          productPrice: "",
          sellingUnit: "Piece",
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

  const filteredMyRequisitions = myRequisitions;

  // ================= RENDER GUARDS =================
  // Loading & Verification Guard: Prevent flash of registration form while checking credentials
  if (!isInitialized || (isAuthenticated && loadingRetailerStatus && !isRetailer && !retailerData)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-[12px] bg-white border border-[#111827]/[0.08] flex items-center justify-center text-[#047857] mb-4">
          <Store className="w-6 h-6" strokeWidth={1.5} />
        </div>
        <h3 className="text-base font-medium text-[#111827]">Loading pharmacy portal</h3>
        <p className="text-xs text-[#6b7487] mt-1 max-w-sm">
          Verifying pharmacy store credentials and connecting to the MediSynthia B2B network.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 text-xs text-[#4b5565] font-medium bg-white px-3 py-1.5 rounded-full border border-[#111827]/[0.08]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#047857]" />
          Synchronizing portal
        </div>
      </div>
    );
  }

  // Not logged in guard
  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="bg-white rounded-[16px] p-8 max-w-md w-full text-center border border-[#111827]/[0.08]">
          <div className="w-12 h-12 rounded-[12px] bg-[#047857]/10 text-[#047857] mx-auto flex items-center justify-center mb-4">
            <Store className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <h2 className="text-xl font-medium text-[#111827] mb-2">Pharmacy portal login</h2>
          <p className="text-[#4b5565] text-sm mb-6 leading-relaxed">
            Please log in with your verified retailer or store owner credentials to access the MediSynthia B2B Pharmacy Portal.
          </p>
          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-[10px] bg-[#047857] hover:bg-[#065f46] text-white text-sm font-medium transition-colors duration-200"
          >
            Go to Login
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    );
  }

  // Not a verified retailer (Pending, Rejected, or Not Applied)
  if (!isRetailer) {
    return (
      <div className="max-w-5xl mx-auto py-4">
        {retailerStatus === "pending" ? (
          <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] p-6 sm:p-10 text-center max-w-2xl mx-auto">
            <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 mx-auto flex items-center justify-center mb-4">
              <Clock className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <h2 className="text-xl font-medium text-[#111827] mb-2">Application under review</h2>
            <p className="text-[#4b5565] text-sm max-w-xl mx-auto mb-6 leading-relaxed">
              Your pharmacy partner application for <strong className="font-medium text-[#111827]">{retailerData?.storeName || "your store"}</strong> has been submitted and is currently being verified by the MediSynthia medical compliance team.
            </p>
            <div className="bg-[#f5f7fa] rounded-[12px] p-4 max-w-md mx-auto text-left text-xs space-y-2.5 border border-[#111827]/[0.08] text-[#4b5565]">
              <p className="flex justify-between gap-2">
                <span>Trade License</span>
                <span className="font-mono font-medium text-[#111827]">{retailerData?.tradeLicenseNo || "Submitted"}</span>
              </p>
              <p className="flex justify-between gap-2">
                <span>Drug License</span>
                <span className="font-mono font-medium text-[#111827]">{retailerData?.drugLicenseNo || "N/A"}</span>
              </p>
              <p className="flex justify-between gap-2">
                <span>Owner Name</span>
                <span className="font-medium text-[#111827]">{retailerData?.ownerName}</span>
              </p>
              <p className="flex justify-between items-center gap-2 pt-2 border-t border-[#111827]/[0.08]">
                <span>Status</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                  Pending verification
                </span>
              </p>
            </div>
            <p className="text-xs text-[#6b7487] mt-6">
              Verification typically takes 12–24 business hours. You will receive an email and notification once approved.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Compliance & Network Info */}
            <div className="lg:col-span-4 bg-white rounded-[16px] border border-[#111827]/[0.08] p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-[10px] bg-[#047857]/10 text-[#047857] flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div>
                  <h2 className="text-base font-medium text-[#111827]">Pharmacy Partner Program</h2>
                  <p className="text-xs text-[#6b7487]">B2B Verification & Onboarding</p>
                </div>
              </div>

              <p className="text-xs text-[#4b5565] leading-relaxed">
                Register your licensed pharmacy store to order wholesale medicines, exchange requisitions with verified pharmacies, and sell regulated medicines online.
              </p>

              <div className="space-y-2.5 pt-2 border-t border-[#111827]/[0.08] text-xs">
                <p className="font-medium text-[#111827]">Required for approval</p>
                <div className="flex items-start gap-2 text-[#4b5565]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#047857] mt-1.5 shrink-0" />
                  <span>Valid Govt. Trade License number</span>
                </div>
                <div className="flex items-start gap-2 text-[#4b5565]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#047857] mt-1.5 shrink-0" />
                  <span>Owner / Pharmacist National ID (NID)</span>
                </div>
                <div className="flex items-start gap-2 text-[#4b5565]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#047857] mt-1.5 shrink-0" />
                  <span>DGDA Drug License (recommended for Rx items)</span>
                </div>
                <div className="flex items-start gap-2 text-[#4b5565]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6b7487] mt-1.5 shrink-0" />
                  <span>Verification completed within 12–24 business hours</span>
                </div>
              </div>
            </div>

            {/* Right Structured 3-Section Application Form */}
            <div className="lg:col-span-8 bg-white rounded-[16px] border border-[#111827]/[0.08] p-6 sm:p-7 space-y-6">
              <div className="pb-4 border-b border-[#111827]/[0.08]">
                <h1 className="text-lg sm:text-xl font-medium text-[#111827]">
                  Join MediSynthia Pharmacy & Retailer Network
                </h1>
                <p className="text-xs text-[#6b7487] mt-1">
                  Complete your pharmacy registration details below.
                </p>
              </div>

              {retailerStatus === "rejected" && (
                <div className="p-4 rounded-[12px] bg-red-50/70 border border-red-200 text-red-900 text-sm flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="font-medium">Previous application rejected</p>
                    <p className="text-xs text-red-800 mt-0.5">{retailerData?.rejectionReason || "Documents could not be verified. Please provide valid Trade & Drug license numbers to re-apply."}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleApplySubmit} className="space-y-6">
                {/* Section 1: Pharmacy & Owner */}
                <div className="space-y-3">
                  <h3 className="text-xs font-medium text-[#111827] flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#eceff4] text-[#4b5565] font-mono text-[11px] flex items-center justify-center">1</span>
                    Pharmacy &amp; owner details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#f5f7fa] p-4 rounded-[12px] border border-[#111827]/[0.08]">
                    <div>
                      <label className="block text-xs font-medium text-[#4b5565] mb-1.5">Store / Pharmacy Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Popular Model Pharmacy"
                        value={applyForm.storeName}
                        onChange={(e) => setApplyForm({ ...applyForm, storeName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-sm text-[#111827] outline-none bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4b5565] mb-1.5">Owner / Pharmacist Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Full legal name"
                        value={applyForm.ownerName}
                        onChange={(e) => setApplyForm({ ...applyForm, ownerName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-sm text-[#111827] outline-none bg-white transition-colors"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#4b5565] mb-1.5">Contact Phone Number *</label>
                      <input
                        type="tel"
                        required
                        placeholder="017XXXXXXXX"
                        value={applyForm.phone}
                        onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-sm text-[#111827] font-mono outline-none bg-white transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Licensing & NID */}
                <div className="space-y-3">
                  <h3 className="text-xs font-medium text-[#111827] flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#eceff4] text-[#4b5565] font-mono text-[11px] flex items-center justify-center">2</span>
                    Licensing &amp; identification
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 bg-[#f5f7fa] p-4 rounded-[12px] border border-[#111827]/[0.08]">
                    <div>
                      <label className="block text-xs font-medium text-[#4b5565] mb-1.5">National ID (NID) *</label>
                      <input
                        type="text"
                        required
                        placeholder="NID number of owner"
                        value={applyForm.nidNo}
                        onChange={(e) => setApplyForm({ ...applyForm, nidNo: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-sm text-[#111827] font-mono outline-none bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4b5565] mb-1.5">Trade License No *</label>
                      <input
                        type="text"
                        required
                        placeholder="Govt Trade License"
                        value={applyForm.tradeLicenseNo}
                        onChange={(e) => setApplyForm({ ...applyForm, tradeLicenseNo: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-sm text-[#111827] font-mono outline-none bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4b5565] mb-1.5">Drug License No</label>
                      <input
                        type="text"
                        placeholder="DGDA Drug License"
                        value={applyForm.drugLicenseNo}
                        onChange={(e) => setApplyForm({ ...applyForm, drugLicenseNo: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-sm text-[#111827] font-mono outline-none bg-white transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Store Address */}
                <div className="space-y-3">
                  <h3 className="text-xs font-medium text-[#111827] flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#eceff4] text-[#4b5565] font-mono text-[11px] flex items-center justify-center">3</span>
                    Store address
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 bg-[#f5f7fa] p-4 rounded-[12px] border border-[#111827]/[0.08]">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-[#4b5565] mb-1.5">Street / Market Address</label>
                      <input
                        type="text"
                        placeholder="Street / Market Address"
                        value={applyForm.street}
                        onChange={(e) => setApplyForm({ ...applyForm, street: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-sm text-[#111827] outline-none bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4b5565] mb-1.5">City</label>
                      <input
                        type="text"
                        placeholder="City (e.g. Dhaka)"
                        value={applyForm.city}
                        onChange={(e) => setApplyForm({ ...applyForm, city: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-sm text-[#111827] outline-none bg-white transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingApply}
                    className="w-full sm:w-auto px-6 py-3 rounded-[10px] bg-[#047857] hover:bg-[#065f46] text-white font-medium text-sm transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {submittingApply ? "Submitting Application..." : "Submit Pharmacy Partner Application"}
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ================= MAIN VERIFIED RETAILER DASHBOARD =================
  const navItems = [
    { id: "overview", label: "Overview", icon: Building2, count: null },
    { id: "my-requests", label: "My Requisitions", icon: FileText, count: myReqTabCounts.all || myRequisitions.length },
    { id: "new-request", label: "Create Requisition", icon: Plus, count: null },
    { id: "market-feed", label: "Market Feed", icon: Layers, count: openFeed.length, highlight: openFeed.length > 0 },
    { id: "products", label: "Store Products", icon: Package, count: myProducts.length },
  ];

  const activeNavMeta = {
    overview: { title: "Pharmacy overview", subtitle: "Live snapshot of requisitions, market demand, and store inventory" },
    "my-requests": { title: "My medicine requisitions", subtitle: "Track broadcast requests, edit items, and confirm received invoices" },
    "new-request": { title: "Create requisition", subtitle: "Broadcast urgent medicine requests to verified pharmacies or store owners" },
    "market-feed": { title: "Pharmacy exchange market feed", subtitle: "Fulfill open requisitions from neighboring pharmacies and issue A4 invoices" },
    products: { title: "Store products & inventory", subtitle: "Manage medicines listed under your pharmacy on MediSynthia" },
  }[activeTab] || { title: "Pharmacy workspace", subtitle: "B2B Pharmacy Exchange & Requisitions" };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* ================= LEFT PERSISTENT SIDEBAR (Desktop lg+) ================= */}
      <aside className="hidden lg:flex lg:col-span-3 xl:col-span-3 2xl:col-span-2 flex-col gap-4 sticky top-24">
        {/* Store Identity Card */}
        <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] p-4 space-y-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#047857] mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#047857]" />
              Verified partner
            </div>
            <h2 className="text-sm font-medium text-[#111827] truncate" title={retailerData?.storeName}>
              {retailerData?.storeName || "My Pharmacy"}
            </h2>
            <p className="text-xs text-[#6b7487] truncate mt-0.5">
              {retailerData?.ownerName || user?.username}
            </p>
          </div>

          <div className="pt-3 border-t border-[#111827]/[0.08] flex items-center justify-between text-xs">
            <span className="text-[#6b7487]">Trade license</span>
            <span className="font-mono text-[#111827] truncate max-w-[130px]">
              #{retailerData?.tradeLicenseNo || "N/A"}
            </span>
          </div>
        </div>

        {/* Vertical Tab Navigation */}
        <nav
          aria-label="Dashboard sections"
          className="bg-white rounded-[14px] border border-[#111827]/[0.08] p-2 space-y-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full h-9 flex items-center justify-between gap-2 px-3 rounded-[8px] text-xs font-medium transition-colors duration-150 border ${
                  isActive
                    ? "bg-[#eceff4] text-[#111827] border-[#111827]/[0.08]"
                    : "bg-transparent text-[#4b5565] border-transparent hover:bg-[#f5f7fa] hover:text-[#111827]"
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? "text-[#047857]" : "text-[#6b7487]"}`}
                    strokeWidth={1.5}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count !== null && (
                  <span
                    className={`font-mono tabular-nums text-[11px] shrink-0 ${
                      isActive ? "text-[#111827]" : item.highlight ? "text-[#047857]" : "text-[#6b7487]"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Primary Action */}
        <button
          type="button"
          onClick={() => setActiveTab("new-request")}
          className="w-full h-9 px-4 rounded-[8px] bg-[#047857] hover:bg-[#065f46] text-white text-xs font-medium transition-colors duration-150 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          New requisition
        </button>
      </aside>

      {/* ================= MAIN WORKSPACE AREA ================= */}
      <div className="lg:col-span-9 xl:col-span-9 2xl:col-span-10 space-y-6 min-w-0">
        {/* Clean Command Header */}
        <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6b7487] mb-1">
              <span className="text-[#4b5565]">{retailerData?.storeName || "Pharmacy Partner"}</span>
              <span>/</span>
              <span className="font-mono">Lic #{retailerData?.tradeLicenseNo || "N/A"}</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline">{retailerData?.storeAddress?.city || "Dhaka"}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-medium tracking-tight text-[#111827]">
              {activeNavMeta.title}
            </h1>
            <p className="text-xs text-[#4b5565] mt-1">
              {activeNavMeta.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("market-feed")}
              className={`h-9 px-3 rounded-[8px] border text-xs font-medium transition-colors duration-150 flex items-center gap-2 whitespace-nowrap ${
                activeTab === "market-feed"
                  ? "bg-[#eceff4] border-[#111827]/[0.14] text-[#111827]"
                  : "bg-white border-[#111827]/[0.12] text-[#4b5565] hover:bg-[#f5f7fa] hover:text-[#111827]"
              }`}
            >
              <Layers className="w-4 h-4 text-[#4b5565]" strokeWidth={1.5} />
              <span>Market feed</span>
              <span className="font-mono tabular-nums text-[11px] text-[#6b7487]">
                {openFeed.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("new-request")}
              className="h-9 px-4 rounded-[8px] bg-[#047857] hover:bg-[#065f46] text-white text-xs font-medium transition-colors duration-150 flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              New requisition
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Horizontal Tab Bar (< lg) */}
        <div className="lg:hidden bg-white border border-[#111827]/[0.08] rounded-[12px] p-1 flex items-center gap-1 overflow-x-auto scrollbar-none text-xs font-medium">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-9 px-3 rounded-[8px] whitespace-nowrap transition-colors duration-150 flex items-center gap-2 shrink-0 border ${
                  isActive
                    ? "bg-[#eceff4] text-[#111827] border-[#111827]/[0.08]"
                    : "text-[#4b5565] border-transparent hover:text-[#111827] hover:bg-[#f5f7fa]"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-[#047857]" : "text-[#6b7487]"}`} strokeWidth={1.5} />
                <span>{item.label}</span>
                {item.count !== null && (
                  <span className="font-mono tabular-nums text-[11px] text-[#6b7487]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ================= TAB 1: OVERVIEW ================= */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* 4 Pure Typographic Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => setActiveTab("my-requests")}
                className="text-left bg-white p-5 rounded-[14px] border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] transition-colors duration-150"
              >
                <span className="text-xs font-medium text-[#6b7487]">My requisitions</span>
                <p className="text-2xl font-medium font-mono tabular-nums text-[#111827] mt-2">{myRequisitions.length}</p>
                <p className="text-xs text-[#4b5565] mt-1">
                  <span className="font-mono tabular-nums text-[#047857]">{myRequisitions.filter((r) => r.status === "open").length}</span> open,{" "}
                  <span className="font-mono tabular-nums">{myRequisitions.filter((r) => r.status === "fulfilled").length}</span> fulfilled
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("market-feed")}
                className="text-left bg-white p-5 rounded-[14px] border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] transition-colors duration-150"
              >
                <span className="text-xs font-medium text-[#6b7487]">Network feed</span>
                <p className="text-2xl font-medium font-mono tabular-nums text-[#111827] mt-2">{openFeed.length}</p>
                <p className="text-xs text-[#4b5565] mt-1">Open requests to supply</p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("products")}
                className="text-left bg-white p-5 rounded-[14px] border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] transition-colors duration-150"
              >
                <span className="text-xs font-medium text-[#6b7487]">Store products</span>
                <p className="text-2xl font-medium font-mono tabular-nums text-[#111827] mt-2">{productStats?.totalProducts || myProducts.length}</p>
                <p className="text-xs text-[#4b5565] mt-1">Listed on MediSynthia</p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("my-requests")}
                className="text-left bg-white p-5 rounded-[14px] border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] transition-colors duration-150"
              >
                <span className="text-xs font-medium text-[#6b7487]">Invoice history</span>
                <p className="text-2xl font-medium font-mono tabular-nums text-[#111827] mt-2">
                  {myRequisitions.reduce((acc, r) => acc + (r.fulfillments?.length || 0), 0)}
                </p>
                <p className="text-xs text-[#4b5565] mt-1">Dispatched and received</p>
              </button>
            </div>

            {/* 2-Column Workspace Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
              {/* Left 2 Cols: Recent Requisitions + Live Market Feed Preview */}
              <div className="xl:col-span-2 space-y-6">
                {/* Recent Requisitions Table */}
                <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#111827]/[0.08] flex items-center justify-between">
                    <h3 className="text-sm font-medium text-[#111827]">Recent requisitions</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("my-requests")}
                      className="text-xs font-medium text-[#047857] hover:text-[#065f46] flex items-center gap-1"
                    >
                      View all
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>

                  {myRequisitions.length === 0 ? (
                    <div className="text-center py-10 px-5 text-[#6b7487] text-xs">
                      <p>No medicine requisitions created yet</p>
                      <button
                        onClick={() => setActiveTab("new-request")}
                        className="mt-3 inline-flex items-center gap-2 h-9 px-4 rounded-[8px] bg-[#047857] text-white text-xs font-medium hover:bg-[#065f46] transition-colors"
                      >
                        <Plus className="w-4 h-4" strokeWidth={1.5} />
                        Create first requisition
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[#f5f7fa] text-[#4b5565] font-medium border-b border-[#111827]/[0.08]">
                          <tr>
                            <th className="px-5 py-3 font-medium">Requisition ID</th>
                            <th className="px-4 py-3 font-medium">Medicines</th>
                            <th className="px-4 py-3 font-medium">Target</th>
                            <th className="px-4 py-3 font-medium">Status</th>
                            <th className="px-5 py-3 font-medium text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#111827]/[0.08]">
                          {myRequisitions.slice(0, 5).map((req) => (
                            <tr key={req._id} className="hover:bg-[#f5f7fa]/60">
                              <td className="px-5 py-3 font-mono font-medium text-[#111827] whitespace-nowrap">
                                {req.requisitionId}
                              </td>
                              <td className="px-4 py-3 text-[#4b5565] max-w-[220px] truncate">
                                <span className="font-mono text-[#111827]">{req.items?.length || 0}</span>:{" "}
                                {req.items?.map((it) => it.medicineName).slice(0, 2).join(", ")}
                                {req.items?.length > 2 ? "..." : ""}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-[#4b5565]">
                                {req.targetType === "retailer" ? "Retailer" : "Store Owner"}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#111827] capitalize">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      req.status === "fulfilled"
                                        ? "bg-[#047857]"
                                        : req.status === "partially_fulfilled"
                                        ? "bg-amber-600"
                                        : "bg-[#6b7487]"
                                    }`}
                                  />
                                  {req.status?.replace("_", " ")}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setActiveTab("my-requests")}
                                  className="text-xs font-medium text-[#047857] hover:text-[#065f46]"
                                >
                                  Details
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Live Market Feed Preview */}
                <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] p-5 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#111827]/[0.08]">
                    <h3 className="text-sm font-medium text-[#111827]">Open network requests</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("market-feed")}
                      className="text-xs font-medium text-[#047857] hover:text-[#065f46] flex items-center gap-1"
                    >
                      Open feed
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>

                  {openFeed.length === 0 ? (
                    <p className="text-xs text-[#6b7487] py-4 text-center">
                      No open requisitions from neighboring pharmacies right now
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {openFeed.slice(0, 2).map((req) => (
                        <div key={req._id} className="p-4 rounded-[12px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-xs text-[#111827] truncate">
                                {req.requestingStore?.storeName || "Verified Pharmacy"}
                              </span>
                              <span className="font-mono text-[11px] text-[#6b7487] shrink-0">
                                {req.requisitionId}
                              </span>
                            </div>
                            <p className="text-xs text-[#4b5565] mt-1 truncate">
                              {req.items?.map((it) => `${it.medicineName} (${it.quantityRequired})`).join(", ")}
                            </p>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-[#111827]/[0.08]">
                            <span className="text-[11px] text-[#6b7487]">{req.requestingStore?.storeAddress?.city || "Dhaka"}</span>
                            <button
                              type="button"
                              onClick={() => openFulfillModal(req)}
                              className="text-xs font-medium text-[#047857] hover:text-[#065f46]"
                            >
                              Fulfill
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right 1 Col: Store Credentials & Compliance */}
              <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#111827]/[0.08]">
                  <h3 className="text-sm font-medium text-[#111827]">Store credentials</h3>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#047857]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#047857]" />
                    Active
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08]">
                    <span className="text-[#6b7487] block text-[11px]">Pharmacy name</span>
                    <p className="font-medium text-[#111827] mt-0.5">{retailerData?.storeName}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08]">
                      <span className="text-[#6b7487] block text-[11px]">Owner</span>
                      <p className="font-medium text-[#111827] mt-0.5 truncate">{retailerData?.ownerName}</p>
                    </div>
                    <div className="p-3 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08]">
                      <span className="text-[#6b7487] block text-[11px]">Phone</span>
                      <p className="font-mono font-medium text-[#111827] mt-0.5">{retailerData?.phone}</p>
                    </div>
                  </div>
                  <div className="p-3 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#6b7487]">Trade license</span>
                      <span className="font-mono font-medium text-[#111827]">{retailerData?.tradeLicenseNo}</span>
                    </div>
                    {retailerData?.drugLicenseNo && (
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#111827]/[0.08]">
                        <span className="text-[#6b7487]">Drug license</span>
                        <span className="font-mono font-medium text-[#111827]">{retailerData?.drugLicenseNo}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08]">
                    <span className="text-[#6b7487] block text-[11px]">Store location</span>
                    <p className="text-[#4b5565] mt-0.5">
                      {retailerData?.storeAddress?.street ? `${retailerData.storeAddress.street}, ` : ""}
                      {retailerData?.storeAddress?.city || "Dhaka, Bangladesh"}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#111827]/[0.08]">
                  <button
                    type="button"
                    onClick={() => setActiveTab("products")}
                    className="w-full h-9 px-3 rounded-[8px] border border-[#111827]/[0.12] hover:bg-[#f5f7fa] text-xs font-medium text-[#111827] transition-colors text-center"
                  >
                    Manage catalog
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* ================= TAB 2: MY REQUISITIONS ================= */}
      {activeTab === "my-requests" && (
        <div className="space-y-4">
          {/* Status Tabs + Target Filter Toolbar (URL-synced & backend-filtered) */}
          <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2 border-b border-[#111827]/[0.08] pb-3">
              {[
                { id: "all", label: "All", count: myReqTabCounts.all },
                { id: "pending", label: "Pending", count: myReqTabCounts.pending },
                { id: "supplied", label: "Supplied / In Transit", count: myReqTabCounts.supplied },
                { id: "delivered", label: "Delivered", count: myReqTabCounts.delivered },
                { id: "cancelled", label: "Cancelled", count: myReqTabCounts.cancelled },
              ].map((stTab) => {
                const isActiveStatus = myReqStatusTab === stTab.id;
                return (
                  <button
                    key={stTab.id}
                    type="button"
                    onClick={() => updateUrlParams({ tab: "my-requests", reqStatus: stTab.id })}
                    className={`h-8 px-3 rounded-[8px] text-xs font-medium inline-flex items-center gap-1.5 border transition-colors duration-150 cursor-pointer ${
                      isActiveStatus
                        ? "bg-[#047857] text-white border-[#047857]"
                        : "bg-[#f5f7fa] text-[#4b5565] border-[#111827]/[0.08] hover:bg-[#eceff4] hover:text-[#111827]"
                    }`}
                  >
                    <span>{stTab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full font-mono text-[10.5px] tabular-nums ${
                        isActiveStatus
                          ? "bg-white/20 text-white"
                          : "bg-white text-[#4b5565] border border-[#111827]/[0.08]"
                      }`}
                    >
                      {stTab.count ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: "all", label: "All Sources" },
                  { id: "retailer", label: "Retailer → Retailer" },
                  { id: "store_owner", label: "Retailer → Store Owner" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateUrlParams({ tab: "my-requests", target: opt.id })}
                    className={`px-3 py-1.5 rounded-[8px] text-xs font-medium border transition-colors duration-200 cursor-pointer ${
                      myReqTargetFilter === opt.id
                        ? "bg-[#111827] text-white border-[#111827]"
                        : "bg-white text-[#4b5565] border-[#111827]/[0.12] hover:bg-[#eceff4] hover:text-[#111827]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                onClick={fetchMyRequisitions}
                disabled={loadingRequests}
                className={`p-2 bg-white hover:bg-[#eceff4] rounded-[8px] text-[#4b5565] border border-[#111827]/[0.12] transition-colors cursor-pointer ${loadingRequests ? "opacity-50" : ""}`}
                title="Refresh"
              >
                <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {loadingRequests ? (
            <div className="text-center py-12 text-xs text-[#6b7487]">Loading requisitions...</div>
          ) : filteredMyRequisitions.length === 0 ? (
            <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] p-10 text-center text-[#6b7487]">
              <FileText className="w-10 h-10 text-[#6b7487]/40 mx-auto mb-3" strokeWidth={1.5} />
              <p className="font-medium text-sm text-[#111827]">No requisitions found</p>
              <p className="text-xs text-[#6b7487] mt-1">Need medicines for your store? Broadcast a requisition to the network.</p>
              <button
                onClick={() => setActiveTab("new-request")}
                className="mt-4 px-4 py-2 bg-[#047857] text-white rounded-[10px] text-xs font-medium hover:bg-[#065f46] transition-colors"
              >
                Create New Requisition
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMyRequisitions.map((req) => (
                <div key={req._id} className="bg-white rounded-[14px] border border-[#111827]/[0.08] overflow-hidden">
                  {/* Card Header Bar */}
                  <div className="px-5 py-4 bg-[#f5f7fa] border-b border-[#111827]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-medium text-sm text-[#111827]">{req.requisitionId}</span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full font-medium bg-white text-[#4b5565] border border-[#111827]/[0.08]">
                          {req.targetType === "retailer" ? "Retailer → Retailer" : "Retailer → Store Owner"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full font-medium bg-white border border-[#111827]/[0.08] text-[#111827] capitalize">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              req.status === "fulfilled"
                                ? "bg-[#047857]"
                                : req.status === "partially_fulfilled"
                                ? "bg-amber-600"
                                : req.status === "cancelled"
                                ? "bg-red-600"
                                : "bg-[#6b7487]"
                            }`}
                          />
                          {req.status?.replace("_", " ")}
                        </span>
                      </div>
                      <p className="text-xs text-[#6b7487] mt-1">
                        Created on <span className="font-mono">{new Date(req.createdAt).toLocaleDateString()}</span> at{" "}
                        <span className="font-mono">{new Date(req.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {req.notes && (
                        <p className="text-xs text-[#4b5565] bg-white px-3 py-1.5 rounded-[8px] border border-[#111827]/[0.08] max-w-xs truncate" title={req.notes}>
                          <span className="font-medium text-[#111827]">Note:</span> {req.notes}
                        </p>
                      )}

                      {req.status !== "fulfilled" && req.status !== "cancelled" && (
                        <button
                          type="button"
                          onClick={() => handleOpenEditRequisition(req)}
                          className="px-3 py-1.5 bg-white hover:bg-[#eceff4] text-[#111827] border border-[#111827]/[0.14] rounded-[8px] text-xs font-medium flex items-center gap-1.5 transition-colors"
                          title="Edit Requisition details"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#047857]" strokeWidth={1.5} />
                          <span>Edit</span>
                        </button>
                      )}

                      {req.status !== "fulfilled" && req.status !== "cancelled" && (
                        <button
                          type="button"
                          disabled={deletingRequisitionId === req._id}
                          onClick={() => handleDeleteRequisition(req)}
                          className="px-3 py-1.5 bg-white hover:bg-red-50 text-red-700 border border-[#111827]/[0.14] hover:border-red-200 rounded-[8px] text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50"
                          title={req.fulfillments?.length > 0 ? "Cancel Requisition" : "Delete Requisition"}
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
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

                  {/* Card Body */}
                  <div className="p-5 space-y-4">
                    <div>
                      <h4 className="text-xs font-medium text-[#4b5565] mb-2">Requested medicines</h4>
                      <div className="overflow-x-auto rounded-[10px] border border-[#111827]/[0.08]">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-[#f5f7fa] text-[#4b5565] font-medium border-b border-[#111827]/[0.08]">
                            <tr>
                              <th className="p-2.5 font-medium">Medicine Name</th>
                              <th className="p-2.5 font-medium">Generic</th>
                              <th className="p-2.5 font-medium">Strength</th>
                              <th className="p-2.5 font-medium">Quantity</th>
                              <th className="p-2.5 font-medium">Urgency</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#111827]/[0.08] text-[#4b5565]">
                            {req.items?.map((it, idx) => (
                              <tr key={idx} className="hover:bg-[#f5f7fa]/60">
                                <td className="p-2.5 font-medium text-[#111827]">{it.medicineName}</td>
                                <td className="p-2.5">{it.genericName || "—"}</td>
                                <td className="p-2.5 font-mono">{it.strength || "—"}</td>
                                <td className="p-2.5 font-mono font-medium text-[#047857] tabular-nums">
                                  {it.quantityRequired} {it.unit || "box"}
                                </td>
                                <td className="p-2.5">
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#111827] capitalize">
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        it.urgency === "emergency"
                                          ? "bg-red-600"
                                          : it.urgency === "urgent"
                                          ? "bg-amber-600"
                                          : "bg-[#6b7487]"
                                      }`}
                                    />
                                    {it.urgency || "normal"}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {req.fulfillments && req.fulfillments.length > 0 && (
                      <div className="pt-3 border-t border-[#111827]/[0.08]">
                        <h4 className="text-xs font-medium text-[#111827] mb-2.5 flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                          Supplied invoices (<span className="font-mono tabular-nums">{req.fulfillments.length}</span>)
                        </h4>
                        <div className="space-y-2">
                          {req.fulfillments.map((ful) => (
                            <div
                              key={ful.fulfillmentId || ful.challanNumber}
                              className="p-3.5 bg-[#f5f7fa] rounded-[10px] border border-[#111827]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                            >
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-medium text-[#111827]">
                                    Supplied by: {ful.supplyingStore?.storeName || "Pharmacy Partner"}
                                  </span>
                                  <span className="font-mono text-[#047857] font-medium bg-white px-2 py-0.5 rounded-[6px] border border-[#111827]/[0.08]">
                                    #{String(ful.challanNumber || "").replace(/^CHAL-/i, "INV-")}
                                  </span>
                                </div>
                                <p className="text-[#4b5565] mt-1">
                                  Total: <span className="font-mono font-medium text-[#111827] tabular-nums">৳{ful.totalAmount}</span> • Status:{" "}
                                  <span
                                    className={`font-medium capitalize ${
                                      ful.deliveryStatus === "pending_confirmation"
                                        ? "text-amber-700"
                                        : ful.deliveryStatus === "rejected"
                                        ? "text-red-600"
                                        : "text-[#047857]"
                                    }`}
                                  >
                                    {ful.deliveryStatus === "pending_confirmation"
                                      ? "Awaiting Your Confirmation"
                                      : ful.deliveryStatus === "confirmed"
                                      ? "Delivery Pending (Confirmed)"
                                      : ful.deliveryStatus === "dispatched"
                                      ? "Dispatched / On the way"
                                      : ful.deliveryStatus === "received"
                                      ? "Delivered / Success"
                                      : ful.deliveryStatus === "rejected"
                                      ? "Declined"
                                      : ful.deliveryStatus?.replace(/_/g, " ")}
                                  </span>
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  onClick={() => viewChallan(ful.challanNumber)}
                                  className="px-3 py-1.5 bg-white hover:bg-[#eceff4] border border-[#111827]/[0.14] text-[#111827] font-medium rounded-[8px] flex items-center gap-1.5 transition-colors whitespace-nowrap"
                                >
                                  <Eye className="w-3.5 h-3.5 text-[#047857]" strokeWidth={1.5} />
                                  View Offer / Invoice
                                </button>

                                {ful.deliveryStatus === "pending_confirmation" && (
                                  <>
                                    <button
                                      onClick={() => handleRespondToOffer(req._id, ful._id || ful.fulfillmentId, "confirm")}
                                      className="px-3 py-1.5 bg-[#047857] hover:bg-[#065f46] text-white font-medium rounded-[8px] flex items-center gap-1.5 transition-colors whitespace-nowrap"
                                    >
                                      <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                                      Confirm Offer
                                    </button>
                                    <button
                                      onClick={() => handleRespondToOffer(req._id, ful._id || ful.fulfillmentId, "reject")}
                                      className="px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-medium rounded-[8px] flex items-center gap-1.5 transition-colors whitespace-nowrap"
                                    >
                                      <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                                      Decline
                                    </button>
                                  </>
                                )}

                                {(ful.deliveryStatus === "dispatched" || ful.deliveryStatus === "ready_for_pickup") && (
                                  <button
                                    onClick={() => handleUpdateChallanStatus(ful.challanNumber, "received")}
                                    className="px-3 py-1.5 bg-[#047857] hover:bg-[#065f46] text-white font-medium rounded-[8px] flex items-center gap-1.5 transition-colors whitespace-nowrap"
                                  >
                                    <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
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
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: CREATE REQUISITION (Sectioned Form Redesign) ================= */}
      {activeTab === "new-request" && (
        <form onSubmit={handleCreateRequisitionSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Column: Step 1 Target & Instructions */}
          <div className="xl:col-span-4 bg-white rounded-[14px] border border-[#111827]/[0.08] p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#111827]/[0.08]">
              <span className="text-xs font-mono text-[#6b7487]">Step 1</span>
              <h2 className="text-base font-medium text-[#111827] mt-1">Target &amp; delivery notes</h2>
              <p className="text-xs text-[#6b7487] mt-1">
                Choose who receives this broadcast and add optional instructions
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4b5565] mb-2">
                Select Medicine Request Type *
              </label>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setCreateReqTargetType("retailer")}
                  className={`w-full p-4 rounded-[12px] border text-left transition-colors duration-150 ${
                    createReqTargetType === "retailer"
                      ? "border-[#047857] bg-[#047857]/[0.04]"
                      : "border-[#111827]/[0.12] hover:border-[#111827]/[0.24] bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-xs text-[#111827]">Retailer → Retailer</span>
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${createReqTargetType === "retailer" ? "border-[#047857]" : "border-[#111827]/[0.24]"}`}>
                      {createReqTargetType === "retailer" && <span className="w-2 h-2 rounded-full bg-[#047857]" />}
                    </span>
                  </div>
                  <p className="text-xs text-[#6b7487] mt-1">
                    Request medicines directly from other verified Retailers
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCreateReqTargetType("store_owner");
                    setCreateReqTargetStore("");
                  }}
                  className={`w-full p-4 rounded-[12px] border text-left transition-colors duration-150 ${
                    createReqTargetType === "store_owner"
                      ? "border-[#047857] bg-[#047857]/[0.04]"
                      : "border-[#111827]/[0.12] hover:border-[#111827]/[0.24] bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-xs text-[#111827]">Retailer → Store Owner</span>
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${createReqTargetType === "store_owner" ? "border-[#047857]" : "border-[#111827]/[0.24]"}`}>
                      {createReqTargetType === "store_owner" && <span className="w-2 h-2 rounded-full bg-[#047857]" />}
                    </span>
                  </div>
                  <p className="text-xs text-[#6b7487] mt-1">
                    Request medicines from verified Store Owners / Pharmacies
                  </p>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4b5565] mb-2">Delivery / Special Instructions (Optional)</label>
              <textarea
                rows={4}
                placeholder="Mention delivery address notes or urgency details"
                value={createReqNotes}
                onChange={(e) => setCreateReqNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-xs text-[#111827] outline-none bg-white"
              />
            </div>

            <div className="p-3 rounded-[8px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-between text-xs">
              <span className="text-[#4b5565]">Total medicines</span>
              <span className="font-mono font-medium text-[#111827] tabular-nums">{createReqItems.length}</span>
            </div>
          </div>

          {/* Right Column: Step 2 Medicine Line Items */}
          <div className="xl:col-span-8 bg-white rounded-[14px] border border-[#111827]/[0.08] p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#111827]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-mono text-[#6b7487]">Step 2</span>
                <h2 className="text-base font-medium text-[#111827] mt-1">Medicine line items</h2>
              </div>
              <button
                type="button"
                onClick={handleAddReqItem}
                className="h-9 px-3 rounded-[8px] border border-[#111827]/[0.14] bg-white text-[#111827] hover:bg-[#f5f7fa] text-xs font-medium transition-colors inline-flex items-center gap-2 self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 text-[#4b5565]" strokeWidth={1.5} />
                Add medicine row
              </button>
            </div>

            {createReqTargetType === "retailer" && (
              <div className="p-4 rounded-[12px] border border-[#047857]/25 bg-[#ecfdf5]/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-[8px] bg-[#047857] text-white flex items-center justify-center shrink-0">
                      <Store className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#111827]">
                        Select Target Retailer Store <span className="text-red-600">*</span>
                      </label>
                      <p className="text-[11px] text-[#065f46]">
                        Choose the retailer store you want to buy from
                      </p>
                    </div>
                  </div>
                </div>
                <StoreSearchDropdown
                  value={createReqTargetStore}
                  onChange={(storeId) => setCreateReqTargetStore(storeId)}
                  stores={approvedRetailers}
                  placeholder="Search and select a retailer store..."
                />
              </div>
            )}

            <div className="space-y-4">
              {createReqItems.map((item, index) => (
                <div key={index} className="p-4 rounded-[12px] border border-[#111827]/[0.08] bg-[#f5f7fa] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#111827] font-mono">Item #{String(index + 1).padStart(2, "0")}</span>
                    {createReqItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveReqItem(index)}
                        className="text-red-700 hover:text-red-800 text-xs font-medium flex items-center gap-1"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Medicine Brand Name *</label>
                      <MedicineSearchDropdown
                        required
                        value={item.medicineName}
                        onChange={(val) => handleReqItemChange(index, "medicineName", val)}
                        onSelectMedicine={(med) => {
                          if (!item.genericName && med.productGeneric) {
                            handleReqItemChange(index, "genericName", med.productGeneric);
                          }
                          if (!item.strength && med.strength) {
                            handleReqItemChange(index, "strength", med.strength);
                          }
                        }}
                        medicines={medicinesList}
                        placeholder="Search or select medicine (e.g. Napa Extra, Seclo)"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">
                        Active Generic Component
                      </label>
                      <GenericSearchDropdown
                        value={item.genericName}
                        onChange={(val) => handleReqItemChange(index, "genericName", val)}
                        generics={genericsList}
                        allowCustom={createReqTargetType === "retailer"}
                        placeholder={
                          createReqTargetType === "retailer"
                            ? "Search or type generic..."
                            : "Search & select generic..."
                        }
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Strength / Potency</label>
                      <input
                        type="text"
                        placeholder="e.g. 500mg, 20mg"
                        value={item.strength}
                        onChange={(e) => handleReqItemChange(index, "strength", e.target.value)}
                        className="w-full h-9 px-3 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-xs text-[#111827] outline-none bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Quantity *</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={item.quantityRequired}
                        onChange={(e) => handleReqItemChange(index, "quantityRequired", e.target.value)}
                        className="w-full h-9 px-3 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-xs text-[#111827] font-mono outline-none bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Unit</label>
                      <select
                        value={item.unit}
                        onChange={(e) => handleReqItemChange(index, "unit", e.target.value)}
                        className="w-full h-9 px-3 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-xs text-[#111827] outline-none bg-white"
                      >
                        <option value="box">Box</option>
                        <option value="strip">Strip</option>
                        <option value="piece">Piece</option>
                        <option value="bottle">Bottle</option>
                        <option value="vial">Vial</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Urgency Level</label>
                      <select
                        value={item.urgency}
                        onChange={(e) => handleReqItemChange(index, "urgency", e.target.value)}
                        className="w-full h-9 px-3 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 text-xs text-[#111827] outline-none bg-white font-medium"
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

            <div className="pt-4 border-t border-[#111827]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleAddReqItem}
                className="h-9 px-4 border border-dashed border-[#111827]/[0.2] text-[#4b5565] hover:text-[#111827] hover:bg-[#f5f7fa] rounded-[8px] text-xs font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                Add another medicine
              </button>

              <button
                type="submit"
                disabled={submittingCreateReq}
                className="h-10 px-6 bg-[#047857] hover:bg-[#065f46] text-white font-medium rounded-[8px] text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submittingCreateReq ? "Broadcasting Requisition..." : "Submit & Broadcast Requisition"}
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </form>
      )}

      {/* ================= TAB 4: MARKET REQUISITION FEED ================= */}
      {activeTab === "market-feed" && (
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-medium text-[#111827] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#047857]" strokeWidth={1.5} />
                Pharmacy exchange market feed
              </h2>
              <p className="text-xs text-[#6b7487] mt-0.5">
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
                  className={`px-3 py-1.5 rounded-[8px] text-xs font-medium border transition-colors ${
                    feedTargetFilter === opt.id
                      ? "bg-[#047857] text-white border-[#047857]"
                      : "bg-white text-[#4b5565] border-[#111827]/[0.12] hover:bg-[#eceff4] hover:text-[#111827]"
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
                className="px-3 py-1.5 rounded-[8px] border border-[#111827]/[0.14] text-xs text-[#111827] outline-none focus:border-[#047857] focus:ring-2 focus:ring-[#047857]/15 bg-white"
              />
              <select
                value={feedUrgency}
                onChange={(e) => setFeedUrgency(e.target.value)}
                className="px-3 py-1.5 rounded-[8px] border border-[#111827]/[0.14] text-xs text-[#111827] outline-none bg-white font-medium"
              >
                <option value="all">All Urgency</option>
                <option value="emergency">Emergency Only</option>
                <option value="urgent">Urgent</option>
                <option value="normal">Normal</option>
              </select>
              <button
                onClick={fetchOpenFeed}
                className={`p-2 bg-white hover:bg-[#eceff4] rounded-[8px] text-[#4b5565] border border-[#111827]/[0.12] transition-colors ${loadingFeed ? "opacity-50" : ""}`}
                title="Refresh Feed"
              >
                <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          {loadingFeed ? (
            <div className="text-center py-12 text-xs text-[#6b7487]">Loading market feed...</div>
          ) : filteredFeed.length === 0 ? (
            <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] p-8 text-center text-[#6b7487]">
              <Layers className="w-10 h-10 text-[#6b7487]/40 mx-auto mb-3" strokeWidth={1.5} />
              <p className="font-medium text-sm text-[#111827]">No open requisitions right now</p>
              <p className="text-xs text-[#6b7487] mt-1">When neighboring pharmacies request medicines, they will appear here live.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredFeed.map((req) => (
                <div key={req._id} className="bg-white rounded-[14px] border border-[#111827]/[0.08] p-5 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Store className="w-4 h-4 text-[#047857] shrink-0" strokeWidth={1.5} />
                          <h3 className="font-medium text-sm text-[#111827] truncate">{req.requestingStore?.storeName || "Verified Pharmacy"}</h3>
                        </div>
                        <p className="text-xs text-[#6b7487] flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-[#6b7487] shrink-0" strokeWidth={1.5} />
                          {req.requestingStore?.storeAddress?.city || "Dhaka"}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="font-mono text-xs font-medium px-2 py-0.5 rounded-[6px] bg-[#eceff4] text-[#111827]">
                          {req.requisitionId}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full font-medium bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#4b5565]">
                          {req.targetType === "retailer" ? "Retailer → Retailer" : "Retailer → Store Owner"}
                        </span>
                      </div>
                    </div>

                    {/* Items requested summary */}
                    <div className="bg-[#f5f7fa] rounded-[10px] p-3 border border-[#111827]/[0.08] divide-y divide-[#111827]/[0.06]">
                      {req.items?.map((it, idx) => (
                        <div key={idx} className="py-1.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <span className="font-medium text-[#111827]">{it.medicineName}</span>
                            {it.strength && <span className="text-[#6b7487] ml-1 font-mono">({it.strength})</span>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono font-medium text-[#047857] tabular-nums">
                              {it.quantityRequired} {it.unit}
                            </span>
                            {it.urgency === "emergency" && (
                              <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full bg-red-50 border border-red-200 text-red-700 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                                Emergency
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {req.notes && (
                      <p className="text-xs text-[#4b5565] bg-[#f5f7fa] p-2.5 rounded-[8px] border border-[#111827]/[0.08]">
                        {req.notes}
                      </p>
                    )}

                    {/* My submitted offers on this requisition */}
                    {(() => {
                      const myOffers = (req.fulfillments || []).filter(
                        (f) =>
                          (f.supplyingStore?._id || f.supplyingStore) === retailerData?._id
                      );
                      if (myOffers.length === 0) return null;
                      return (
                        <div className="space-y-1.5 pt-1">
                          {myOffers.map((of, i) => (
                            <div
                              key={of.fulfillmentId || i}
                              className="p-2.5 rounded-[8px] border border-[#111827]/[0.08] bg-[#f5f7fa] flex flex-wrap items-center justify-between gap-2 text-[11px]"
                            >
                              <div>
                                <span className="font-mono font-medium text-[#111827]">
                                  #{String(of.challanNumber || "").replace(/^CHAL-/i, "INV-")}
                                </span>
                                <span className="mx-1.5 text-[#6b7487]">•</span>
                                <span className="font-mono text-[#047857]">৳{of.totalAmount}</span>
                                <span className="mx-1.5 text-[#6b7487]">•</span>
                                <span
                                  className={`font-medium ${
                                    of.deliveryStatus === "pending_confirmation"
                                      ? "text-amber-700"
                                      : of.deliveryStatus === "rejected"
                                      ? "text-red-600"
                                      : "text-[#047857]"
                                  }`}
                                >
                                  {of.deliveryStatus === "pending_confirmation"
                                    ? "Awaiting Retailer Confirmation"
                                    : of.deliveryStatus === "confirmed"
                                    ? "Confirmed — Ready to Send"
                                    : of.deliveryStatus === "rejected"
                                    ? "Declined"
                                    : of.deliveryStatus?.replace(/_/g, " ")}
                                </span>
                              </div>
                              {(of.deliveryStatus === "confirmed" || of.deliveryStatus === "ready_for_pickup") && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateChallanStatus(of.challanNumber, "dispatched")}
                                  className="px-2.5 py-1 rounded-[6px] bg-[#047857] hover:bg-[#065f46] text-white text-[11px] font-medium"
                                >
                                  Send / Dispatch Medicine
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  <div className="pt-3 border-t border-[#111827]/[0.08] flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-[#6b7487]">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                    {req.status !== "fulfilled" && req.status !== "cancelled" && (
                      <button
                        onClick={() => openFulfillModal(req)}
                        className="px-3.5 py-2 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <CheckCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                        Send Supply Offer
                      </button>
                    )}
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-medium text-[#111827] flex items-center gap-2">
                <Package className="w-5 h-5 text-[#047857]" strokeWidth={1.5} />
                Store products & inventory
              </h2>
              <p className="text-xs text-[#6b7487] mt-0.5">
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
              className="px-3.5 py-2 bg-[#047857] hover:bg-[#065f46] text-white text-xs font-medium rounded-[10px] transition-colors flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              Add New Medicine
            </button>
          </div>

          {loadingProducts ? (
            <div className="text-center py-12 text-xs text-[#6b7487]">Loading catalog...</div>
          ) : myProducts.length === 0 ? (
            <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] p-8 text-center text-[#6b7487]">
              <Package className="w-10 h-10 text-[#6b7487]/40 mx-auto mb-3" strokeWidth={1.5} />
              <p className="font-medium text-sm text-[#111827]">No products listed in your store yet</p>
              <p className="text-xs text-[#6b7487] mt-1">Start listing your pharmacy medicines to sell online to retail customers.</p>
              <button
                onClick={() => setShowAddProductModal(true)}
                className="mt-4 px-4 py-2 bg-[#047857] text-white rounded-[10px] text-xs font-medium hover:bg-[#065f46] transition-colors"
              >
                Add First Medicine
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-[14px] border border-[#111827]/[0.08] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#f5f7fa] text-[#4b5565] font-medium border-b border-[#111827]/[0.08]">
                    <tr>
                      <th className="p-3.5 font-medium">Product Name</th>
                      <th className="p-3.5 font-medium">Generic</th>
                      <th className="p-3.5 font-medium">Price</th>
                      <th className="p-3.5 font-medium">Stock Qty</th>
                      <th className="p-3.5 font-medium">Status</th>
                      <th className="p-3.5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#111827]/[0.08] text-[#4b5565]">
                    {myProducts.map((p) => (
                      <tr key={p._id} className="hover:bg-[#f5f7fa]/60">
                        <td className="p-3.5">
                          <p className="font-medium text-[#111827]">{p.productName}</p>
                          {p.strength && <span className="text-[11px] font-mono text-[#6b7487]">{p.strength}</span>}
                        </td>
                        <td className="p-3.5">{p.productGeneric || "—"}</td>
                        <td className="p-3.5 font-mono font-medium text-[#047857] tabular-nums">
                          ৳{p.productPrice}
                          {p.discountPercentage > 0 && (
                            <span className="text-[11px] ml-1.5 text-[#6b7487] font-normal">
                              ({p.discountPercentage}% off)
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 font-mono tabular-nums text-[#111827]">{p.totalQuantity || 100}</td>
                        <td className="p-3.5">
                          <div className="flex flex-col gap-1 items-start">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#f5f7fa] border border-[#111827]/[0.08] text-[#111827]">
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  p.approvalStatus === "rejected"
                                    ? "bg-red-600"
                                    : p.approvalStatus === "pending"
                                    ? "bg-amber-500"
                                    : p.isAvailable
                                    ? "bg-[#047857]"
                                    : "bg-red-600"
                                }`}
                              />
                              {p.approvalStatus === "pending"
                                ? "Pending Admin Approval"
                                : p.approvalStatus === "rejected"
                                ? "Rejected"
                                : p.isAvailable
                                ? "Approved • In Stock"
                                : "Approved • Out of Stock"}
                            </span>
                            {p.approvalStatus === "rejected" && p.rejectionReason && (
                              <span className="text-[10px] text-red-600 max-w-[180px] truncate" title={p.rejectionReason}>
                                {p.rejectionReason}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => openEditProductModal(p)}
                              className="p-1.5 text-[#4b5565] hover:text-[#047857] rounded-[8px] hover:bg-[#eceff4] transition-colors"
                              title="Edit Product"
                            >
                              <Pencil className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p._id)}
                              className="p-1.5 text-[#4b5565] hover:text-red-700 rounded-[8px] hover:bg-red-50 transition-colors"
                              title="Remove Product"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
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

      {/* ================= MODAL: FULFILL REQUISITION ================= */}
      {fulfillingRequisition && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] shadow-xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#111827]/[0.08]">
              <div>
                <h3 className="font-medium text-base text-[#111827]">
                  Fulfill requisition <span className="font-mono text-[#047857]">#{fulfillingRequisition.requisitionId}</span>
                </h3>
                <p className="text-xs text-[#6b7487] mt-0.5">
                  Requesting Store: <strong className="font-medium text-[#111827]">{fulfillingRequisition.requestingStore?.storeName}</strong>
                </p>
              </div>
              <button
                onClick={() => setFulfillingRequisition(null)}
                className="p-1.5 text-[#6b7487] hover:text-[#111827] hover:bg-[#eceff4] rounded-[8px] transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleFulfillmentSubmit} className="space-y-4">
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#4b5565]">
                  Select medicines and specify supply quantity & unit price:
                </p>

                {fulfillmentForm.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-[12px] border transition-colors ${
                      item.isConfirmed ? "border-[#047857]/40 bg-[#047857]/[0.03]" : "border-[#111827]/[0.08] bg-[#f5f7fa] opacity-60"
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
                          className="w-4 h-4 accent-[#047857] rounded"
                        />
                        <span className="font-medium text-xs text-[#111827]">{item.medicineName}</span>
                      </label>
                      <span className="text-[11px] font-mono text-[#6b7487] tabular-nums">
                        Requested: {item.quantityRequired} {item.unit}
                      </span>
                    </div>

                    {item.isConfirmed && (
                      <div className="grid grid-cols-2 gap-3 mt-2.5 pt-2.5 border-t border-[#111827]/[0.08]">
                        <div>
                          <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Quantity to Supply</label>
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
                            className="w-full px-3 py-1.5 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none text-xs font-mono bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Unit Price (৳)</label>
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
                            className="w-full px-3 py-1.5 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none text-xs font-mono bg-white"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4b5565] mb-1.5">Invoice Notes / Remarks (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Dispatched via courier or rider express"
                  value={fulfillmentNotes}
                  onChange={(e) => setFulfillmentNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-[10px] border border-[#111827]/[0.14] focus:border-[#047857] text-xs outline-none bg-white"
                />
              </div>

              <div className="pt-3.5 border-t border-[#111827]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#111827]">
                  Total Supply Value:{" "}
                  <span className="font-mono font-semibold text-[#047857] tabular-nums">
                    ৳
                    {fulfillmentForm
                      .filter((it) => it.isConfirmed)
                      .reduce((sum, it) => sum + (Number(it.quantitySupplied) || 0) * (Number(it.unitPrice) || 0), 0)
                      .toFixed(2)}
                  </span>
                </span>

                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setFulfillingRequisition(null)}
                    className="px-4 py-2 border border-[#111827]/[0.14] text-[#4b5565] rounded-[8px] text-xs font-medium hover:bg-[#eceff4] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingFulfillment}
                    className="px-4 py-2 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-60"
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
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-2 sm:p-4">
          <div
            id="b2b-a4-invoice"
            className="bg-white rounded-[16px] shadow-xl max-w-4xl w-full p-6 sm:p-10 space-y-8 max-h-[95vh] overflow-y-auto border border-[#111827]/[0.08] flex flex-col justify-between"
          >
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between border-b-2 border-[#047857] pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111827]">
                      Medi<span className="text-[#047857]">Synthia</span>
                    </span>
                    <span className="text-xs font-medium bg-[#eceff4] text-[#047857] border border-[#111827]/[0.08] px-2.5 py-1 rounded-[6px]">
                      B2B Pharmacy Invoice
                    </span>
                  </div>
                  <p className="font-mono font-medium text-lg sm:text-xl text-[#111827] mt-2 tabular-nums">
                    Invoice #{String(selectedChallan.challan?.challanNumber || "").replace(/^CHAL-/i, "INV-")}
                  </p>
                  <p className="text-xs sm:text-sm text-[#6b7487] mt-0.5">
                    Issued on: <span className="font-mono">{selectedChallan.challan?.createdAt ? new Date(selectedChallan.challan.createdAt).toLocaleDateString() : "—"}</span>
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
                    className="px-3.5 py-2 border border-[#111827]/[0.14] hover:bg-[#eceff4] text-[#111827] rounded-[8px] text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors"
                    title="Print A4 Invoice"
                  >
                    <Printer className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                    Print A4
                  </button>
                  <button
                    onClick={() => setSelectedChallan(null)}
                    className="p-2 text-[#6b7487] hover:text-[#111827] hover:bg-[#eceff4] rounded-[8px] transition-colors"
                    title="Close"
                  >
                    <X className="w-5 h-5" strokeWidth={1.5} />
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm bg-[#f5f7fa] p-5 sm:p-6 rounded-[12px] border border-[#111827]/[0.08]">
                    <div>
                      <span className="text-xs font-medium text-[#047857] block mb-1">
                        Supplied By (Issuing Store)
                      </span>
                      <p className="font-medium text-[#111827] text-base">
                        {supplying?.storeName || selectedChallan.challan?.supplyingStoreName || "Pharmacy Partner"}
                      </p>
                      <p className="text-[#4b5565] text-xs mt-1.5">Owner: {supplying?.ownerName || "Platform Administrator"}</p>
                      <p className="text-[#4b5565] text-xs mt-0.5 font-mono">Phone: {supplying?.phone || "N/A"}</p>
                      {supplying?.tradeLicenseNo && (
                        <p className="text-[#4b5565] text-xs mt-0.5 font-mono">Trade Lic: {supplying.tradeLicenseNo}</p>
                      )}
                      {supplying?.drugLicenseNo && (
                        <p className="text-[#4b5565] text-xs mt-0.5 font-mono">Drug Lic: {supplying.drugLicenseNo}</p>
                      )}
                      {formatAddr(supplying?.storeAddress) && (
                        <p className="text-[#6b7487] text-xs mt-2 flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#6b7487] shrink-0 mt-0.5" strokeWidth={1.5} />
                          <span>{formatAddr(supplying.storeAddress)}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <span className="text-xs font-medium text-[#047857] block mb-1">
                        Supplied To (Receiving Store)
                      </span>
                      <p className="font-medium text-[#111827] text-base">
                        {requesting?.storeName || "Receiving Pharmacy"}
                      </p>
                      <p className="text-[#4b5565] text-xs mt-1.5">Owner: {requesting?.ownerName || "N/A"}</p>
                      <p className="text-[#4b5565] text-xs mt-0.5 font-mono">Phone: {requesting?.phone || "N/A"}</p>
                      {requesting?.tradeLicenseNo && (
                        <p className="text-[#4b5565] text-xs mt-0.5 font-mono">Trade Lic: {requesting.tradeLicenseNo}</p>
                      )}
                      {requesting?.drugLicenseNo && (
                        <p className="text-[#4b5565] text-xs mt-0.5 font-mono">Drug Lic: {requesting.drugLicenseNo}</p>
                      )}
                      {formatAddr(requesting?.storeAddress) && (
                        <p className="text-[#6b7487] text-xs mt-2 flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#6b7487] shrink-0 mt-0.5" strokeWidth={1.5} />
                          <span>{formatAddr(requesting.storeAddress)}</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Items Table */}
              <div className="border border-[#111827]/[0.08] rounded-[12px] overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#f5f7fa] text-[#4b5565] font-medium text-xs border-b border-[#111827]/[0.08]">
                    <tr>
                      <th className="p-3.5 w-12 font-medium">#</th>
                      <th className="p-3.5 font-medium">Medicine</th>
                      <th className="p-3.5 font-medium">Qty Supplied</th>
                      <th className="p-3.5 font-medium">Unit Price</th>
                      <th className="p-3.5 text-right font-medium">Total (৳)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#111827]/[0.08] text-[#111827]">
                    {(selectedChallan.challan?.items || selectedChallan.fulfillment?.items)?.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-3.5 text-[#6b7487] font-mono tabular-nums">{idx + 1}</td>
                        <td className="p-3.5 font-medium">{it.medicineName}</td>
                        <td className="p-3.5 font-mono tabular-nums">{it.quantitySupplied}</td>
                        <td className="p-3.5 font-mono tabular-nums">৳{it.unitPrice}</td>
                        <td className="p-3.5 font-mono font-medium text-right tabular-nums">৳{it.totalPrice}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[#111827]/[0.14] font-medium text-base bg-[#f5f7fa]">
                      <td colSpan={4} className="p-3.5 text-right text-[#111827]">Grand Total:</td>
                      <td className="p-3.5 text-right font-mono font-semibold text-[#047857] text-lg tabular-nums">
                        ৳{(selectedChallan.challan?.totalAmount ?? selectedChallan.fulfillment?.totalAmount ?? 0).toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Status & A4 Signature Footer */}
            <div className="space-y-8 pt-6 border-t border-[#111827]/[0.08]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-[#6b7487] text-xs font-medium">Delivery Status:</span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111827] bg-[#f5f7fa] px-3 py-1 rounded-full border border-[#111827]/[0.08] capitalize">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#047857]" />
                    {(selectedChallan.challan?.deliveryStatus || selectedChallan.fulfillment?.deliveryStatus)?.replace(/_/g, " ") || "Delivered"}
                  </span>
                </div>

                {["dispatched", "ready_for_pickup"].includes(
                  selectedChallan.challan?.deliveryStatus || selectedChallan.fulfillment?.deliveryStatus
                ) && (
                  <button
                    onClick={() => handleUpdateChallanStatus(selectedChallan.challan?.challanNumber || selectedChallan.fulfillment?.challanNumber, "received")}
                    className="print:hidden px-4 py-2 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-xs font-medium transition-colors"
                  >
                    Confirm Goods Received
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-8 pt-8 text-xs text-[#6b7487]">
                <div className="border-t border-[#111827]/[0.2] pt-2 text-center">
                  Authorized Signature (Issuing Store)
                </div>
                <div className="border-t border-[#111827]/[0.2] pt-2 text-center">
                  Receiver Signature &amp; Stamp (Receiving Store)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD PRODUCT ================= */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-[16px] border border-[#111827]/[0.08] shadow-xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#111827]/[0.08]">
              <h3 className="font-medium text-base text-[#111827] flex items-center gap-2">
                <Package className="w-5 h-5 text-[#047857]" strokeWidth={1.5} />
                {editingProduct ? "Edit store medicine" : "Add medicine to store catalog"}
              </h3>
              <button
                onClick={() => {
                  setShowAddProductModal(false);
                  setEditingProduct(null);
                }}
                className="p-1.5 text-[#6b7487] hover:text-[#111827] hover:bg-[#eceff4] rounded-[8px] transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#4b5565] mb-1.5">Product Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setNewProduct((prev) => ({
                        ...prev,
                        isMedicine: true,
                        sellingUnit: !prev.sellingUnit || prev.sellingUnit === "Piece" ? "Strip" : prev.sellingUnit,
                      }))
                    }
                    className={`px-3 py-2 rounded-[8px] border text-left text-xs transition-colors ${
                      newProduct.isMedicine
                        ? "border-[#047857] bg-[#047857]/[0.08] text-[#047857] font-semibold"
                        : "border-[#111827]/[0.14] bg-white text-[#4b5565]"
                    }`}
                  >
                    Medicine
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setNewProduct((prev) => ({
                        ...prev,
                        isMedicine: false,
                        sellingUnit: !prev.sellingUnit || prev.sellingUnit === "Strip" ? "Piece" : prev.sellingUnit,
                      }))
                    }
                    className={`px-3 py-2 rounded-[8px] border text-left text-xs transition-colors ${
                      !newProduct.isMedicine
                        ? "border-[#047857] bg-[#047857]/[0.08] text-[#047857] font-semibold"
                        : "border-[#111827]/[0.14] bg-white text-[#4b5565]"
                    }`}
                  >
                    Medical Equipment / General
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#4b5565] mb-1">Product / Brand Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Napa Extra Tablet"
                  value={newProduct.productName}
                  onChange={(e) => setNewProduct({ ...newProduct, productName: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#4b5565] mb-1">Generic Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Paracetamol + Caffeine"
                    value={newProduct.productGeneric}
                    onChange={(e) => setNewProduct({ ...newProduct, productGeneric: e.target.value })}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#4b5565] mb-1">Category</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-medium text-[#4b5565] mb-1">Price (৳) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    placeholder="Regular price"
                    value={newProduct.productPrice}
                    onChange={(e) => setNewProduct({ ...newProduct, productPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#4b5565] mb-1">Selling Unit</label>
                  <input
                    type="text"
                    list="retailer-selling-unit-options"
                    placeholder="Piece, Strip, Box..."
                    value={newProduct.sellingUnit || ""}
                    onChange={(e) => setNewProduct({ ...newProduct, sellingUnit: e.target.value })}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                  />
                  <datalist id="retailer-selling-unit-options">
                    {["Piece", "Strip", "Box", "Pack", "Bottle", "Tube", "Sachet", "Set", "Pair", "Roll"].map((u) => (
                      <option key={u} value={u} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block font-medium text-[#4b5565] mb-1">Discount %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="0"
                    value={newProduct.discountPercentage}
                    onChange={(e) => setNewProduct({ ...newProduct, discountPercentage: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#4b5565] mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    value={newProduct.totalQuantity}
                    onChange={(e) => setNewProduct({ ...newProduct, totalQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#4b5565] mb-1">Strength (e.g. 500mg)</label>
                  <input
                    type="text"
                    placeholder="500mg"
                    value={newProduct.strength}
                    onChange={(e) => setNewProduct({ ...newProduct, strength: e.target.value })}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#4b5565] mb-1">Dose Form</label>
                  <input
                    type="text"
                    placeholder="Tablet, Syrup, Capsule"
                    value={newProduct.dose}
                    onChange={(e) => setNewProduct({ ...newProduct, dose: e.target.value })}
                    className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#4b5565] mb-1">
                  Product Image {editingProduct ? "(optional)" : "*"}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  required={!editingProduct}
                  onChange={(e) => setProductImageFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-1.5 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none text-xs file:mr-2 file:py-1 file:px-3 file:rounded-[6px] file:border-0 file:text-xs file:bg-[#eceff4] file:text-[#111827] file:font-medium"
                />
              </div>

              {editingProduct && (
                <div className="flex items-center gap-2">
                  <input
                    id="editProductAvailable"
                    type="checkbox"
                    checked={newProduct.isAvailable !== false}
                    onChange={(e) => setNewProduct({ ...newProduct, isAvailable: e.target.checked })}
                    className="rounded accent-[#047857]"
                  />
                  <label htmlFor="editProductAvailable" className="font-medium text-[#111827]">
                    Available (In Stock)
                  </label>
                </div>
              )}

              <div>
                <label className="block font-medium text-[#4b5565] mb-1">Short Description & Instructions</label>
                <textarea
                  rows={2}
                  placeholder="Usage instructions, precautions..."
                  value={newProduct.productDescription}
                  onChange={(e) => setNewProduct({ ...newProduct, productDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                />
              </div>

              <details className="rounded-[10px] border border-[#111827]/[0.1] bg-[#f5f7fa] p-3">
                <summary className="cursor-pointer font-medium text-[#111827] select-none">
                  Detailed Pricing &amp; Clinical Medicine Info (Optional)
                </summary>
                <div className="mt-3 space-y-2.5">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Unit Price (৳)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="2.50"
                        value={newProduct.unitPrice || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, unitPrice: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Strip Price (৳)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="30.00"
                        value={newProduct.stripPrice || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, stripPrice: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Pack / Box Info</label>
                      <input
                        type="text"
                        placeholder="11 x 12: ৳ 330"
                        value={newProduct.packPriceInfo || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, packPriceInfo: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Indications</label>
                      <textarea
                        rows={2}
                        placeholder="Headache, Migraine, Fever..."
                        value={newProduct.indications || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, indications: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Pharmacology</label>
                      <textarea
                        rows={2}
                        placeholder="How the medicine works..."
                        value={newProduct.pharmacology || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, pharmacology: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Dosage &amp; Administration</label>
                      <textarea
                        rows={2}
                        placeholder="Adult & child dose..."
                        value={newProduct.dosageAdministration || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, dosageAdministration: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Drug Interactions</label>
                      <textarea
                        rows={2}
                        placeholder="Interactions with other drugs..."
                        value={newProduct.drugInteractions || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, drugInteractions: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Contraindications</label>
                      <textarea
                        rows={2}
                        placeholder="Who should not take this..."
                        value={newProduct.contraindications || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, contraindications: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Side Effects</label>
                      <textarea
                        rows={2}
                        placeholder="Possible side effects..."
                        value={newProduct.sideEffect || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, sideEffect: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Precautions &amp; Warnings</label>
                      <textarea
                        rows={2}
                        placeholder="Warnings & precautions..."
                        value={newProduct.precautionsWarnings || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, precautionsWarnings: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#4b5565] mb-1">Pregnancy &amp; Lactation / Storage</label>
                      <textarea
                        rows={2}
                        placeholder="Pregnancy safety or storage conditions..."
                        value={newProduct.pregnancyLactation || ""}
                        onChange={(e) => setNewProduct({ ...newProduct, pregnancyLactation: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] bg-white outline-none"
                      />
                    </div>
                  </div>
                </div>
              </details>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddProductModal(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 border border-[#111827]/[0.14] text-[#4b5565] rounded-[8px] font-medium hover:bg-[#eceff4] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="px-4 py-2 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] font-medium transition-colors disabled:opacity-60"
                >
                  {submittingProduct ? "Saving..." : editingProduct ? "Save Changes" : "Add to Catalog"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT REQUISITION ================= */}
      {editingRequisition && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-[16px] shadow-xl max-w-2xl w-full p-6 sm:p-7 space-y-4 max-h-[90vh] overflow-y-auto border border-[#111827]/[0.08]">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#111827]/[0.08]">
              <div>
                <h3 className="font-medium text-base text-[#111827] flex items-center gap-2">
                  <Pencil className="w-4 h-4 text-[#047857]" strokeWidth={1.5} />
                  <span>Edit requisition</span>
                  <span className="font-mono text-sm text-[#047857]">({editingRequisition.requisitionId})</span>
                </h3>
                <p className="text-xs text-[#6b7487] mt-0.5">
                  Update quantities, medicines, or instructions for this requisition
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRequisition(null)}
                className="p-1.5 text-[#6b7487] hover:text-[#111827] hover:bg-[#eceff4] rounded-[8px] transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleEditRequisitionSubmit} className="space-y-4 text-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-medium text-[#111827]">Requested Medicines</label>
                  <button
                    type="button"
                    onClick={handleAddEditReqItem}
                    className="px-2.5 py-1 bg-[#eceff4] text-[#047857] hover:bg-[#047857]/10 rounded-[8px] font-medium flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Add Another Medicine
                  </button>
                </div>

                {editReqItems.map((item, idx) => (
                  <div key={idx} className="p-3.5 bg-[#f5f7fa] rounded-[12px] border border-[#111827]/[0.08] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#111827] text-[11px]">
                        Medicine #{idx + 1}
                        {item.quantitySupplied > 0 && (
                          <span className="ml-2 text-[#047857] font-mono text-[10px] bg-white border border-[#111827]/[0.08] px-2 py-0.5 rounded-full">
                            {item.quantitySupplied} already supplied
                          </span>
                        )}
                      </span>
                      {editReqItems.length > 1 && item.quantitySupplied === 0 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveEditReqItem(idx)}
                          className="text-red-700 hover:text-red-800 p-1"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-medium text-[#4b5565] mb-0.5">Medicine Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Napa Extra 500mg"
                          value={item.medicineName}
                          onChange={(e) => handleEditReqItemChange(idx, "medicineName", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-[#4b5565] mb-0.5">Generic Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Paracetamol"
                          value={item.genericName}
                          onChange={(e) => handleEditReqItemChange(idx, "genericName", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-medium text-[#4b5565] mb-0.5">Strength</label>
                        <input
                          type="text"
                          placeholder="e.g. 500mg"
                          value={item.strength}
                          onChange={(e) => handleEditReqItemChange(idx, "strength", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-[#4b5565] mb-0.5">
                          Quantity Required *
                          {item.quantitySupplied > 0 && ` (Min: ${item.quantitySupplied})`}
                        </label>
                        <input
                          type="number"
                          required
                          min={item.quantitySupplied > 0 ? item.quantitySupplied : 1}
                          value={item.quantityRequired}
                          onChange={(e) => handleEditReqItemChange(idx, "quantityRequired", Number(e.target.value))}
                          className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-[#4b5565] mb-0.5">Packaging Unit</label>
                        <select
                          value={item.unit}
                          onChange={(e) => handleEditReqItemChange(idx, "unit", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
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
                        <label className="block text-[10px] font-medium text-[#4b5565] mb-0.5">Urgency</label>
                        <select
                          value={item.urgency}
                          onChange={(e) => handleEditReqItemChange(idx, "urgency", e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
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
                <label className="block font-medium text-[#4b5565] mb-1">Special Notes / Delivery Instructions</label>
                <textarea
                  rows={2}
                  placeholder="Additional notes for supplying pharmacies..."
                  value={editReqNotes}
                  onChange={(e) => setEditReqNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-[8px] border border-[#111827]/[0.14] focus:border-[#047857] outline-none bg-white"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#111827]/[0.08]">
                <button
                  type="button"
                  onClick={() => setEditingRequisition(null)}
                  className="px-4 py-2 border border-[#111827]/[0.14] text-[#4b5565] rounded-[8px] font-medium hover:bg-[#eceff4] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingEditReq}
                  className="px-4 py-2 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] font-medium transition-colors flex items-center gap-1.5 disabled:opacity-60"
                >
                  {submittingEditReq ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
