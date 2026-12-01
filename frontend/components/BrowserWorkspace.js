"use client";
import { Suspense, useState, useEffect } from "react";
export default function BrowserWorkspace({ children }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const loading = <div className="app-loading" role="status">Opening Trail Finance…</div>;
  return ready ? <Suspense fallback={loading}>{children}</Suspense> : loading;
}