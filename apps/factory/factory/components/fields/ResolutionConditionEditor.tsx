"use client";

import type { EdgeCaseSelections } from "../../types/market";

type Props = {
  value: string;
  outcomes: string[];
  sourceDomain: string;
  endDateText: string;
  edgeCases: EdgeCaseSelections;
  onChange: (value: string, edgeCases: EdgeCaseSelections) => void;
};

const SOURCE_UNAVAILABLE = ["No Contest", "Extend by 48h", "Default to NO"] as const;
const EVENT_CANCELLED = ["No Contest", "Default to NO"] as const;
const AMBIGUOUS = ["No Contest", "Escalate to Assembly"] as const;

export function ResolutionConditionEditor({ value, outcomes, sourceDomain, endDateText, edgeCases, onChange }: Props) {
  const template = `Resolves ${outcomes[0] || "[OUTCOME]"} if [CONDITION] as reported by ${sourceDomain || "[SOURCE DOMAIN]"} on or before ${endDateText || "[END DATE]"}.`;
  return (
    <div className="panel" style={{ borderLeft: "2px solid rgba(255,255,255,0.2)" }}>
      <strong>Resolution Condition</strong>
      <textarea
        value={value}
        maxLength={500}
        onFocus={() => !value && onChange(template, edgeCases)}
        onChange={(e) => onChange(e.target.value, edgeCases)}
        rows={4}
        style={{ width: "100%", marginTop: 8 }}
      />
      <p className="status">Cannot change after curator submits.</p>
      <div className="grid">
        <label>
          If source unavailable
          <select value={edgeCases.sourceUnavailable} onChange={(e) => onChange(value, { ...edgeCases, sourceUnavailable: e.target.value as EdgeCaseSelections["sourceUnavailable"] })}>
            {SOURCE_UNAVAILABLE.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label>
          If event cancelled
          <select value={edgeCases.eventCancelled} onChange={(e) => onChange(value, { ...edgeCases, eventCancelled: e.target.value as EdgeCaseSelections["eventCancelled"] })}>
            {EVENT_CANCELLED.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label>
          If ambiguous
          <select value={edgeCases.outcomeAmbiguous} onChange={(e) => onChange(value, { ...edgeCases, outcomeAmbiguous: e.target.value as EdgeCaseSelections["outcomeAmbiguous"] })}>
            {AMBIGUOUS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
      </div>
    </div>
  );
}
