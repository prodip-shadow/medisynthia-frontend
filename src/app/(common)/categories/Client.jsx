"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Grid, Search } from "lucide-react";
import axiosClient from "@/api/axiosClient";
import { getCategoryPath } from "@/utils/seoUrls";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

export default function AllCategoriesClient() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await axiosClient.get("/category");
        if (active && res.data?.success) {
          setCategories(res.data.categories || []);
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

  const filtered = categories.filter((c) =>
    !search.trim()
      ? true
      : (c.name || "").toLowerCase().includes(search.trim().toLowerCase())
  );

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
          <span className="text-[#111827] font-medium">All Categories</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="space-y-1">
            <h1 className="text-[24px] sm:text-[30px] leading-tight tracking-[-0.02em] font-medium text-[#111827]">
              All Categories
            </h1>
            <p className="text-[14px] text-[#4b5565]">
              Browse every medicine and healthcare category available at MediSynthia
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#6b7487] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search category..."
              className="w-full h-10 pl-9 pr-3 bg-white border border-[#111827]/[0.14] rounded-[8px] text-[13px] text-[#111827] placeholder:text-[#9ca3af] focus:outline-none focus:border-[#047857]"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-5 flex flex-col items-center gap-3"
              >
                <div className="w-24 h-24 rounded-full bg-[#eceff4]" />
                <div className="h-4 w-24 rounded bg-[#eceff4]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#111827]/[0.08] rounded-[14px] p-10 text-center max-w-md mx-auto">
            <Grid className="w-8 h-8 text-[#6b7487] mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-[15px] font-medium text-[#111827]">No categories found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filtered.map((cat) => (
              <Link
                key={cat._id}
                href={getCategoryPath(cat)}
                className="group bg-white border border-[#111827]/[0.08] hover:border-[#047857]/40 rounded-[14px] p-5 flex flex-col items-center text-center shadow-[0_1px_2px_rgba(17,24,39,0.04)] transition-colors"
              >
                <div className="w-24 h-24 rounded-full overflow-hidden bg-[#f5f7fa] border border-[#111827]/[0.08] mb-3">
                  <Image
                    src={
                      cat.imageUrl
                        ? cat.imageUrl.startsWith("http")
                          ? cat.imageUrl
                          : `${BACKEND_URL}${cat.imageUrl}`
                        : "/assets/catagory1.jpeg"
                    }
                    alt={cat.name}
                    width={96}
                    height={96}
                    quality={90}
                    className="w-full h-full object-cover rounded-full block"
                  />
                </div>
                <h2 className="text-[14px] font-medium text-[#111827] group-hover:text-[#047857] transition-colors">
                  {cat.name}
                </h2>
                {cat.description && (
                  <p className="text-[12px] text-[#6b7487] mt-1 line-clamp-2">
                    {cat.description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
