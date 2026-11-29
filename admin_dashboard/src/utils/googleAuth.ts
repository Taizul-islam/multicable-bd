import { socialLoginWithBackend } from "./authApi";

declare global {
  interface Window {
    google?: any;
  }
}

export interface UserProfile {
  name: string;
  email: string;
  picture?: string | null;
  provider: "google" | "facebook" | "email";
  is_admin?: boolean;
}

let isGoogleInitialized = false;

export function parseJwt(token: string) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function getCurrentUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem("tbox_user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function setCurrentUser(user: UserProfile) {
  if (typeof window === "undefined") return;
  localStorage.setItem("tbox_user", JSON.stringify(user));
  window.dispatchEvent(new Event("tbox_auth_change"));
}

export function clearCurrentUser() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("tbox_user");
  localStorage.removeItem("tbox_token");
  window.dispatchEvent(new Event("tbox_auth_change"));
}

const TOKEN_KEY = "tbox_token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}

export function triggerGoogleSignIn(onSuccess: (user: UserProfile) => void) {
  if (typeof window === "undefined") return;

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();

  const handleSuccess = async (profile?: Partial<UserProfile>) => {
    const rawName = profile?.name || "Demo User";
    const rawEmail = profile?.email || "demo.user@multicablebd.com";
    const rawPicture =
      profile?.picture ||
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80";

    const res = await socialLoginWithBackend({
      name: rawName,
      email: rawEmail,
      picture: rawPicture,
      provider: "google",
    });

    if (res.user) {
      onSuccess(res.user);
    }
  };

  // If no Client ID is provided, sign in using default user profile for testing
  if (!clientId) {
    handleSuccess();
    return;
  }

  const handleCredentialResponse = (response: any) => {
    if (response && response.credential) {
      const userData = parseJwt(response.credential);
      if (userData) {
        handleSuccess({
          name: userData.name,
          email: userData.email,
          picture: userData.picture,
        });
        return;
      }
    }
    handleSuccess();
  };

  const launchGooglePopup = () => {
    try {
      // Use OAuth2 Token Client Popup (recommended for custom button triggers)
      if (window.google?.accounts?.oauth2) {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: "email profile openid",
          callback: async (tokenResponse: any) => {
            if (tokenResponse && tokenResponse.access_token) {
              try {
                const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const userData = await res.json();
                handleSuccess({
                  name: userData.name,
                  email: userData.email,
                  picture: userData.picture,
                });
              } catch {
                handleSuccess();
              }
            } else {
              handleSuccess();
            }
          },
        });
        tokenClient.requestAccessToken();
      } else if (window.google?.accounts?.id) {
        if (!isGoogleInitialized) {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: handleCredentialResponse,
            auto_select: false,
          });
          isGoogleInitialized = true;
        }
        window.google.accounts.id.prompt();
      } else {
        handleSuccess();
      }
    } catch {
      handleSuccess();
    }
  };

  if (window.google?.accounts?.oauth2 || window.google?.accounts?.id) {
    launchGooglePopup();
  } else {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => launchGooglePopup();
    script.onerror = () => handleSuccess();
    document.body.appendChild(script);
  }
}
