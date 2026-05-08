"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { FiEdit3, FiGrid, FiMapPin, FiPenTool, FiSend } from "react-icons/fi";
import { WalletControl } from "../../../shared/WalletControl";
import { ProfileAvatarLink } from "../../../shared/ProfileAvatarLink";
import { AppLauncherMenu } from "../../../shared/AppLauncherMenu";
import { HeaderSearchBar } from "../../../shared/HeaderSearchBar";
import { getPreferredEvmProvider } from "../../../shared/evmProvider";
import { SidebarRailCollapseButton } from "../../../shared/SidebarRailCollapseButton";
import { SidebarRailCollapsePortal } from "../../../shared/SidebarRailCollapsePortal";
import { useRailSeamPosition } from "../../../shared/useRailSeamPosition";
import { clearWalletSession, persistWalletSession, restoreWalletSession } from "../../../shared/walletSession";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";
import { OfficeCenterNav } from "../../../shared/OfficeCenterNav";
import { SidebarCreateAction } from "../../../shared/SidebarCreateAction";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const NEWS_URL = process.env.NEXT_PUBLIC_NEWS_URL || "http://localhost:3003";
const MARKET_URL = process.env.NEXT_PUBLIC_MARKET_URL || "http://localhost:3006";
const OFFICE_URL = process.env.NEXT_PUBLIC_OFFICE_URL || "http://localhost:3007";
const ASSEMBLY_URL = process.env.NEXT_PUBLIC_ASSEMBLY_URL || "http://localhost:3002";
const FINANCE_URL = process.env.NEXT_PUBLIC_FINANCE_URL || "http://localhost:3004";

const NAV_ITEMS = [
  { key: "news", label: "EDX News", href: NEWS_URL, glyph: "N" },
  { key: "market", label: "EDX Markets", href: MARKET_URL, glyph: "M" },
  { key: "office", label: "EDX Office", href: OFFICE_URL, glyph: "◇" },
  { key: "forum", label: "EDX Assembly", href: ASSEMBLY_URL, glyph: "A" },
  { key: "reserve", label: "EDX Finance", href: FINANCE_URL, glyph: "R" },
];

type EditorialPanel = "drafts" | "desk" | "routing" | "publish";

function WireIcon({ shape }: { shape: EditorialPanel }) {
  if (shape === "drafts") return <FiPenTool size={18} aria-hidden="true" />;
  if (shape === "desk") return <FiEdit3 size={18} aria-hidden="true" />;
  if (shape === "routing") return <FiMapPin size={18} aria-hidden="true" />;
  return <FiSend size={18} aria-hidden="true" />;
}

const ROUTING = {
  columns: ["Macro", "On-chain findings", "Policy", "Regional briefs"],
  regions: ["AMER", "EMEA", "APAC"],
  markets: ["m-101 Equities desk", "m-204 Digital assets", "m-312 Capital formation"],
};

export default function NewsdeskWorkspace() {
  const activeApp = NAV_ITEMS.find((i) => i.key === "office")!;
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [isMid, setIsMid] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activePanel, setActivePanel] = useState<EditorialPanel>("drafts");
  const [recentContent, setRecentContent] = useState<any[]>([]);
  const [marketId, setMarketId] = useState("m-001");
  const [contentType, setContentType] = useState("article");
  const [uri, setUri] = useState("ipfs://sample");
  const [result, setResult] = useState<any>(null);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletChain, setWalletChain] = useState<"evm" | "solana" | "dev">("dev");
  const [walletStatus, setWalletStatus] = useState("Wallet disconnected");

  useEffect(() => {
    fetch(`${API_BASE}/reporters/content`)
      .then((res) => res.json())
      .then((items) => {
        if (Array.isArray(items)) setRecentContent(items.slice(-12).reverse());
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const session = restoreWalletSession();
    if (!session) return;
    setWalletAddress(session.address);
    setWalletChain(session.chain);
    setWalletStatus("Wallet restored.");
  }, []);

  useEffect(() => {
    if (!walletAddress) {
      clearWalletSession();
      return;
    }
    persistWalletSession(walletAddress, walletChain);
  }, [walletAddress, walletChain]);

  useEffect(() => {
    if (!menuOpen || typeof document === "undefined") return;
    document.body.classList.add("edxScrollbarLock");
    return () => document.body.classList.remove("edxScrollbarLock");
  }, [menuOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqMobile = window.matchMedia("(max-width: 900px)");
    const mqMid = window.matchMedia("(max-width: 1320px)");
    const update = () => {
      setIsMobile(mqMobile.matches);
      setIsMid(mqMid.matches);
      if (mqMobile.matches) setSidebarCollapsed(false);
    };
    update();
    mqMobile.addEventListener("change", update);
    mqMid.addEventListener("change", update);
    return () => {
      mqMobile.removeEventListener("change", update);
      mqMid.removeEventListener("change", update);
    };
  }, []);

  const shellGap = "clamp(8px, 1.1vw, 14px)";
  const collapsedRailPx = 56;
  const shellGridStyle = isMobile
    ? undefined
    : sidebarCollapsed
      ? isMid
        ? { gridTemplateColumns: `${collapsedRailPx}px minmax(0, 1fr)`, gap: shellGap }
        : { gridTemplateColumns: `${collapsedRailPx}px minmax(0, 1fr) minmax(220px, 340px)`, gap: shellGap }
      : isMid
        ? { gridTemplateColumns: "minmax(176px, 252px) minmax(0, 1fr)", gap: shellGap }
        : { gridTemplateColumns: "minmax(176px, 252px) minmax(0, 1fr) minmax(220px, 340px)", gap: shellGap };

  const railSeam = useRailSeamPosition(!isMobile, { sidebarCollapsed, isMid });

  async function submitContent(e: FormEvent) {
    e.preventDefault();
    if (!walletAddress) {
      setResult({ message: "Connect wallet first." });
      return;
    }
    const optimisticItem = {
      id: `pending-${Date.now()}`,
      marketId,
      contentType,
      uri,
      createdAt: new Date().toISOString(),
    };
    setRecentContent((prev) => [optimisticItem, ...prev].slice(0, 12));
    setResult({ message: "Submitting article..." });
    const res = await fetch(`${API_BASE}/reporters/content`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketId, contentType, uri, chain: walletChain === "dev" ? "solana" : walletChain }),
    });
    const data = await res.json();
    if (!res.ok || data?.error) {
      setRecentContent((prev) => prev.filter((item) => item.id !== optimisticItem.id));
      setResult({ message: "Publish failed", ...data });
      return;
    }
    setResult(data);
    setRecentContent((prev) => [data, ...prev.filter((item) => item.id !== optimisticItem.id)].slice(0, 12));
  }

  async function connectWallet() {
    try {
      if (walletChain === "dev") {
        const devAddress = `dev_${Math.random().toString(36).slice(2, 10)}`;
        setWalletAddress(devAddress);
        setWalletStatus("Developer wallet connected.");
        return;
      }
      if (walletChain === "evm") {
        const eth = getPreferredEvmProvider() || (window as any).ethereum;
        if (!eth?.request) return setWalletStatus("No EVM wallet found.");
        const accounts = await eth.request({ method: "eth_requestAccounts" });
        setWalletAddress(accounts?.[0] || "");
        return setWalletStatus("EVM wallet connected.");
      }
      const solana = (window as any).solana;
      if (!solana?.connect) return setWalletStatus("No Solana wallet found.");
      const r = await solana.connect();
      setWalletAddress(r?.publicKey?.toString() || "");
      setWalletStatus("Solana wallet connected.");
    } catch (err) {
      setWalletStatus(`Wallet connection failed: ${String(err)}`);
    }
  }

  function disconnectWallet() {
    setWalletAddress("");
    setWalletStatus("Wallet disconnected");
    clearWalletSession();
  }

  const sidebarPanels: { id: EditorialPanel; tip: string; label: string }[] = [
    { id: "drafts", tip: "Drafts", label: "Drafts" },
    { id: "desk", tip: "Desk", label: "Desk" },
    { id: "routing", tip: "Rails", label: "Rails" },
    { id: "publish", tip: "Publish", label: "Publish" },
  ];

  return (
    <main className="page">
      {menuOpen ? (
        <button type="button" className="menuBackdrop" aria-label="Close app switcher" onClick={() => setMenuOpen(false)} />
      ) : null}
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand" aria-label="EDX Office — Public Newsdesk">
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">Office · Newsdesk</span>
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
              <AppLauncherMenu items={NAV_ITEMS} activeKey={activeApp.key} onItemClick={() => setMenuOpen(false)} />
            ) : null}
          </div>
          <HeaderSearchBar placeholder="Search" />
          <WalletControl
            walletAddress={walletAddress}
            walletStatus={walletStatus}
            walletChain={walletChain}
            setWalletChain={setWalletChain}
            connectWallet={connectWallet}
            disconnectWallet={disconnectWallet}
          />
          <ProfileAvatarLink href="/newsdesk/profile" />
        </div>
      </header>
      <section className="workspaceShell" style={shellGridStyle}>
        <aside ref={railSeam.asideRef} className={`workspaceSidebar${sidebarCollapsed && !isMobile ? " workspaceSidebarCollapsed" : ""}`}>
          {isMobile ? (
            <div className="sidebarRailToggle" style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10 }}>
              <SidebarRailCollapseButton sidebarCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((v) => !v)} />
            </div>
          ) : railSeam.seam ? (
            <SidebarRailCollapsePortal seam={railSeam.seam}>
              <SidebarRailCollapseButton sidebarCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((v) => !v)} />
            </SidebarRailCollapsePortal>
          ) : null}

          <div className="sidebarStack">
            <SidebarCreateAction
              sidebarCollapsed={sidebarCollapsed && !isMobile}
              items={[
                { label: "New draft", href: "/newsdesk/new?type=draft" },
                { label: "Publish", href: "/newsdesk/new?type=publish" },
              ]}
            />
            {sidebarPanels.map(({ id, tip, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActivePanel(id)}
                className={activePanel === id ? "tab tabActive" : "tab"}
                title={tip}
                data-sidebar-tip={tip}
                style={{ padding: "6px 8px" }}
              >
                <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                  <span style={{ display: "inline-flex", color: "#f2f2f2" }} aria-hidden="true">
                    <WireIcon shape={id} />
                  </span>
                  {!sidebarCollapsed ? <span className="sidebarNavLabel">{label}</span> : null}
                </span>
              </button>
            ))}
          </div>

          {!sidebarCollapsed ? (
            <p className="status sidebarTitle">Reporter desk: drafts, edits, taxonomy, and syndication to EDX rails.</p>
          ) : null}
        </aside>
        <div ref={railSeam.centerRef} className="workspaceCenter">
          {activePanel === "drafts" ? (
            <section className="panel">
              <h2 className="sectionTitle">
                <WireIcon shape="drafts" /> Drafts &amp; authoring
              </h2>
              <p className="status" style={{ marginTop: 8 }}>
                Create long-form journalism and research as <strong>news</strong>, <strong>findings</strong>, and <strong>insights</strong>.
                Columns, regions, and markets are assigned before the piece leaves the desk.
              </p>
              <div className="panelSubtle" style={{ marginTop: 14 }}>
                <p className="status" style={{ margin: 0 }}>
                  Dedicated compose flow keeps reporters in a distraction-free workspace.
                </p>
                <div className="actions" style={{ marginTop: 10 }}>
                  <Link href="/newsdesk/new?type=draft" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>
                    Open new draft
                  </Link>
                </div>
              </div>
              <span className="pill" style={{ marginTop: 16, display: "inline-block" }}>
                story types
              </span>
              <ul className="topicChips" style={{ marginTop: 10 }}>
                {["Breaking news", "Deep findings", "Strategic insights", "Columns"].map((t) => (
                  <li key={t}>
                    <span className="topicChipLabel">{t}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {activePanel === "desk" ? (
            <section className="panel">
              <h2 className="sectionTitle">
                <WireIcon shape="desk" /> Editorial desk
              </h2>
              <p className="status">Peer review, fact checks, legal read, and version history before anything is syndicated.</p>
              <div className="tableWrap" style={{ marginTop: 14 }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Lane</th>
                      <th>Queue</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Copy edits</td>
                      <td>8</td>
                      <td>Regional compliance</td>
                    </tr>
                    <tr>
                      <td>Fact check</td>
                      <td>5</td>
                      <td>Reserve-linked claims</td>
                    </tr>
                    <tr>
                      <td>Legal</td>
                      <td>3</td>
                      <td>Restricted markets</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <h3 className="sectionTitle sidebarTitle">Recent ingest</h3>
              <div className="tableWrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Market</th>
                      <th>Type</th>
                      <th>URI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentContent.length === 0 ? (
                      <tr>
                        <td colSpan={4}>No records yet.</td>
                      </tr>
                    ) : (
                      recentContent.slice(0, 6).map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.marketId}</td>
                          <td>{item.contentType}</td>
                          <td>{item.uri}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {activePanel === "routing" ? (
            <section className="panel">
              <h2 className="sectionTitle">
                <WireIcon shape="routing" /> Columns · regions · markets
              </h2>
              <p className="status">Every story is surfaced on the correct column, routed through regional editors, then bound to liquidity venues.</p>
              {(["columns", "regions", "markets"] as const).map((bucket) => (
                <section key={bucket} className="panel" style={{ marginTop: 14 }}>
                  <span className="pill">{bucket}</span>
                  <ul className="topicChips" style={{ marginTop: 10 }}>
                    {ROUTING[bucket].map((label) => (
                      <li key={label}>
                        <span className="topicChipLabel">{label}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </section>
          ) : null}

          {activePanel === "publish" ? (
            <section className="panel">
              <h2 className="sectionTitle">
                <WireIcon shape="publish" /> Publish pipeline
              </h2>
              <p className="status">Finalize metadata, attest wallet identity, and push the canonical URI downstream to EDX rails.</p>
              <div className="panelSubtle">
                <p className="status" style={{ margin: 0 }}>
                  For the full wizard, jump to the dedicated publish page.
                </p>
                <div className="actions" style={{ marginTop: 8 }}>
                  <Link href="/newsdesk/new?type=publish" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>
                    Open publish page
                  </Link>
                </div>
              </div>
              <form className="panel" style={{ marginTop: 16 }} onSubmit={submitContent}>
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
                      Content envelope
                      <br />
                      <select value={contentType} onChange={(e) => setContentType(e.target.value)}>
                        <option value="article">article · news desk</option>
                        <option value="finding">finding · research pulse</option>
                        <option value="insight">insight · column</option>
                        <option value="post">post · bulletin</option>
                      </select>
                    </label>
                  </p>
                </div>
                <p>
                  <label>
                    Canonical URI
                    <br />
                    <input value={uri} onChange={(e) => setUri(e.target.value)} />
                  </label>
                </p>
                <div className="actions">
                  <button type="submit">Commit to rails</button>
                </div>
              </form>
              {result ? (
                <div className="resultCard" style={{ marginTop: 14 }}>
                  <h3 className="sectionTitle">Transmission</h3>
                  <div className="resultGrid">
                    <p>ID: {result.id || "-"}</p>
                    <p>Market: {result.marketId || "-"}</p>
                    <p>Type: {result.contentType || "-"}</p>
                    <p>Chain: {result.chain || "-"}</p>
                    <p>Status: {result.message || "-"}</p>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">Live status</h2>
          <ul className="metricList">
            <li>
              <span className="metricLabel">Wallet</span>
              <span className="metricValue">{walletAddress ? "Connected" : "Disconnected"}</span>
            </li>
            <li>
              <span className="metricLabel">Panel</span>
              <span className="metricValue">{activePanel}</span>
            </li>
            <li>
              <span className="metricLabel">Desk ingest</span>
              <span className="metricValue">{recentContent.length}</span>
            </li>
          </ul>
        </aside>
      </section>
    </main>
  );
}
