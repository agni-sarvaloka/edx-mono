"use client";

import type { CuratorProfile } from "../../types/market";

export function CuratorDrawer({
  curator,
  open,
  onClose,
  onSelect,
}: {
  curator: CuratorProfile | null;
  open: boolean;
  onClose: () => void;
  onSelect: () => void;
}) {
  if (!open || !curator) return null;
  return (
    <div className="menuBackdrop" style={{ position: "fixed", inset: 0 }} onClick={onClose}>
      <div className="panel" style={{ width: 420, maxWidth: "92vw", margin: "80px auto 0" }} onClick={(e) => e.stopPropagation()}>
        <h3>{curator.name}</h3>
        <p className="status">{curator.address}</p>
        <ul className="metricList">
          <li><span className="metricLabel">Approval</span><span className="metricValue">{curator.approvalRate}%</span></li>
          <li><span className="metricLabel">Review time</span><span className="metricValue">~{curator.avgReviewHours}h</span></li>
          <li><span className="metricLabel">Bond</span><span className="metricValue">{curator.bondToken}</span></li>
          <li><span className="metricLabel">Queue depth</span><span className="metricValue">{curator.queueDepth}</span></li>
          <li><span className="metricLabel">Slashes</span><span className="metricValue">{curator.slashedCount}</span></li>
        </ul>
        <button type="button" onClick={onSelect}>Select this curator</button>
      </div>
    </div>
  );
}
