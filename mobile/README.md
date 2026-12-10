# IKS Finance Mobile App (Hardened 1:1 Web UI Security Shell)

Structured **React Native + Expo (TypeScript)** high-security shell wrapping the **exact 1:1 IKS Finance responsive Web UI** inside an isolated `mobile/` folder (`frontend/`, `app/`, `Dockerfile`, `render.yaml` remain completely untouched).

## Architecture

```text
mobile/
  App.tsx                             # SafeAreaProvider, Screenshot Shield, Biometric Gate, SecureWebShell
  app.json / eas.json                 # Hardened Android/iOS config + EAS APK/AAB/IPA profiles
  src/
    config/                           # HTTPS transport guard & theme palette
    security/                         # Keystore/Keychain, Biometrics, Screen Capture Block, Origin Firewall Bridge
    services/                         # Razorpay-ready server-verified checkout bridge
    context/                          # Biometric App Lock + 60s idle lock + session wipe lifecycle
    components/                       # SecureWebShell, BiometricLockGate, SecurityModal, PrimaryButton
```

## Built-In Security Controls

1. **Exact Origin Firewall (`src/security/webBridge.ts`):** Only loads `https://iks-finance.onrender.com` (and verified `https://*.razorpay.com` checkout hosts), blocking external redirects, cleartext HTTP in production, `file://`, and multi-window popups, with USB WebView debugging disabled in release builds.
2. **Hardware-Backed Session & Biometric Lock (`src/security/secureStorage.ts`, `src/security/biometricAuth.ts`):** Tracks session state in `expo-secure-store` (`AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`, `allowBackup: false`), requires Face ID / Fingerprint / Device PIN on launch and after `60s` background idle, and provides instant **Lock App** / **Sign Out & Wipe Session**.
3. **Anti-Screenshot & App-Switcher Mask (`src/security/screenProtection.ts`):** Blocks screenshots and screen recordings (`FLAG_SECURE` on Android) and masks sensitive screens when switching apps.
4. **Razorpay-Ready Native Bridge (`src/services/razorpayService.ts`):** Exposes `window.IKS_MOBILE_BRIDGE.openRazorpayCheckout(...)` while enforcing server-generated Razorpay order amounts and server-side HMAC-SHA256 signature verification.

## Install Dependencies & Run

```powershell
cd mobile
npm install
npm run typecheck
npm start
```

Build Android `.apk`:

```powershell
npx eas-cli build --platform android --profile preview
```
