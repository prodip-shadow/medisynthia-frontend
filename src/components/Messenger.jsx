"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { io } from "socket.io-client";
import {
  Send,
  X,
  User,
  RefreshCw,
  MessageCircle,
  Paperclip,
  File,
  ExternalLink,
  Trash2,
  Check,
  Clock,
  PhoneCall,
} from "lucide-react";
import axiosClient, { chatApi } from "../api/axiosClient";
import { toast } from "react-hot-toast";
import { confirmAction } from "../utils/confirmAlert";
import { decodeJwtPayload } from "../utils/tokenManager";
import { useAuth } from "../context/AuthContext";
import { getBackendUrl } from "../utils/seoUrls";

const STORAGE_KEY = "medisynthia_chat_messages";

export default function Messenger({
  isOpen,
  onClose,
  onNewMessage,
  onChatOpen,
}) {
  const router = useRouter();
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [userId, setUserId] = useState("");
  const [adminId, setAdminId] = useState("admin");
  const [isConnected, setIsConnected] = useState(false);
  const [isAdminOnline, setIsAdminOnline] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [offlineQueue, setOfflineQueue] = useState([]);
  const [unreadMessages, setUnreadMessages] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const shownToastIdsRef = useRef(new Set());
  const hasLoadedUnreadRef = useRef(false);
  const initialUnreadCountRef = useRef(null);
  const onChatOpenRef = useRef(onChatOpen);
  const onNewMessageRef = useRef(onNewMessage);
  const isOpenRef = useRef(isOpen);
  const socketRef = useRef(null);
  const { isAuthenticated } = useAuth();
  const [token, setToken] = useState(null);

  useEffect(() => {
    let isMounted = true;
    Promise.resolve().then(() => {
      if (!isMounted || typeof window === "undefined") return;
      const storedToken = isAuthenticated ? localStorage.getItem("accessToken") : null;
      setToken(storedToken);
      if (storedToken) {
        try {
          const payload = decodeJwtPayload(storedToken);
          const id = payload?.id || payload?._id || payload?.userId;
          if (id) setUserId(id);
        } catch (e) {}
      } else {
        setUserId("");
        setMessages([]);
        setUnreadMessages([]);
        setOfflineQueue([]);
        setIsLoadingHistory(false);
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem("medisynthia_unread_messages");
        localStorage.removeItem("medisynthia_unread_count");
        localStorage.removeItem("medisynthia_offline_queue");
        if (socketRef.current) {
          socketRef.current.disconnect();
          socketRef.current = null;
          setSocket(null);
        }
      }
    });
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    onChatOpenRef.current = onChatOpen;
    onNewMessageRef.current = onNewMessage;
    isOpenRef.current = isOpen;
  }, [onChatOpen, onNewMessage, isOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    Promise.resolve().then(() => {
      const storedMessages = localStorage.getItem(STORAGE_KEY);
      if (storedMessages) {
        try {
          setMessages(JSON.parse(storedMessages));
        } catch (e) {}
      }

      const storedQueue = localStorage.getItem("medisynthia_offline_queue");
      if (storedQueue) {
        try {
          setOfflineQueue(JSON.parse(storedQueue));
        } catch (e) {}
      }

      const storedUnreadCount = localStorage.getItem("medisynthia_unread_count");
      if (storedUnreadCount !== null) {
        const parsedCount = Number(storedUnreadCount);
        if (!Number.isNaN(parsedCount)) {
          initialUnreadCountRef.current = parsedCount;
          if (onNewMessageRef.current && !isOpenRef.current && parsedCount > 0) {
            onNewMessageRef.current(parsedCount);
          }
        }
      }
      const storedUnread = localStorage.getItem("medisynthia_unread_messages");
      if (storedUnread) {
        try {
          const parsed = JSON.parse(storedUnread);
          setUnreadMessages(parsed);
          if (onNewMessageRef.current && !isOpenRef.current) {
            onNewMessageRef.current(parsed.length);
          }
        } catch (e) {
        } finally {
          hasLoadedUnreadRef.current = true;
        }
      } else {
        hasLoadedUnreadRef.current = true;
      }
    });
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && messages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    if (typeof window !== "undefined" && offlineQueue.length > 0) {
      localStorage.setItem(
        "medisynthia_offline_queue",
        JSON.stringify(offlineQueue),
      );
    }
  }, [offlineQueue]);

  useEffect(() => {
    if (!hasLoadedUnreadRef.current || typeof window === "undefined") return;
    localStorage.setItem(
      "medisynthia_unread_messages",
      JSON.stringify(unreadMessages),
    );
    if (unreadMessages.length > 0) {
      localStorage.setItem(
        "medisynthia_unread_count",
        String(unreadMessages.length),
      );
      initialUnreadCountRef.current = unreadMessages.length;
    }
  }, [unreadMessages]);

  const offlineQueueRef = useRef(offlineQueue);
  useEffect(() => {
    offlineQueueRef.current = offlineQueue;
  }, [offlineQueue]);

  const sendQueuedMessages = useCallback((socketInstance) => {
    const queue = offlineQueueRef.current;
    if (!socketInstance || queue.length === 0) return;

    queue.forEach((msg, index) => {
      setTimeout(() => {
        socketInstance.emit("sendDirectMessage", msg);
      }, index * 500);
    });

    setTimeout(
      () => {
        setOfflineQueue([]);
        if (typeof window !== "undefined") {
          localStorage.removeItem("medisynthia_offline_queue");
        }
      },
      queue.length * 500 + 500,
    );
  }, []);

  const initializeSocket = useCallback(() => {
    if (!isOpen || !token) return;

    let currentUserId = userId;
    if (!currentUserId && token) {
      try {
        const payload = decodeJwtPayload(token);
        const id = payload?.id || payload?._id || payload?.userId;
        if (id) {
          currentUserId = id;
          setUserId(id);
        }
      } catch (e) {}
    }

    const BACKEND_URL = getBackendUrl();

    const newSocket = io(BACKEND_URL, {
      transports: ["polling", "websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      forceNew: false,
      autoConnect: true,
      auth: { token },
    });

    newSocket.on("connect", () => {
      setIsConnected(true);
      setRetryCount(0);

      const activeUserId = currentUserId || userId;
      if (activeUserId) {
        newSocket.emit("joinUser", activeUserId);
        newSocket.emit("checkAdminStatus");
      }

      sendQueuedMessages(newSocket);
    });

    newSocket.on("connect_error", (err) => {
      setIsConnected(false);
    });

    newSocket.on("disconnect", () => {
      setIsConnected(false);
    });

    const getUserId = () => {
      try {
        if (token) {
          const payload = decodeJwtPayload(token);
          const id = payload?.id || payload?._id || payload?.userId;
          if (id) {
            setUserId(id);
            return;
          }
        }
        setUserId("");
      } catch (error) {
        setUserId("");
      }
    };

    const getAdminId = async () => {
      try {
        const adminToken =
          typeof window !== "undefined"
            ? localStorage.getItem("adminToken")
            : null;
        if (adminToken) {
          const payload = decodeJwtPayload(adminToken);
          const id = payload?.id || payload?._id || payload?.userId;
          if (id) {
            setAdminId(id);
            return;
          }
        }
        setAdminId("admin");
      } catch (error) {
        setAdminId("admin");
      }
    };

    getUserId();
    getAdminId();

    const handleReceiveMessage = (message) => {
      let isAlreadyInMessages = false;

      setMessages((prev) => {
        if (prev.find((m) => m._id === message._id)) {
          isAlreadyInMessages = true;
          return prev;
        }
        const filtered = prev.filter(
          (m) =>
            !(
              m.message === message.message &&
              m.senderId === message.senderId &&
              m._id.toString().startsWith("temp_")
            ),
        );
        return [...filtered, message];
      });

      if (isAlreadyInMessages) return;

      const isFromAdmin =
        message.senderType === "admin" ||
        (message.senderType !== "user" && message.senderId !== userId);

      if (isFromAdmin) {
        if (shownToastIdsRef.current.has(message._id)) return;
        shownToastIdsRef.current.add(message._id);

        setUnreadMessages((prev) => {
          if (prev.includes(message._id)) return prev;
          return [...prev, message._id];
        });

        toast(
          (t) => (
            <div
              onClick={() => {
                toast.dismiss(t.id);
                if (onChatOpenRef.current) onChatOpenRef.current();
              }}
              className="cursor-pointer"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 bg-[#047857] rounded-full flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-white" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="font-medium text-[13px] text-[#111827]">
                    New message from support
                  </p>
                  <p className="text-[12px] text-[#4b5565] mt-0.5">
                    {message.message?.substring(0, 50)}
                    {message.message?.length > 50 ? "..." : ""}
                  </p>
                </div>
              </div>
            </div>
          ),
          {
            duration: 5000,
          },
        );
      }
    };

    const handleMessageSent = (message) => {
      setSending(false);
      setMessages((prev) => {
        const filtered = prev.filter(
          (m) =>
            !(
              m.message === message.message &&
              m.senderId === message.senderId &&
              m.senderType === message.senderType &&
              m._id.toString().startsWith("temp_")
            ),
        );
        if (filtered.find((m) => m._id === message._id)) {
          return filtered;
        }
        return [...filtered, message];
      });
    };

    newSocket.on("receiveDirectMessage", handleReceiveMessage);
    newSocket.on("messageSent", handleMessageSent);
    newSocket.on("adminOnline", () => setIsAdminOnline(true));
    newSocket.on("adminOffline", () => setIsAdminOnline(false));
    newSocket.on("adminStatus", (status) =>
      setIsAdminOnline(status?.isOnline || false),
    );

    socketRef.current = newSocket;
    setSocket(newSocket);

    return () => {
      newSocket.off("receiveDirectMessage", handleReceiveMessage);
      newSocket.off("messageSent", handleMessageSent);
      newSocket.off("adminOnline");
      newSocket.off("adminOffline");
      newSocket.off("adminStatus");
      if (newSocket && newSocket.connected) {
        newSocket.disconnect();
      }
      if (socketRef.current === newSocket) {
        socketRef.current = null;
      }
    };
  }, [isOpen, token, userId, sendQueuedMessages]);

  const loadPreviousMessages = useCallback(async () => {
    if (!token || !userId) return;
    setIsLoadingHistory(true);
    try {
      const response = await chatApi.getMessages(isOpen);
      const apiMessages = response?.data?.messages;
      if (Array.isArray(apiMessages)) {
        const unreadFromAdmin = apiMessages
          .filter((m) => {
            const isFromAdmin =
              m.senderType === "admin" || m.senderId !== userId;
            return isFromAdmin && m.read === false;
          })
          .map((m) => m._id);

        if (
          !isOpen &&
          unreadFromAdmin.length > 0 &&
          typeof window !== "undefined"
        ) {
          setUnreadMessages(unreadFromAdmin);
          localStorage.setItem(
            "medisynthia_unread_messages",
            JSON.stringify(unreadFromAdmin),
          );
          localStorage.setItem(
            "medisynthia_unread_count",
            String(unreadFromAdmin.length),
          );
          if (onNewMessageRef.current) {
            onNewMessageRef.current(unreadFromAdmin.length);
          }
        } else if (isOpen) {
          setUnreadMessages([]);
        }

        setMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m._id));
          const normalized = apiMessages
            .map((m) => ({
              ...m,
              senderType:
                m.senderType || (m.senderId === userId ? "user" : "admin"),
              timestamp: m.timestamp || m.createdAt || new Date().toISOString(),
            }))
            .filter((m) => !existingIds.has(m._id));
          if (normalized.length === 0) return prev;
          return [...prev, ...normalized].sort(
            (a, b) => new Date(a.timestamp) - new Date(b.timestamp),
          );
        });
      }
    } catch (error) {
      // Silent fail
    } finally {
      setIsLoadingHistory(false);
    }
  }, [token, userId, isOpen]);

  useEffect(() => {
    if (isOpen) {
      Promise.resolve().then(() => {
        initializeSocket();
        setUnreadMessages([]);
        if (typeof window !== "undefined") {
          localStorage.removeItem("medisynthia_unread_messages");
          localStorage.removeItem("medisynthia_unread_count");
        }
        if (onNewMessageRef.current) {
          onNewMessageRef.current(0);
        }
      });
    }
  }, [isOpen, initializeSocket]);

  useEffect(() => {
    if (userId) {
      Promise.resolve().then(() => {
        loadPreviousMessages();
      });
    }
  }, [isOpen, userId, loadPreviousMessages]);

  useEffect(() => {
    if (!hasLoadedUnreadRef.current) return;
    if (
      !isOpen &&
      unreadMessages.length === 0 &&
      (initialUnreadCountRef.current || 0) > 0
    ) {
      return;
    }
    if (onNewMessageRef.current && !isOpen) {
      onNewMessageRef.current(unreadMessages.length);
    }
  }, [unreadMessages, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const retryConnection = () => {
    setRetryCount((prev) => prev + 1);
    if (socket) {
      socket.disconnect();
    }
    setSocket(null);
    setTimeout(() => {
      initializeSocket();
    }, 200);
  };

  const sendMessage = useCallback(
    (e) => {
      e.preventDefault();

      const messageText = newMessage.trim();
      if (!messageText) return;

      if (!userId || !token) {
        toast.error("Please login to send messages");
        return;
      }

      const messageData = {
        senderId: userId,
        receiverId: adminId,
        message: messageText,
        senderType: "user",
      };

      if (isConnected && socket) {
        setSending(true);
        socket.emit("sendDirectMessage", messageData);
      } else {
        setOfflineQueue((prev) => [...prev, messageData]);
      }

      const tempId = "temp_" + Date.now();
      const tempMsg = {
        _id: tempId,
        ...messageData,
        timestamp: new Date().toISOString(),
        queued: !isConnected,
      };
      setMessages((prev) => [...prev, tempMsg]);
      setNewMessage("");
    },
    [newMessage, socket, userId, token, isConnected, adminId],
  );

  const clearChat = async () => {
    const confirmed = await confirmAction({
      title: "Clear chat history?",
      text: "This will remove your local conversation history.",
      confirmButtonText: "Yes, clear history",
    });
    if (confirmed) {
      setMessages([]);
      setOfflineQueue([]);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("medisynthia_offline_queue");
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString([], {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const groupedMessages = messages.reduce((groups, msg) => {
    const date = formatDate(msg.timestamp);
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {});

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!userId) {
      toast.error("Please login to send files");
      return;
    }

    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("senderId", userId);
      formData.append("receiverId", adminId || "admin");
      formData.append("senderType", "user");
      if (newMessage.trim()) formData.append("message", newMessage.trim());

      const res = await axiosClient.post("/upload", formData);
      const json = res.data;
      if (json?.success && json?.data) {
        setMessages((prev) => [...prev, json.data]);
        setNewMessage("");
        toast.success("File sent!");
      } else {
        toast.error(json?.error || json?.message || "Failed to send file");
      }
    } catch (err) {
      console.error("File upload error:", err);
      toast.error(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Failed to send file",
      );
    } finally {
      setUploadingFile(false);
    }
  };

  const WHATSAPP_URL =
    "https://wa.me/8801714153444?text=Hello%20there!%20I%20need%20assistance%20with%20my%20order%20on%20MediSynthia.";

  if (!isOpen) return null;

  if (!token || !userId) {
    return (
      <div className="fixed bottom-20 right-3 sm:right-6 w-[calc(100vw-1.5rem)] sm:w-[390px] h-[72vh] max-h-[540px] bg-white rounded-[16px] shadow-[0_12px_36px_rgba(17,24,39,0.16)] flex flex-col overflow-hidden z-50 border border-[#111827]/[0.1] animate-slide-up">
        <div className="bg-white px-4 py-3.5 border-b border-[#111827]/[0.08] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#eceff4] border border-[#111827]/[0.08] flex items-center justify-center text-[#047857]">
              <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="text-[#111827] font-medium text-[14px] leading-5">
                Pharmacist support
              </h3>
              <p className="text-[#6b7487] text-[11px]">
                MediSynthia care desk
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="h-8 px-2.5 rounded-[6px] bg-[#f5f7fa] hover:bg-[#eceff4] border border-[#111827]/[0.08] text-[#047857] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.5} />
              WhatsApp
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chat"
              className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#f5f7fa] rounded-[6px] text-[#4b5565] cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-6 bg-[#f5f7fa]">
          <div className="text-center max-w-xs space-y-3">
            <div className="w-11 h-11 rounded-[10px] bg-white border border-[#111827]/[0.08] flex items-center justify-center mx-auto text-[#047857]">
              <User className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h4 className="text-[#111827] font-medium text-[16px]">
              Sign in to chat
            </h4>
            <p className="text-[#4b5565] text-[13px] leading-5">
              Sign in to message our support desk, or reach us directly on
              WhatsApp.
            </p>
            <div className="pt-1 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push("/login");
                }}
                className="h-9 px-4 bg-[#047857] hover:bg-[#065f46] text-white text-[13px] font-medium rounded-[8px] transition-colors cursor-pointer"
              >
                Sign in
              </button>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-4 bg-white hover:bg-[#eceff4] border border-[#111827]/[0.12] text-[#111827] text-[13px] font-medium rounded-[8px] inline-flex items-center justify-center transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-20 right-3 sm:right-6 w-[calc(100vw-1.5rem)] sm:w-[390px] h-[72vh] max-h-[540px] bg-white rounded-[16px] shadow-[0_12px_36px_rgba(17,24,39,0.16)] flex flex-col overflow-hidden z-50 border border-[#111827]/[0.1] animate-slide-up">
      {/* Crisp Clinical White Header */}
      <div className="bg-white px-4 py-3 border-b border-[#111827]/[0.08] shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0">
              <div className="w-9 h-9 bg-[#eceff4] border border-[#111827]/[0.08] rounded-[8px] flex items-center justify-center text-[#047857]">
                <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                  isAdminOnline || isConnected ? "bg-[#16a34a]" : "bg-[#9ca3af]"
                }`}
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <h3 className="text-[#111827] font-medium text-[14px] leading-5 truncate">
                Pharmacist support
              </h3>
              <p className="text-[#6b7487] text-[11px] leading-4">
                {isAdminOnline
                  ? "Online"
                  : isConnected
                    ? "Connected"
                    : "Connecting..."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={retryConnection}
              className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#f5f7fa] rounded-[6px] text-[#4b5565] hover:text-[#111827] transition-colors cursor-pointer"
              title="Reconnect"
              aria-label="Reconnect"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${retryCount > 0 && !isConnected ? "animate-spin" : ""}`}
                strokeWidth={1.5}
              />
            </button>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={clearChat}
                className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#fef2f2] rounded-[6px] text-[#4b5565] hover:text-[#dc2626] transition-colors cursor-pointer"
                title="Clear chat history"
                aria-label="Clear chat history"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chat"
              className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#f5f7fa] rounded-[6px] text-[#4b5565] hover:text-[#111827] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-[#f5f7fa] chat-scroll">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <div className="w-12 h-12 bg-white border border-[#111827]/[0.08] rounded-[12px] flex items-center justify-center mb-3 text-[#047857]">
              <MessageCircle className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <h4 className="text-[#111827] font-medium text-[15px] mb-1">
              MediSynthia support
            </h4>
            <p className="text-[#4b5565] text-[13px] leading-5">
              Ask about medicines, prescriptions, or order status.
            </p>
            {isLoadingHistory && (
              <p className="text-[#6b7487] text-[12px] mt-3">
                Loading previous messages...
              </p>
            )}
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date}>
              <div className="flex items-center justify-center my-3">
                <span className="bg-white px-3 py-1 rounded-[6px] border border-[#111827]/[0.08] font-mono text-[11px] text-[#6b7487] tabular-nums">
                  {date}
                </span>
              </div>
              {msgs.map((msg, idx) => {
                const isUser = msg.senderType === "user";
                const isQueued = msg.queued || false;

                return (
                  <div
                    key={msg._id || idx}
                    className={`flex mb-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[82%] ${isUser ? "order-2" : "order-1"}`}
                    >
                      {!isUser && (
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-[11px] font-medium text-[#6b7487]">
                            Support team
                          </span>
                        </div>
                      )}

                      <div
                        className={`rounded-[12px] px-3.5 py-2.5 ${
                          isUser
                            ? isQueued
                              ? "bg-[#6b7487] text-white rounded-br-[4px]"
                              : "bg-[#047857] text-white rounded-br-[4px]"
                            : "bg-white text-[#111827] border border-[#111827]/[0.08] rounded-bl-[4px]"
                        }`}
                      >
                        {msg.fileUrl &&
                          (() => {
                            const BACKEND_URL =
                              axiosClient.defaults.baseURL ||
                              "http://localhost:8080";
                            const fullUrl = msg.fileUrl.startsWith("http")
                              ? msg.fileUrl
                              : `${BACKEND_URL}${msg.fileUrl}`;
                            const isImg =
                              msg.fileType?.startsWith("image/") ||
                              /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(
                                msg.fileUrl,
                              );
                            return isImg ? (
                              <a
                                href={fullUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block mb-1.5"
                              >
                                <Image
                                  src={fullUrl}
                                  alt={msg.fileName || "Attachment"}
                                  width={320}
                                  height={208}
                                  unoptimized={fullUrl.startsWith("data:") || fullUrl.startsWith("blob:")}
                                  className="max-w-full max-h-52 w-auto rounded-[8px] object-cover border border-black/10 hover:opacity-95 transition-opacity"
                                />
                              </a>
                            ) : (
                              <a
                                href={fullUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex items-center gap-2.5 p-2 rounded-[8px] mb-1.5 transition-colors ${
                                  isUser
                                    ? "bg-white/15 hover:bg-white/25"
                                    : "bg-[#f5f7fa] hover:bg-[#eceff4] border border-[#111827]/[0.08]"
                                }`}
                              >
                                <File
                                  className="w-4 h-4 shrink-0"
                                  strokeWidth={1.5}
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[12px] font-medium truncate">
                                    {msg.fileName || "Document"}
                                  </p>
                                  {msg.fileSize && (
                                    <p
                                      className={`font-mono text-[10px] tabular-nums ${isUser ? "text-white/75" : "text-[#6b7487]"}`}
                                    >
                                      {Math.round(msg.fileSize / 1024)} KB
                                    </p>
                                  )}
                                </div>
                                <ExternalLink
                                  className="w-3.5 h-3.5 shrink-0 opacity-75"
                                  strokeWidth={1.5}
                                />
                              </a>
                            );
                          })()}
                        {msg.message && (
                          <p className="text-[13px] sm:text-[14px] leading-5 break-words">
                            {msg.message}
                          </p>
                        )}

                        <div
                          className={`flex items-center gap-1.5 mt-1 ${isUser ? "justify-end" : "justify-start"}`}
                        >
                          <span
                            className={`font-mono text-[10px] tabular-nums ${
                              isUser ? "text-white/75" : "text-[#6b7487]"
                            }`}
                          >
                            {formatTime(msg.timestamp)}
                          </span>
                          {isUser && (
                            <span className="text-white/85">
                              {isQueued ? (
                                <Clock className="w-3 h-3" strokeWidth={1.5} />
                              ) : (
                                <Check className="w-3 h-3" strokeWidth={1.5} />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={sendMessage}
        className="p-3 bg-white border-t border-[#111827]/[0.08] shrink-0"
      >
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf,.doc,.docx,.txt"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingFile}
            onClick={() => fileInputRef.current?.click()}
            title="Attach image or document"
            aria-label="Attach file"
            className="w-9 h-9 shrink-0 rounded-[8px] bg-[#f5f7fa] hover:bg-[#eceff4] border border-[#111827]/[0.08] text-[#4b5565] hover:text-[#111827] inline-flex items-center justify-center transition-colors duration-150 disabled:opacity-45 cursor-pointer"
          >
            <Paperclip className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <div className="flex-1 min-w-0">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={
                isConnected ? "Type a message" : "Message (queued until online)"
              }
              className="w-full h-9 px-3 bg-[#f5f7fa] border border-[#111827]/[0.08] focus:border-[#047857] focus:bg-white rounded-[8px] text-[13px] text-[#111827] placeholder:text-[#6b7487] outline-none transition-colors duration-150"
            />
          </div>
          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            aria-label="Send message"
            className={`w-9 h-9 shrink-0 rounded-[8px] inline-flex items-center justify-center transition-colors duration-150 ${
              newMessage.trim()
                ? "bg-[#047857] hover:bg-[#065f46] text-white cursor-pointer"
                : "bg-[#eceff4] text-[#6b7487] cursor-not-allowed"
            }`}
          >
            <Send className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </form>
    </div>
  );
}
