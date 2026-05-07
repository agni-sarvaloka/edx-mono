"use client";

import type { MarketStatus } from "../../types/market";

export function ReviewStatusBanner({ status }: { status: MarketStatus }) {
  const styleByStatus: Record<string, { bg: string; text: string }> = {
    IN_REVIEW: { bg: "rgba(104,171,255,0.2)", text: "A reviewer has been assigned." },
    APPROVED: { bg: "rgba(116,224,143,0.2)", text: "Approved — listing in progress." },
    REJECTED: { bg: "rgba(255,119,119,0.2)", text: "Rejected — see details." },
    FLAGGED: { bg: "rgba(255,196,94,0.2)", text: "Flagged for additional review." },
    SUBMITTED: { bg: "rgba(200,200,200,0.2)", text: "In queue for review." },
  };
  const row = styleByStatus[status] || { bg: "rgba(200,200,200,0.2)", text: status };
  return <div className="panel" style={{ background: row.bg }}>{row.text}</div>;
}
