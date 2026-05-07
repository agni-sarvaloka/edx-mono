"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  FiActivity,
  FiBarChart2,
  FiBriefcase,
  FiClock,
  FiDollarSign,
  FiGlobe,
  FiGrid,
  FiList,
  FiShield,
  FiTrendingUp,
} from "react-icons/fi";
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

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const NAV_ITEMS = [
  { key: "news", label: "EDX News", href: "http://localhost:3003", glyph: "N" },
  { key: "market", label: "EDX Markets", href: "http://localhost:3006", glyph: "M" },
  { key: "office", label: "EDX Office", href: "http://localhost:3007", glyph: "◇" },
  { key: "forum", label: "EDX Assembly", href: "http://localhost:3002", glyph: "A" },
  { key: "reserve", label: "EDX Finance", href: "http://localhost:3004", glyph: "R" },
];

const LIVE_MARKETS = [
  { id: "m-eth-042", title: "ETH > 6k by Q4", last: 0.62, spread: "0.8%", volume: "$1.2M", status: "Live" },
  { id: "m-btc-021", title: "BTC > 120k by Q4", last: 0.48, spread: "0.9%", volume: "$2.1M", status: "Live" },
  { id: "m-macro-103", title: "US CPI < 2.8% by Dec", last: 0.39, spread: "0.7%", volume: "$910K", status: "Live" },
  { id: "m-election-331", title: "Election outcome index > 54", last: 0.57, spread: "1.1%", volume: "$760K", status: "Live" },
];

export default function MarketPage() {
  const activeApp = NAV_ITEMS.find((i) => i.key === "market")!;
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [isMid, setIsMid] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [headerSection, setHeaderSection] = useState<"trade" | "watchlist" | "portfolio">("trade");
  const [marketCategory, setMarketCategory] = useState("All");
  const [markets, setMarkets] = useState(LIVE_MARKETS);
  const [selectedMarket, setSelectedMarket] = useState(LIVE_MARKETS[0].id);
  const [side, setSide] = useState("buy");
  const [size, setSize] = useState("100");
  const [price, setPrice] = useState("0.60");
  const [result, setResult] = useState<any>(null);
  const [tradeHistory, setTradeHistory] = useState<any[]>([]);
  const [activePanel, setActivePanel] = useState<"board" | "orders">("board");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletChain, setWalletChain] = useState<"evm" | "solana" | "dev">("dev");
  const [walletStatus, setWalletStatus] = useState("Wallet disconnected");
  const marketCategories = [
    { label: "All", Icon: FiGrid },
    { label: "Crypto", Icon: FiDollarSign },
    { label: "Macro", Icon: FiGlobe },
    { label: "Elections", Icon: FiActivity },
    { label: "Commodities", Icon: FiBriefcase },
    { label: "Volatility", Icon: FiTrendingUp },
    { label: "Hedging", Icon: FiShield },
  ];

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/markets/live`).then((res) => res.json()),
      fetch(`${API_BASE}/markets/trades`).then((res) => res.json()),
    ])
      .then(([liveMarkets, trades]) => {
        if (Array.isArray(liveMarkets) && liveMarkets.length) {
          setMarkets(liveMarkets);
          setSelectedMarket((current) => current || liveMarkets[0].id);
        }
        if (Array.isArray(trades)) setTradeHistory(trades);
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
  const { pageStyle, shellStyle } = useWorkspaceShellHeight(shellGridStyle);

  const selected = useMemo(
    () => markets.find((m) => m.id === selectedMarket) || markets[0] || LIVE_MARKETS[0],
    [selectedMarket, markets],
  );

  async function placeTrade(e: FormEvent) {
    e.preventDefault();
    if (!walletAddress) {
      setResult({ message: "Connect wallet first." });
      return;
    }
    const optimisticOrder = {
      orderId: `pending-${Date.now()}`,
      marketId: selectedMarket,
      side,
      size: Number(size),
      price: Number(price),
      status: "pending",
    };
    setTradeHistory((prev) => [optimisticOrder, ...prev].slice(0, 10));
    setResult({ message: "Submitting trade..." });
    const res = await fetch(`${API_BASE}/markets/trades`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marketId: selectedMarket, side, size: Number(size), price: Number(price), chain: walletChain === "dev" ? "evm" : walletChain }),
    });
    const data = await res.json();
    if (!res.ok || data?.error) {
      setTradeHistory((prev) => prev.filter((item) => item.orderId !== optimisticOrder.orderId));
      setResult({ message: "Trade failed", ...data });
      return;
    }
    setResult(data);
    setTradeHistory((prev) => [data, ...prev.filter((item) => item.orderId !== optimisticOrder.orderId)].slice(0, 10));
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
        <nav className="topbarCenterNav" aria-label="Market sections">
          <button
            type="button"
            className={`consoleHeaderNavItem${headerSection === "trade" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => {
              setHeaderSection("trade");
              setActivePanel("board");
            }}
          >
            Trade
          </button>
          <button
            type="button"
            className={`consoleHeaderNavItem${headerSection === "watchlist" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => setHeaderSection("watchlist")}
          >
            Watchlist
          </button>
          <button
            type="button"
            className={`consoleHeaderNavItem${headerSection === "portfolio" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => setHeaderSection("portfolio")}
          >
            Portfolio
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
          <HeaderSearchBar placeholder="Search" />
          <HeaderNotifications />
          <HowItWorksTrigger />
          <WalletControl
            walletAddress={walletAddress}
            walletStatus={walletStatus}
            walletChain={walletChain}
            setWalletChain={setWalletChain}
            connectWallet={connectWallet}
            disconnectWallet={disconnectWallet}
          />
          <ProfileAvatarLink />
        </div>
      </header>
      <div className="marketCategorySlick" aria-label="Market categories">
        <div className="marketCategorySlickInner">
          {marketCategories.map(({ label, Icon }) => (
            <button
              key={label}
              type="button"
              className={marketCategory === label ? "marketCategoryChip marketCategoryChipActive" : "marketCategoryChip"}
              onClick={() => setMarketCategory(label)}
            >
              <Icon size={14} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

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
              items={[{ label: "New trade", href: "/new?type=trade" }]}
            />
            <button
              type="button"
              onClick={() => setActivePanel("board")}
              className={activePanel === "board" ? "tab tabActive" : "tab"}
              title="Board + Ticket"
              data-sidebar-tip="Board + Ticket"
              style={{ padding: "6px 8px" }}
            >
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span style={{ display: "inline-flex", color: "#5a5a5a" }} aria-hidden="true">
                  <FiBarChart2 size={18} />
                </span>
                {!sidebarCollapsed ? <span className="sidebarNavLabel">Board + Ticket</span> : null}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActivePanel("orders")}
              className={activePanel === "orders" ? "tab tabActive" : "tab"}
              title="Recent Orders"
              data-sidebar-tip="Recent Orders"
              style={{ padding: "6px 8px" }}
            >
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span style={{ display: "inline-flex", color: "#5a5a5a" }} aria-hidden="true">
                  <FiList size={18} />
                </span>
                {!sidebarCollapsed ? <span className="sidebarNavLabel">Recent Orders</span> : null}
              </span>
            </button>
          </div>

          {!sidebarCollapsed ? <p className="status sidebarTitle">Pick a view and execute directly from center workspace.</p> : null}
        </aside>
        <div ref={railSeam.centerRef} className="workspaceCenter">
          {activePanel === "board" ? (
            <section className="panel grid">
              <div>
                <h2 className="sectionTitle">Market Board</h2>
                <div className="tableWrap">
                  <table className="table">
                    <thead><tr><th>Market</th><th>Last</th><th>Spread</th><th>Volume</th><th>Status</th></tr></thead>
                    <tbody>{markets.map((item) => (<tr key={item.id} onClick={() => setSelectedMarket(item.id)} style={{ cursor: "pointer", background: selectedMarket === item.id ? "#f0f0f0" : "transparent" }}><td>{item.id} · {item.title}</td><td>{item.last}</td><td>{item.spread}</td><td>{item.volume}</td><td>{item.status}</td></tr>))}</tbody>
                  </table>
                </div>
              </div>
              <div>
                <h2 className="sectionTitle">Trade Ticket</h2>
                <div className="panelSubtle">
                  <p className="status" style={{ margin: 0 }}>Trade ticket creation is available only in dedicated create page.</p>
                  <div className="actions" style={{ marginTop: 8 }}>
                    <Link href="/new?type=trade" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>Open New Trade Page</Link>
                  </div>
                </div>
                {result ? (
                  <div className="resultCard">
                    <h3 className="sectionTitle">Order Result</h3>
                    <div className="resultGrid">
                      <p>Order: {result.orderId || "-"}</p>
                      <p>Market: {result.marketId || selectedMarket}</p>
                      <p>Side: {result.side || side}</p>
                      <p>Size: {result.size ?? size}</p>
                      <p>Price: {result.price ?? price}</p>
                      <p>Status: {result.status || result.message || "-"}</p>
                    </div>
                  </div>
                ) : null}
              </div>
            </section>
          ) : (
            <section className="panel">
              <h2 className="sectionTitle">Recent Orders</h2>
              <div className="tableWrap">
                <table className="table">
                  <thead><tr><th>Order</th><th>Market</th><th>Side</th><th>Size</th><th>Price</th><th>Status</th></tr></thead>
                  <tbody>{tradeHistory.map((t) => (<tr key={t.orderId}><td>{t.orderId}</td><td>{t.marketId}</td><td>{t.side}</td><td>{t.size}</td><td>{t.price}</td><td>{t.status}</td></tr>))}</tbody>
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
            <li><span className="metricLabel">Markets</span><span className="metricValue">{markets.length}</span></li>
            <li><span className="metricLabel">Orders</span><span className="metricValue">{tradeHistory.length}</span></li>
          </ul>
        </aside>
      </section>
    </main>
  );
}
