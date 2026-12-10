import { Linking } from "react-native";
import { ENV } from "@/config/env";

const RAZORPAY_TRUSTED_HOSTS = new Set([
  "api.razorpay.com",
  "checkout.razorpay.com",
]);

export type WebBridgeEvent =
  | { type: "SESSION_SYNC"; token: string | null; role: string | null }
  | { type: "RAZORPAY_OPEN"; payload: Record<string, unknown> }
  | { type: "SECURITY_OPEN" };

/**
 * Navigation firewall: permits only the IKS Finance origin (and Razorpay checkout hosts when invoked),
 * opens safe tel:/mailto: actions in OS handlers if explicitly tapped, and blocks everything else.
 */
export function isAllowedWebUrl(rawUrl: string): {
  allowInWebView: boolean;
  openExternally?: boolean;
} {
  if (!rawUrl || rawUrl === "about:blank") {
    return { allowInWebView: true };
  }
  if (rawUrl.startsWith("tel:") || rawUrl.startsWith("mailto:")) {
    return { allowInWebView: false, openExternally: true };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { allowInWebView: false };
  }

  const allowedBase = new URL(ENV.apiBaseUrl);
  if (parsed.origin === allowedBase.origin) {
    return { allowInWebView: true };
  }

  if (parsed.protocol === "https:" && RAZORPAY_TRUSTED_HOSTS.has(parsed.hostname)) {
    return { allowInWebView: true };
  }

  return { allowInWebView: false };
}

export function safeOpenExternal(url: string): void {
  if (url.startsWith("tel:") || url.startsWith("mailto:")) {
    Linking.openURL(url).catch(() => {});
  }
}

/**
 * Injected cleanly ONLY on the allowed IKS Finance origin.
 * Syncs auth token existence with native Keystore and exposes window.IKS_MOBILE_BRIDGE
 * for native Razorpay checkout and lock triggers without altering web source files.
 */
export const INJECTED_SECURITY_BRIDGE_JS = `
(function() {
  if (window.__IKS_BRIDGE_INSTALLED__) return;
  window.__IKS_BRIDGE_INSTALLED__ = true;

  function post(msg) {
    try {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(JSON.stringify(msg));
      }
    } catch (e) {}
  }

  function syncSession() {
    try {
      var token = window.localStorage.getItem("access_token") || window.localStorage.getItem("token") || null;
      var role = window.localStorage.getItem("role") || null;
      post({ type: "SESSION_SYNC", token: token, role: role });
    } catch (e) {}
  }

  var origSetItem = window.localStorage.setItem;
  var origRemoveItem = window.localStorage.removeItem;
  window.localStorage.setItem = function(k, v) {
    origSetItem.apply(this, arguments);
    if (k === "access_token" || k === "token" || k === "role") syncSession();
  };
  window.localStorage.removeItem = function(k) {
    origRemoveItem.apply(this, arguments);
    if (k === "access_token" || k === "token" || k === "role") syncSession();
  };

  window.IKS_MOBILE_BRIDGE = {
    openRazorpayCheckout: function(orderPayload) {
      post({ type: "RAZORPAY_OPEN", payload: orderPayload || {} });
    },
    openSecuritySettings: function() {
      post({ type: "SECURITY_OPEN" });
    }
  };

  syncSession();
  true;
})();
`;

export const WIPE_WEB_SESSION_JS = `
(function() {
  try {
    window.localStorage.removeItem("access_token");
    window.localStorage.removeItem("token");
    window.localStorage.removeItem("role");
    window.sessionStorage.clear();
    fetch("/api/auth/logout", { method: "POST" }).catch(function(){});
    window.location.replace("/");
  } catch (e) {}
  true;
})();
`;

export function parseBridgeMessage(rawData: string): WebBridgeEvent | null {
  try {
    const parsed = JSON.parse(rawData);
    if (!parsed || typeof parsed !== "object" || typeof parsed.type !== "string") {
      return null;
    }
    if (parsed.type === "SESSION_SYNC") {
      return {
        type: "SESSION_SYNC",
        token: typeof parsed.token === "string" ? parsed.token : null,
        role: typeof parsed.role === "string" ? parsed.role : null,
      };
    }
    if (parsed.type === "RAZORPAY_OPEN") {
      return {
        type: "RAZORPAY_OPEN",
        payload:
          parsed.payload && typeof parsed.payload === "object"
            ? parsed.payload
            : {},
      };
    }
    if (parsed.type === "SECURITY_OPEN") {
      return { type: "SECURITY_OPEN" };
    }
    return null;
  } catch {
    return null;
  }
}
