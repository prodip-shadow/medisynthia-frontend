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

  refreshTimeout = setTimeout(async () => {
    try {
      const res = await authApi.refreshUserToken();
      if (res.data?.success) {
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

export const isTokenExpiringSoon = () => false;

export const getTokenExpiryTime = () => null;
