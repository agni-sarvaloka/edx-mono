"use client";

import { useEffect, useState } from "react";
import type { LintResult } from "../../types/market";

type Props = {
  value: string;
  onChange: (v: string) => void;
  lints: LintResult[];
};

export function QuestionInput({ value, onChange, lints }: Props) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return (
    <div className="panel" style={{ borderLeft: "2px solid rgba(255,255,255,0.2)" }}>
      <label>
        <strong>Question Text</strong>
        <textarea
          value={local}
          placeholder="Will [subject] [outcome] by [date]?"
          onChange={(e) => {
            setLocal(e.target.value);
            onChange(e.target.value);
          }}
          rows={Math.max(2, Math.min(4, Math.ceil((local.length || 1) / 90)))}
          style={{ width: "100%", marginTop: 8 }}
        />
      </label>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.8 }}>
        <span>Cannot change after curator submits.</span>
        <span>{local.length}/280</span>
      </div>
      {lints.length ? (
        <ul style={{ marginTop: 8 }}>
          {lints.map((l) => (
            <li key={l.code} style={{ color: l.severity === "error" ? "#ff7a7a" : "#ffd28a", fontSize: 12 }}>
              [{l.severity.toUpperCase()}] {l.message}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
