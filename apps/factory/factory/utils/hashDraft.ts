import { keccak256, toHex } from "viem";
import type { EdgeCaseSelections, MarketDraftForm } from "../types/market";

export function computeDraftId(question: string, authorAddress: string, timestamp: number): string {
  return keccak256(toHex(`${question}|${authorAddress}|${timestamp}`));
}

export function computeQuestionHash(question: string): string {
  return keccak256(toHex(question));
}

export function computeResolutionRuleHash(condition: string, sourceUri: string, edgeCases: EdgeCaseSelections): string {
  return keccak256(toHex(`${condition}|${sourceUri}|${JSON.stringify(edgeCases)}`));
}

export function buildPayload(draft: MarketDraftForm) {
  return {
    question_hash: draft.questionHash || computeQuestionHash(draft.questionText),
    category_id: draft.categoryId,
    outcome_set: draft.outcomeType === "Binary" ? ["Yes", "No"] : draft.outcomes,
    resolution_rule_hash:
      draft.resolutionRuleHash || computeResolutionRuleHash(draft.resolutionCondition, draft.resolutionSourceUrl, draft.edgeCases),
    closes_at_unix: draft.closesAtUnix,
    resolve_deadline_unix: draft.resolveDeadlineUnix,
    creator_fee_bps: draft.creatorFeeBps,
    seed_amount: String(Math.max(0, Math.floor(draft.seedAmount))),
    seed_allocation: draft.seedAllocationBps,
    ipfs_cid: draft.ipfsCid || "",
    author: draft.authorAddress || "",
    author_sig: draft.authorSig || "",
  };
}
