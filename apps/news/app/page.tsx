"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import {
  FiActivity,
  FiAlertTriangle,
  FiClock,
  FiCode,
  FiCpu,
  FiFileText,
  FiGlobe,
  FiGrid,
  FiMenu,
  FiPlus,
  FiLayers,
  FiLifeBuoy,
  FiSend,
  FiShield,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import { WalletControl } from "../../shared/WalletControl";
import { ProfileAvatarLink } from "../../shared/ProfileAvatarLink";
import { AppLauncherMenu } from "../../shared/AppLauncherMenu";
import { HeaderSearchBar } from "../../shared/HeaderSearchBar";
import { HowItWorksTrigger } from "../../shared/HowItWorksTrigger";
import { HeaderNotifications } from "../../shared/HeaderNotifications";
import { useWorkspaceShellHeight } from "../../shared/useWorkspaceShellHeight";
import { localAppUrl } from "../../shared/localAppUrl";
import { getPreferredEvmProvider } from "../../shared/evmProvider";
import { SidebarRailCollapseButton } from "../../shared/SidebarRailCollapseButton";
import { useRailSeamPosition } from "../../shared/useRailSeamPosition";
import { clearWalletSession, persistWalletSession, restoreWalletSession } from "../../shared/walletSession";
import { BrandGeoCluster } from "../../shared/BrandGeoCluster";
import { SidebarCreateAction } from "../../shared/SidebarCreateAction";
import { EdxSiteFooter } from "../../shared/EdxSiteFooter";

const API_BASE = localAppUrl(process.env.NEXT_PUBLIC_API_URL, 4000);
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

function WireIcon({ shape }: { shape: "submitted" | "score" | "epoch" | "publish" }) {
  if (shape === "submitted") return <FiFileText size={18} aria-hidden="true" />;
  if (shape === "score") return <FiTrendingUp size={18} aria-hidden="true" />;
  if (shape === "epoch") return <FiClock size={18} aria-hidden="true" />;
  return <FiSend size={18} aria-hidden="true" />;
}

export default function NewsPage() {
  const activeApp = NAV_ITEMS.find((i) => i.key === "news")!;
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [isMid, setIsMid] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [headerSection, setHeaderSection] = useState<"journals" | "premiers">("journals");
  const [newsCategory, setNewsCategory] = useState("All");
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [visibleCategoryCount, setVisibleCategoryCount] = useState(4);
  const [mobileActionMenuOpen, setMobileActionMenuOpen] = useState(false);
  const [marketId, setMarketId] = useState("m-001");
  const [contentType, setContentType] = useState("article");
  const [uri, setUri] = useState("ipfs://sample");
  const [result, setResult] = useState<any>(null);
  const [recentContent, setRecentContent] = useState<any[]>([]);
  const [activePanel, setActivePanel] = useState<"publish" | "recent">("publish");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletChain, setWalletChain] = useState<"evm" | "solana" | "dev">("dev");
  const [walletStatus, setWalletStatus] = useState("Wallet disconnected");
  const marketTape = [
    { symbol: "BTC", price: "$81,096", move: "-0.9%" },
    { symbol: "ETH", price: "$2,327", move: "-1.8%" },
    { symbol: "SOL", price: "$88.66", move: "-1.4%" },
    { symbol: "XRP", price: "$1.41", move: "-0.9%" },
    { symbol: "DOGE", price: "$0.19", move: "-1.2%" },
  ];
  const leftHeadlines = [
    "Kenyan Court detains operator over $440M crypto fraud probe",
    "Kraken launches US spot margin trading with up to 10x leverage",
    "Prediction market fight deepens as states push back on federal scope",
    "Coinbase adds gold and silver perpetuals with USDC collateral",
  ];
  const rightBriefs = [
    "Solana treasury desk raises on-chain reporting cadence",
    "Market cap index swings as macro prints miss expectations",
    "Reporter desk flags three high-volatility event contracts",
  ];
  const newsCategories = [
    { label: "All", Icon: FiGrid },
    { label: "Markets", Icon: FiTrendingUp },
    { label: "Policy", Icon: FiFileText },
    { label: "Regulation", Icon: FiAlertTriangle },
    { label: "Macro", Icon: FiActivity },
    { label: "Technology", Icon: FiCode },
    { label: "Web3", Icon: FiLayers },
    { label: "AI", Icon: FiCpu },
    { label: "Security", Icon: FiShield },
    { label: "Treasury", Icon: FiGlobe },
    { label: "Governance", Icon: FiUsers },
    { label: "Gaming", Icon: FiLifeBuoy },
    { label: "DeFi", Icon: FiClock },
    { label: "Startups", Icon: FiSend },
  ];

  useEffect(() => {
    fetch(`${API_BASE}/reporters/content`)
      .then((res) => res.json())
      .then((items) => {
        if (Array.isArray(items)) setRecentContent(items.slice(-8).reverse());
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

  useEffect(() => {
    if (typeof window === "undefined") return;
    const updateVisible = () => {
      const w = window.innerWidth;
      if (w <= 360) setVisibleCategoryCount(2);
      else if (w <= 420) setVisibleCategoryCount(3);
      else setVisibleCategoryCount(4);
    };
    updateVisible();
    window.addEventListener("resize", updateVisible);
    return () => window.removeEventListener("resize", updateVisible);
  }, []);

  useEffect(() => {
    if (!isMobile) setMobileActionMenuOpen(false);
  }, [isMobile]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const header = document.querySelector("main.page > header.topbar") as HTMLElement | null;
    if (!header) return;
    const hr = header.getBoundingClientRect();
    if (isMobile) {
      document.documentElement.style.setProperty("--news-header-live-h", `${Math.round(hr.height)}px`);
    }
  }, [isMobile, headerSection, menuOpen]);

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
    setRecentContent((prev) => [optimisticItem, ...prev].slice(0, 8));
    setResult({ message: "Submitting content..." });
    const res = await fetch(`${API_BASE}/reporters/content`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketId, contentType, uri, chain: walletChain === "dev" ? "solana" : walletChain }),
    });
    const data = await res.json();
    if (!res.ok || data?.error) {
      setRecentContent((prev) => prev.filter((item) => item.id !== optimisticItem.id));
      setResult({ message: "Submit failed", ...data });
      return;
    }
    setResult(data);
    setRecentContent((prev) => [data, ...prev.filter((item) => item.id !== optimisticItem.id)].slice(0, 8));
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

  const { pageStyle, shellStyle } = useWorkspaceShellHeight(shellGridStyle);

  return (
      <main className="page" style={pageStyle}>
      {menuOpen ? (
        <button type="button" className="menuBackdrop" aria-label="Close app switcher" onClick={() => setMenuOpen(false)} />
      ) : null}
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand" aria-label={activeApp.label}><span className="brandCore">EDX</span><span className="brandDivider" aria-hidden="true" /><span className="brandApp">{activeApp.label.replace(/^EDX\s+/i, "")}</span></div>
          </BrandGeoCluster>
        </div>
        <nav className="topbarCenterNav" aria-label="News sections">
          <button
            type="button"
            className={`consoleHeaderNavItem${headerSection === "journals" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => {
              setHeaderSection("journals");
              setActivePanel("publish");
            }}
          >
            Journals
          </button>
          <button
            type="button"
            className={`consoleHeaderNavItem${headerSection === "premiers" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => {
              setHeaderSection("premiers");
              setActivePanel("recent");
            }}
          >
            Premiers
          </button>
        </nav>
        <div className="topbarRight">
          <div className="menuWrap">
            <button type="button" className="menuButton" onClick={() => setMenuOpen((v) => !v)} aria-label="Open app launcher">
              <FiGrid size={18} aria-hidden="true" />
            </button>
            {menuOpen ? (
              <AppLauncherMenu items={NAV_ITEMS} activeKey={activeApp.key} onItemClick={() => setMenuOpen(false)} />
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
      <div className="newsCategorySlick" aria-label="News categories">
        <div className="newsCategorySlickInner">
          {(isMobile ? newsCategories.slice(0, visibleCategoryCount) : newsCategories).map(({ label, Icon }) => (
            <button
              key={label}
              type="button"
              className={newsCategory === label ? "newsCategoryChip newsCategoryChipActive" : "newsCategoryChip"}
              onClick={() => {
                setNewsCategory(label);
                setCategoryMenuOpen(false);
              }}
            >
              <Icon size={14} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
          {isMobile && newsCategories.length > visibleCategoryCount ? (
            <button
              type="button"
              className="newsCategoryChip"
              aria-label="Open category menu"
              onClick={() => setCategoryMenuOpen((v) => !v)}
            >
              <FiMenu size={14} aria-hidden="true" />
              <span>More</span>
            </button>
          ) : null}
        </div>
        {isMobile && categoryMenuOpen ? (
          <div
            style={{
              position: "absolute",
              right: 8,
              top: "calc(100% + 6px)",
              zIndex: 95,
              display: "grid",
              gap: 6,
              width: "min(220px, calc(100vw - 16px))",
              maxHeight: "46vh",
              overflowY: "auto",
              padding: "8px",
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.18)",
              background: "#3f3f3f",
              boxShadow: "0 10px 24px rgba(0,0,0,0.32)",
            }}
          >
            {newsCategories.map(({ label, Icon }) => (
              <button
                key={`menu-${label}`}
                type="button"
                className={newsCategory === label ? "newsCategoryChip newsCategoryChipActive" : "newsCategoryChip"}
                onClick={() => {
                  setNewsCategory(label);
                  setCategoryMenuOpen(false);
                }}
                style={{ justifyContent: "flex-start" }}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>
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
          <div className="sidebarRailToggle" style={{ display: "flex", alignItems: "center", justifyContent: isMobile ? "flex-end" : "center", gap: 10 }}>
            <SidebarRailCollapseButton sidebarCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed((v) => !v)} />
          </div>

          <div className="sidebarStack">
            {isMobile ? (
              <>
                <button
                  type="button"
                  className={headerSection === "journals" ? "tab tabActive mobileBottomNavItem" : "tab mobileBottomNavItem"}
                  title="Journals"
                  onClick={() => {
                    setHeaderSection("journals");
                    setActivePanel("publish");
                  }}
                >
                  <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                    <FiFileText size={18} aria-hidden="true" />
                    <span className="sidebarNavLabel">Journals</span>
                  </span>
                </button>
                <button
                  type="button"
                  className={headerSection === "premiers" ? "tab tabActive mobileBottomNavItem" : "tab mobileBottomNavItem"}
                  title="Premiers"
                  onClick={() => {
                    setHeaderSection("premiers");
                    setActivePanel("recent");
                  }}
                >
                  <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                    <FiTrendingUp size={18} aria-hidden="true" />
                    <span className="sidebarNavLabel">Premiers</span>
                  </span>
                </button>
                <div className="mobileBottomActionHubWrap">
                  <button
                    type="button"
                    className="mobileBottomActionHub"
                    aria-label="Open newsroom actions"
                    onClick={() => setMobileActionMenuOpen((v) => !v)}
                  >
                    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                      <FiPlus size={18} aria-hidden="true" />
                      <span className="sidebarNavLabel">Actions</span>
                    </span>
                  </button>
                  {mobileActionMenuOpen ? (
                    <div className="mobileBottomActionMenu">
                      <Link
                        href="/new?type=publish"
                        className="mobileBottomActionMenuItem"
                        onClick={() => setMobileActionMenuOpen(false)}
                      >
                        <WireIcon shape="publish" />
                        <span>Publish story</span>
                      </Link>
                      <button
                        type="button"
                        className="mobileBottomActionMenuItem"
                        onClick={() => {
                          setActivePanel("publish");
                          setMobileActionMenuOpen(false);
                        }}
                      >
                        <WireIcon shape="publish" />
                        <span>Publish queue</span>
                      </button>
                      <button
                        type="button"
                        className="mobileBottomActionMenuItem"
                        onClick={() => {
                          setActivePanel("recent");
                          setMobileActionMenuOpen(false);
                        }}
                      >
                        <WireIcon shape="submitted" />
                        <span>Recent stories</span>
                      </button>
                    </div>
                  ) : null}
                </div>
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
              </>
            ) : (
              <>
                <SidebarCreateAction
                  sidebarCollapsed={sidebarCollapsed && !isMobile}
                  items={[{ label: "Publish story", href: "/new?type=publish" }]}
                />
                <button
                  type="button"
                  onClick={() => setActivePanel("publish")}
                  className={activePanel === "publish" ? "tab tabActive" : "tab"}
                  title="Publish"
                  data-sidebar-tip="Publish"
                  style={{ padding: "6px 8px" }}
                >
                  <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                    <span style={{ display: "inline-flex", color: "#5a5a5a" }} aria-hidden="true">
                      <WireIcon shape="publish" />
                    </span>
                    <span className="sidebarNavLabel">Publish</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActivePanel("recent")}
                  className={activePanel === "recent" ? "tab tabActive" : "tab"}
                  title="Recent"
                  data-sidebar-tip="Recent"
                  style={{ padding: "6px 8px" }}
                >
                  <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                    <span style={{ display: "inline-flex", color: "#5a5a5a" }} aria-hidden="true">
                      <WireIcon shape="submitted" />
                    </span>
                    <span className="sidebarNavLabel">Recent</span>
                  </span>
                </button>
              </>
            )}
          </div>

          {!sidebarCollapsed ? <p className="status sidebarTitle">Use Publish to submit, Recent to verify results.</p> : null}
        </aside>
        <div ref={railSeam.centerRef} className="workspaceCenter">
          {activePanel === "publish" ? (
            <section className="panel">
              <div className="newsPortalTopline">
                <span className="newsPortalTag">EDX Newswire</span>
                <div className="newsPortalMarquee">
                  {marketTape.map((item) => (
                    <span key={item.symbol} className="newsPortalTickerItem">
                      <strong>{item.symbol}</strong> {item.price} <em>{item.move}</em>
                    </span>
                  ))}
                </div>
              </div>
              <div className="newsPortalGrid">
                <aside className="newsPortalColLeft">
                  <h3 className="sectionTitle">Latest News</h3>
                  <ul className="feedList">
                    {leftHeadlines.map((headline) => (
                      <li key={headline}>
                        <p className="feedMessage">{headline}</p>
                      </li>
                    ))}
                  </ul>
                </aside>
                <article className="newsPortalHero">
                  <p className="feedSource">Featured</p>
                  <h2 className="sectionTitle" style={{ fontSize: "1.1rem" }}>
                    Polymarket odds hit 20% for US confirmation of alien life in 2026
                  </h2>
                  <p className="status">
                    The latest event derivatives market is accelerating in volume as new evidence trackers and curation panels
                    attract institutional participants.
                  </p>
                  <div className="actions" style={{ marginTop: 8 }}>
                    <Link href="/new?type=publish" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>
                      Publish Story
                    </Link>
                    <button
                      type="button"
                      style={{ marginTop: 0 }}
                      onClick={() =>
                        setResult({
                          id: `draft-${Date.now()}`,
                          marketId,
                          contentType,
                          chain: walletChain === "dev" ? "solana" : walletChain,
                          message: "Draft staged in newsroom queue.",
                        })
                      }
                    >
                      Push sample update
                    </button>
                  </div>
                  {result ? (
                    <div className="resultCard" style={{ marginTop: 10 }}>
                      <div className="resultGrid">
                        <p>ID: {result.id || "-"}</p>
                        <p>Market: {result.marketId || "-"}</p>
                        <p>Type: {result.contentType || "-"}</p>
                        <p>Chain: {result.chain || "-"}</p>
                      </div>
                    </div>
                  ) : null}
                </article>
                <aside className="newsPortalColRight">
                  <h3 className="sectionTitle">Market Brief</h3>
                  <ul className="feedList">
                    {rightBriefs.map((item) => (
                      <li key={item}>
                        <p className="feedMessage">{item}</p>
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>
            </section>
          ) : (
            <section className="panel">
              <h2 className="sectionTitle">Recent Submissions</h2>
              <div className="tableWrap">
                <table className="table">
                  <thead><tr><th>ID</th><th>Market</th><th>Type</th><th>URI</th><th>Timestamp</th></tr></thead>
                  <tbody>{recentContent.map((item) => (<tr key={item.id}><td>{item.id}</td><td>{item.marketId}</td><td>{item.contentType}</td><td>{item.uri}</td><td>{item.createdAt ? new Date(item.createdAt).toLocaleTimeString() : "-"}</td></tr>))}</tbody>
                </table>
              </div>
            </section>
          )}
          <EdxSiteFooter />
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">Live Status</h2>
          <ul className="metricList">
            <li><span className="metricLabel">Wallet</span><span className="metricValue">{walletAddress ? "Connected" : "Disconnected"}</span></li>
            <li><span className="metricLabel">Panel</span><span className="metricValue">{activePanel}</span></li>
            <li><span className="metricLabel">Recent records</span><span className="metricValue">{recentContent.length}</span></li>
          </ul>
        </aside>
      </section>
    </main>
  );
}
