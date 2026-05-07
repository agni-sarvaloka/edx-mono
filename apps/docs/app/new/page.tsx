"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";

export default function DocsNewPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    setStatus(query.trim() ? `Search prepared for: ${query}` : "Enter a query.");
  }

  return (
    <main className="page">
      <header className="topbar">
        <BrandGeoCluster>
          <div className="brand"><span className="dot">D</span> New Docs Search</div>
        </BrandGeoCluster>
        <Link href="/" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>Back to Docs</Link>
      </header>
      <section className="workspaceShell">
        <aside className="workspaceSidebar panel">
          <h2 className="sectionTitle">Create Search</h2>
          <p className="status">Docs search create flow exists only on this page.</p>
        </aside>
        <div className="workspaceCenter">
          <section className="panel">
            <form onSubmit={submit}>
              <p><label>Search Query<br /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search docs topics..." /></label></p>
              <div className="actions"><button type="submit">Prepare Search</button></div>
              {status ? <p className="status">{status}</p> : null}
            </form>
          </section>
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">New Entry</h2>
          <p className="status">Type: docs search</p>
        </aside>
      </section>
    </main>
  );
}
