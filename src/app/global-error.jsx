'use client';

export default function GlobalError({ error, reset }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f5f7fa] text-[#111827] flex items-center justify-center p-4 antialiased">
        <div className="max-w-md w-full bg-white rounded-[16px] border border-[#111827]/[0.08] shadow-sm p-8 text-center">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em] text-[#dc2626] mb-2">
            MediSynthia
          </p>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111827] mb-2">
            Unexpected Application Error
          </h1>
          <p className="text-[14px] text-[#4b5565] mb-6 leading-relaxed">
            {error?.message || "A critical error occurred. Please try reloading the page."}
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="h-10 px-5 bg-[#047857] hover:bg-[#065f46] text-white rounded-[8px] text-[13.5px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
