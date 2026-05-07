"use client";

import type { CuratorProfile } from "../../types/market";

export function CuratorCard({
  curator,
  selected,
  onSelect,
  onOpen,
}: {
  curator: CuratorProfile;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
}) {
  const color = curator.approvalRate >= 80 ? "#7de18c" : curator.approvalRate >= 60 ? "#ffd28a" : "#ff8e8e";
  return (
    <div className="panel" style={{ cursor: "pointer" }} onClick={onOpen}>
      <h4 style={{ marginTop: 0 }}>{curator.name}</h4>
      <p className="status">{curator.address.slice(0, 8)}…{curator.address.slice(-4)}</p>
      <p style={{ color }}>Approval: {curator.approvalRate}%</p>
      <p className="status">Avg review: ~{curator.avgReviewHours}h · Fee: {curator.feeToken} token</p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {curator.domainTags.map((t) => <span key={t} className="factoryStepChip">{t}</span>)}
      </div>
      <button type="button" onClick={(e) => { e.stopPropagation(); onSelect(); }} style={{ marginTop: 10 }}>
        {selected ? "Selected" : "Select"}
      </button>
    </div>
  );
}
