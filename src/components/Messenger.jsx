'use client';

import { useState, useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";
import { Send, X, User, RefreshCw, MessageCircle, Wifi, Paperclip, File, ExternalLink } from "lucide-react";
import axiosClient, { chatApi } from "../api/axiosClient";
import { toast } from "react-hot-toast";

const STORAGE_KEY = "medisynthia_chat_messages";

export default function Messenger({ isOpen, onClose, onNewMessage, onChatOpen }) {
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
  
  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  useEffect(() => {
    if (token) {
      try {
        const parts = token.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          const id = payload.id || payload._id || payload.userId;
          if (id) setUserId(id);
        }
      } catch (e) {}
    } else if (typeof window !== "undefined") {
      setUserId("");
      setMessages([]);
      setUnreadMessages([]);
      setOfflineQueue([]);
      setIsLoadingHistory(false);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("medisynthia_unread_messages");
      localStorage.removeItem("medisynthia_unread_count");
      localStorage.removeItem("medisynthia_offline_queue");
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [token, socket]);

  useEffect(() => {
    onChatOpenRef.current = onChatOpen;
    onNewMessageRef.current = onNewMessage;
  }, [onChatOpen, onNewMessage]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedMessages = localStorage.getItem(STORAGE_KEY);
    if (storedMessages) {
      try {
        setMessages(JSON.parse(storedMessages));
      } catch (e) { }
    }

    const storedQueue = localStorage.getItem("medisynthia_offline_queue");
    if (storedQueue) {
      try {
        setOfflineQueue(JSON.parse(storedQueue));
      } catch (e) { }
    }

    const storedUnreadCount = localStorage.getItem("medisynthia_unread_count");
    if (storedUnreadCount !== null) {
      const parsedCount = Number(storedUnreadCount);
      if (!Number.isNaN(parsedCount)) {
        initialUnreadCountRef.current = parsedCount;
        if (onNewMessageRef.current && !isOpen && parsedCount > 0) {
          onNewMessageRef.current(parsedCount);
        }
      }
    }
    const storedUnread = localStorage.getItem("medisynthia_unread_messages");
    if (storedUnread) {
      try {
        const parsed = JSON.parse(storedUnread);
        setUnreadMessages(parsed);
        if (onNewMessageRef.current && !isOpen) {
          onNewMessageRef.current(parsed.length);
        }
      } catch (e) { }
      finally {
        hasLoadedUnreadRef.current = true;
      }
    } else {
      hasLoadedUnreadRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && messages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    if (typeof window !== "undefined" && offlineQueue.length > 0) {
      localStorage.setItem("medisynthia_offline_queue", JSON.stringify(offlineQueue));
    }
  }, [offlineQueue]);

  useEffect(() => {
    if (!hasLoadedUnreadRef.current || typeof window === "undefined") return;
    localStorage.setItem("medisynthia_unread_messages", JSON.stringify(unreadMessages));
    if (unreadMessages.length > 0) {
      localStorage.setItem("medisynthia_unread_count", String(unreadMessages.length));
      initialUnreadCountRef.current = unreadMessages.length;
    }
  }, [unreadMessages]);

  const initializeSocket = useCallback(() => {
    if (!isOpen || !token) return;

    let currentUserId = userId;
    if (!currentUserId && token) {
      try {
        const parts = token.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          const id = payload.id || payload._id || payload.userId;
          if (id) {
            currentUserId = id;
            setUserId(id);
          }
        }
      } catch (e) {}
    }

    const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

    const newSocket = io(BACKEND_URL, {
      transports: ["polling", "websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      forceNew: false,
      autoConnect: true,
      auth: { token }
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
          const parts = token.split(".");
          if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            const id = payload.id || payload._id || payload.userId;
            if (id) {
              setUserId(id);
              return;
            }
          }
        }
        setUserId("");
      } catch (error) {
        setUserId("");
      }
    };

    const getAdminId = async () => {
      try {
        const adminToken = typeof window !== "undefined" ? localStorage.getItem('adminToken') : null;
        if (adminToken) {
          const parts = adminToken.split(".");
          if (parts.length === 3) {
            const payload = JSON.parse(atob(parts[1]));
            const id = payload.id || payload._id || payload.userId;
            if (id) {
              setAdminId(id);
              return;
            }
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
        const filtered = prev.filter(m =>
          !(m.message === message.message &&
            m.senderId === message.senderId &&
            m._id.toString().startsWith('temp_'))
        );
        return [...filtered, message];
      });

      if (isAlreadyInMessages) return;

      const isFromAdmin = message.senderType === "admin" ||
        (message.senderType !== "user" && message.senderId !== userId);

      if (isFromAdmin) {
        if (shownToastIdsRef.current.has(message._id)) return;
        shownToastIdsRef.current.add(message._id);

        setUnreadMessages(prev => {
          if (prev.includes(message._id)) return prev;
          return [...prev, message._id];
        });

        toast((t) => (
          <div onClick={() => {
            toast.dismiss(t.id);
            if (onChatOpenRef.current) onChatOpenRef.current();
          }} className="cursor-pointer">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-gray-800">New message from Support</p>
                <p className="text-sm text-gray-600 mt-1">{message.message?.substring(0, 50)}{message.message?.length > 50 ? '...' : ''}</p>
              </div>
            </div>
          </div>
        ), {
          duration: 5000,
          icon: '💬',
        });
      }
    };

    const handleMessageSent = (message) => {
      setSending(false);
      setMessages((prev) => {
        const filtered = prev.filter(m =>
          !(m.message === message.message &&
            m.senderId === message.senderId &&
            m.senderType === message.senderType &&
            m._id.toString().startsWith('temp_'))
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
    newSocket.on("adminStatus", (status) => setIsAdminOnline(status?.isOnline || false));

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
    };
  }, [isOpen, token, userId]);

  const loadPreviousMessages = useCallback(async () => {
    if (!token || !userId) return;
    setIsLoadingHistory(true);
    try {
      const response = await chatApi.getMessages(isOpen);
      const apiMessages = response?.data?.messages;
      if (Array.isArray(apiMessages)) {
        const unreadFromAdmin = apiMessages
          .filter(m => {
            const isFromAdmin = m.senderType === "admin" || m.senderId !== userId;
            return isFromAdmin && m.read === false;
          })
          .map(m => m._id);

        if (!isOpen && unreadFromAdmin.length > 0 && typeof window !== "undefined") {
          setUnreadMessages(unreadFromAdmin);
          localStorage.setItem("medisynthia_unread_messages", JSON.stringify(unreadFromAdmin));
          localStorage.setItem("medisynthia_unread_count", String(unreadFromAdmin.length));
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
              senderType: m.senderType || (m.senderId === userId ? "user" : "admin"),
              timestamp: m.timestamp || m.createdAt || new Date().toISOString(),
            }))
            .filter((m) => !existingIds.has(m._id));
          if (normalized.length === 0) return prev;
          return [...prev, ...normalized].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        });
      }
    } catch (error) {
      // Silent fail
    } finally {
      setIsLoadingHistory(false);
    }
  }, [token, userId, isOpen]);

  const sendQueuedMessages = useCallback((socketInstance) => {
    if (!socketInstance || offlineQueue.length === 0) return;

    offlineQueue.forEach((msg, index) => {
      setTimeout(() => {
        socketInstance.emit("sendDirectMessage", msg);
      }, index * 500);
    });

    setTimeout(() => {
      setOfflineQueue([]);
      if (typeof window !== "undefined") {
        localStorage.removeItem("medisynthia_offline_queue");
      }
    }, offlineQueue.length * 500 + 500);
  }, [offlineQueue]);

  useEffect(() => {
    if (isOpen) {
      initializeSocket();
      setUnreadMessages([]);
      if (typeof window !== "undefined") {
        localStorage.removeItem("medisynthia_unread_messages");
        localStorage.removeItem("medisynthia_unread_count");
      }
      if (onNewMessageRef.current) {
        onNewMessageRef.current(0);
      }
    }
  }, [isOpen, initializeSocket]);

  useEffect(() => {
    if (userId) {
      loadPreviousMessages();
    }
  }, [isOpen, userId, loadPreviousMessages]);

  useEffect(() => {
    if (!hasLoadedUnreadRef.current) return;
    if (!isOpen && unreadMessages.length === 0 && (initialUnreadCountRef.current || 0) > 0) {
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
    setRetryCount(prev => prev + 1);
    if (socket) {
      socket.disconnect();
    }
    setSocket(null);
    setTimeout(() => {
      initializeSocket();
    }, 200);
  };

  const sendMessage = useCallback((e) => {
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
      setOfflineQueue(prev => [...prev, messageData]);
    }

    const tempId = "temp_" + Date.now();
    const tempMsg = {
      _id: tempId,
      ...messageData,
      timestamp: new Date().toISOString(),
      queued: !isConnected
    };
    setMessages(prev => [...prev, tempMsg]);
    setNewMessage("");
  }, [newMessage, socket, userId, isConnected, adminId]);

  const clearChat = () => {
    if (typeof window !== "undefined" && window.confirm("Clear chat history?")) {
      setMessages([]);
      setOfflineQueue([]);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("medisynthia_offline_queue");
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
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
      toast.error(err.response?.data?.error || err.response?.data?.message || "Failed to send file");
    } finally {
      setUploadingFile(false);
    }
  };

  if (!isOpen) return null;

  if (!token || !userId) {
    return (
      <div className="fixed bottom-20 sm:bottom-24 right-3 sm:right-6 w-[calc(100vw-1.5rem)] sm:w-[400px] h-[75vh] max-h-[550px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 border border-gray-200 animate-slide-up">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-500 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg">Support Team</h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <MessageCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            <h4 className="text-gray-800 font-semibold text-lg mb-2">Login Required</h4>
            <p className="text-gray-600 text-sm mb-4">Please login to chat with our support team</p>
            <button
              onClick={() => {
                onClose();
                if (typeof window !== "undefined") window.location.href = '/login';
              }}
              className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-full hover:shadow-lg transition"
            >
              Login Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-20 sm:bottom-24 right-3 sm:right-6 w-[calc(100vw-1.5rem)] sm:w-[400px] h-[75vh] max-h-[550px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 border border-gray-200 animate-slide-up">
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-3 border-emerald-500 ${isAdminOnline ? "bg-green-400 animate-pulse" : "bg-green-400"
                }`}></div>
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg">Support Team</h3>
              <p className="text-emerald-100 text-xs flex items-center gap-1">
                {isAdminOnline ? (
                  <>Online</>
                ) : (
                  <span className="flex items-center gap-1">
                    <Wifi className="w-3 h-3" /> Online
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={retryConnection}
              className="p-2 hover:bg-white/20 rounded-lg text-emerald-100 transition"
              title="Retry connection"
            >
              <RefreshCw className={`w-4 h-4 ${retryCount > 0 ? "animate-spin" : ""}`} />
            </button>
            {messages.length > 0 && (
              <button
                onClick={clearChat}
                className="p-2 hover:bg-white/20 rounded-lg text-emerald-100 text-xs transition"
              >
                🗑️
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-gray-50 to-gray-100 chat-scroll">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-full flex items-center justify-center mb-4 shadow-lg">
              <MessageCircle className="w-10 h-10 text-emerald-600" />
            </div>
            <h4 className="text-gray-800 font-semibold text-lg mb-2">Welcome! 👋</h4>
            <p className="text-gray-500 text-sm mb-4">How can we help you today?</p>

            {isLoadingHistory && (
              <p className="text-gray-400 text-xs">Loading previous messages...</p>
            )}
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date}>
              <div className="flex items-center justify-center my-4">
                <div className="bg-white/80 backdrop-blur px-4 py-1.5 rounded-full shadow-sm border border-gray-200">
                  <span className="text-xs text-gray-500 font-medium">{date}</span>
                </div>
              </div>
              {msgs.map((msg, idx) => {
                const isUser = msg.senderType === "user";
                const isQueued = msg.queued || false;

                return (
                  <div
                    key={msg._id || idx}
                    className={`flex mb-2 ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`max-w-[80%] ${isUser ? "order-2" : "order-1"}`}>
                      {!isUser && (
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-7 h-7 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                            <User className="w-4 h-4 text-white" />
                          </div>

                          <span className="text-xs text-gray-400 leading-none">
                            Support team
                          </span>
                        </div>
                      )}

                      <div className={`relative rounded-2xl px-4 py-3 ${isUser
                          ? isQueued
                            ? "bg-gray-400 text-white rounded-br-sm"
                            : "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-br-sm shadow-lg shadow-emerald-500/20"
                          : "bg-white text-gray-800 rounded-bl-sm shadow-lg border border-gray-100"
                        }`}>
                        {msg.fileUrl && (() => {
                          const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";
                          const fullUrl = msg.fileUrl.startsWith("http") ? msg.fileUrl : `${BACKEND_URL}${msg.fileUrl}`;
                          const isImg = msg.fileType?.startsWith("image/") || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(msg.fileUrl);
                          return isImg ? (
                            <a href={fullUrl} target="_blank" rel="noopener noreferrer" className="block mb-1.5">
                              <img
                                src={fullUrl}
                                alt={msg.fileName || "Attachment"}
                                className="max-w-full max-h-56 rounded-xl object-cover border border-black/10 hover:opacity-95 transition"
                              />
                            </a>
                          ) : (
                            <a
                              href={fullUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`flex items-center gap-2.5 p-2 rounded-xl mb-1.5 transition ${isUser ? "bg-white/15 hover:bg-white/25" : "bg-gray-50 hover:bg-gray-100 border border-gray-200"}`}
                            >
                              <File className="w-5 h-5 shrink-0" />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium truncate">{msg.fileName || "Document"}</p>
                                {msg.fileSize && (
                                  <p className={`text-[10px] ${isUser ? "text-emerald-100" : "text-gray-400"}`}>
                                    {Math.round(msg.fileSize / 1024)}KB
                                  </p>
                                )}
                              </div>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" />
                            </a>
                          );
                        })()}
                        {msg.message && <p className="text-sm leading-relaxed">{msg.message}</p>}

                        <div className={`flex items-center gap-2 mt-1.5 ${isUser ? "justify-end" : "justify-start"}`}>
                          <span className={`text-xs ${isUser ? (isQueued ? "text-gray-200" : "text-emerald-100") : "text-gray-400"}`}>
                            {formatTime(msg.timestamp)}
                          </span>
                          {isUser && (
                            <span className={`text-xs ${isQueued ? "text-gray-200" : "text-emerald-200"}`}>
                              {isQueued ? "⏳" : "✓"}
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

      <form onSubmit={sendMessage} className="p-3 sm:p-4 bg-white border-t border-gray-100">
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
            className="p-2.5 rounded-full text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 transition disabled:opacity-50"
          >
            {uploadingFile ? (
              <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Paperclip className="w-5 h-5" />
            )}
          </button>
          <div className="flex-1 relative">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={isConnected ? "Type your message..." : "Message (will send when connected)"}
              className="w-full px-4 py-3 bg-gray-100 border-0 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className={`p-3 rounded-full transition-all duration-300 ${newMessage.trim()
                ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-lg hover:shadow-emerald-500/30"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
          >
            {sending ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
