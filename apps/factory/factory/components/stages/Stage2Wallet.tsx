"use client";

import { useState } from "react";
import { useGasEstimate } from "../../hooks/useGasEstimate";

export function Stage2Wallet({
  walletAddress,
  onConnect,
  onSign,
  signed,
}: {
  walletAddress: string;
  onConnect: () => Promise<void>;
  onSign: () => Promise<void>;
  signed: boolean;
}) {
  const [speed, setSpeed] = useState<"slow" | "standard" | "fast">("standard");
  const gas = useGasEstimate(0.2, speed);
  return (
    <section className="panel factoryFormPanel">
      <h2 className="sectionTitle">Stage 2 — Wallet + Authorship Sign</h2>
      <div className="panel">
        <p className="status">{walletAddress ? `Connected: ${walletAddress.slice(0, 8)}…${walletAddress.slice(-4)}` : "Wallet not connected."}</p>
        <button type="button" onClick={() => void onConnect()}>{walletAddress ? "Reconnect wallet" : "Connect wallet"}</button>
      </div>
      <div className="panel">
        <p className="status">No gas required — this is a signature only.</p>
        <pre style={{ whiteSpace: "pre-wrap" }}>
Domain: EDX
Action: Claim authorship of market draft
Author: {walletAddress || "—"}
        </pre>
        <button type="button" onClick={() => void onSign()} disabled={!walletAddress || signed}>
          {signed ? "Signed" : "Sign EIP-712 Draft Authorship"}
        </button>
      </div>
      <div className="panel">
        <h4 style={{ marginTop: 0 }}>Gas estimate</h4>
        <div style={{ display: "flex", gap: 8 }}>
          {(["slow", "standard", "fast"] as const).map((s) => (
            <button key={s} type="button" className={speed === s ? "tab tabActive" : "tab"} onClick={() => setSpeed(s)}>{s}</button>
          ))}
        </div>
        <ul className="metricList">
          <li><span className="metricLabel">Submission tx</span><span className="metricValue">{gas.submission.toFixed(4)} ETH</span></li>
          <li><span className="metricLabel">Curator bond lock</span><span className="metricValue">{gas.curatorBond.toFixed(4)} ETH</span></li>
          <li><span className="metricLabel">Oracle assignment</span><span className="metricValue">{gas.oracle.toFixed(4)} ETH</span></li>
          <li><span className="metricLabel">Total ({speed})</span><span className="metricValue">{gas.total.toFixed(4)} ETH · {gas.eta}</span></li>
        </ul>
      </div>
    </section>
  );
}
