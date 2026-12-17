'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "medisynthia_lang";

const translations = {
  en: {
    searchPlaceholder: "Search medicines, generics, or brands",
    searchShortPlaceholder: "Search medicines",
    searchBtn: "Search",
    goBtn: "Go",
    uploadPrescription: "Upload prescription",
    dashboard: "Dashboard",
    retailerDashboard: "Retailer dashboard",
    cart: "Cart",
    login: "Login",
    loginRegister: "Login / Register",
    logout: "Logout",
    myProfile: "My profile",
    categories: "Categories",
    footerTagline:
      "Your trusted online pharmacy delivering authentic medicines and healthcare essentials right to your doorstep.",
    quickLinks: "Quick links",
    home: "Home",
    aboutUs: "About us",
    contact: "Contact",
    shop: "Shop",
    faqs: "FAQs",
    privacyPolicy: "Privacy policy",
    termsConditions: "Terms & conditions",
    refundPolicy: "Refund & return policy",
    aboutPharmacy: "About our pharmacy",
    aboutPharmacyDesc:
      "MediSynthia is your reliable health partner. We supply genuine medicines, wellness essentials, and baby care products with fast delivery and transparent pricing.",
    drugLicenseLabel: "Drug License No",
    allRightsReserved: "All rights reserved.",
  },
  bn: {
    searchPlaceholder: "ওষুধ, জেনেরিক বা ব্র্যান্ড খুঁজুন",
    searchShortPlaceholder: "ওষুধ খুঁজুন",
    searchBtn: "খুঁজুন",
    goBtn: "খুঁজুন",
    uploadPrescription: "প্রেসক্রিপশন আপলোড",
    dashboard: "ড্যাশবোর্ড",
    retailerDashboard: "রিটেইলার ড্যাশবোর্ড",
    cart: "কার্ট",
    login: "লগইন",
    loginRegister: "লগইন / রেজিস্টার",
    logout: "লগআউট",
    myProfile: "আমার প্রোফাইল",
    categories: "ক্যাটাগরি",
    footerTagline:
      "আপনার বিশ্বস্ত অনলাইন ফার্মেসি — আসল ওষুধ ও স্বাস্থ্যসেবা পণ্য সরাসরি আপনার দোরগোড়ায় পৌঁছে দিচ্ছে।",
    quickLinks: "দ্রুত লিংক",
    home: "হোম",
    aboutUs: "আমাদের সম্পর্কে",
    contact: "যোগাযোগ",
    shop: "শপ",
    faqs: "সাধারণ প্রশ্ন",
    privacyPolicy: "গোপনীয়তা নীতি",
    termsConditions: "শর্তাবলী",
    refundPolicy: "রিফান্ড ও রিটার্ন নীতি",
    aboutPharmacy: "আমাদের ফার্মেসি সম্পর্কে",
    aboutPharmacyDesc:
      "মেডিসিনথিয়া আপনার নির্ভরযোগ্য স্বাস্থ্যসঙ্গী। আমরা দ্রুত ডেলিভারি ও স্বচ্ছ মূল্যে আসল ওষুধ, ওয়েলনেস পণ্য ও বেবি কেয়ার সরবরাহ করি।",
    drugLicenseLabel: "ড্রাগ লাইসেন্স নং",
    allRightsReserved: "সর্বস্বত্ব সংরক্ষিত।",
  },
};

const LanguageContext = createContext({
  lang: "en",
  setLang: () => {},
  toggleLanguage: () => {},
  t: (key) => translations.en[key] || key,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "bn") {
      const timer = setTimeout(() => {
        setLangState(saved);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, []);

  const setLang = useCallback((nextLang) => {
    const valid = nextLang === "bn" ? "bn" : "en";
    setLangState(valid);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, valid);
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLangState((prev) => {
      const next = prev === "en" ? "bn" : "en";
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, next);
      }
      return next;
    });
  }, []);

  const t = useCallback(
    (key) => {
      return translations[lang]?.[key] ?? translations.en[key] ?? key;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export default LanguageContext;
