"use client";

const MAP: Record<string, string> = {
  "0x01": "Ambiguous resolution condition",
  "0x02": "Unverifiable source",
  "0x03": "Outcome set incomplete",
};

export function RejectionPanel({
  code,
  reason,
  onFix,
  onAppeal,
}: {
  code: string;
  reason: string;
  onFix: () => void;
  onAppeal: () => void;
}) {
  return (
    <div className="panel" style={{ borderLeft: "3px solid #ff7d7d" }}>
      <h4 style={{ marginTop: 0 }}>Rejected</h4>
      <p><strong>{MAP[code] || "Unknown reason"}</strong></p>
      <p className="status">{reason}</p>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={onFix}>Fix this</button>
        <button type="button" onClick={onAppeal}>Appeal this decision</button>
      </div>
    </div>
  );
}
