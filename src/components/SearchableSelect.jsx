"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Search, X, Check } from "lucide-react";

export default function SearchableSelect({
  options = [],
  value = "",
  onChange,
  placeholder = "Select option...",
  searchPlaceholder = "Search...",
  allLabel = "All",
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setQuery(""), 0);
    return () => clearTimeout(timer);
  }, [open]);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === "string"
          ? { value: opt, label: opt }
          : { value: String(opt.value ?? ""), label: String(opt.label ?? opt.value ?? "") }
      ),
    [options]
  );

  const selectedOption = normalizedOptions.find(
    (opt) => opt.value.toLowerCase() === String(value || "").toLowerCase()
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter((opt) =>
      opt.label.toLowerCase().includes(q)
    );
  }, [normalizedOptions, query]);

  const handleSelect = (val) => {
    onChange?.(val);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full h-10 px-3 bg-white border border-[#111827]/[0.14] hover:border-[#111827]/[0.28] rounded-[8px] text-[13px] text-[#111827] flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857] cursor-pointer transition-colors"
      >
        <span className={`truncate ${selectedOption ? "text-[#111827]" : "text-[#6b7487]"}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation();
                handleSelect("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  handleSelect("");
                }
              }}
              className="p-0.5 rounded hover:bg-[#eceff4] text-[#6b7487] hover:text-[#111827]"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.75} />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-[#6b7487] transition-transform duration-150 ${
              open ? "rotate-180" : ""
            }`}
            strokeWidth={1.5}
          />
        </div>
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-40 bg-white border border-[#111827]/[0.12] rounded-[10px] shadow-[0_8px_24px_rgba(17,24,39,0.1)] overflow-hidden">
          <div className="p-2 border-b border-[#111827]/[0.08] bg-[#f5f7fa]">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#6b7487] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full h-8 pl-8 pr-2.5 text-[12.5px] bg-white border border-[#111827]/[0.12] rounded-[6px] text-[#111827] placeholder:text-[#9ca3af] focus:outline-none focus:border-[#047857]"
              />
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto py-1">
            {allLabel && (
              <button
                type="button"
                onClick={() => handleSelect("")}
                className={`w-full px-3 py-2 text-left text-[13px] flex items-center justify-between gap-2 hover:bg-[#f5f7fa] cursor-pointer ${
                  !value ? "font-medium text-[#047857] bg-[#ecfdf5]/60" : "text-[#4b5565]"
                }`}
              >
                <span>{allLabel}</span>
                {!value && <Check className="w-3.5 h-3.5 text-[#047857]" />}
              </button>
            )}

            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-[12px] text-[#6b7487]">
                No matches found
              </div>
            ) : (
              filtered.map((opt) => {
                const isSelected =
                  opt.value.toLowerCase() === String(value || "").toLowerCase();
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full px-3 py-2 text-left text-[13px] flex items-center justify-between gap-2 hover:bg-[#f5f7fa] cursor-pointer ${
                      isSelected
                        ? "font-medium text-[#047857] bg-[#ecfdf5]/70"
                        : "text-[#111827]"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
