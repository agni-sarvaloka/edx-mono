"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { FiGrid } from "react-icons/fi";
import { BrandGeoCluster } from "../../../../shared/BrandGeoCluster";
import { OfficeCenterNav } from "../../../../shared/OfficeCenterNav";
import { AppLauncherMenu, type AppLauncherItem } from "../../../../shared/AppLauncherMenu";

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

export default function BroadcastStudioNewPage() {
  const [flow, setFlow] = useState<"episode" | "assets">("episode");
  const [title, setTitle] = useState("");
  const [format, setFormat] = useState("16:9");
  const [bundleName, setBundleName] = useState("");
  const [status, setStatus] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("type");
    setFlow(t === "assets" ? "assets" : "episode");
  }, []);

  useEffect(() => {
    if (!menuOpen || typeof document === "undefined") return;
    document.body.classList.add("edxScrollbarLock");
    return () => document.body.classList.remove("edxScrollbarLock");
  }, [menuOpen]);

  function submitEpisode(e: FormEvent) {
    e.preventDefault();
    setStatus(`Episode scaffold queued: ${title || "Untitled"} · ${format} (mock).`);
  }

  function submitAssets(e: FormEvent) {
    e.preventDefault();
    setStatus(`Asset bundle registered: ${bundleName || "Unnamed reel pack"} (mock).`);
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
              <span className="brandApp">{flow === "assets" ? "Asset bundle" : "New episode"}</span>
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
          <Link href="/broadcast-studio" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>
            Back to Studio
          </Link>
        </div>
      </header>
      <section className="workspaceShell">
        <aside className="workspaceSidebar panel">
          <h2 className="sectionTitle">Create</h2>
          <p className="status">
            {flow === "assets"
              ? "Describe reels, overlays, lower-thirds, and music beds for ingestion."
              : "Plan anchors, captions, beats, and market tags before upload."}
          </p>
        </aside>
        <div className="workspaceCenter">
          {flow === "episode" ? (
            <section className="panel">
              <form onSubmit={submitEpisode}>
                <p>
                  <label>
                    Episode title
                    <br />
                    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Market wrap · AMER open" />
                  </label>
                </p>
                <p>
                  <label>
                    Master format
                    <br />
                    <select value={format} onChange={(e) => setFormat(e.target.value)}>
                      <option value="16:9">16:9 broadcast</option>
                      <option value="9:16">9:16 vertical</option>
                      <option value="1:1">1:1 social card</option>
                    </select>
                  </label>
                </p>
                <p>
                  <label>
                    Beat sheet
                    <br />
                    <textarea rows={6} style={{ width: "100%" }} placeholder="Cuts, overlays, captions, influencer talking points..." />
                  </label>
                </p>
                <div className="actions">
                  <button type="submit">Stage episode</button>
                </div>
                {status ? <p className="status">{status}</p> : null}
              </form>
            </section>
          ) : (
            <section className="panel">
              <form onSubmit={submitAssets}>
                <p>
                  <label>
                    Bundle name
                    <br />
                    <input value={bundleName} onChange={(e) => setBundleName(e.target.value)} placeholder="Regional explainers batch 07" />
                  </label>
                </p>
                <p>
                  <label>
                    Ingest checklist
                    <br />
                    <textarea rows={6} style={{ width: "100%" }} placeholder="Licenses, color grade LUT, captions locale..." />
                  </label>
                </p>
                <div className="actions">
                  <button type="submit">Register bundle</button>
                </div>
                {status ? <p className="status">{status}</p> : null}
              </form>
            </section>
          )}
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">Context</h2>
          <p className="status">Flow: {flow}</p>
        </aside>
      </section>
    </main>
  );
}
