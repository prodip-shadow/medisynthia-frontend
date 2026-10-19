'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axiosClient from "@/api/axiosClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [user, setUser] = useState(null);
  const [isRetailer, setIsRetailer] = useState(false);
  const [retailerData, setRetailerData] = useState(null);
  const [retailerStatus, setRetailerStatus] = useState(null); // 'approved' | 'pending' | 'rejected' | null

  const checkRetailerStatus = useCallback(async (token) => {
    if (!token) {
      setIsRetailer(false);
      setRetailerData(null);
      setRetailerStatus(null);
      return;
    }
    try {
      const res = await axiosClient.get("/retailer/my-status");
      if (res.data?.success && res.data?.isSeller) {
        setRetailerStatus(res.data.verificationStatus);
        setRetailerData(res.data.retailer);
        if (res.data.verificationStatus === "approved") {
          setIsRetailer(true);
        } else {
          setIsRetailer(false);
        }
      } else {
        setIsRetailer(false);
        setRetailerData(null);
        setRetailerStatus(null);
      }
    } catch (err) {
      setIsRetailer(false);
      setRetailerData(null);
      setRetailerStatus(null);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token) {
        setIsAuthenticated(true);
        const userStr = localStorage.getItem("user");
        if (userStr) {
          try {
            const parsed = JSON.parse(userStr);
            setUser(parsed);
            if (parsed.role === "retailer") {
              setIsRetailer(true);
            }
          } catch (e) {
            console.error("Failed to parse user data", e);
          }
        }
        checkRetailerStatus(token);
      }
    }
    setIsInitialized(true);
  }, [checkRetailerStatus]);

  const login = (userData) => {
    const { accessToken, refreshToken, email } = userData;
    if (accessToken) {
      localStorage.setItem("accessToken", accessToken);
    }
    if (refreshToken) {
      localStorage.setItem("refreshToken", refreshToken);
    }
    const userInfo = { email, ...userData };
    localStorage.setItem("user", JSON.stringify(userInfo));
    setIsAuthenticated(true);
    setUser(userInfo);
    if (userInfo.role === "retailer") {
      setIsRetailer(true);
    }
    checkRetailerStatus(accessToken);
  };

  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    setUser(null);
    setIsRetailer(false);
    setRetailerData(null);
    setRetailerStatus(null);
  };

  const refreshRetailerStatus = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    return checkRetailerStatus(token);
  };

  const value = {
    isAuthenticated,
    isInitialized,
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

