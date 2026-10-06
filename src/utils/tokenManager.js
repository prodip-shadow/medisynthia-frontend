let refreshTimeout = null;

const TOKEN_EXPIRY_TIME = 10 * 60 * 1000;
const REFRESH_BEFORE_TIME = 1 * 60 * 1000;

export const setupTokenRefresh = (refreshFunction) => {
  if (typeof window === "undefined") return;
  if (refreshTimeout) {
    clearTimeout(refreshTimeout);
  }

  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return;

  refreshTimeout = setTimeout(() => {
    refreshFunction();
    setupTokenRefresh(refreshFunction);
  }, TOKEN_EXPIRY_TIME - REFRESH_BEFORE_TIME);
};

export const clearTokenRefresh = () => {
  if (refreshTimeout) {
    clearTimeout(refreshTimeout);
    refreshTimeout = null;
  }
};

export const isTokenExpiringSoon = () => {
  if (typeof window === "undefined") return true;
  const token = localStorage.getItem('accessToken');
  if (!token) return true;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expirationTime = payload.exp * 1000;
    const timeUntilExpiry = expirationTime - Date.now();
    return timeUntilExpiry < 2 * 60 * 1000;
  } catch (error) {
    console.warn('Error decoding token:', error);
    return true;
  }
};

export const getTokenExpiryTime = () => {
  if (typeof window === "undefined") return null;
  const token = localStorage.getItem('accessToken');
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return new Date(payload.exp * 1000);
  } catch (error) {
    console.warn('Error decoding token:', error);
    return null;
  }
};
