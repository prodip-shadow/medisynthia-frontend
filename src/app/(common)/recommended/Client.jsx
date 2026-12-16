"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, History, ArrowRight } from "lucide-react";
import axiosClient from "@/api/axiosClient";
import ProductCard from "@/components/ProductCard";
import { buildInterestQueryParams, syncInterestsWithBackend } from "@/utils/interestTracker";

export default function RecentPicksClient() {
  const [products, setProducts] = useState([]);
  const [hasInterests, setHasInterests] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        await syncInterestsWithBackend();
        const interestQs = buildInterestQueryParams();
        const query = `limit=18${interestQs ? `&${interestQs}` : ""}`;
        const res = await axiosClient.get(`/recommendation/products?${query}`);
        if (active && res.data?.success) {
          setHasInterests(Boolean(res.data.isPersonalized));
          setProducts((res.data.products || []).slice(0, 18));
        }
      } catch {
        // silent
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] pb-16">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20 pt-4 sm:pt-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[13px] leading-5 text-[#6b7487] mb-4"
        >
          <Link href="/" className="hover:text-[#111827] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span className="text-[#111827] font-medium">Based on Your Recent Searches</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="space-y-1">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h1 className="text-[24px] sm:text-[30px] leading-tight tracking-[-0.02em] font-medium text-[#111827]">
                Based on Your Recent Searches
              </h1>
              {!loading && hasInterests && products.length > 0 && (
                <span className="font-mono text-[13px] text-[#6b7487] tabular-nums">
                  {products.length} {products.length === 1 ? "item" : "items"} (max 18)
                </span>
              )}
            </div>
            <p className="text-[14px] text-[#4b5565]">
              Medicines and related healthcare essentials matched to your latest searches and activity
            </p>
          </div>

          <Link
            href="/products"
            className="text-[13px] sm:text-[14px] font-medium text-[#047857] hover:text-[#065f46] inline-flex items-center gap-1 shrink-0"
          >
            Browse all products
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#111827]/[0.08] rounded-[14px] overflow-hidden"
              >
                <div className="w-full aspect-[4/3] bg-[#eceff4]" />
                <div className="p-4 space-y-2">
                  <div className="h-4 w-4/5 rounded bg-[#eceff4]" />
                  <div className="h-3.5 w-3/5 rounded bg-[#f5f7fa]" />
                </div>
              </div>
            ))}
          </div>
        ) : !hasInterests || products.length === 0 ? (
          <div className="bg-white rounded-[16px] p-10 text-center border border-[#111827]/[0.08] max-w-md mx-auto">
            <div className="w-12 h-12 bg-[#f5f7fa] border border-[#111827]/[0.08] rounded-[12px] flex items-center justify-center mx-auto mb-4 text-[#4b5565]">
              <History className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h2 className="text-[16px] font-medium text-[#111827]">
              No recent search history yet
            </h2>
            <p className="text-[13.5px] text-[#4b5565] mt-1 mb-5">
              Search or view medicines to see up to 18 personalized picks here.
            </p>
            <Link
              href="/products"
              className="h-10 px-4 inline-flex items-center justify-center bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[13.5px] font-medium transition-colors"
            >
              Explore medicines
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={{ ...product, isRecommended: false }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
