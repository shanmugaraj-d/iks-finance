"use client";
import { Suspense, useState, useEffect } from "react";
export default function BrowserWorkspace({ children }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    if (
      typeof window !== "undefined" &&
      window.isSecureContext &&
      "serviceWorker" in navigator
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  const loading = <div className="app-loading" role="status">Opening IKS Finance…</div>;
  return ready ? <Suspense fallback={loading}>{children}</Suspense> : loading;
}