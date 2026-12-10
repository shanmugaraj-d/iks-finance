import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, type AppStateStatus } from "react-native";
import { ENV } from "@/config/env";
import { authenticateWithDeviceSecurity } from "@/security/biometricAuth";
import {
  clearStoredAccessToken,
  getBiometricLockPreference,
  getStoredAccessToken,
  setBiometricLockPreference,
  setStoredAccessToken,
} from "@/security/secureStorage";

interface AuthContextValue {
  hasSession: boolean;
  sessionRole: string | null;
  isLoading: boolean;
  isLocked: boolean;
  biometricEnabled: boolean;
  lockError: string;
  syncWebSession: (token: string | null, role: string | null) => Promise<void>;
  lockNow: () => void;
  wipeSession: () => Promise<void>;
  unlockWithBiometrics: () => Promise<void>;
  toggleBiometricLock: (enabled: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [hasSession, setHasSession] = useState(false);
  const [sessionRole, setSessionRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [lockError, setLockError] = useState("");
  const backgroundedAtRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [token, bioPref] = await Promise.all([
          getStoredAccessToken(),
          getBiometricLockPreference(),
        ]);
        if (!mounted) return;
        setBiometricEnabled(bioPref);
        const loggedIn = Boolean(token);
        setHasSession(loggedIn);

        if (loggedIn && bioPref) {
          setIsLocked(true);
          const check = await authenticateWithDeviceSecurity(
            "Verify identity to open IKS Finance",
          );
          if (!mounted) return;
          if (check.success) {
            setIsLocked(false);
          } else {
            setLockError(check.error || "Biometric verification required.");
          }
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (!hasSession || !biometricEnabled) return;
        if (nextState === "background" || nextState === "inactive") {
          backgroundedAtRef.current = Date.now();
        } else if (nextState === "active" && backgroundedAtRef.current !== null) {
          const elapsed = Date.now() - backgroundedAtRef.current;
          backgroundedAtRef.current = null;
          if (elapsed >= ENV.idleLockMs) {
            setLockError("");
            setIsLocked(true);
          }
        }
      },
    );
    return () => subscription.remove();
  }, [hasSession, biometricEnabled]);

  const syncWebSession = useCallback(
    async (token: string | null, role: string | null) => {
      setSessionRole(role);
      if (token && token.trim()) {
        setHasSession(true);
        await setStoredAccessToken(token);
      } else {
        setHasSession(false);
        await clearStoredAccessToken();
      }
    },
    [],
  );

  const lockNow = useCallback(() => {
    setLockError("");
    setIsLocked(true);
  }, []);

  const wipeSession = useCallback(async () => {
    setHasSession(false);
    setSessionRole(null);
    setIsLocked(false);
    setLockError("");
    await clearStoredAccessToken();
  }, []);

  const unlockWithBiometrics = useCallback(async () => {
    setLockError("");
    const res = await authenticateWithDeviceSecurity("Unlock IKS Finance");
    if (res.success) {
      setIsLocked(false);
    } else {
      setLockError(res.error || "Verification failed.");
    }
  }, []);

  const toggleBiometricLock = useCallback(async (enabled: boolean) => {
    if (enabled) {
      const check = await authenticateWithDeviceSecurity(
        "Confirm device security to enable App Lock",
      );
      if (!check.success) {
        throw new Error(check.error || "Device verification failed.");
      }
    }
    await setBiometricLockPreference(enabled);
    setBiometricEnabled(enabled);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        hasSession,
        sessionRole,
        isLoading,
        isLocked,
        biometricEnabled,
        lockError,
        syncWebSession,
        lockNow,
        wipeSession,
        unlockWithBiometrics,
        toggleBiometricLock,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
