import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { ShieldCheck, Lock } from "lucide-react-native";
import { THEME } from "@/config/theme";
import { PrimaryButton } from "./PrimaryButton";

interface Props {
  isBackgroundMasked?: boolean;
  errorMessage?: string;
  onUnlock: () => void;
  onSignOut: () => void;
}

export function BiometricLockGate({
  isBackgroundMasked = false,
  errorMessage,
  onUnlock,
  onSignOut,
}: Props) {
  return (
    <View style={styles.backdrop}>
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          {isBackgroundMasked ? (
            <ShieldCheck size={32} color={THEME.colors.pine} />
          ) : (
            <Lock size={30} color={THEME.colors.pine} />
          )}
        </View>
        <Text style={styles.title}>IKS Finance Protected</Text>
        <Text style={styles.subtitle}>
          {isBackgroundMasked
            ? "Sensitive financial information is hidden while the app is inactive."
            : "Verify with Face ID, Fingerprint, or Device PIN to access your account."}
        </Text>
        {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}
        {!isBackgroundMasked && (
          <View style={styles.actions}>
            <PrimaryButton label="Unlock Account" onPress={onUnlock} />
            <PrimaryButton
              label="Sign Out Instead"
              variant="secondary"
              onPress={onSignOut}
            />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: THEME.colors.pineDark,
    justifyContent: "center",
    alignItems: "center",
    padding: THEME.spacing.xl,
    zIndex: 999,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radius.lg,
    padding: THEME.spacing.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: THEME.colors.pineSoft,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: THEME.spacing.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: THEME.colors.ink,
    marginBottom: THEME.spacing.sm,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: THEME.colors.textSecondary,
    textAlign: "center",
    marginBottom: THEME.spacing.lg,
  },
  error: {
    fontSize: 13,
    color: THEME.colors.danger,
    textAlign: "center",
    marginBottom: THEME.spacing.md,
  },
  actions: {
    width: "100%",
    gap: THEME.spacing.sm,
  },
});
