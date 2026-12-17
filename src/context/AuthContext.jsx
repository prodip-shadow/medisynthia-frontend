'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axiosClient from "@/api/axiosClient";
import { setupTokenRefresh, clearTokenRefresh } from "@/utils/tokenManager";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [loadingRetailerStatus, setLoadingRetailerStatus] = useState(true);
  const [user, setUser] = useState(null);
  const [isRetailer, setIsRetailer] = useState(false);
  const [retailerData, setRetailerData] = useState(null);
  const [retailerStatus, setRetailerStatus] = useState(null); // 'approved' | 'pending' | 'rejected' | null

  const checkRetailerStatus = useCallback(async (authenticated = true) => {
    if (!authenticated) {
      setIsRetailer(false);
      setRetailerData(null);
      setRetailerStatus(null);
      setLoadingRetailerStatus(false);
      return;
    }
    try {
      const res = await axiosClient.get("/retailer/my-status");
      if (res.data?.success && res.data?.isSeller) {
        setRetailerStatus(res.data.verificationStatus);
        setRetailerData(res.data.retailer);
        if (typeof window !== "undefined") {
          localStorage.setItem("retailerStatus", res.data.verificationStatus || "");
          localStorage.setItem("retailerData", JSON.stringify(res.data.retailer || {}));
        }
        if (res.data.verificationStatus === "approved") {
          setIsRetailer(true);
        } else {
          setIsRetailer(false);
        }
      } else {
        setIsRetailer(false);
        setRetailerData(null);
        setRetailerStatus(null);
        if (typeof window !== "undefined") {
          localStorage.removeItem("retailerStatus");
          localStorage.removeItem("retailerData");
        }
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        setIsRetailer(false);
        setRetailerData(null);
        setRetailerStatus(null);
        if (typeof window !== "undefined") {
          localStorage.removeItem("retailerStatus");
          localStorage.removeItem("retailerData");
        }
      }
    } finally {
      setLoadingRetailerStatus(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const clearLegacyTokens = () => {
      if (typeof window === "undefined") return;
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("token");
    };

    const initAuth = async () => {
      if (!isMounted || typeof window === "undefined") return;
      clearLegacyTokens();

      const cachedEmail = localStorage.getItem("userEmail");
      const userStr = localStorage.getItem("user");
      if (userStr) {
        try {
          const parsed = JSON.parse(userStr);
          setUser(parsed);
          if (parsed.role === "retailer") {
            setIsRetailer(true);
          }
        } catch (e) {
          if (process.env.NODE_ENV !== "production") {
            console.error("Failed to parse user data", e);
          }
        }
      }

      if (cachedEmail || userStr) {
        const cachedStatus = localStorage.getItem("retailerStatus");
        const cachedData = localStorage.getItem("retailerData");
        if (cachedStatus) {
          setRetailerStatus(cachedStatus);
          if (cachedStatus === "approved") {
            setIsRetailer(true);
          }
        }
        if (cachedData) {
          try {
            setRetailerData(JSON.parse(cachedData));
          } catch (e) {}
        }
      }

      try {
        const res = await axiosClient.get("/user/profile", { withCredentials: true });
        if (!isMounted) return;
        const profileUser = res.data?.data || res.data?.user;
        if (res.data?.success && profileUser) {
          const userInfo = {
            _id: profileUser._id || profileUser.id,
            email: profileUser.email,
            username: profileUser.username,
            role: profileUser.role,
            photoURL: profileUser.photoURL,
            phone: profileUser.phone,
            sellerType: profileUser.sellerType,
          };
          setIsAuthenticated(true);
          setUser(userInfo);
          if (userInfo.email) localStorage.setItem("userEmail", userInfo.email);
          if (userInfo.role) localStorage.setItem("userRole", userInfo.role);
          localStorage.setItem("user", JSON.stringify(userInfo));
          if (userInfo.role === "retailer") {
            setIsRetailer(true);
          }
          checkRetailerStatus(true);
          setupTokenRefresh(() => {
            clearTokenRefresh();
          });
        } else {
          setIsAuthenticated(false);
          setUser(null);
          setLoadingRetailerStatus(false);
        }
      } catch {
        if (!isMounted) return;
        setIsAuthenticated(false);
        setUser(null);
        setIsRetailer(false);
        setRetailerData(null);
        setRetailerStatus(null);
        setLoadingRetailerStatus(false);
        localStorage.removeItem("userEmail");
        localStorage.removeItem("userRole");
        localStorage.removeItem("user");
        localStorage.removeItem("retailerStatus");
        localStorage.removeItem("retailerData");
      } finally {
        if (isMounted) {
          setIsInitialized(true);
        }
      }
    };

    initAuth();

    const handleAuthExpired = () => {
      clearTokenRefresh();
      setIsAuthenticated(false);
      setUser(null);
      setIsRetailer(false);
      setRetailerData(null);
      setRetailerStatus(null);
      setLoadingRetailerStatus(false);
    };

    if (typeof window !== "undefined") {
      window.addEventListener("auth:expired", handleAuthExpired);
    }

    return () => {
      isMounted = false;
      clearTokenRefresh();
      if (typeof window !== "undefined") {
        window.removeEventListener("auth:expired", handleAuthExpired);
      }
    };
  }, [checkRetailerStatus]);

  const login = (userData) => {
    const { accessToken: _accessToken, refreshToken: _refreshToken, ...restUserData } = userData || {};
    const userInfo = { ...restUserData };
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("token");
      if (userInfo.email) {
        localStorage.setItem("userEmail", userInfo.email);
      }
      if (userInfo.role) {
        localStorage.setItem("userRole", userInfo.role);
      }
      localStorage.setItem("user", JSON.stringify(userInfo));
    }
    setIsAuthenticated(true);
    setUser(userInfo);
    if (userInfo.role === "retailer") {
      setIsRetailer(true);
    }
    setLoadingRetailerStatus(true);
    checkRetailerStatus(true);
    setupTokenRefresh(() => {
      clearTokenRefresh();
    });
  };

  const logout = async () => {
    clearTokenRefresh();

    if (typeof window !== "undefined") {
      try {
        await axiosClient.post("/user/logout", {}, { withCredentials: true });
      } catch (err) {
        // Best-effort backend session revocation; always clear local state
      }

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("token");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userRole");
      localStorage.removeItem("user");
      localStorage.removeItem("retailerStatus");
      localStorage.removeItem("retailerData");
    }

    setIsAuthenticated(false);
    setUser(null);
    setIsRetailer(false);
    setRetailerData(null);
    setRetailerStatus(null);
    setLoadingRetailerStatus(false);
  };

  const refreshRetailerStatus = () => {
    return checkRetailerStatus(isAuthenticated);
  };

  const value = {
    isAuthenticated,
    isInitialized,
    loadingRetailerStatus,
    user,
    isRetailer,
    retailerData,
    retailerStatus,
    refreshRetailerStatus,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;

