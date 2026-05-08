"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { FiGrid } from "react-icons/fi";
import { BrandGeoCluster } from "../../../../shared/BrandGeoCluster";
import { OfficeCenterNav } from "../../../../shared/OfficeCenterNav";
import { AppLauncherMenu, type AppLauncherItem } from "../../../../shared/AppLauncherMenu";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const NEWS_URL = process.env.NEXT_PUBLIC_NEWS_URL || "http://localhost:3003";
const MARKET_URL = process.env.NEXT_PUBLIC_MARKET_URL || "http://localhost:3006";
const OFFICE_URL = process.env.NEXT_PUBLIC_OFFICE_URL || "http://localhost:3007";
const ASSEMBLY_URL = process.env.NEXT_PUBLIC_ASSEMBLY_URL || "http://localhost:3002";
const FINANCE_URL = process.env.NEXT_PUBLIC_FINANCE_URL || "http://localhost:3004";

const NAV_ITEMS: AppLauncherItem[] = [
  { key: "news", label: "EDX News", href: NEWS_URL, glyph: "N" },
  { key: "market", label: "EDX Markets", href: MARKET_URL, glyph: "M" },
  { key: "office", label: "EDX Office", href: OFFICE_URL, glyph: "◇" },
  { key: "forum", label: "EDX Assembly", href: ASSEMBLY_URL, glyph: "A" },
  { key: "reserve", label: "EDX Finance", href: FINANCE_URL, glyph: "R" },
];

export default function NewsdeskNewPage() {
  const [flow, setFlow] = useState<"draft" | "publish">("draft");
  const [marketId, setMarketId] = useState("m-001");
  const [contentType, setContentType] = useState("article");
  const [uri, setUri] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("type");
    setFlow(t === "publish" ? "publish" : "draft");
  }, []);

  useEffect(() => {
    if (!menuOpen || typeof document === "undefined") return;
    document.body.classList.add("edxScrollbarLock");
    return () => document.body.classList.remove("edxScrollbarLock");
  }, [menuOpen]);

  async function submitPublish(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/reporters/content`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marketId, contentType, uri, chain: "solana" }),
      });
      const data = await res.json();
      setStatus(`Published: ${data.id || "-"}`);
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    }
  }

  function saveDraft(e: FormEvent) {
    e.preventDefault();
    setStatus(`Draft saved locally as “${slug || "untitled"}” (mock).`);
  }

  return (
    <main className="page">
      {menuOpen ? (
        <button type="button" className="menuBackdrop" aria-label="Close app switcher" onClick={() => setMenuOpen(false)} />
      ) : null}
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand">
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">{flow === "publish" ? "Publish to rails" : "New draft"}</span>
            </div>
          </BrandGeoCluster>
        </div>
        <OfficeCenterNav />
        <div className="topbarRight">
          <div className="menuWrap">
            <button type="button" className="menuButton" onClick={() => setMenuOpen((v) => !v)} aria-label="Open app launcher">
              <FiGrid size={15} aria-hidden="true" />
            </button>
            {menuOpen ? (
              <AppLauncherMenu items={NAV_ITEMS} activeKey="office" onItemClick={() => setMenuOpen(false)} />
            ) : null}
          </div>
          <Link href="/newsdesk" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>
            Back to Newsdesk
          </Link>
        </div>
      </header>
      <section className="workspaceShell">
        <aside className="workspaceSidebar panel">
          <h2 className="sectionTitle">Flow</h2>
          <p className="status">
            {flow === "publish"
              ? "Finalize metadata and push the canonical article URI."
              : "Capture working copy before desk review."}
          </p>
        </aside>
        <div className="workspaceCenter">
          {flow === "publish" ? (
            <section className="panel">
              <form onSubmit={submitPublish}>
                <div className="grid">
                  <p>
                    <label>
                      Market ID
                      <br />
                      <input value={marketId} onChange={(e) => setMarketId(e.target.value)} />
                    </label>
                  </p>
                  <p>
                    <label>
                      Story type
                      <br />
                      <select value={contentType} onChange={(e) => setContentType(e.target.value)}>
                        <option value="article">news · article</option>
                        <option value="finding">finding</option>
                        <option value="insight">insight · column</option>
                        <option value="post">post</option>
                      </select>
                    </label>
                  </p>
                </div>
                <p>
                  <label>
                    Canonical URI
                    <br />
                    <input value={uri} onChange={(e) => setUri(e.target.value)} placeholder="ipfs://..." />
                  </label>
                </p>
                <div className="actions">
                  <button type="submit">Commit to rails</button>
                </div>
                {status ? <p className="status">{status}</p> : null}
              </form>
            </section>
          ) : (
            <section className="panel">
              <form onSubmit={saveDraft}>
                <p>
                  <label>
                    Working title / slug
                    <br />
                    <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="column-slug / headline" />
                  </label>
                </p>
                <p>
                  <label>
                    Desk notes
                    <br />
                    <textarea rows={5} style={{ width: "100%" }} placeholder="Findings, embargo, legal flags..." />
                  </label>
                </p>
                <div className="actions">
                  <button type="submit">Save draft</button>
                </div>
                {status ? <p className="status">{status}</p> : null}
              </form>
            </section>
          )}
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">Context</h2>
          <p className="status">Type: {flow}</p>
        </aside>
      </section>
    </main>
  );
}
