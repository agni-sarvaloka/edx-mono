"use client";

type Props = {
  seedAmount: number;
  seedAllocationBps: number[];
  onChange: (seedAmount: number, allocation: number[]) => void;
  outcomes: string[];
};

export function LiquidityInput({ seedAmount, seedAllocationBps, onChange, outcomes }: Props) {
  const allocation = seedAllocationBps.length ? seedAllocationBps : outcomes.map(() => Math.floor(10000 / Math.max(outcomes.length, 1)));
  return (
    <div className="panel">
      <strong>Initial Liquidity (optional)</strong>
      <input type="number" min={0} max={10000} value={seedAmount} onChange={(e) => onChange(Number(e.target.value), allocation)} />
      <p className="status">
        {seedAmount <= 0 ? "Market starts with no liquidity." : `Initial pool depth: ${seedAmount} token`}
      </p>
      {outcomes.length > 2 ? (
        <div style={{ display: "grid", gap: 6 }}>
          {outcomes.map((o, i) => (
            <label key={`${o}-${i}`} style={{ display: "grid", gridTemplateColumns: "140px 1fr 60px", gap: 8, alignItems: "center" }}>
              <span>{o || `Outcome ${i + 1}`}</span>
              <input
                type="range"
                min={0}
                max={10000}
                value={allocation[i] || 0}
                onChange={(e) => onChange(seedAmount, allocation.map((v, idx) => (idx === i ? Number(e.target.value) : v)))}
              />
              <span>{(((allocation[i] || 0) / 10000) * 100).toFixed(1)}%</span>
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}
