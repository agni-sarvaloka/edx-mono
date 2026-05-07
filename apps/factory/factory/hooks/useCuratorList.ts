"use client";

import { useMemo, useState } from "react";
import type { CuratorProfile } from "../types/market";

const CURATORS: CuratorProfile[] = [
  { address: "0x9A2Ef6417C2f0f23f9326B9f0A4bF2a7b91E2c11", name: "Curator One", approvalRate: 86, avgReviewHours: 18, bondToken: 1200, feeToken: 20, domainTags: ["Sports", "Crypto"], slashedCount: 0, queueDepth: 4 },
  { address: "0x3f2b16Ab1a99b3E2a6F66b89A7Ce11b8fA12e0E2", name: "Curator Two", approvalRate: 72, avgReviewHours: 24, bondToken: 900, feeToken: 14, domainTags: ["Politics", "Macro"], slashedCount: 1, queueDepth: 2 },
  { address: "0x5B8A5D0f9dD4e5DAd912db4Ac44e6bA5eF14Ff88", name: "Curator Three", approvalRate: 58, avgReviewHours: 12, bondToken: 700, feeToken: 8, domainTags: ["Entertainment", "Science"], slashedCount: 2, queueDepth: 6 },
];

export function useCuratorList() {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"approval" | "fastest" | "lowest">("approval");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = CURATORS.filter((c) => !q || c.name.toLowerCase().includes(q) || c.domainTags.join(" ").toLowerCase().includes(q));
    const sorted = [...rows];
    if (sort === "approval") sorted.sort((a, b) => b.approvalRate - a.approvalRate);
    if (sort === "fastest") sorted.sort((a, b) => a.avgReviewHours - b.avgReviewHours);
    if (sort === "lowest") sorted.sort((a, b) => a.feeToken - b.feeToken);
    return sorted;
  }, [query, sort]);

  return { curators: filtered, query, setQuery, sort, setSort };
}
