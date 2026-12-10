import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "iks_finance_access_token_v1";
const BIOMETRIC_PREF_KEY = "iks_finance_biometric_lock_v1";

const SECURE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export async function getStoredAccessToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY, SECURE_OPTIONS);
  } catch {
    return null;
  }
}

export async function setStoredAccessToken(token: string): Promise<void> {
  if (!token.trim()) {
    throw new Error("Refusing to store empty access token.");
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token, SECURE_OPTIONS);
}

export async function clearStoredAccessToken(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY, SECURE_OPTIONS);
  } catch {
    // Ignore missing entry during cleanup
  }
}

export async function getBiometricLockPreference(): Promise<boolean> {
  try {
    const value = await SecureStore.getItemAsync(BIOMETRIC_PREF_KEY, SECURE_OPTIONS);
    // Default ON for financial security if device supports hardware auth
    return value !== "false";
  } catch {
    return true;
  }
}

export async function setBiometricLockPreference(enabled: boolean): Promise<void> {
  await SecureStore.setItemAsync(
    BIOMETRIC_PREF_KEY,
    enabled ? "true" : "false",
    SECURE_OPTIONS,
  );
}
