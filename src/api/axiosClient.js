import axios from "axios";
import { getBackendUrl } from "../utils/seoUrls";

const BASE_URL = getBackendUrl();

const AUTH_SKIP_PATHS = [
  "/user/login",
  "/user/register",
  "/user/refresh-token",
  "/user/google-auth",
];

const clearAuthStorage = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("retailerStatus");
  localStorage.removeItem("retailerData");
};

const notifyAuthExpired = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("auth:expired"));
};

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  failedQueue = [];
};

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

axiosClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("accessToken");
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  // If sending FormData, delete preset Content-Type so browser sets boundary correctly
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url || "";
    const isAuthSkip = AUTH_SKIP_PATHS.some((path) => requestUrl.includes(path));

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthSkip
    ) {
      if (typeof window === "undefined") return Promise.reject(error);

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");

        if (!refreshToken) {
          clearAuthStorage();
          processQueue(error, null);
          notifyAuthExpired();
          return Promise.reject(error);
        }

        const response = await axios.post(
          `${BASE_URL}/user/refresh-token`,
          { refreshToken },
          {
            headers: { "Content-Type": "application/json" },
            withCredentials: true,
          }
        );

        if (response.data?.success && response.data?.accessToken) {
          const newAccessToken = response.data.accessToken;
          localStorage.setItem("accessToken", newAccessToken);
          if (response.data.refreshToken) {
            localStorage.setItem("refreshToken", response.data.refreshToken);
          }
          processQueue(null, newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosClient(originalRequest);
        }

        const refreshErr = new Error("Token refresh failed");
        clearAuthStorage();
        processQueue(refreshErr, null);
        notifyAuthExpired();
        return Promise.reject(refreshErr);
      } catch (refreshError) {
        clearAuthStorage();
        processQueue(refreshError, null);
        notifyAuthExpired();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export const chatApi = {
  sendMessage: (data) => axiosClient.post('/api/chat/send', data),
  getMessages: (markAsRead = false) => axiosClient.get(`/api/chat/messages/admin?markAsRead=${markAsRead}`),
  getUnreadCount: () => axiosClient.get('/api/chat/unread-count'),
};

export const authApi = {
  refreshUserToken: (refreshToken) =>
    axios.post(
      `${BASE_URL}/user/refresh-token`,
      { refreshToken },
      {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      }
    ),
};

export default axiosClient;
