import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { THEME } from "@/config/theme";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { BiometricLockGate } from "@/components/BiometricLockGate";
import { SecureWebShell } from "@/components/SecureWebShell";
import { useScreenSecurity } from "@/security/screenProtection";

function MainApp() {
  const { isBackgroundMasked } = useScreenSecurity(true);
  const {
    hasSession,
    isLoading,
    isLocked,
    lockError,
    unlockWithBiometrics,
    wipeSession,
  } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={THEME.colors.pine} />
      </View>
    );
  }

  const showMask = isLocked || (hasSession && isBackgroundMasked);

  return (
    <View style={styles.root}>
      <SecureWebShell />
      {showMask && (
        <BiometricLockGate
          isBackgroundMasked={hasSession && isBackgroundMasked && !isLocked}
          errorMessage={lockError}
          onUnlock={unlockWithBiometrics}
          onSignOut={wipeSession}
        />
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: THEME.colors.paper,
  },
});
