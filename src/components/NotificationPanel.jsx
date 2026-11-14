"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Bell, Check, Trash2, ExternalLink, CheckCheck, X, Tag } from "lucide-react";
import Link from "next/link";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import { io } from "socket.io-client";

const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  axiosClient.defaults.baseURL ||
  "http://localhost:8080";

export default function NotificationPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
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
      const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
      if (!token) return;
      setLoading(true);
      const res = await axiosClient.get("/notification?page=1&limit=20");
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
        const unread = (res.data.notifications || []).filter((n) => !n.isRead).length;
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
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    const userStr = typeof window !== "undefined" ? localStorage.getItem("user") : null;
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

    fetchUnreadCount();

    // Polling fallback every 60s
    const interval = setInterval(fetchUnreadCount, 60000);

    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, [fetchUnreadCount]);

  // Fetch full list when opening panel
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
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
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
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
    const couponCode = notif.metadata?.couponCode || notif.message?.match(/code:\s*([A-Z0-9_-]+)/i)?.[1] || notif.title?.match(/coupon:\s*([A-Z0-9_-]+)/i)?.[1];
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
      toast.error(err.response?.data?.message || "Failed to save promo discount");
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
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative p-2 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-emerald-600 transition"
        title="Notifications"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 md:w-6 md:h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] md:text-xs font-bold w-4 h-4 md:w-5 md:h-5 flex items-center justify-center rounded-full shadow-sm animate-pulse">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed left-3 right-3 top-16 sm:absolute sm:inset-auto sm:-left-32 md:-left-48 sm:top-full sm:mt-2 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in fade-in duration-200">
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              <h3 className="font-semibold text-sm">Notifications</h3>
              {unreadCount > 0 && (
                <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-white/90 hover:text-white hover:underline flex items-center gap-1"
                  title="Mark all as read"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Read all
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-full transition"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
            {loading ? (
              <div className="p-8 text-center text-gray-400 text-xs">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-emerald-600 border-t-transparent mx-auto mb-2" />
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">
                <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                No notifications yet
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif._id}
                  onClick={() => notif.link && (window.location.href = notif.link)}
                  className={`p-3.5 text-xs transition cursor-pointer hover:bg-gray-50 flex items-start justify-between gap-3 ${
                    notif.isRead ? "bg-white text-gray-600" : "bg-emerald-50/50 text-gray-900 font-medium"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-emerald-600 flex-shrink-0" />
                      )}
                      <h4 className="font-semibold text-gray-800 truncate text-xs">
                        {notif.title || "Notification"}
                      </h4>
                    </div>
                    <p className="text-gray-600 line-clamp-2 leading-relaxed">
                      {notif.message}
                    </p>
                    {(notif.metadata?.couponCode || notif.message?.toLowerCase().includes("code:") || notif.message?.toLowerCase().includes("coupon")) && (
                      <button
                        onClick={(e) => savePromoToProfile(notif, e)}
                        className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-[11px] font-semibold transition border border-emerald-200"
                        title="Save coupon to your profile"
                      >
                        <Tag className="w-3 h-3 text-emerald-600" />
                        Save Promo to Profile
                      </button>
                    )}
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-400">
                      <span>{formatTime(notif.createdAt)}</span>
                      {notif.link && (
                        <span className="text-emerald-600 hover:underline flex items-center gap-0.5">
                          View details <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0 pt-0.5">
                    {!notif.isRead && (
                      <button
                        onClick={(e) => markAsRead(notif._id, e)}
                        className="p-1 text-gray-400 hover:text-emerald-600 rounded hover:bg-gray-100"
                        title="Mark as read"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={(e) => deleteNotif(notif._id, e)}
                      className="p-1 text-gray-400 hover:text-red-500 rounded hover:bg-gray-100"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-2.5 bg-gray-50 text-center border-t border-gray-100">
            <Link
              href="/profile?tab=notifications"
              onClick={() => setIsOpen(false)}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
            >
              View all notifications in Profile →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
