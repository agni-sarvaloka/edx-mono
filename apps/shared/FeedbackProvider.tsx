"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

type ToastKind = "info" | "success" | "error";
type Toast = { id: number; kind: ToastKind; message: string };
type NotifyInput = { kind?: ToastKind; message: string; durationMs?: number };

type FeedbackContextValue = {
  notify: (input: NotifyInput) => void;
  pendingRequests: number;
};

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    return {
      notify: () => {},
      pendingRequests: 0,
    };
  }
  return ctx;
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams?.toString() || ""}`;
  const [pendingRequests, setPendingRequests] = useState(0);
  const [routeBusy, setRouteBusy] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastIdRef = useRef(1);

  const notify = useCallback((input: NotifyInput) => {
    const id = toastIdRef.current++;
    const durationMs = input.durationMs ?? 2200;
    const toast: Toast = { id, kind: input.kind ?? "info", message: input.message };
    setToasts((prev) => [...prev, toast]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, durationMs);
  }, []);

  useEffect(() => {
    setRouteBusy(true);
    const t = window.setTimeout(() => setRouteBusy(false), 420);
    return () => window.clearTimeout(t);
  }, [routeKey]);

  useEffect(() => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (...args) => {
      setPendingRequests((c) => c + 1);
      try {
        return await originalFetch(...args);
      } finally {
        setPendingRequests((c) => Math.max(0, c - 1));
      }
    };
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  const progressActive = routeBusy || pendingRequests > 0;
  const contextValue = useMemo(() => ({ notify, pendingRequests }), [notify, pendingRequests]);

  return (
    <FeedbackContext.Provider value={contextValue}>
      {children}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: 2,
          width: progressActive ? "100%" : "0%",
          opacity: progressActive ? 1 : 0,
          background: "linear-gradient(90deg, #9ca3af 0%, #f3f4f6 50%, #9ca3af 100%)",
          transition: "opacity 160ms ease, width 260ms ease",
          zIndex: 10000,
        }}
      />
      <div
        style={{
          position: "fixed",
          right: 14,
          bottom: 14,
          display: "grid",
          gap: 8,
          zIndex: 10001,
          maxWidth: 320,
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            style={{
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.16)",
              background:
                t.kind === "success"
                  ? "rgba(16,185,129,0.14)"
                  : t.kind === "error"
                    ? "rgba(239,68,68,0.14)"
                    : "rgba(17,24,39,0.92)",
              color: "rgba(255,255,255,0.95)",
              fontSize: "0.78rem",
              letterSpacing: "0.01em",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
            }}
          >
            {t.message}
          </div>
        ))}
      </div>
    </FeedbackContext.Provider>
  );
}
