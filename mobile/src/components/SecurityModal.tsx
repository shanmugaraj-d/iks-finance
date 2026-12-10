import React from "react";
import { Modal, View, Text, Switch, StyleSheet, Alert } from "react-native";
import { ShieldCheck } from "lucide-react-native";
import { THEME } from "@/config/theme";
import { ENV } from "@/config/env";
import { useAuth } from "@/context/AuthContext";
import { razorpayService } from "@/services/razorpayService";
import { PrimaryButton } from "./PrimaryButton";
import { sanitizeErrorMessage } from "@/utils/format";

interface Props {
  visible: boolean;
  onClose: () => void;
  onReloadWeb: () => void;
  onWipeSession: () => void;
}

export function SecurityModal({
  visible,
  onClose,
  onReloadWeb,
  onWipeSession,
}: Props) {
  const {
    hasSession,
    sessionRole,
    biometricEnabled,
    toggleBiometricLock,
    lockNow,
  } = useAuth();

  async function handleToggleBiometrics(next: boolean) {
    try {
      await toggleBiometricLock(next);
    } catch (err) {
      Alert.alert("Security Check", sanitizeErrorMessage(err));
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <ShieldCheck size={22} color={THEME.colors.pine} />
              <Text style={styles.title}>Security & Session Shield</Text>
            </View>
            <Text style={styles.badge}>
              {ENV.apiBaseUrl.startsWith("https://") ? "HTTPS Locked" : "Dev Mode"}
            </Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoLine}>
              Origin Firewall: Restricted to {ENV.apiBaseUrl}
            </Text>
            <Text style={styles.infoLine}>
              Session Keystore: {hasSession ? `Active (${sessionRole || "User"})` : "Not signed in"}
            </Text>
            <Text style={styles.infoLine}>
              Anti-Screenshot: Active on Android & App Switcher
            </Text>
            <Text style={styles.infoLine}>
              Razorpay Bridge:{" "}
              {razorpayService.isConfigured() ? "Ready" : "Standby (Server Key Pending)"}
            </Text>
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchTextWrap}>
              <Text style={styles.switchTitle}>Biometric / PIN App Lock</Text>
              <Text style={styles.switchSub}>
                Require Face ID, Fingerprint, or PIN on launch and after 60s idle.
              </Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={handleToggleBiometrics}
              trackColor={{ true: THEME.colors.pine }}
            />
          </View>

          <View style={styles.actions}>
            {hasSession && (
              <PrimaryButton
                label="Lock App Now"
                variant="secondary"
                onPress={() => {
                  onClose();
                  lockNow();
                }}
              />
            )}
            <PrimaryButton
              label="Reload Screen"
              variant="secondary"
              onPress={() => {
                onClose();
                onReloadWeb();
              }}
            />
            {hasSession && (
              <PrimaryButton
                label="Sign Out & Wipe Session"
                variant="danger"
                onPress={() => {
                  onClose();
                  onWipeSession();
                }}
              />
            )}
            <PrimaryButton label="Close" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.48)",
    justifyContent: "flex-end",
  },
  card: {
    backgroundColor: THEME.colors.surface,
    borderTopLeftRadius: THEME.radius.lg,
    borderTopRightRadius: THEME.radius.lg,
    padding: THEME.spacing.xl,
    gap: THEME.spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: THEME.colors.ink,
  },
  badge: {
    fontSize: 11,
    fontWeight: "700",
    color: THEME.colors.pine,
    backgroundColor: THEME.colors.pineSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: THEME.radius.pill,
  },
  infoBox: {
    backgroundColor: THEME.colors.paper,
    borderRadius: THEME.radius.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    padding: THEME.spacing.md,
    gap: 4,
  },
  infoLine: {
    fontSize: 12,
    color: THEME.colors.textSecondary,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: THEME.spacing.md,
  },
  switchTextWrap: {
    flex: 1,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: THEME.colors.ink,
  },
  switchSub: {
    fontSize: 12,
    color: THEME.colors.textSecondary,
    marginTop: 2,
  },
  actions: {
    gap: THEME.spacing.sm,
    marginTop: 4,
  },
});
