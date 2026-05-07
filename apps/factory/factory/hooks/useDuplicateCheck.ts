"use client";

import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function useDuplicateCheck(questionHash: string) {
  const [duplicate, setDuplicate] = useState<{ exists: boolean; marketId?: string }>({ exists: false });

  useEffect(() => {
    let cancelled = false;
    if (!questionHash) {
      setDuplicate({ exists: false });
      return;
    }
    fetch(`${API_BASE}/markets/live`)
      .then((r) => r.json())
      .then((rows) => {
        if (cancelled || !Array.isArray(rows)) return;
        const hit = rows.find((m) => String(m.questionHash || "") === questionHash);
        if (hit) setDuplicate({ exists: true, marketId: String(hit.id || "") });
        else setDuplicate({ exists: false });
      })
      .catch(() => setDuplicate({ exists: false }));
    return () => {
      cancelled = true;
    };
  }, [questionHash]);

  return duplicate;
}
