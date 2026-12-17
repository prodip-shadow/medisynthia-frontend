'use client';

import { useEffect } from "react";
import Link from "next/link";

export default function Error({ error, reset }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("Application error boundary caught:", error);
    }
  }, [error]);

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[16px] border border-[#111827]/[0.08] shadow-sm p-8 text-center">
        <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#dc2626] mb-2">
          Something went wrong
        </p>
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111827] mb-2">
          Unable to load this page
        </h1>
        <p className="text-[14px] text-[#4b5565] mb-6 leading-relaxed">
          An unexpected error occurred while loading MediSynthia. You can retry or return to the homepage.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="h-10 px-5 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[13.5px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="h-10 px-5 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.08] rounded-[8px] text-[13.5px] font-medium inline-flex items-center justify-center transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
