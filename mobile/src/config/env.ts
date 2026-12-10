import Constants from "expo-constants";

const DEFAULT_PROD_API_URL = "https://iks-finance.onrender.com";

function readRawApiUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const extraUrl =
    (Constants.expoConfig?.extra?.apiUrl as string | undefined)?.trim() ?? "";
  return (envUrl || extraUrl || DEFAULT_PROD_API_URL).replace(/\/+$/, "");
}

function assertSecureTransport(url: string): string {
  const allowLocalHttp =
    __DEV__ && process.env.EXPO_PUBLIC_ALLOW_INSECURE_LOCAL_API === "true";

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("Invalid API base URL configuration.");
  }

  if (parsed.protocol === "https:") {
    return parsed.origin;
  }

  const isLocalHost =
    parsed.hostname === "127.0.0.1" ||
    parsed.hostname === "localhost" ||
    parsed.hostname === "10.0.2.2" ||
    /^192\.168\.\d+\.\d+$/.test(parsed.hostname);

  if (parsed.protocol === "http:" && allowLocalHttp && isLocalHost) {
    return parsed.origin;
  }

  throw new Error(
    "Insecure API transport blocked: HTTPS is required for IKS Finance mobile requests.",
  );
}

export const ENV = {
  get apiBaseUrl(): string {
    return assertSecureTransport(readRawApiUrl());
  },
  requestTimeoutMs: 20_000,
  idleLockMs: 60_000,
  razorpayKeyId: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID?.trim() || "",
} as const;
