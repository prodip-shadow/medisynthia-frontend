import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-[16px] border border-[#111827]/[0.08] shadow-sm p-8 text-center">
        <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.08em] text-[#047857] mb-2">
          404 — Page Not Found
        </p>
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[#111827] mb-2">
          We couldn&apos;t find that page
        </h1>
        <p className="text-[14px] text-[#4b5565] mb-6 leading-relaxed">
          The medicine, category, or page you&apos;re looking for may have moved or is no longer available.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="h-10 px-5 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[13.5px] font-medium inline-flex items-center justify-center transition-colors"
          >
            Back to Home
          </Link>
          <Link
            href="/products"
            className="h-10 px-5 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.08] rounded-[8px] text-[13.5px] font-medium inline-flex items-center justify-center transition-colors"
          >
            Browse Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
