export type MarketStatus =
  | "DRAFT_LOCAL"
  | "DRAFT_SIGNED"
  | "PENDING_CURATOR"
  | "SUBMITTED"
  | "IN_REVIEW"
  | "APPROVED"
  | "LISTED"
  | "REJECTED"
  | "FLAGGED"
  | "APPEALING"
  | "RESOLVED";

export type LintResult = {
  severity: "error" | "warn";
  code: string;
  message: string;
};

export type OutcomeType = "Binary" | "Multi-choice" | "Scalar";
export type SourceType = "Official" | "News" | "API" | "On-chain";
export type FieldStageStatus = "incomplete" | "active" | "complete" | "error";

export type ScalarRange = {
  min: number;
  max: number;
  unit: string;
};

export type EdgeCaseSelections = {
  sourceUnavailable: "No Contest" | "Extend by 48h" | "Default to NO";
  eventCancelled: "No Contest" | "Default to NO";
  outcomeAmbiguous: "No Contest" | "Escalate to Assembly";
};

export type MarketDraftForm = {
  draftId: string;
  priorDraftId?: string;
  questionText: string;
  categoryDomain: string;
  categorySubcategory: string;
  secondaryTag?: string;
  categoryId: number;
  outcomeType: OutcomeType;
  outcomes: string[];
  scalarRange?: ScalarRange;
  resolutionSourceType: SourceType;
  resolutionSourceUrl: string;
  resolutionSourceTitle?: string;
  resolutionSourceFavicon?: string;
  secondarySourceUrl?: string;
  resolutionCondition: string;
  edgeCases: EdgeCaseSelections;
  closesAtUnix: number;
  resolveDeadlineUnix: number;
  timezone: string;
  seedAmount: number;
  seedAllocationBps: number[];
  creatorFeeBps: number;
  authorAddress?: string;
  authorSig?: string;
  ipfsCid?: string;
  curatorAddress?: string;
  curatorFee?: number;
  submittedTxHash?: string;
  questionHash?: string;
  resolutionRuleHash?: string;
  updatedAt: number;
  createdAt: number;
};

export type MarketDraftPayload = {
  question_hash: string;
  category_id: number;
  outcome_set: string[];
  resolution_rule_hash: string;
  closes_at_unix: number;
  resolve_deadline_unix: number;
  creator_fee_bps: number;
  seed_amount: string;
  seed_allocation: number[];
  ipfs_cid: string;
  author: string;
  author_sig: string;
};

export type CuratorProfile = {
  address: string;
  name: string;
  approvalRate: number;
  avgReviewHours: number;
  bondToken: number;
  feeToken: number;
  domainTags: string[];
  slashedCount: number;
  queueDepth: number;
};
