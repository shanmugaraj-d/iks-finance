import * as LocalAuthentication from "expo-local-authentication";

export interface DeviceSecurityCapabilities {
  hasHardware: boolean;
  isEnrolled: boolean;
  supportedTypes: LocalAuthentication.AuthenticationType[];
}

export async function getDeviceSecurityCapabilities(): Promise<DeviceSecurityCapabilities> {
  const [hasHardware, isEnrolled, supportedTypes] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
    LocalAuthentication.supportedAuthenticationTypesAsync(),
  ]);
  return { hasHardware, isEnrolled, supportedTypes };
}

export async function authenticateWithDeviceSecurity(
  promptMessage = "Unlock IKS Finance",
): Promise<{ success: boolean; error?: string }> {
  const capabilities = await getDeviceSecurityCapabilities();
  if (!capabilities.hasHardware && !capabilities.isEnrolled) {
    // Allow access only when the device has zero lockscreen/biometric configuration
    return { success: true };
  }

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage,
    cancelLabel: "Cancel",
    fallbackLabel: "Use Device PIN",
    disableDeviceFallback: false,
  });

  if (result.success) {
    return { success: true };
  }

  return {
    success: false,
    error: result.error || "Biometric verification cancelled or failed.",
  };
}
