import { ENV } from "@/config/env";

/**
 * Security-first Razorpay bridge for the IKS Finance Native Shell.
 *
 * SECURITY INVARIANTS WHEN RAZORPAY IS ENABLED:
 * 1. NEVER place Razorpay Key Secret inside mobile/. Only public `EXPO_PUBLIC_RAZORPAY_KEY_ID` lives client-side.
 * 2. Web UI triggers `window.IKS_MOBILE_BRIDGE.openRazorpayCheckout({ order_id, amount_paise, currency, due_id, ... })`
 *    where `order_id` and `amount_paise` are created by the FastAPI server (`POST /api/payments/razorpay/order`).
 * 3. Native shell opens `react-native-razorpay` SDK (added once switching to a custom dev/release build) and
 *    forwards `(razorpay_order_id, razorpay_payment_id, razorpay_signature)` to FastAPI verification
 *    (`POST /api/payments/razorpay/verify`), verified server-side via HMAC-SHA256 before marking any due `paid`.
 */

export interface RazorpayCheckoutBridgePayload {
  order_id?: string;
  amount_paise?: number;
  currency?: string;
  key_id?: string;
  name?: string;
  description?: string;
}

export const razorpayService = {
  isConfigured(): boolean {
    return Boolean(ENV.razorpayKeyId);
  },

  validateBridgeOrder(payload: Record<string, unknown>): {
    valid: boolean;
    reason?: string;
    order?: RazorpayCheckoutBridgePayload;
  } {
    const orderId = typeof payload.order_id === "string" ? payload.order_id.trim() : "";
    const amountPaise = Number(payload.amount_paise || 0);

    if (!this.isConfigured()) {
      return {
        valid: false,
        reason:
          "Razorpay public Key ID is not configured yet. Configure backend Razorpay routes and EXPO_PUBLIC_RAZORPAY_KEY_ID when ready.",
      };
    }
    if (!orderId || !Number.isFinite(amountPaise) || amountPaise <= 0) {
      return {
        valid: false,
        reason: "Invalid server payment order received from checkout.",
      };
    }
    return {
      valid: true,
      order: {
        order_id: orderId,
        amount_paise: amountPaise,
        currency: typeof payload.currency === "string" ? payload.currency : "INR",
        key_id: ENV.razorpayKeyId,
        name: "IKS Finance",
        description:
          typeof payload.description === "string"
            ? payload.description
            : "Installment Payment",
      },
    };
  },
};
