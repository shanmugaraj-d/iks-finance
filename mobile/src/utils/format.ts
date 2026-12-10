export function formatInr(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) {
    return "₹0";
  }
  return "₹" + num.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function maskPan(pan: string | null | undefined): string {
  if (!pan) return "Not provided";
  const cleaned = pan.trim().toUpperCase();
  if (cleaned.length < 6) return "******";
  return `${cleaned.slice(0, 2)}****${cleaned.slice(-3)}`;
}

export function maskAadhaar(aadhaar: string | null | undefined): string {
  if (!aadhaar) return "Not provided";
  const digits = aadhaar.replace(/\D/g, "");
  if (digits.length < 4) return "****";
  return `XXXX-XXXX-${digits.slice(-4)}`;
}

export function maskPhone(phone: string | null | undefined): string {
  if (!phone) return "—";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return phone;
  return `******${digits.slice(-4)}`;
}

export function sanitizeErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    const msg = err.message.trim();
    if (!msg) return "Something went wrong. Please try again.";
    // Never expose internal paths or raw stack lines to users
    if (msg.includes("Network request failed")) {
      return "Cannot reach IKS Finance server. Check your internet connection.";
    }
    if (msg.includes("Aborted")) {
      return "Request timed out. Please try again.";
    }
    return msg;
  }
  return "Unexpected error occurred. Please try again.";
}
