"use client";

type Props = {
  creatorFeeBps: number;
  maxBps: number;
  onChange: (bps: number) => void;
};

function projected(volume: number, bps: number) {
  return (volume * bps) / 10000;
}

export function CreatorFeeSlider({ creatorFeeBps, maxBps, onChange }: Props) {
  return (
    <div className="panel">
      <strong>Creator Fee %</strong>
      <input type="range" min={0} max={Math.min(maxBps, 200)} step={10} value={creatorFeeBps} onChange={(e) => onChange(Number(e.target.value))} />
      <p className="status">Selected: {(creatorFeeBps / 100).toFixed(1)}%</p>
      <div className="tableWrap">
        <table className="table">
          <thead>
            <tr><th>Volume</th><th>Your earnings</th></tr>
          </thead>
          <tbody>
            {[10_000, 100_000, 1_000_000].map((v) => (
              <tr key={v}>
                <td>${v.toLocaleString()}</td>
                <td>${projected(v, creatorFeeBps).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
