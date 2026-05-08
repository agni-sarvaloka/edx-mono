"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FiBookOpen, FiChevronDown, FiCode, FiFolder, FiGrid, FiLayers } from "react-icons/fi";
import { WalletControl } from "../../shared/WalletControl";
import { ProfileAvatarLink } from "../../shared/ProfileAvatarLink";
import { AppLauncherMenu } from "../../shared/AppLauncherMenu";
import { HeaderSearchBar } from "../../shared/HeaderSearchBar";
import { HowItWorksTrigger } from "../../shared/HowItWorksTrigger";
import { HeaderNotifications } from "../../shared/HeaderNotifications";
import { getPreferredEvmProvider } from "../../shared/evmProvider";
import { SidebarRailCollapseButton } from "../../shared/SidebarRailCollapseButton";
import { SidebarRailCollapsePortal } from "../../shared/SidebarRailCollapsePortal";
import { useRailSeamPosition } from "../../shared/useRailSeamPosition";
import { clearWalletSession, persistWalletSession, restoreWalletSession } from "../../shared/walletSession";
import { BrandGeoCluster } from "../../shared/BrandGeoCluster";
import { SidebarCreateAction } from "../../shared/SidebarCreateAction";
import { useWorkspaceShellHeight } from "../../shared/useWorkspaceShellHeight";
import { localAppUrl } from "../../shared/localAppUrl";

const NEWS_URL = localAppUrl(process.env.NEXT_PUBLIC_NEWS_URL, 3003);
const MARKET_URL = localAppUrl(process.env.NEXT_PUBLIC_MARKET_URL, 3006);
const OFFICE_URL = localAppUrl(process.env.NEXT_PUBLIC_OFFICE_URL, 3007);
const ASSEMBLY_URL = localAppUrl(process.env.NEXT_PUBLIC_ASSEMBLY_URL, 3002);
const FINANCE_URL = localAppUrl(process.env.NEXT_PUBLIC_FINANCE_URL, 3004);

const NAV_ITEMS = [
  { key: "news", label: "EDX News", href: NEWS_URL, glyph: "N" },
  { key: "market", label: "EDX Markets", href: MARKET_URL, glyph: "M" },
  { key: "office", label: "EDX Office", href: OFFICE_URL, glyph: "◇" },
  { key: "forum", label: "EDX Assembly", href: ASSEMBLY_URL, glyph: "A" },
  { key: "reserve", label: "EDX Finance", href: FINANCE_URL, glyph: "R" },
];

function WireIcon({ shape }: { shape: "technical" | "dev" | "guides" | "section" }) {
  if (shape === "technical") return <FiBookOpen size={18} aria-hidden="true" />;
  if (shape === "dev") return <FiCode size={18} aria-hidden="true" />;
  if (shape === "guides") return <FiFolder size={18} aria-hidden="true" />;
  if (shape === "section") return <FiLayers size={18} aria-hidden="true" />;
  return <FiGrid size={18} aria-hidden="true" />;
}

const categories = [
  { id: "technical-docs", title: "Technical Documentations", items: ["Architecture", "Contracts", "Tokenomics"] },
  { id: "dev-docs", title: "Developer Documentations", items: ["API Reference", "SDK", "Webhooks"] },
  { id: "kb-tutorials", title: "Tutorials", items: ["Quickstarts", "Integration walkthroughs", "Local environment"] },
  { id: "kb-guides", title: "Guides", items: ["Integrations", "Governance participation", "Best practices"] },
  { id: "kb-faq", title: "FAQ's", items: ["Account & wallet", "Trading & settlements", "API keys & limits"] },
  { id: "kb-helpdesk", title: "Helpdesk", items: ["Open a ticket", "Status & incidents", "SLA & response times"] },
];

export default function DocsPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [isMid, setIsMid] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [activePanel, setActivePanel] = useState<"catalog" | "ops">("catalog");
  type HeaderDocsNav = null | "documentations" | "knowledgebase";
  const [headerDocsNavOpen, setHeaderDocsNavOpen] = useState<HeaderDocsNav>(null);
  const headerDocsNavRef = useRef<HTMLDivElement>(null);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletChain, setWalletChain] = useState<"evm" | "solana" | "dev">("dev");
  const [walletStatus, setWalletStatus] = useState("Wallet disconnected");

  const visibleCategories = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return categories
      .filter((c) => activeCategory === "all" || c.id === activeCategory)
      .map((c) => ({
        ...c,
        items: c.items.filter((item) => item.toLowerCase().includes(normalized)),
      }))
      .filter((c) => c.items.length > 0 || normalized.length === 0);
  }, [activeCategory, query]);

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
    if (menuOpen) setHeaderDocsNavOpen(null);
  }, [menuOpen]);

  useEffect(() => {
    if (headerDocsNavOpen === null || typeof document === "undefined") return;
    function handlePointerDown(e: MouseEvent | TouchEvent) {
      const el = headerDocsNavRef.current;
      if (el && !el.contains(e.target as Node)) setHeaderDocsNavOpen(null);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [headerDocsNavOpen]);

  const documentationsCategoriesActive =
    activeCategory === "technical-docs" || activeCategory === "dev-docs";
  const knowledgebaseCategoriesActive =
    activeCategory === "kb-tutorials" ||
    activeCategory === "kb-guides" ||
    activeCategory === "kb-faq" ||
    activeCategory === "kb-helpdesk";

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
  const { pageStyle, shellStyle } = useWorkspaceShellHeight(shellGridStyle);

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
      const result = await solana.connect();
      setWalletAddress(result?.publicKey?.toString() || "");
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

  return (
    <main className="page" style={pageStyle}>
      {menuOpen ? (
        <button type="button" className="menuBackdrop" aria-label="Close app switcher" onClick={() => setMenuOpen(false)} />
      ) : null}
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand" aria-label="EDX Docs">
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">Docs</span>
            </div>
          </BrandGeoCluster>
        </div>
        <div ref={headerDocsNavRef} className="topbarCenterNav docsHeaderNavRoot">
          <div className="docsHeaderNavCluster">
            <button
              type="button"
              className={`docsHeaderNavTrigger${documentationsCategoriesActive ? " docsHeaderNavTriggerActive" : ""}${headerDocsNavOpen === "documentations" ? " docsHeaderNavTriggerOpen" : ""}`}
              aria-expanded={headerDocsNavOpen === "documentations"}
              aria-haspopup="menu"
              onClick={() =>
                setHeaderDocsNavOpen((v) => (v === "documentations" ? null : "documentations"))
              }
            >
              Documentations
              <FiChevronDown size={14} aria-hidden="true" className="docsHeaderNavChevron" />
            </button>
            {headerDocsNavOpen === "documentations" ? (
              <div role="menu" aria-label="Documentations" className="docsHeaderNavDropdown">
                <button
                  type="button"
                  role="menuitem"
                  className={`docsHeaderNavSubItem${activeCategory === "technical-docs" ? " docsHeaderNavSubItemActive" : ""}`}
                  onClick={() => {
                    setActiveCategory("technical-docs");
                    setActivePanel("catalog");
                    setHeaderDocsNavOpen(null);
                  }}
                >
                  Technical Documentations
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={`docsHeaderNavSubItem${activeCategory === "dev-docs" ? " docsHeaderNavSubItemActive" : ""}`}
                  onClick={() => {
                    setActiveCategory("dev-docs");
                    setActivePanel("catalog");
                    setHeaderDocsNavOpen(null);
                  }}
                >
                  Developer Documentations
                </button>
              </div>
            ) : null}
          </div>
          <div className="docsHeaderNavCluster">
            <button
              type="button"
              className={`docsHeaderNavTrigger${knowledgebaseCategoriesActive ? " docsHeaderNavTriggerActive" : ""}${headerDocsNavOpen === "knowledgebase" ? " docsHeaderNavTriggerOpen" : ""}`}
              aria-expanded={headerDocsNavOpen === "knowledgebase"}
              aria-haspopup="menu"
              onClick={() =>
                setHeaderDocsNavOpen((v) => (v === "knowledgebase" ? null : "knowledgebase"))
              }
            >
              Knowledgebase
              <FiChevronDown size={14} aria-hidden="true" className="docsHeaderNavChevron" />
            </button>
            {headerDocsNavOpen === "knowledgebase" ? (
              <div role="menu" aria-label="Knowledgebase" className="docsHeaderNavDropdown">
                <button
                  type="button"
                  role="menuitem"
                  className={`docsHeaderNavSubItem${activeCategory === "kb-tutorials" ? " docsHeaderNavSubItemActive" : ""}`}
                  onClick={() => {
                    setActiveCategory("kb-tutorials");
                    setActivePanel("catalog");
                    setHeaderDocsNavOpen(null);
                  }}
                >
                  Tutorials
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={`docsHeaderNavSubItem${activeCategory === "kb-guides" ? " docsHeaderNavSubItemActive" : ""}`}
                  onClick={() => {
                    setActiveCategory("kb-guides");
                    setActivePanel("catalog");
                    setHeaderDocsNavOpen(null);
                  }}
                >
                  Guides
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={`docsHeaderNavSubItem${activeCategory === "kb-faq" ? " docsHeaderNavSubItemActive" : ""}`}
                  onClick={() => {
                    setActiveCategory("kb-faq");
                    setActivePanel("catalog");
                    setHeaderDocsNavOpen(null);
                  }}
                >
                  FAQ&apos;s
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={`docsHeaderNavSubItem${activeCategory === "kb-helpdesk" ? " docsHeaderNavSubItemActive" : ""}`}
                  onClick={() => {
                    setActiveCategory("kb-helpdesk");
                    setActivePanel("catalog");
                    setHeaderDocsNavOpen(null);
                  }}
                >
                  Helpdesk
                </button>
              </div>
            ) : null}
          </div>
        </div>
        <div className="topbarRight">
          <div className="menuWrap">
            <button type="button" className="menuButton" onClick={() => setMenuOpen((v) => !v)} aria-label="Open app launcher">
              <FiGrid size={18} aria-hidden="true" />
            </button>
            {menuOpen ? (
              <AppLauncherMenu items={NAV_ITEMS} activeKey="" onItemClick={() => setMenuOpen(false)} />
            ) : null}
          </div>
          {!isMobile ? <HeaderSearchBar placeholder="Search" /> : null}
          <HeaderNotifications />
          {!isMobile ? <HowItWorksTrigger /> : null}
          {!isMobile ? (
            <WalletControl
              walletAddress={walletAddress}
              walletStatus={walletStatus}
              walletChain={walletChain}
              setWalletChain={setWalletChain}
              connectWallet={connectWallet}
              disconnectWallet={disconnectWallet}
            />
          ) : null}
          <ProfileAvatarLink />
        </div>
      </header>
      {isMobile ? (
        <div className="mobileSearchBarStrip" aria-label="Search bar">
          <div className="mobileSearchBarStripInner">
            <HeaderSearchBar placeholder="Search" />
            <HowItWorksTrigger />
          </div>
        </div>
      ) : null}
      <section className="workspaceShell" style={shellStyle}>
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
              items={[{ label: "Documentation search", href: "/new?type=search" }]}
            />
            <button
              type="button"
              onClick={() => setActivePanel("catalog")}
              className={activePanel === "catalog" ? "tab tabActive" : "tab"}
              title="Catalog"
              data-sidebar-tip="Catalog"
              style={{ padding: "6px 8px" }}
            >
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span style={{ display: "inline-flex", color: "#5a5a5a" }} aria-hidden="true">
                  <WireIcon shape="section" />
                </span>
                <span className="sidebarNavLabel">Catalog</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActivePanel("ops")}
              className={activePanel === "ops" ? "tab tabActive" : "tab"}
              title="Ops"
              data-sidebar-tip="Ops"
              style={{ padding: "6px 8px" }}
            >
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span style={{ display: "inline-flex", color: "#5a5a5a" }} aria-hidden="true">
                  <WireIcon shape="dev" />
                </span>
                <span className="sidebarNavLabel">Ops</span>
              </span>
            </button>
            {isMobile ? (
              <div className="mobileBottomNavItem mobileBottomWalletItem">
                <WalletControl
                  walletAddress={walletAddress}
                  walletStatus={walletStatus}
                  walletChain={walletChain}
                  setWalletChain={setWalletChain}
                  connectWallet={connectWallet}
                  disconnectWallet={disconnectWallet}
                  compact
                />
                <span className="sidebarNavLabel">Wallet</span>
              </div>
            ) : null}
          </div>

          {!sidebarCollapsed ? <p className="status sidebarTitle">Filter docs by category and search query.</p> : null}
        </aside>
        <div ref={railSeam.centerRef} className="workspaceCenter">
          {activePanel === "catalog" ? (
            <>
              <div className="toolbar">
                <select value={activeCategory} onChange={(e) => setActiveCategory(e.target.value)}>
                  <option value="all">All</option>
                  {categories.map((c) => (<option key={c.id} value={c.id}>{c.title}</option>))}
                </select>
                <Link href="/new?type=search" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>
                  Open Docs Search Page
                </Link>
              </div>
              {visibleCategories.map((c) => (
                <section key={c.id} className="panel">
                  <span className="pill">{c.id}</span>
                  <h2><WireIcon shape="section" /> {c.title}</h2>
                  <ul className="topicChips">
                    {c.items.map((item) => (
                      <li key={item}>
                        <span className="topicChipLabel">{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </>
          ) : (
            <section className="panel">
              <h2 className="sectionTitle">Docs Delivery Pipeline</h2>
              <div className="tableWrap">
                <table className="table">
                  <thead><tr><th>Lane</th><th>Open</th><th>SLA</th></tr></thead>
                  <tbody>
                    <tr><td>Technical docs updates</td><td>6</td><td>1d</td></tr>
                    <tr><td>API reference sync</td><td>4</td><td>4h</td></tr>
                    <tr><td>Guide revisions</td><td>9</td><td>12h</td></tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">Live Status</h2>
          <ul className="metricList">
            <li><span className="metricLabel">Wallet</span><span className="metricValue">{walletAddress ? "Connected" : "Disconnected"}</span></li>
            <li><span className="metricLabel">Panel</span><span className="metricValue">{activePanel}</span></li>
            <li><span className="metricLabel">Visible sections</span><span className="metricValue">{visibleCategories.length}</span></li>
          </ul>
          <h2 className="sectionTitle sidebarTitle">Sources</h2>
          <p className="status">API source: docs/api/openapi-v1.yaml</p>
        </aside>
      </section>
    </main>
  );
}
