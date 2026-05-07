"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function NewsNewPage() {
  const [marketId, setMarketId] = useState("m-001");
  const [contentType, setContentType] = useState("article");
  const [uri, setUri] = useState("");
  const [status, setStatus] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/reporters/content`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marketId, contentType, uri, chain: "solana" }),
      });
      const data = await res.json();
      setStatus(`Content submitted: ${data.id || "-"}`);
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <BrandGeoCluster>
          <div className="brand"><span className="dot">N</span> New Content Publish</div>
        </BrandGeoCluster>
        <Link href="/" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>Back to News</Link>
      </header>
      <section className="workspaceShell">
        <aside className="workspaceSidebar panel">
          <h2 className="sectionTitle">Create Content</h2>
          <p className="status">New publish flow is available only on this dedicated page.</p>
        </aside>
        <div className="workspaceCenter">
          <section className="panel">
            <form onSubmit={submit}>
              <div className="grid">
                <p><label>Market ID<br /><input value={marketId} onChange={(e) => setMarketId(e.target.value)} /></label></p>
                <p><label>Content Type<br /><select value={contentType} onChange={(e) => setContentType(e.target.value)}><option>article</option><option>post</option><option>media</option></select></label></p>
              </div>
              <p><label>URI<br /><input value={uri} onChange={(e) => setUri(e.target.value)} /></label></p>
              <div className="actions"><button type="submit">Submit Content</button></div>
              {status ? <p className="status">{status}</p> : null}
            </form>
          </section>
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">New Entry</h2>
          <p className="status">Type: publish</p>
        </aside>
      </section>
    </main>
  );
}
