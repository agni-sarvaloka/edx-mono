"use client";

import { useState } from "react";
import type { MarketStatus } from "../../types/market";
import { ReviewStatusBanner } from "../status/ReviewStatusBanner";
import { RejectionPanel } from "../status/RejectionPanel";
import { AppealForm } from "../status/AppealForm";

export function Stage4Assembly({
  status,
  onSetStatus,
  onFix,
}: {
  status: MarketStatus;
  onSetStatus: (s: MarketStatus) => void;
  onFix: () => void;
}) {
  const [showAppeal, setShowAppeal] = useState(false);
  return (
    <section className="panel factoryFormPanel">
      <h2 className="sectionTitle">Stage 4 — Assembly Review</h2>
      <ReviewStatusBanner status={status} />
      <div className="panel">
        <p className="status">Auto-polling is mocked at 30s cadence in this flow.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" onClick={() => onSetStatus("IN_REVIEW")}>Set Under Review</button>
          <button type="button" onClick={() => onSetStatus("APPROVED")}>Set Approved</button>
          <button type="button" onClick={() => onSetStatus("REJECTED")}>Set Rejected</button>
          <button type="button" onClick={() => onSetStatus("FLAGGED")}>Set Flagged</button>
        </div>
      </div>
      {status === "REJECTED" ? (
        <>
          <RejectionPanel code="0x01" reason="Resolution condition is not specific enough." onFix={onFix} onAppeal={() => setShowAppeal(true)} />
          {showAppeal ? (
            <AppealForm
              onSubmit={() => {
                setShowAppeal(false);
                onSetStatus("APPEALING");
              }}
            />
          ) : null}
        </>
      ) : null}
    </section>
  );
}
