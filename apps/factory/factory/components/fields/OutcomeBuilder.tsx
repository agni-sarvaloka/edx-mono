"use client";

import type { OutcomeType } from "../../types/market";

type Props = {
  outcomeType: OutcomeType;
  outcomes: string[];
  scalarMin?: number;
  scalarMax?: number;
  scalarUnit?: string;
  onChangeType: (v: OutcomeType) => void;
  onChangeOutcomes: (v: string[]) => void;
  onChangeScalar: (min: number, max: number, unit: string) => void;
};

export function OutcomeBuilder(props: Props) {
  const { outcomeType, outcomes, scalarMin = 0, scalarMax = 100, scalarUnit = "points", onChangeType, onChangeOutcomes, onChangeScalar } = props;
  return (
    <div className="panel">
      <strong>Outcome Type</strong>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        {(["Binary", "Multi-choice", "Scalar"] as OutcomeType[]).map((t) => (
          <button key={t} type="button" className={outcomeType === t ? "tab tabActive" : "tab"} onClick={() => onChangeType(t)}>
            {t}
          </button>
        ))}
      </div>
      {outcomeType === "Binary" ? <p className="status" style={{ marginTop: 8 }}>Outcomes: Yes / No</p> : null}
      {outcomeType === "Multi-choice" ? (
        <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
          {outcomes.map((o, i) => (
            <input
              key={i}
              value={o}
              onChange={(e) => onChangeOutcomes(outcomes.map((x, idx) => (idx === i ? e.target.value : x)))}
              placeholder={`Outcome ${i + 1}`}
            />
          ))}
          <button type="button" onClick={() => outcomes.length < 6 && onChangeOutcomes([...outcomes, ""])}>
            Add outcome
          </button>
          <p className="status">Tip: outcomes should be exhaustive and non-overlapping.</p>
        </div>
      ) : null}
      {outcomeType === "Scalar" ? (
        <div className="grid" style={{ marginTop: 8 }}>
          <input type="number" value={scalarMin} onChange={(e) => onChangeScalar(Number(e.target.value), scalarMax, scalarUnit)} placeholder="Min" />
          <input type="number" value={scalarMax} onChange={(e) => onChangeScalar(scalarMin, Number(e.target.value), scalarUnit)} placeholder="Max" />
          <input value={scalarUnit} onChange={(e) => onChangeScalar(scalarMin, scalarMax, e.target.value)} placeholder="Unit" />
        </div>
      ) : null}
    </div>
  );
}
