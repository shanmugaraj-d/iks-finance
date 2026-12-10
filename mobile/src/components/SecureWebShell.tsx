import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import type {
  ShouldStartLoadRequest,
  WebViewErrorEvent,
  WebViewHttpErrorEvent,
  WebViewNavigation,
} from "react-native-webview/lib/WebViewTypes";
import { Lock, RefreshCw, ShieldCheck } from "lucide-react-native";
import { ENV } from "@/config/env";
import { THEME } from "@/config/theme";
import { useAuth } from "@/context/AuthContext";
import {
  INJECTED_SECURITY_BRIDGE_JS,
  WIPE_WEB_SESSION_JS,
  isAllowedWebUrl,
  parseBridgeMessage,
  safeOpenExternal,
} from "@/security/webBridge";
import { razorpayService } from "@/services/razorpayService";
import { PrimaryButton } from "./PrimaryButton";
import { SecurityModal } from "./SecurityModal";

export function SecureWebShell() {
  const { syncWebSession, hasSession, lockNow, wipeSession } = useAuth();
  const webViewRef = useRef<WebView<Record<string, unknown>>>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [webLoading, setWebLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [securityOpen, setSecurityOpen] = useState(false);

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack]);

  const handleShouldStartLoad = useCallback(
    (request: ShouldStartLoadRequest): boolean => {
      const verdict = isAllowedWebUrl(request.url);
      if (verdict.allowInWebView) {
        return true;
      }
      if (verdict.openExternally) {
        safeOpenExternal(request.url);
        return false;
      }
      Alert.alert(
        "Blocked by Security Firewall",
        "External links outside IKS Finance are blocked to protect your account.",
      );
      return false;
    },
    [],
  );

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      const msg = parseBridgeMessage(event.nativeEvent.data);
      if (!msg) return;
      if (msg.type === "SESSION_SYNC") {
        syncWebSession(msg.token, msg.role).catch(() => {});
      } else if (msg.type === "SECURITY_OPEN") {
        setSecurityOpen(true);
      } else if (msg.type === "RAZORPAY_OPEN") {
        const check = razorpayService.validateBridgeOrder(msg.payload);
        if (!check.valid || !check.order) {
          Alert.alert("Razorpay Payment", check.reason || "Payment unavailable.");
          return;
        }
        Alert.alert(
          "Razorpay Order Ready",
          `Verified Order ${check.order.order_id} (${Math.round((check.order.amount_paise || 0) / 100)} INR). Native Razorpay SDK checkout will open here once linked.`,
        );
      }
    },
    [syncWebSession],
  );

  const handleWipeSession = useCallback(async () => {
    await wipeSession();
    const view = webViewRef.current as
      | (WebView<Record<string, unknown>> & {
          clearCache?: (includeDiskFiles: boolean) => void;
        })
      | null;
    view?.clearCache?.(true);
    view?.injectJavaScript(WIPE_WEB_SESSION_JS);
  }, [wipeSession]);

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safe}>
      <View style={styles.securityStrip}>
        <TouchableOpacity
          onPress={() => setSecurityOpen(true)}
          style={styles.stripPill}
          accessibilityLabel="Open Security Status"
        >
          <ShieldCheck size={14} color="#d8eee3" />
          <Text style={styles.stripText}>IKS Finance · Secured</Text>
        </TouchableOpacity>
        <View style={styles.stripActions}>
          {hasSession && (
            <TouchableOpacity
              onPress={lockNow}
              style={styles.stripIconBtn}
              accessibilityLabel="Lock App"
            >
              <Lock size={15} color="#ffffff" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => {
              setLoadError(null);
              webViewRef.current?.reload();
            }}
            style={styles.stripIconBtn}
            accessibilityLabel="Reload"
          >
            <RefreshCw size={15} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.webWrap}>
        {loadError ? (
          <View style={styles.errorState}>
            <Text style={styles.errorTitle}>Connection Interrupted</Text>
            <Text style={styles.errorDesc}>{loadError}</Text>
            <PrimaryButton
              label="Retry Connection"
              onPress={() => {
                setLoadError(null);
                webViewRef.current?.reload();
              }}
            />
          </View>
        ) : (
          <WebView<Record<string, unknown>>
            ref={webViewRef}
            source={{ uri: ENV.apiBaseUrl }}
            originWhitelist={[ENV.apiBaseUrl, "https://*.razorpay.com"]}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
            injectedJavaScript={INJECTED_SECURITY_BRIDGE_JS}
            onMessage={handleMessage}
            onNavigationStateChange={(navState: WebViewNavigation) =>
              setCanGoBack(navState.canGoBack)
            }
            onLoadStart={() => setWebLoading(true)}
            onLoadEnd={() => setWebLoading(false)}
            onError={(e: WebViewErrorEvent) => {
              setWebLoading(false);
              setLoadError(
                e.nativeEvent.description ||
                  "Unable to reach IKS Finance server over HTTPS.",
              );
            }}
            onHttpError={(e: WebViewHttpErrorEvent) => {
              if (e.nativeEvent.statusCode >= 500) {
                setLoadError(
                  `Server temporarily unavailable (${e.nativeEvent.statusCode}).`,
                );
              }
            }}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled={false}
            thirdPartyCookiesEnabled={false}
            setSupportMultipleWindows={false}
            allowFileAccess={false}
            allowUniversalAccessFromFileURLs={false}
            mixedContentMode="never"
            webviewDebuggingEnabled={__DEV__}
            pullToRefreshEnabled
            allowsBackForwardNavigationGestures
            style={styles.webview}
          />
        )}

        {webLoading && !loadError && (
          <View pointerEvents="none" style={styles.loadingBar}>
            <ActivityIndicator size="small" color={THEME.colors.pine} />
          </View>
        )}
      </View>

      <SecurityModal
        visible={securityOpen}
        onClose={() => setSecurityOpen(false)}
        onReloadWeb={() => webViewRef.current?.reload()}
        onWipeSession={handleWipeSession}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.pineDark,
  },
  securityStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: 6,
    backgroundColor: THEME.colors.pineDark,
  },
  stripPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: THEME.radius.pill,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  stripText: {
    color: "#e6f4ee",
    fontSize: 12,
    fontWeight: "600",
  },
  stripActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stripIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.12)",
    justifyContent: "center",
    alignItems: "center",
  },
  webWrap: {
    flex: 1,
    backgroundColor: THEME.colors.paper,
  },
  webview: {
    flex: 1,
    backgroundColor: THEME.colors.paper,
  },
  loadingBar: {
    position: "absolute",
    top: 8,
    right: 12,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 999,
    padding: 6,
  },
  errorState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: THEME.spacing.xl,
    gap: THEME.spacing.md,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: THEME.colors.ink,
  },
  errorDesc: {
    fontSize: 14,
    color: THEME.colors.textSecondary,
    textAlign: "center",
  },
});
