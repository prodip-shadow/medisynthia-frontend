'use client';

import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

export default function ChatButton({ isOpen, onClick, unreadCount = 0 }) {
  const [isHovered, setIsHovered] = useState(false);

  const WHATSAPP_NUMBER = "8801714153444";
  const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=Hello there! I need assistance with my order on MediSynthia.`;

  const handleWhatsAppClick = (e) => {
    e.stopPropagation();
    if (typeof window !== "undefined") {
      window.open(WHATSAPP_URL, "_blank");
    }
  };

  return (
    <div
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Hover Quick-Switch Menu: WhatsApp + Messenger */}
      {!isOpen && (
        <div
          className={`pb-2.5 flex flex-col items-end gap-2 transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isHovered
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 translate-y-2 pointer-events-none"
          }`}
        >
          <button
            type="button"
            onClick={handleWhatsAppClick}
            className="h-10 px-3.5 bg-white hover:bg-[#f5f7fa] text-[#111827] border border-[#111827]/[0.12] rounded-full shadow-[0_8px_20px_rgba(17,24,39,0.12)] inline-flex items-center gap-2 text-[13px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <FaWhatsapp className="w-4 h-4 text-[#16a34a] shrink-0" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={onClick}
            className="h-10 px-3.5 bg-white hover:bg-[#f5f7fa] text-[#111827] border border-[#111827]/[0.12] rounded-full shadow-[0_8px_20px_rgba(17,24,39,0.12)] inline-flex items-center gap-2 text-[13px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 text-[#047857] shrink-0" strokeWidth={1.5} />
            <span>Messenger</span>
          </button>
        </div>
      )}

      {/* Main Support Trigger Button */}
      <button
        type="button"
        onClick={onClick}
        aria-label={isOpen ? "Close support chat" : "Open support chat"}
        className={`h-12 rounded-full border shadow-[0_8px_24px_rgba(17,24,39,0.16)] inline-flex items-center gap-2.5 transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 ${
          isOpen
            ? "w-12 justify-center bg-[#111827] hover:bg-[#1f2937] border-white/15 text-white"
            : "px-4 bg-[#047857] hover:bg-[#065f46] border-[#065f46] text-white"
        }`}
      >
        {isOpen ? (
          <X className="w-5 h-5" strokeWidth={1.5} />
        ) : (
          <>
            <span className="relative inline-flex items-center justify-center">
              <MessageCircle className="w-5 h-5" strokeWidth={1.5} />
              <span
                className="w-2 h-2 rounded-full bg-[#4ade80] border border-[#047857] absolute -bottom-0.5 -right-0.5"
                aria-hidden="true"
              />
            </span>
            <span className="text-[13px] font-medium whitespace-nowrap">
              Support
            </span>
            {unreadCount > 0 && (
              <span className="font-mono text-[11px] font-medium tabular-nums bg-white text-[#047857] min-w-[20px] h-5 px-1.5 rounded-full inline-flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </>
        )}
      </button>
    </div>
  );
}
