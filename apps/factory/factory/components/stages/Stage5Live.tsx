"use client";

import type { MarketDraftForm, MarketStatus } from "../../types/market";

export function Stage5Live({
  draft,
  status,
  onSeed,
  onClaim,
}: {
  draft: MarketDraftForm;
  status: MarketStatus;
  onSeed: () => void;
  onClaim: () => void;
}) {
  return (
    <section className="panel factoryFormPanel">
      <h2 className="sectionTitle">Stage 5 — Live Market</h2>
      <div className="panel">
        <h3 style={{ marginTop: 0 }}>{draft.questionText || "Market question"}</h3>
        <p className="status">{draft.categoryDomain} / {draft.categorySubcategory} · Status: {status}</p>
        <p className="status">Pool depth: {draft.seedAmount || 0} token · Fee: {(draft.creatorFeeBps / 100).toFixed(1)}%</p>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button">View on Markets</button>
          <button type="button">Share</button>
          <button type="button">Embed</button>
        </div>
      </div>
      {draft.seedAmount <= 0 ? (
        <div className="panel">
          <h4 style={{ marginTop: 0 }}>Liquidity Seed</h4>
          <p className="status">No initial seed was provided.</p>
          <button type="button" onClick={onSeed}>Approve + seed liquidity</button>
        </div>
      ) : null}
      <div className="panel">
        <h4 style={{ marginTop: 0 }}>Oracle Assignment</h4>
        <p className="status">Oracle: 0x8f...12a3 · Bond: 1200 token · Accuracy: 87%</p>
      </div>
      <div className="panel">
        <h4 style={{ marginTop: 0 }}>Creator Earnings</h4>
        <p><strong>Claimable:</strong> 0.0032 ETH</p>
        <p className="status">Pending: 0.0008 ETH · Claimed: 0.0120 ETH</p>
        <button type="button" onClick={onClaim}>Claim fees</button>
      </div>
    </section>
  );
}
