"use client";

export function TxStatusTracker({ step, txHash }: { step: 1 | 2 | 3; txHash?: string }) {
  const labels = ["Awaiting signature", "Broadcasting", "Confirmed"];
  return (
    <div className="panel">
      <h4 style={{ marginTop: 0 }}>Transaction Status</h4>
      <ol style={{ margin: 0, paddingLeft: 18 }}>
        {labels.map((l, i) => (
          <li key={l} style={{ opacity: i + 1 <= step ? 1 : 0.5 }}>{l}</li>
        ))}
      </ol>
      {txHash ? <p className="status">Tx: {txHash.slice(0, 12)}…</p> : null}
    </div>
  );
}
