import { authApi } from "@/api/axiosClient";

let refreshTimeout = null;

const TOKEN_EXPIRY_TIME = 10 * 60 * 1000;
const REFRESH_BEFORE_TIME = 1 * 60 * 1000;

export const decodeJwtPayload = (token) => {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const base64Url = parts[1];
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  return JSON.parse(atob(padded));
};

export const clearTokenRefresh = () => {
  if (refreshTimeout) {
    clearTimeout(refreshTimeout);
    refreshTimeout = null;
  }
};

export const setupTokenRefresh = (onFailure) => {
  if (typeof window === "undefined") return;
  clearTokenRefresh();

  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) return;

  refreshTimeout = setTimeout(async () => {
    const currentRefreshToken = localStorage.getItem("refreshToken");
    if (!currentRefreshToken) {
      clearTokenRefresh();
      return;
    }

    try {
      const res = await authApi.refreshUserToken(currentRefreshToken);
      if (res.data?.success && res.data?.accessToken) {
        localStorage.setItem("accessToken", res.data.accessToken);
        if (res.data.refreshToken) {
          localStorage.setItem("refreshToken", res.data.refreshToken);
        }
        setupTokenRefresh(onFailure);
      } else {
        clearTokenRefresh();
        if (typeof onFailure === "function") {
          onFailure();
        }
      }
    } catch (error) {
      clearTokenRefresh();
      if (typeof onFailure === "function") {
        onFailure(error);
      }
    }
  }, TOKEN_EXPIRY_TIME - REFRESH_BEFORE_TIME);
};

export const isTokenExpiringSoon = () => {
  if (typeof window === "undefined") return true;
  const token = localStorage.getItem("accessToken");
  if (!token) return true;

  try {
    const payload = decodeJwtPayload(token);
    if (!payload?.exp) return true;
    const expirationTime = payload.exp * 1000;
    const timeUntilExpiry = expirationTime - Date.now();
    return timeUntilExpiry < 2 * 60 * 1000;
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Error decoding token:", error);
    }
    return true;
  }
};

export const getTokenExpiryTime = () => {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem("accessToken");
  if (!token) return null;

  try {
    const payload = decodeJwtPayload(token);
    if (!payload?.exp) return null;
    return new Date(payload.exp * 1000);
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Error decoding token:", error);
    }
    return null;
  }
};
