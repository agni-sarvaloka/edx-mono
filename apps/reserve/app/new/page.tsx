"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function ReserveNewPage() {
  const [epochId, setEpochId] = useState("1");
  const [status, setStatus] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/treasury/epochs/${epochId}/distribution`);
      const data = await res.json();
      setStatus(`Epoch ${data.epochId}: net fees ${data.netFees ?? 0}`);
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <BrandGeoCluster>
          <div className="brand"><span className="dot">R</span> New Epoch Lookup</div>
        </BrandGeoCluster>
        <Link href="/" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>Back to Reserve</Link>
      </header>
      <section className="workspaceShell">
        <aside className="workspaceSidebar panel">
          <h2 className="sectionTitle">Create Lookup</h2>
          <p className="status">Epoch lookup is now isolated to this dedicated page.</p>
        </aside>
        <div className="workspaceCenter">
          <section className="panel">
            <form onSubmit={submit}>
              <p><label>Epoch ID<br /><input value={epochId} onChange={(e) => setEpochId(e.target.value)} /></label></p>
              <div className="actions"><button type="submit">Lookup Epoch</button></div>
              {status ? <p className="status">{status}</p> : null}
            </form>
          </section>
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">New Entry</h2>
          <p className="status">Type: epoch lookup</p>
        </aside>
      </section>
    </main>
  );
}
