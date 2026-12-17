'use client';

import { useState, useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatButton from "@/components/ChatButton";
import Messenger from "@/components/Messenger";
import ScrollToTop from "@/components/ScrollToTop";

export default function CommonLayout({ children }) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const timer = setTimeout(() => {
      try {
        const storedUnreadCount = localStorage.getItem("medisynthia_unread_count");
        if (storedUnreadCount !== null) {
          const parsedCount = Number(storedUnreadCount);
          if (!Number.isNaN(parsedCount)) {
            setUnreadCount(parsedCount);
            return;
          }
        }
        const storedUnread = localStorage.getItem("medisynthia_unread_messages");
        if (storedUnread) {
          const parsed = JSON.parse(storedUnread);
          if (Array.isArray(parsed)) {
            setUnreadCount(parsed.length);
          }
        }
      } catch (e) {
        // Silent catch
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <div className="flex flex-col min-h-screen overflow-x-clip">
          <Toaster position="top-right" reverseOrder={false} />
          <ScrollToTop />
          <Navbar />
          <main className="flex-grow pt-[var(--navbar-height)]">
            {children}
          </main>
          <Footer />
          
          <ChatButton 
            isOpen={isChatOpen} 
            onClick={() => {
              setIsChatOpen(!isChatOpen);
              if (!isChatOpen) {
                setUnreadCount(0);
              }
            }} 
            unreadCount={unreadCount}
          />
          <Messenger 
            isOpen={isChatOpen} 
            onClose={() => setIsChatOpen(false)}
            onNewMessage={(count) => setUnreadCount(count)}
            onChatOpen={() => setUnreadCount(0)}
          />
        </div>
      </CartProvider>
    </AuthProvider>
  );
}
