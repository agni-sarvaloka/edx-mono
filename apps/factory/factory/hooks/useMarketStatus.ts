"use client";

import { useEffect, useState } from "react";
import type { MarketStatus } from "../types/market";

const store = new Map<string, MarketStatus>();

export function setMarketStatus(draftId: string, status: MarketStatus) {
  if (!draftId) return;
  store.set(draftId, status);
}

export function useMarketStatus(draftId: string) {
  const [status, setStatus] = useState<MarketStatus>(store.get(draftId) || "DRAFT_LOCAL");

  useEffect(() => {
    setStatus(store.get(draftId) || "DRAFT_LOCAL");
    if (!draftId) return;
    const t = setInterval(() => setStatus(store.get(draftId) || "DRAFT_LOCAL"), 30000);
    return () => clearInterval(t);
  }, [draftId]);

  return { status, setStatus: (s: MarketStatus) => setMarketStatus(draftId, s) };
}
