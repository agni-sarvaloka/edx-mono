import type { MarketStatus } from "../types/market";

const allowed: Record<MarketStatus, MarketStatus[]> = {
  DRAFT_LOCAL: ["DRAFT_SIGNED"],
  DRAFT_SIGNED: ["PENDING_CURATOR"],
  PENDING_CURATOR: ["SUBMITTED"],
  SUBMITTED: ["IN_REVIEW"],
  IN_REVIEW: ["APPROVED", "REJECTED", "FLAGGED"],
  APPROVED: ["LISTED"],
  LISTED: ["RESOLVED", "FLAGGED"],
  REJECTED: ["APPEALING"],
  FLAGGED: ["IN_REVIEW", "REJECTED", "APPROVED"],
  APPEALING: ["IN_REVIEW", "REJECTED", "APPROVED"],
  RESOLVED: [],
};

export function canTransition(from: MarketStatus, to: MarketStatus): boolean {
  return allowed[from]?.includes(to) ?? false;
}

export function nextBySignal(current: MarketStatus, signal: string): MarketStatus {
  switch (signal) {
    case "signed":
      return "DRAFT_SIGNED";
    case "curator-selected":
      return "PENDING_CURATOR";
    case "submitted":
      return "SUBMITTED";
    case "review":
      return "IN_REVIEW";
    case "approved":
      return "APPROVED";
    case "listed":
      return "LISTED";
    case "rejected":
      return "REJECTED";
    case "flagged":
      return "FLAGGED";
    case "appeal":
      return "APPEALING";
    case "resolved":
      return "RESOLVED";
    default:
      return current;
  }
}
