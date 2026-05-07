"use client";

import { useMemo, useState } from "react";
import type { CuratorProfile, MarketDraftForm } from "../../types/market";
import { useCuratorList } from "../../hooks/useCuratorList";
import { CuratorCard } from "../curator/CuratorCard";
import { CuratorDrawer } from "../curator/CuratorDrawer";
import { FeeBreakdown } from "../curator/FeeBreakdown";
import { TxStatusTracker } from "../status/TxStatusTracker";

export function Stage3Curator({
  draft,
  onDraftChange,
  onSubmit,
  submitting,
}: {
  draft: MarketDraftForm;
  onDraftChange: (patch: Partial<MarketDraftForm>) => void;
  onSubmit: () => Promise<void>;
  submitting: boolean;
}) {
  const { curators, query, setQuery, sort, setSort } = useCuratorList();
  const [drawer, setDrawer] = useState<CuratorProfile | null>(null);
  const selectedCurator = useMemo(() => curators.find((c) => c.address === draft.curatorAddress) || null, [curators, draft.curatorAddress]);
  const [ack, setAck] = useState(false);

  return (
    <section className="panel factoryFormPanel">
      <h2 className="sectionTitle">Stage 3 — Curator Delegation + Submit</h2>
      <div className="panel">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search domain tags" />
        <select value={sort} onChange={(e) => setSort(e.target.value as "approval" | "fastest" | "lowest")}>
          <option value="approval">Approval rate</option>
          <option value="fastest">Fastest</option>
          <option value="lowest">Lowest fee</option>
        </select>
      </div>
      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        {curators.map((c) => (
          <CuratorCard
            key={c.address}
            curator={c}
            selected={draft.curatorAddress === c.address}
            onOpen={() => setDrawer(c)}
            onSelect={() => onDraftChange({ curatorAddress: c.address, curatorFee: c.feeToken })}
          />
        ))}
      </div>
      <CuratorDrawer
        curator={drawer}
        open={Boolean(drawer)}
        onClose={() => setDrawer(null)}
        onSelect={() => {
          if (drawer) onDraftChange({ curatorAddress: drawer.address, curatorFee: drawer.feeToken });
          setDrawer(null);
        }}
      />
      {selectedCurator ? <FeeBreakdown platform={0.002} curator={0.001 + selectedCurator.feeToken / 10000} gas={0.003} /> : null}
      <div className="panel">
        <h4 style={{ marginTop: 0 }}>Pre-submit preview</h4>
        <p><strong>Question:</strong> {draft.questionText || "—"}</p>
        <p><strong>Category:</strong> {draft.categoryDomain} / {draft.categorySubcategory}</p>
        <p><strong>Outcomes:</strong> {(draft.outcomeType === "Binary" ? ["Yes", "No"] : draft.outcomes).join(", ") || "—"}</p>
        <p><strong>Resolution condition:</strong> {draft.resolutionCondition || "—"}</p>
        <p><strong>Source:</strong> {draft.resolutionSourceUrl || "—"}</p>
        <p className="status" style={{ color: "#ffd28a" }}>After submission, question and resolution rule cannot be changed.</p>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
          I understand the submission fee is non-refundable if rejected.
        </label>
        <button type="button" disabled={!selectedCurator || !ack || submitting} onClick={() => void onSubmit()}>
          {submitting ? "Submitting…" : "Submit to Assembly"}
        </button>
      </div>
      {submitting || draft.submittedTxHash ? <TxStatusTracker step={draft.submittedTxHash ? 3 : 2} txHash={draft.submittedTxHash} /> : null}
    </section>
  );
}
