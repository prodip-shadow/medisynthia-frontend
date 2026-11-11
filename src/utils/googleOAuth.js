"use client";

/**
 * Google OAuth 2.0 (Google Identity Services) helper — no Firebase.
 *
 * Opens the Google account picker in a popup and resolves with a one-time
 * authorization code. The backend exchanges that code (using the client
 * secret) for verified user info and then saves the user in MongoDB.
 */

const GIS_SRC = "https://accounts.google.com/gsi/client";
let gisLoader = null;

function loadGoogleScript() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google login is only available in the browser"));
  }
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (gisLoader) return gisLoader;

  gisLoader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisLoader = null;
      reject(new Error("Failed to load Google sign-in script"));
    };
    document.head.appendChild(script);
  });
  return gisLoader;
}

/**
 * @returns {Promise<string>} Google authorization code
 * Rejects with err.code === "popup_closed" when the user closes the popup.
 */
export async function getGoogleAuthCode() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error("NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured");
  }

  await loadGoogleScript();

  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initCodeClient({
      client_id: clientId,
      scope: "openid email profile",
      ux_mode: "popup",
      select_account: true,
      callback: (response) => {
        if (response.error) {
          const err = new Error(response.error_description || response.error);
          err.code = response.error;
          reject(err);
          return;
        }
        resolve(response.code);
      },
      error_callback: (error) => {
        const err = new Error(error?.message || "Google sign-in popup error");
        err.code = error?.type || "unknown";
        reject(err);
      },
    });
    client.requestCode();
  });
}

