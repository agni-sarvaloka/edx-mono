"use client";

import { useEffect, useState } from "react";
import { FiBarChart2, FiCompass, FiEdit3, FiGrid } from "react-icons/fi";
import { WalletControl } from "../../shared/WalletControl";
import { ProfileAvatarLink } from "../../shared/ProfileAvatarLink";
import { AppLauncherMenu } from "../../shared/AppLauncherMenu";
import { SidebarRailCollapseButton } from "../../shared/SidebarRailCollapseButton";
import { SidebarRailCollapsePortal } from "../../shared/SidebarRailCollapsePortal";
import { useRailSeamPosition } from "../../shared/useRailSeamPosition";
import { HeaderSearchBar } from "../../shared/HeaderSearchBar";
import { HowItWorksTrigger } from "../../shared/HowItWorksTrigger";
import { HeaderNotifications } from "../../shared/HeaderNotifications";
import { getPreferredEvmProvider } from "../../shared/evmProvider";
import { clearWalletSession, persistWalletSession, restoreWalletSession } from "../../shared/walletSession";
import { BrandGeoCluster } from "../../shared/BrandGeoCluster";
import { OfficeCenterNav } from "../../shared/OfficeCenterNav";
import { SidebarCreateAction } from "../../shared/SidebarCreateAction";
import { FactoryCreateFlowInline } from "./FactoryCreateFlowInline";
import { useWorkspaceShellHeight } from "../../shared/useWorkspaceShellHeight";
import { localAppUrl } from "../../shared/localAppUrl";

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

export default function FactoryPage() {
  const activeApp = NAV_ITEMS.find((item) => item.key === "office")!;
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMid, setIsMid] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [module, setModule] = useState<"create" | "explore" | "dashboard">("create");
  const [country] = useState("IN");
  const [activeMarketCountByCountry, setActiveMarketCountByCountry] = useState<Record<string, number>>({
    IN: 21,
    US: 25,
    FR: 13,
    SG: 9,
  });
  const [liveMarkets, setLiveMarkets] = useState<Array<{ id: string; title: string; country: string; status: string }>>([]);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletChain, setWalletChain] = useState<"evm" | "solana" | "dev">("dev");
  const [walletStatus, setWalletStatus] = useState("Wallet disconnected");
  const [showCreateFlow, setShowCreateFlow] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/markets/live`).then((res) => res.json()).then((markets) => {
      if (!Array.isArray(markets)) return;
      const counts: Record<string, number> = {};
      for (const market of markets) counts[market.country] = (counts[market.country] || 0) + 1;
      setActiveMarketCountByCountry((prev) => ({ ...prev, ...counts }));
      setLiveMarkets(
        markets.slice(0, 6).map((m) => ({
          id: String(m.id || ""),
          title: String(m.title || "Untitled market"),
          country: String(m.country || "NA"),
          status: String(m.status || "Live"),
        })),
      );
    }).catch(() => {});
  }, []);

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

  const shellGap = "clamp(8px, 1.1vw, 14px)";
  const collapsedRailPx = 56;
  const shellGridStyle = isMobile
    ? undefined
    : sidebarCollapsed
      ? isMid
        ? { gridTemplateColumns: `${collapsedRailPx}px minmax(0, 1fr)`, gap: shellGap }
        : { gridTemplateColumns: `${collapsedRailPx}px minmax(0, 1fr)`, gap: shellGap }
      : { gridTemplateColumns: "minmax(176px, 252px) minmax(0, 1fr)", gap: shellGap };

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
      {menuOpen ? <button type="button" className="menuBackdrop" aria-label="Close app switcher" onClick={() => setMenuOpen(false)} /> : null}
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand" aria-label={activeApp.label}>
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">{activeApp.label.replace(/^EDX\s+/i, "")}</span>
            </div>
          </BrandGeoCluster>
        </div>
        <OfficeCenterNav />
        <div className="topbarRight">
          <div className="menuWrap">
            <button type="button" className="menuButton" onClick={() => setMenuOpen((v) => !v)} aria-label="Open app launcher"><FiGrid size={15} aria-hidden="true" /></button>
            {menuOpen ? <AppLauncherMenu items={NAV_ITEMS} activeKey={activeApp.key} onItemClick={() => setMenuOpen(false)} /> : null}
          </div>
          {!isMobile ? <HeaderSearchBar placeholder="Search" /> : null}
          <HeaderNotifications />
          {!isMobile ? <HowItWorksTrigger /> : null}
          {!isMobile ? (
            <WalletControl walletAddress={walletAddress} walletStatus={walletStatus} walletChain={walletChain} setWalletChain={setWalletChain} connectWallet={connectWallet} disconnectWallet={disconnectWallet} />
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
              items={[
                {
                  label: "New market",
                  onClick: () => {
                    setModule("create");
                    setShowCreateFlow(true);
                  },
                },
              ]}
            />
            <button type="button" className={module === "dashboard" ? "tab tabActive" : "tab"} title="Dashboard analytics" data-sidebar-tip="Dashboard analytics" style={{ padding: "6px 8px" }} onClick={() => setModule("dashboard")}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span aria-hidden="true" style={{ display: "inline-flex", color: "#f2f2f2" }}><FiBarChart2 size={18} /></span>
                <span className="sidebarNavLabel">Dashboard</span>
              </span>
            </button>
            <button type="button" className={module === "explore" ? "tab tabActive" : "tab"} title="Browse markets" data-sidebar-tip="Browse markets" style={{ padding: "6px 8px" }} onClick={() => setModule("explore")}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span aria-hidden="true" style={{ display: "inline-flex", color: "#f2f2f2" }}><FiCompass size={18} /></span>
                <span className="sidebarNavLabel">Browse markets</span>
              </span>
            </button>
            <button type="button" className={module === "create" ? "tab tabActive" : "tab"} title="Create market" data-sidebar-tip="Create market" style={{ padding: "6px 8px" }} onClick={() => setModule("create")}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span aria-hidden="true" style={{ display: "inline-flex", color: "#f2f2f2" }}><FiEdit3 size={18} /></span>
                <span className="sidebarNavLabel">Create market</span>
              </span>
            </button>
            {isMobile ? (
              <div className="mobileBottomNavItem mobileBottomWalletItem">
                <WalletControl walletAddress={walletAddress} walletStatus={walletStatus} walletChain={walletChain} setWalletChain={setWalletChain} connectWallet={connectWallet} disconnectWallet={disconnectWallet} compact />
                <span className="sidebarNavLabel">Wallet</span>
              </div>
            ) : null}
          </div>
          {!sidebarCollapsed ? (
            <p className="status sidebarTitle">
              {module === "create"
                ? "Use Office to create and submit new markets."
                : module === "explore"
                  ? "Browse live market snapshots and current activity."
                  : "View market analytics and ecosystem coverage."}
            </p>
          ) : null}
        </aside>

        <div ref={railSeam.centerRef} className="workspaceCenter">
          <section className="panel factoryGuidePanel">
            <div className="factoryHero">
              {module === "create" ? (
                <>
                  <h2 className="factoryHeadline">Create Market</h2>
                  <p className="factorySubhead">Define and submit a new market from Office.</p>
                </>
              ) : module === "explore" ? (
                <>
                  <h2 className="factoryHeadline">Browse Markets</h2>
                  <p className="factorySubhead">Auto-populated live markets for discovery and quick review.</p>
                </>
              ) : (
                <>
                  <h2 className="factoryHeadline">Dashboard</h2>
                  <p className="factorySubhead">Analytics overview of active market coverage and status mix.</p>
                </>
              )}
            </div>

            {module === "create" ? (
              <div className="factoryGuideActions factoryGuideActionsHero">
                <button
                  type="button"
                  className="factoryPrimaryAction"
                  onClick={() => setShowCreateFlow(true)}
                  style={{ border: 0 }}
                >
                  Create Market
                </button>
              </div>
            ) : null}

            {module === "create" && showCreateFlow ? (
              <FactoryCreateFlowInline walletAddress={walletAddress} walletChain={walletChain} onCreated={() => setModule("explore")} />
            ) : null}

            {module === "explore" ? (
              <div style={{ marginTop: 18, display: "grid", gap: 10 }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                    gap: 10,
                  }}
                >
                  {liveMarkets.length > 0 ? (
                    liveMarkets.map((m) => (
                      <article
                        key={m.id}
                        style={{
                          border: "1px solid rgba(255,255,255,0.12)",
                          borderRadius: 12,
                          padding: "10px 12px",
                          background: "rgba(255,255,255,0.03)",
                          display: "grid",
                          gap: 6,
                        }}
                      >
                        <p style={{ margin: 0, fontSize: "0.64rem", opacity: 0.7, letterSpacing: "0.05em", textTransform: "uppercase" }}>
                          {m.country} · {m.status}
                        </p>
                        <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 700 }}>{m.title}</p>
                        <p style={{ margin: 0, fontSize: "0.74rem", opacity: 0.7, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                          {m.id}
                        </p>
                      </article>
                    ))
                  ) : (
                    <article
                      style={{
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 12,
                        padding: "12px",
                        background: "rgba(255,255,255,0.02)",
                        fontSize: "0.84rem",
                        opacity: 0.8,
                      }}
                    >
                      No live markets available yet.
                    </article>
                  )}
                </div>
              </div>
            ) : null}

            {module === "dashboard" ? (
              <div style={{ marginTop: 18, display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
                <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "10px 12px", background: "rgba(255,255,255,0.03)" }}>
                  <p style={{ margin: 0, fontSize: "0.66rem", opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.05em" }}>Live markets</p>
                  <p style={{ margin: "6px 0 0", fontSize: "1.3rem", fontWeight: 800 }}>{liveMarkets.length}</p>
                </article>
                <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "10px 12px", background: "rgba(255,255,255,0.03)" }}>
                  <p style={{ margin: 0, fontSize: "0.66rem", opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.05em" }}>IN active markets</p>
                  <p style={{ margin: "6px 0 0", fontSize: "1.3rem", fontWeight: 800 }}>{activeMarketCountByCountry.IN ?? 0}</p>
                </article>
                <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "10px 12px", background: "rgba(255,255,255,0.03)" }}>
                  <p style={{ margin: 0, fontSize: "0.66rem", opacity: 0.7, textTransform: "uppercase", letterSpacing: "0.05em" }}>US active markets</p>
                  <p style={{ margin: "6px 0 0", fontSize: "1.3rem", fontWeight: 800 }}>{activeMarketCountByCountry.US ?? 0}</p>
                </article>
              </div>
            ) : null}
          </section>
        </div>
      </section>
    </main>
  );
}
