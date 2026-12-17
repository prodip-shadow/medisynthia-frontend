"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Bell,
  Check,
  Trash2,
  ExternalLink,
  CheckCheck,
  X,
  Tag,
} from "lucide-react";
import Link from "next/link";
import axiosClient from "@/api/axiosClient";
import { getBackendUrl } from "@/utils/seoUrls";
import { toast } from "react-hot-toast";
import { io } from "socket.io-client";

const BACKEND_URL = getBackendUrl();

export default function NotificationPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken")
          : null;
      if (!token) return;
      const res = await axiosClient.get("/notification/unread-count");
      if (res.data?.success) {
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (e) {
      // silent
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken")
          : null;
      if (!token) return;
      setLoading(true);
      const res = await axiosClient.get("/notification?page=1&limit=20");
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
        const unread = (res.data.notifications || []).filter(
          (n) => !n.isRead,
        ).length;
        setUnreadCount(unread);
      }
    } catch (e) {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  // Socket live notifications
  useEffect(() => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken")
        : null;
    const userStr =
      typeof window !== "undefined" ? localStorage.getItem("user") : null;
    if (!token || !userStr) return;

    let userId = null;
    try {
      const parsed = JSON.parse(userStr);
      userId = parsed._id || parsed.id;
    } catch (e) {}

    const socketUrl = BACKEND_URL.replace(/\/api\/?$/, "");
    const socket = io(socketUrl, {
      transports: ["websocket", "polling"],
      autoConnect: true,
      auth: { token },
    });

    socket.on("connect", () => {
      if (userId) {
        socket.emit("joinUser", userId);
      }
    });

    const handleLiveNotif = (payload) => {
      const notif = payload.notification || payload;
      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((prev) => prev + 1);
    };

    socket.on("receiveLiveNotification", handleLiveNotif);
    socket.on("new-notification", handleLiveNotif);

    let isActive = true;
    Promise.resolve().then(() => {
      if (isActive) {
        fetchUnreadCount();
      }
    });

    // Polling fallback every 60s
    const interval = setInterval(fetchUnreadCount, 60000);

    return () => {
      isActive = false;
      clearInterval(interval);
      socket.disconnect();
    };
  }, [fetchUnreadCount]);

  // Fetch full list when opening panel
  useEffect(() => {
    if (isOpen) {
      Promise.resolve().then(() => {
        fetchNotifications();
      });
    }
  }, [isOpen, fetchNotifications]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const markAsRead = async (id, e) => {
    e?.stopPropagation();
    try {
      await axiosClient.patch(`/notification/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {}
  };

  const markAllAsRead = async () => {
    try {
      await axiosClient.patch("/notification/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {}
  };

  const deleteNotif = async (id, e) => {
    e?.stopPropagation();
    try {
      await axiosClient.delete(`/notification/${id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      fetchUnreadCount();
    } catch (err) {}
  };

  const savePromoToProfile = async (notif, e) => {
    e?.stopPropagation();
    const couponCode =
      notif.metadata?.couponCode ||
      notif.message?.match(/code:\s*([A-Z0-9_-]+)/i)?.[1] ||
      notif.title?.match(/coupon:\s*([A-Z0-9_-]+)/i)?.[1];
    if (!couponCode) {
      toast.error("No promo code found in this notification");
      return;
    }
    try {
      const res = await axiosClient.post("/user/saved-discounts", {
        couponCode: couponCode.toUpperCase(),
        title: notif.title || "Special Discount",
        discountAmount: notif.metadata?.discountAmount || 0,
      });
      if (res.data?.success) {
        toast.success(`Coupon '${couponCode}' saved to your profile!`);
      } else {
        toast.error(res.data?.message || "Could not save promo");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to save promo discount",
      );
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);
    if (diffSec < 60) return "Just now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`relative w-9 h-9 inline-flex items-center justify-center rounded-[8px] border transition-colors duration-150 cursor-pointer ${
          isOpen
            ? "bg-[#f5f7fa] border-[#111827]/[0.18] text-[#047857]"
            : "bg-white border-[#111827]/[0.12] hover:bg-[#f5f7fa] text-[#111827] hover:text-[#047857]"
        }`}
        title="Notifications"
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4" strokeWidth={1.75} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-[#dc2626] text-white font-mono text-[10px] font-semibold tabular-nums flex items-center justify-center rounded-full ring-2 ring-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed left-3 right-3 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[380px] bg-white rounded-[14px] shadow-[0_12px_32px_rgba(17,24,39,0.12)] border border-[#111827]/[0.08] z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-[#f5f7fa]/80 border-b border-[#111827]/[0.08]">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#047857]" strokeWidth={1.75} />
              <h3 className="font-semibold text-[13.5px] text-[#111827]">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="bg-[#ecfdf5] border border-[#047857]/20 text-[#047857] font-mono text-[11px] px-2 py-0.5 rounded-[6px] font-medium tabular-nums">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-[12px] font-medium text-[#047857] hover:text-[#065f46] hover:underline flex items-center gap-1 px-1.5 py-1 rounded-[6px] cursor-pointer"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Read all</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 text-[#6b7487] hover:text-[#111827] hover:bg-white rounded-[6px] transition-colors cursor-pointer"
                aria-label="Close notifications"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-[#111827]/[0.06]">
            {loading ? (
              <div className="p-8 text-center text-[#6b7487] text-[12.5px]">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-[#047857]/20 border-t-[#047857] mx-auto mb-2" />
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-[#6b7487] text-[13px]">
                <div className="w-10 h-10 rounded-[10px] bg-[#f5f7fa] border border-[#111827]/[0.08] flex items-center justify-center mx-auto mb-2.5 text-[#6b7487]">
                  <Bell className="w-5 h-5" strokeWidth={1.5} />
                </div>
                No notifications yet
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif._id}
                  onClick={() =>
                    notif.link && (window.location.href = notif.link)
                  }
                  className={`p-3.5 text-[12.5px] transition-colors cursor-pointer hover:bg-[#f5f7fa]/70 flex items-start justify-between gap-3 ${
                    notif.isRead
                      ? "bg-white text-[#4b5565]"
                      : "bg-[#ecfdf5]/40 text-[#111827]"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[#047857] shrink-0" />
                      )}
                      <h4 className="font-medium text-[#111827] truncate text-[13px]">
                        {notif.title || "Notification"}
                      </h4>
                    </div>
                    <p className="text-[#4b5565] line-clamp-2 leading-relaxed text-[12px]">
                      {notif.message}
                    </p>
                    {(notif.metadata?.couponCode ||
                      notif.message?.toLowerCase().includes("code:") ||
                      notif.message?.toLowerCase().includes("coupon")) && (
                      <button
                        type="button"
                        onClick={(e) => savePromoToProfile(notif, e)}
                        className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 bg-[#ecfdf5] text-[#047857] hover:bg-[#d1fae5] rounded-[6px] text-[11px] font-medium transition-colors border border-[#047857]/20 cursor-pointer"
                        title="Save coupon to your profile"
                      >
                        <Tag className="w-3 h-3 text-[#047857]" />
                        Save Promo to Profile
                      </button>
                    )}
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-[#6b7487]">
                      <span className="font-mono tabular-nums">
                        {formatTime(notif.createdAt)}
                      </span>
                      {notif.link && (
                        <span className="text-[#047857] font-medium hover:underline flex items-center gap-0.5">
                          View details <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    {!notif.isRead && (
                      <button
                        type="button"
                        onClick={(e) => markAsRead(notif._id, e)}
                        className="p-1.5 text-[#6b7487] hover:text-[#047857] rounded-[6px] hover:bg-white border border-transparent hover:border-[#111827]/[0.08] cursor-pointer"
                        title="Mark as read"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => deleteNotif(notif._id, e)}
                      className="p-1.5 text-[#6b7487] hover:text-[#dc2626] rounded-[6px] hover:bg-white border border-transparent hover:border-[#111827]/[0.08] cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-2.5 bg-[#f5f7fa]/70 text-center border-t border-[#111827]/[0.08]">
            <Link
              href="/profile?tab=notifications"
              onClick={() => setIsOpen(false)}
              className="text-[12px] text-[#047857] hover:text-[#065f46] font-medium"
            >
              View all notifications in Profile →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
