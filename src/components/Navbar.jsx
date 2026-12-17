"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  Search,
  ShoppingCart,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  LogOut,
  Store,
  FileUp,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import axiosClient from "../api/axiosClient";
import { toast } from "react-hot-toast";
import UploadPrescriptionModal from "./UploadPrescriptionModal";
import NotificationPanel from "./NotificationPanel";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { trackSearch } from "@/utils/interestTracker";
import { getCategoryPath, getProductPath } from "@/utils/seoUrls";

export default function Navbar() {
  const router = useRouter();
  const { cart } = useCart();
  const { isAuthenticated, logout, user, isRetailer } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const hasRetailerAccess =
    isRetailer ||
    user?.role === "retailer" ||
    user?.sellerType === "retailer" ||
    user?.sellerType === "store_owner";
  const [mobileMenu, setMobileMenu] = useState(false);
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);

  const [expandedCategory, setExpandedCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState({});
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [searchInput, setSearchInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [suggestedCategories, setSuggestedCategories] = useState([]);
  const [didYouMean, setDidYouMean] = useState(null);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const categoriesRef = useRef(null);
  const searchTimeoutRef = useRef(null);
  const searchAbortRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);
  const desktopSearchWrapperRef = useRef(null);
  const mobileSearchWrapperRef = useRef(null);

  const defaultAvatar = "/user.svg";
  const rawPhoto = user?.photoURL || user?.avatar || user?.picture;
  const profileAvatar =
    (rawPhoto?.startsWith("http")
      ? rawPhoto
      : rawPhoto
      ? `${axiosClient.defaults.baseURL || "http://localhost:8080"}${rawPhoto}`
      : null) || defaultAvatar;

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    router.push("/login");
  };

  const scrollCategories = (direction) => {
    if (categoriesRef.current) {
      const scrollAmount = 220;
      categoriesRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const fetchCategories = async () => {
    setLoadingCats(true);
    try {
      const res = await axiosClient.get("/category");
      if (res?.data?.success) {
        setCategories(res.data.categories || []);
      } else {
        toast.error(res?.data?.message || "Failed to load categories");
        setCategories([]);
      }
    } catch {
      toast.error("Error fetching categories");
    } finally {
      setLoadingCats(false);
    }
  };

  const fetchSubcategories = async (categoryId) => {
    if (subcategories[categoryId]) return;

    setLoadingSubs(true);
    try {
      const res = await axiosClient.get(
        `/subcategory/by-category/${categoryId}`
      );
      if (res.data.success) {
        const subs = res.data.subCategories || res.data.subcategories || [];
        setSubcategories((prev) => ({
          ...prev,
          [categoryId]: subs,
        }));
      }
    } catch {
      // Silent catch
    } finally {
      setLoadingSubs(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCategories();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const setNavbarHeight = () => {
      const el = document.getElementById("site-navbar");
      if (el) {
        document.documentElement.style.setProperty(
          "--navbar-height",
          `${el.offsetHeight}px`
        );
      }
    };
    setNavbarHeight();
    window.addEventListener("resize", setNavbarHeight);
    return () => window.removeEventListener("resize", setNavbarHeight);
  }, []);

  useEffect(() => {
    if (mobileMenu) {
      const mountTimer = setTimeout(() => setDrawerMounted(true), 0);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setDrawerVisible(true));
      });
      return () => {
        clearTimeout(mountTimer);
        cancelAnimationFrame(raf);
      };
    }

    const visTimer = setTimeout(() => setDrawerVisible(false), 0);
    const timer = setTimeout(() => setDrawerMounted(false), 280);
    return () => {
      clearTimeout(visTimer);
      clearTimeout(timer);
    };
  }, [mobileMenu]);

  useEffect(() => {
    if (!mobileMenu) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") setMobileMenu(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [mobileMenu]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const isDesktop = window.innerWidth >= 768;
        const target = isDesktop ? desktopSearchRef.current : mobileSearchRef.current;
        if (target) {
          target.focus();
          target.select();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close suggestions dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      const inDesktop = desktopSearchWrapperRef.current?.contains(e.target);
      const inMobile = mobileSearchWrapperRef.current?.contains(e.target);
      if (!inDesktop && !inMobile) {
        setShowSuggestions(false);
        setActiveSuggestionIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const executeSearchNavigation = (query) => {
    const q = (query || "").trim();
    if (!q) return;
    setShowSuggestions(false);
    setActiveSuggestionIndex(-1);
    trackSearch(q);
    router.push(`/products?search=${encodeURIComponent(q)}`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = e.target.elements.search?.value?.trim() || searchInput.trim();
    executeSearchNavigation(q);
  };

  const fetchSuggestions = async (query) => {
    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
    }
    const controller = new AbortController();
    searchAbortRef.current = controller;

    setLoadingSuggestions(true);
    try {
      const res = await axiosClient.get(
        `/product/suggestions?q=${encodeURIComponent(query)}&limit=8`,
        { signal: controller.signal }
      );
      if (res.data?.success) {
        setSuggestions(res.data.suggestions || []);
        setSuggestedCategories(res.data.categories || []);
        setDidYouMean(res.data.didYouMean || null);
      } else {
        setSuggestions([]);
        setSuggestedCategories([]);
        setDidYouMean(null);
      }
    } catch (err) {
      if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
        setSuggestions([]);
        setSuggestedCategories([]);
        setDidYouMean(null);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingSuggestions(false);
      }
    }
  };

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setActiveSuggestionIndex(-1);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    const trimmed = value.trim();
    if (!trimmed) {
      if (searchAbortRef.current) {
        searchAbortRef.current.abort();
      }
      setSuggestions([]);
      setSuggestedCategories([]);
      setDidYouMean(null);
      setShowSuggestions(false);
      setLoadingSuggestions(false);
      return;
    }

    setShowSuggestions(true);
    searchTimeoutRef.current = setTimeout(() => {
      fetchSuggestions(trimmed);
    }, 250);
  };

  const matchingCategories = searchInput.trim()
    ? (suggestedCategories.length > 0
        ? suggestedCategories
        : categories.filter((cat) =>
            cat.name?.toLowerCase().includes(searchInput.trim().toLowerCase())
          )
      ).slice(0, 3)
    : [];

  const handleSelectProductSuggestion = (product) => {
    const selectedText = product?.productName || searchInput.trim();
    setSearchInput(selectedText);
    setShowSuggestions(false);
    setActiveSuggestionIndex(-1);
    if (selectedText) trackSearch(selectedText);
    if (product?.slug || product?._id) {
      router.push(getProductPath(product));
    } else {
      executeSearchNavigation(selectedText);
    }
  };

  const handleSelectCategorySuggestion = (cat) => {
    setSearchInput(cat.name || "");
    setShowSuggestions(false);
    setActiveSuggestionIndex(-1);
    router.push(getCategoryPath(cat));
  };

  const handleSearchKeyDown = (e) => {
    if (!showSuggestions) return;
    const totalItems = matchingCategories.length + suggestions.length;
    if (e.key === "Escape") {
      setShowSuggestions(false);
      setActiveSuggestionIndex(-1);
    } else if (e.key === "ArrowDown") {
      if (totalItems === 0) return;
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev + 1) % totalItems);
    } else if (e.key === "ArrowUp") {
      if (totalItems === 0) return;
      e.preventDefault();
      setActiveSuggestionIndex((prev) => (prev - 1 + totalItems) % totalItems);
    } else if (e.key === "Enter" && activeSuggestionIndex >= 0) {
      e.preventDefault();
      if (activeSuggestionIndex < matchingCategories.length) {
        handleSelectCategorySuggestion(matchingCategories[activeSuggestionIndex]);
      } else {
        const prod = suggestions[activeSuggestionIndex - matchingCategories.length];
        if (prod) handleSelectProductSuggestion(prod);
      }
    }
  };

  const renderHighlightedText = (text = "", query = "") => {
    const q = query.trim();
    if (!q) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <span className="font-semibold text-[#047857]">
          {text.slice(idx, idx + q.length)}
        </span>
        {text.slice(idx + q.length)}
      </>
    );
  };

  const renderSuggestionsDropdown = () => {
    if (!showSuggestions || !searchInput.trim()) return null;
    const backendBase = axiosClient.defaults.baseURL || "http://localhost:8080";

    return (
      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#111827]/[0.12] rounded-[12px] shadow-[0_12px_32px_rgba(17,24,39,0.12)] overflow-hidden z-[60]">
        {loadingSuggestions ? (
          <div className="px-4 py-4 text-[13px] text-[#6b7487] flex items-center gap-2">
            <span className="w-3.5 h-3.5 border-2 border-[#047857]/30 border-t-[#047857] rounded-full animate-spin" />
            Searching suggestions...
          </div>
        ) : matchingCategories.length === 0 && suggestions.length === 0 ? (
          <div className="px-4 py-4 text-[13px] text-[#6b7487]">
            No matching products found for &ldquo;{searchInput.trim()}&rdquo;
          </div>
        ) : (
          <div className="max-h-[380px] overflow-y-auto divide-y divide-[#111827]/[0.06]">
            {didYouMean && (
              <div className="px-3.5 py-2 bg-[#ecfdf5]/70 text-[12px] text-[#065f46] flex items-center justify-between gap-2">
                <span className="truncate">
                  Showing closest matches for{" "}
                  <span className="font-semibold">&ldquo;{didYouMean}&rdquo;</span>
                </span>
              </div>
            )}
            {matchingCategories.length > 0 && (
              <div className="py-1.5">
                <div className="px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#6b7487]">
                  Categories
                </div>
                {matchingCategories.map((cat, idx) => (
                  <button
                    key={cat._id || idx}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectCategorySuggestion(cat);
                    }}
                    className={`w-full px-3.5 py-2 text-left flex items-center justify-between text-[13px] transition-colors cursor-pointer ${
                      activeSuggestionIndex === idx
                        ? "bg-[#ecfdf5] text-[#047857]"
                        : "text-[#111827] hover:bg-[#f5f7fa]"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Search className="w-3.5 h-3.5 text-[#6b7487] shrink-0" strokeWidth={1.5} />
                      <span className="truncate">
                        {renderHighlightedText(cat.name, searchInput)}
                      </span>
                    </span>
                    <span className="text-[11px] text-[#047857] font-medium shrink-0 ml-2">
                      Category
                    </span>
                  </button>
                ))}
              </div>
            )}

            {suggestions.length > 0 && (
              <div className="py-1.5">
                <div className="px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#6b7487]">
                  Products
                </div>
                {suggestions.map((product, idx) => {
                  const itemIndex = matchingCategories.length + idx;
                  const rawImg = product.productImgUrl || "";
                  const thumbSrc = rawImg.startsWith("http")
                    ? rawImg
                    : rawImg
                    ? `${backendBase}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`
                    : null;
                  const effectivePrice =
                    product.priceInfo?.effectivePrice ?? product.productPrice;

                  return (
                    <button
                      key={product._id || idx}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectProductSuggestion(product);
                      }}
                      className={`w-full px-3.5 py-2 text-left flex items-center gap-3 transition-colors cursor-pointer ${
                        activeSuggestionIndex === itemIndex
                          ? "bg-[#ecfdf5]"
                          : "hover:bg-[#f5f7fa]"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-[6px] bg-[#f5f7fa] border border-[#111827]/[0.08] overflow-hidden shrink-0 flex items-center justify-center">
                        {thumbSrc ? (
                          <Image
                            src={thumbSrc}
                            alt={product.productName || "Product"}
                            width={36}
                            height={36}
                            quality={80}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Search className="w-3.5 h-3.5 text-[#9ca3af]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] text-[#111827] truncate">
                          {renderHighlightedText(product.productName || "", searchInput)}
                        </div>
                        {(product.productGeneric || product.categoryName || product.category?.name) && (
                          <div className="text-[11.5px] text-[#6b7487] truncate">
                            {[product.productGeneric, product.categoryName || product.category?.name]
                              .filter(Boolean)
                              .join(" • ")}
                          </div>
                        )}
                      </div>
                      <div className="text-[12.5px] font-semibold text-[#047857] shrink-0">
                        {product.isCallForPrice
                          ? "Call for price"
                          : `৳${Number(effectivePrice || 0).toFixed(0)}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeSearchNavigation(searchInput);
              }}
              className="w-full px-3.5 py-2.5 text-left text-[12.5px] font-medium text-[#047857] bg-[#f9fafb] hover:bg-[#ecfdf5] flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="truncate">
                See all results for &ldquo;{searchInput.trim()}&rdquo;
              </span>
              <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>
    );
  };

  const onUploadSuccess = () => {
    // Prescription uploaded successfully
  };

  const handleMouseEnter = (categoryId, event) => {
    fetchSubcategories(categoryId);

    const rect = event.currentTarget.getBoundingClientRect();
    setDropdownPosition({
      top: rect.bottom,
      left: rect.left,
    });
    setActiveDropdown(categoryId);
  };

  const handleMouseLeave = () => {
    setActiveDropdown(null);
  };

  return (
    <nav
      id="site-navbar"
      className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#111827]/[0.12] shadow-[0_1px_3px_rgba(17,24,39,0.05)]"
    >
      {/* Desktop Navbar */}
      <div className="hidden md:block">
        <div className="border-b border-[#111827]/[0.08]">
          <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 h-16 flex items-center justify-between gap-4 lg:gap-6">
            {/* Brand */}
            <div className="flex items-baseline gap-3 shrink-0">
              <Link
                href="/"
                className="text-[22px] leading-none font-semibold tracking-[-0.02em] text-[#047857] hover:opacity-90 transition-opacity duration-150"
              >
                MediSynthia
              </Link>
              <span className="text-[12px] text-[#4b5565] hidden xl:inline">
                Trusted pharmacy and health store
              </span>
            </div>

            {/* Unified Search Input with Ctrl+K */}
            <div ref={desktopSearchWrapperRef} className="relative flex-1 max-w-2xl">
              <form
                onSubmit={handleSearch}
                className="flex items-center h-10 bg-[#f5f7fa] border border-[#111827]/[0.14] focus-within:border-[#047857] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#047857]/15 rounded-[8px] overflow-hidden transition-[border-color,background-color] duration-150"
              >
                <Search
                  className="w-4 h-4 text-[#4b5565] ml-3 shrink-0"
                  strokeWidth={1.5}
                />
                <input
                  ref={desktopSearchRef}
                  name="search"
                  type="search"
                  autoComplete="off"
                  value={searchInput}
                  onFocus={() => {
                    if (searchInput.trim()) setShowSuggestions(true);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="w-full h-full px-2.5 text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-transparent outline-none"
                />
                <kbd className="hidden lg:inline-flex items-center gap-0.5 mr-2 px-1.5 py-0.5 font-mono text-[11px] leading-4 text-[#4b5565] bg-white border border-[#111827]/[0.14] rounded-[4px] shrink-0 select-none">
                  Ctrl K
                </kbd>
                <button
                  type="submit"
                  aria-label={t("searchBtn")}
                  className="h-full px-4 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border-l border-[#111827]/[0.12] text-[13px] font-medium transition-colors duration-150 cursor-pointer shrink-0"
                >
                  {t("searchBtn")}
                </button>
              </form>
              {renderSuggestionsDropdown()}
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label="Toggle language"
                className="inline-flex items-center h-9 px-2.5 rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] hover:bg-[#eceff4] text-[12px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap"
              >
                <span className={lang === "en" ? "text-[#047857] font-semibold" : "text-[#6b7487]"}>
                  EN
                </span>
                <span className="mx-1 text-[#9ca3af]">|</span>
                <span className={lang === "bn" ? "text-[#047857] font-semibold" : "text-[#6b7487]"}>
                  বাংলা
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) {
                    toast.error("Please sign in to upload a prescription");
                    router.push("/login");
                    return;
                  }
                  setShowUploadModal(true);
                }}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-[8px] bg-[#047857] hover:bg-[#065f46] text-white text-[13px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap"
              >
                <FileUp className="w-4 h-4" strokeWidth={1.5} />
                <span>{t("uploadPrescription")}</span>
              </button>

              {isAuthenticated && hasRetailerAccess && (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.14] text-[13px] font-medium transition-colors duration-150 whitespace-nowrap"
                  title={t("retailerDashboard")}
                >
                  <Store className="w-4 h-4 text-[#111827]" strokeWidth={1.5} />
                  <span>{t("dashboard")}</span>
                </Link>
              )}

              <Link
                href="/cart"
                className="relative h-9 px-3 inline-flex items-center gap-2 rounded-[8px] bg-[#eceff4] hover:bg-[#e2e7ef] border border-[#111827]/[0.18] text-[#111827] text-[13px] font-medium transition-colors duration-150 shrink-0"
                title={t("cart")}
                aria-label={t("cart")}
              >
                <ShoppingCart className="w-[18px] h-[18px] text-[#047857]" strokeWidth={1.75} />
                <span>{t("cart")}</span>
                <span
                  className={`font-mono text-[11px] font-medium tabular-nums min-w-[20px] h-5 px-1.5 inline-flex items-center justify-center rounded-full ${
                    cart.length > 0
                      ? "bg-[#047857] text-white"
                      : "bg-white text-[#4b5565] border border-[#111827]/[0.12]"
                  }`}
                >
                  {cart.length}
                </span>
              </Link>

              {isAuthenticated && (
                <div className="flex items-center">
                  <NotificationPanel />
                </div>
              )}

              {isAuthenticated ? (
                <div className="flex items-center gap-2 pl-0.5">
                  <Link
                    href="/profile"
                    title="My profile"
                    className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                  >
                    <Image
                      src={profileAvatar}
                      alt="Profile"
                      width={36}
                      height={36}
                      quality={85}
                      unoptimized={typeof profileAvatar === "string" && (profileAvatar.startsWith("data:") || profileAvatar.startsWith("blob:"))}
                      className="w-9 h-9 rounded-full border border-[#047857]/50 object-cover hover:opacity-90 transition-opacity duration-150"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] border border-[#111827]/[0.14] hover:border-[#dc2626]/40 text-[#111827] hover:text-[#dc2626] hover:bg-[#fef2f2] text-[13px] font-medium transition-colors duration-150 cursor-pointer"
                    title={t("logout")}
                  >
                    <LogOut className="w-4 h-4" strokeWidth={1.5} />
                    <span>{t("logout")}</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="h-9 px-4 inline-flex items-center justify-center rounded-[8px] bg-[#111827] hover:bg-[#1f2937] text-white text-[13px] font-medium transition-colors duration-150"
                >
                  {t("login")}
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Category Navigation Strip */}
        <div className="relative bg-[#f5f7fa]">
          <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 relative flex items-center">
            <button
              type="button"
              onClick={() => scrollCategories("left")}
              aria-label="Scroll categories left"
              className="w-7 h-7 shrink-0 bg-white hover:bg-[#eceff4] text-[#111827] border border-[#111827]/[0.14] rounded-[6px] inline-flex items-center justify-center transition-colors duration-150 cursor-pointer mr-2"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <div
              ref={categoriesRef}
              className="overflow-x-auto scrollbar-hide flex-1"
            >
              <div className="flex items-center gap-1.5 py-2 min-w-max">
                {loadingCats ? (
                  <span className="text-[#4b5565] text-[13px] py-1 px-2">
                    Loading categories...
                  </span>
                ) : categories.length === 0 ? (
                  <span className="text-[#4b5565] text-[13px] py-1 px-2">
                    No categories
                  </span>
                ) : (
                  categories.map((cat) => (
                    <div
                      key={cat._id}
                      className="relative shrink-0"
                      onMouseEnter={(e) => handleMouseEnter(cat._id, e)}
                      onMouseLeave={handleMouseLeave}
                    >
                      <Link
                        href={getCategoryPath(cat)}
                        className="h-8 px-3 rounded-[6px] text-[#111827] hover:text-[#047857] hover:bg-white border border-transparent hover:border-[#111827]/[0.08] inline-flex items-center gap-1 text-[13px] font-medium whitespace-nowrap transition-colors duration-150"
                      >
                        <span>{cat.name}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-opacity duration-150 ${
                            (subcategories[cat._id] &&
                              subcategories[cat._id].length > 0) ||
                            loadingSubs
                              ? "opacity-80 text-[#4b5565]"
                              : "opacity-0"
                          }`}
                          strokeWidth={1.5}
                        />
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => scrollCategories("right")}
              aria-label="Scroll categories right"
              className="w-7 h-7 shrink-0 bg-white hover:bg-[#eceff4] text-[#111827] border border-[#111827]/[0.14] rounded-[6px] inline-flex items-center justify-center transition-colors duration-150 cursor-pointer ml-2"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {activeDropdown &&
            subcategories[activeDropdown] &&
            subcategories[activeDropdown].length > 0 && (
              <div
                className="fixed bg-white border border-[#111827]/[0.08] rounded-[12px] shadow-[0_8px_24px_rgba(17,24,39,0.08)] z-50 py-1.5"
                style={{
                  top: dropdownPosition.top,
                  left: dropdownPosition.left,
                  minWidth: "210px",
                }}
                onMouseEnter={() => setActiveDropdown(activeDropdown)}
                onMouseLeave={handleMouseLeave}
              >
                {subcategories[activeDropdown].map((sub) => {
                  const cat = categories.find((c) => c._id === activeDropdown);
                  return (
                    <Link
                      key={sub._id}
                      href={getCategoryPath(cat, sub)}
                      className="block px-3.5 py-2 text-[13px] text-[#4b5565] hover:bg-[#f5f7fa] hover:text-[#047857] transition-colors duration-150"
                      onClick={() => {
                        setActiveDropdown(null);
                        setMobileMenu(false);
                      }}
                    >
                      {sub.name}
                    </Link>
                  );
                })}
              </div>
            )}
        </div>
      </div>

      {/* Mobile Navbar */}
      <div className="md:hidden">
        <div className="flex items-center justify-between px-3 h-14">
          <button
            type="button"
            onClick={() => setMobileMenu(true)}
            aria-label="Open menu"
            className="w-9 h-9 inline-flex items-center justify-center rounded-[8px] hover:bg-[#f5f7fa] text-[#111827] transition-colors duration-150"
          >
            <Menu className="w-5 h-5" strokeWidth={1.5} />
          </button>

          <Link
            href="/"
            className="text-[18px] leading-none font-semibold tracking-[-0.02em] text-[#047857]"
          >
            MediSynthia
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle language"
              className="h-8 px-2 inline-flex items-center rounded-[8px] border border-[#111827]/[0.14] bg-[#f5f7fa] text-[11px] font-medium"
            >
              <span className={lang === "en" ? "text-[#047857] font-semibold" : "text-[#6b7487]"}>
                EN
              </span>
              <span className="mx-0.5 text-[#9ca3af]">|</span>
              <span className={lang === "bn" ? "text-[#047857] font-semibold" : "text-[#6b7487]"}>
                বাংলা
              </span>
            </button>

            <Link
              href="/cart"
              aria-label={t("cart")}
              className="relative h-8 px-2 inline-flex items-center gap-1.5 rounded-[8px] bg-[#eceff4] border border-[#111827]/[0.16] text-[#111827]"
            >
              <ShoppingCart className="w-[17px] h-[17px] text-[#047857]" strokeWidth={1.75} />
              <span
                className={`font-mono text-[11px] font-medium tabular-nums min-w-[18px] h-[18px] px-1 inline-flex items-center justify-center rounded-full ${
                  cart.length > 0
                    ? "bg-[#047857] text-white"
                    : "bg-white text-[#4b5565] border border-[#111827]/[0.12]"
                }`}
              >
                {cart.length}
              </span>
            </Link>

            {isAuthenticated && <NotificationPanel />}

            {isAuthenticated ? (
              <Link href="/profile" aria-label="My profile">
                <Image
                  src={profileAvatar}
                  alt="Profile"
                  width={32}
                  height={32}
                  quality={85}
                  unoptimized={typeof profileAvatar === "string" && (profileAvatar.startsWith("data:") || profileAvatar.startsWith("blob:"))}
                  className="w-8 h-8 rounded-full border border-[#111827]/[0.15] object-cover"
                />
              </Link>
            ) : (
              <Link
                href="/login"
                className="h-8 px-3 rounded-[8px] bg-[#047857] hover:bg-[#065f46] text-white inline-flex items-center justify-center text-[13px] font-medium transition-colors duration-150"
              >
                {t("login")}
              </Link>
            )}
          </div>
        </div>

        <div ref={mobileSearchWrapperRef} className="relative px-3 pb-3">
          <form
            onSubmit={handleSearch}
            className="flex items-center h-9 bg-[#f5f7fa] border border-[#111827]/[0.14] focus-within:border-[#047857] focus-within:bg-white rounded-[8px] overflow-hidden transition-colors duration-150"
          >
            <Search
              className="w-4 h-4 text-[#4b5565] ml-3 shrink-0"
              strokeWidth={1.5}
            />
            <input
              ref={mobileSearchRef}
              name="search"
              type="search"
              autoComplete="off"
              value={searchInput}
              onFocus={() => {
                if (searchInput.trim()) setShowSuggestions(true);
              }}
              onKeyDown={handleSearchKeyDown}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={t("searchShortPlaceholder")}
              className="w-full h-full px-2.5 text-[14px] text-[#111827] placeholder:text-[#6b7487] bg-transparent outline-none"
            />
            <button
              type="submit"
              aria-label={t("searchBtn")}
              className="h-full px-3 bg-[#eceff4] text-[#111827] border-l border-[#111827]/[0.12] text-[13px] font-medium shrink-0"
            >
              {t("goBtn")}
            </button>
          </form>
          {renderSuggestionsDropdown()}
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerMounted && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className={`fixed inset-0 bg-[#111827]/40 backdrop-blur-[2px] transition-opacity duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              drawerVisible ? "opacity-100" : "opacity-0"
            }`}
            onClick={() => setMobileMenu(false)}
            aria-hidden="true"
          />
          <aside
            className={`fixed top-0 left-0 w-72 max-w-[85vw] h-full bg-white border-r border-[#111827]/[0.08] shadow-[0_8px_24px_rgba(17,24,39,0.12)] z-50 p-4 overflow-y-auto flex flex-col transition-transform duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              drawerVisible ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#111827]/[0.08]">
              <span className="text-[18px] font-semibold tracking-[-0.02em] text-[#047857]">
                MediSynthia
              </span>
              <button
                type="button"
                onClick={() => setMobileMenu(false)}
                aria-label="Close menu"
                className="w-8 h-8 inline-flex items-center justify-center rounded-[8px] hover:bg-[#f5f7fa] text-[#4b5565]"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenu(false);
                if (!isAuthenticated) {
                  toast.error("Please sign in to upload a prescription");
                  router.push("/login");
                  return;
                }
                setShowUploadModal(true);
              }}
              className="w-full h-10 px-3 mb-4 rounded-[8px] bg-[#047857] hover:bg-[#065f46] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150"
            >
              <FileUp className="w-4 h-4" strokeWidth={1.5} />
              {t("uploadPrescription")}
            </button>

            <p className="text-[12px] font-medium text-[#6b7487] px-2 mb-2">
              {t("categories")}
            </p>

            <nav className="flex-1 space-y-1">
              {loadingCats ? (
                <p className="text-[#6b7487] text-[13px] px-2">
                  Loading categories...
                </p>
              ) : categories.length === 0 ? (
                <p className="text-[#6b7487] text-[13px] px-2">
                  No categories available
                </p>
              ) : (
                categories.map((cat) => {
                  const open = expandedCategory === cat._id;
                  const catSubcategories = subcategories[cat._id] || [];
                  return (
                    <div key={cat._id}>
                      <div className="w-full flex items-center justify-between px-2 h-9 rounded-[8px] hover:bg-[#f5f7fa] transition-colors duration-150">
                        <Link
                          href={getCategoryPath(cat)}
                          onClick={() => setMobileMenu(false)}
                          className="text-[14px] text-[#111827] font-medium hover:text-[#047857] flex-1 text-left truncate"
                        >
                          {cat.name}
                        </Link>
                        {(catSubcategories.length > 0 || loadingSubs) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedCategory(open ? null : cat._id);
                              if (!open) fetchSubcategories(cat._id);
                            }}
                            className="w-7 h-7 inline-flex items-center justify-center hover:bg-[#eceff4] rounded-[6px]"
                            aria-label="Toggle subcategories"
                          >
                            <ChevronRight
                              className={`w-4 h-4 text-[#6b7487] transition-transform duration-150 ${
                                open ? "rotate-90" : ""
                              }`}
                              strokeWidth={1.5}
                            />
                          </button>
                        )}
                      </div>

                      {open && catSubcategories.length > 0 && (
                        <div className="mt-1 ml-3 pl-2 border-l border-[#111827]/[0.08] space-y-0.5">
                          {catSubcategories.map((sub) => (
                            <Link
                              key={sub._id}
                              href={getCategoryPath(cat, sub)}
                              onClick={() => setMobileMenu(false)}
                              className="block px-2 py-1.5 text-[13px] text-[#4b5565] hover:text-[#047857] rounded-[6px] hover:bg-[#f5f7fa]"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </nav>

            {isAuthenticated ? (
              <div className="mt-6 pt-4 border-t border-[#111827]/[0.08] space-y-1.5">
                {hasRetailerAccess && (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenu(false)}
                    className="flex items-center gap-2.5 px-3 h-9 text-[13px] font-medium text-[#111827] bg-[#eceff4] hover:bg-[#e2e7ef] rounded-[8px] transition-colors duration-150"
                  >
                    <Store className="w-4 h-4 text-[#4b5565]" strokeWidth={1.5} />
                    <span>{t("retailerDashboard")}</span>
                  </Link>
                )}
                <Link
                  href="/profile"
                  onClick={() => setMobileMenu(false)}
                  className="flex items-center gap-2.5 px-3 h-9 text-[13px] font-medium text-[#111827] hover:bg-[#f5f7fa] rounded-[8px] transition-colors duration-150"
                >
                  <Image
                    src={profileAvatar}
                    alt="Profile"
                    width={20}
                    height={20}
                    quality={80}
                    unoptimized={typeof profileAvatar === "string" && (profileAvatar.startsWith("data:") || profileAvatar.startsWith("blob:"))}
                    className="w-5 h-5 rounded-full border border-[#111827]/[0.15] object-cover"
                  />
                  <span>{t("myProfile")}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenu(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 h-9 text-[13px] font-medium text-[#dc2626] hover:bg-[#fef2f2] rounded-[8px] transition-colors duration-150"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.5} />
                  <span>{t("logout")}</span>
                </button>
              </div>
            ) : (
              <div className="mt-6 pt-4 border-t border-[#111827]/[0.08]">
                <Link
                  href="/login"
                  onClick={() => setMobileMenu(false)}
                  className="w-full h-10 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.08] inline-flex items-center justify-center rounded-[8px] font-medium text-[14px] transition-colors duration-150"
                >
                  {t("loginRegister")}
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}

      <UploadPrescriptionModal
        open={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSuccess={onUploadSuccess}
      />
    </nav>
  );
}
