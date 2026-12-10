import { useEffect, useState } from "react";
import { AppState, type AppStateStatus } from "react-native";
import * as ScreenCapture from "expo-screen-capture";

/**
 * Blocks screenshots & screen recordings while mounted (Android FLAG_SECURE / iOS capture guard),
 * and reports whether the app is currently backgrounded/inactive so sensitive balances can be masked.
 */
export function useScreenSecurity(active = true): { isBackgroundMasked: boolean } {
  const [isBackgroundMasked, setIsBackgroundMasked] = useState(false);

  useEffect(() => {
    if (!active) return;
    let mounted = true;

    ScreenCapture.preventScreenCaptureAsync("iks-finance-sensitive").catch(() => {
      // Safe no-op on unsupported environments (e.g. simulator)
    });

    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (!mounted) return;
        setIsBackgroundMasked(nextState !== "active");
      },
    );

    return () => {
      mounted = false;
      subscription.remove();
      ScreenCapture.allowScreenCaptureAsync("iks-finance-sensitive").catch(() => {});
    };
  }, [active]);

  return { isBackgroundMasked };
}
