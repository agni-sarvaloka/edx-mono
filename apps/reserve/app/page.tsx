"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FiClock, FiDollarSign, FiFileText, FiGrid, FiSearch } from "react-icons/fi";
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

function WireIcon({ shape }: { shape: "total" | "epoch" | "claims" | "lookup" }) {
  if (shape === "total") return <FiDollarSign size={18} aria-hidden="true" />;
  if (shape === "epoch") return <FiClock size={18} aria-hidden="true" />;
  if (shape === "claims") return <FiFileText size={18} aria-hidden="true" />;
  return <FiSearch size={18} aria-hidden="true" />;
}

export default function ReservePage() {
  const activeApp = NAV_ITEMS.find((i) => i.key === "reserve")!;
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [isMid, setIsMid] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [epochId, setEpochId] = useState("1");
  const [result, setResult] = useState<any>(null);
  const [reserves, setReserves] = useState<any>(null);
  const [financeSection, setFinanceSection] = useState<"treasuries" | "reserves" | "farms">("treasuries");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletChain, setWalletChain] = useState<"evm" | "solana" | "dev">("dev");
  const [walletStatus, setWalletStatus] = useState("Wallet disconnected");
  const [loadingEpoch, setLoadingEpoch] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/treasury/reserves`)
      .then((res) => res.json())
      .then((data) => setReserves(data))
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

  async function fetchDistribution() {
    if (!walletAddress) {
      setResult({ message: "Connect wallet first." });
      return;
    }
    setLoadingEpoch(true);
    const res = await fetch(`${API_BASE}/treasury/epochs/${epochId}/distribution`);
    const data = await res.json();
    setResult(data);
    setLoadingEpoch(false);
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
            <div className="brand" aria-label={activeApp.label}>
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">{activeApp.label.replace(/^EDX\s+/i, "")}</span>
            </div>
          </BrandGeoCluster>
        </div>
        <nav className="topbarCenterNav" aria-label="Finance navigation">
          <button
            type="button"
            className={`consoleHeaderNavItem${financeSection === "treasuries" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => setFinanceSection("treasuries")}
          >
            Treasuries
          </button>
          <button
            type="button"
            className={`consoleHeaderNavItem${financeSection === "reserves" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => setFinanceSection("reserves")}
          >
            Reserves
          </button>
          <button
            type="button"
            className={`consoleHeaderNavItem${financeSection === "farms" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => setFinanceSection("farms")}
          >
            Farms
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
              items={[{ label: "Epoch lookup", href: "/new?type=epoch-lookup" }]}
            />
            <button
              type="button"
              onClick={() => setFinanceSection("treasuries")}
              className={financeSection === "treasuries" ? "tab tabActive" : "tab"}
              title="Treasuries"
              data-sidebar-tip="Treasuries"
              style={{ padding: "6px 8px" }}
            >
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span style={{ display: "inline-flex", color: "#5a5a5a" }} aria-hidden="true">
                  <WireIcon shape="total" />
                </span>
                {!sidebarCollapsed ? <span className="sidebarNavLabel">Treasuries</span> : null}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setFinanceSection("reserves")}
              className={financeSection === "reserves" ? "tab tabActive" : "tab"}
              title="Reserves"
              data-sidebar-tip="Reserves"
              style={{ padding: "6px 8px" }}
            >
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span style={{ display: "inline-flex", color: "#5a5a5a" }} aria-hidden="true">
                  <WireIcon shape="lookup" />
                </span>
                {!sidebarCollapsed ? <span className="sidebarNavLabel">Reserves</span> : null}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setFinanceSection("farms")}
              className={financeSection === "farms" ? "tab tabActive" : "tab"}
              title="Farms"
              data-sidebar-tip="Farms"
              style={{ padding: "6px 8px" }}
            >
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span style={{ display: "inline-flex", color: "#5a5a5a" }} aria-hidden="true">
                  <WireIcon shape="epoch" />
                </span>
                {!sidebarCollapsed ? <span className="sidebarNavLabel">Farms</span> : null}
              </span>
            </button>
          </div>

          {!sidebarCollapsed ? (
            <p className="status sidebarTitle">
              Treasury buckets, liquidity reserves, and farm program allocation for EDX Finance.
            </p>
          ) : null}
        </aside>
        <div ref={railSeam.centerRef} className="workspaceCenter">
          {financeSection === "treasuries" ? (
            <section className="panel">
              <h2 className="sectionTitle">Treasury Control Room</h2>
              <div className="tableWrap">
                <table className="table">
                  <thead><tr><th>Bucket</th><th>Weight</th><th>Epoch Value</th></tr></thead>
                  <tbody>
                    <tr><td>Reporters</td><td>35%</td><td>$350k</td></tr>
                    <tr><td>Curators</td><td>{reserves?.buckets?.curators ?? 20}%</td><td>$200k</td></tr>
                    <tr><td>Makers</td><td>{reserves?.buckets?.makers ?? 25}%</td><td>$250k</td></tr>
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}
          {financeSection === "reserves" ? (
            <section className="panel">
              <h2 className="sectionTitle"><WireIcon shape="lookup" /> Reserves and epoch distribution</h2>
              <div className="panelSubtle">
                <p className="status" style={{ margin: 0 }}>Epoch lookup flow is available only in dedicated create page.</p>
                <div className="actions" style={{ marginTop: 8 }}>
                  <Link href="/new?type=epoch-lookup" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>Open Epoch Lookup Page</Link>
                </div>
              </div>
              {result ? (
                <div className="resultCard">
                  <h3 className="sectionTitle">Epoch Distribution</h3>
                  <div className="resultGrid">
                    <p>Epoch: {result.epochId ?? "-"}</p>
                    <p>Net Fees: {result.netFees ?? "-"}</p>
                    <p>Reporters: {result.pools?.reporters ?? "-"}</p>
                    <p>Curators: {result.pools?.curators ?? "-"}</p>
                    <p>Makers: {result.pools?.makers ?? "-"}</p>
                    <p>Developers: {result.pools?.developers ?? "-"}</p>
                  </div>
                </div>
              ) : null}
            </section>
          ) : null}
          {financeSection === "farms" ? (
            <section className="panel">
              <h2 className="sectionTitle"><WireIcon shape="epoch" /> Farms</h2>
              <div className="panelSubtle">
                <p className="status" style={{ margin: 0 }}>
                  Programmatic yield and incentive routes for market makers, curators, and reporters. Connect farm keys from the EDX developer console to allocate flows into treasury buckets.
                </p>
              </div>
              <ul className="policyList">
                <li><span className="policyTitle">Maker farm</span><span className="policyCopy">Fee rebates and spread incentives settled per epoch.</span></li>
                <li><span className="policyTitle">Curator farm</span><span className="policyCopy">Staking-weighted rewards tied to Council coverage.</span></li>
                <li><span className="policyTitle">Reporter farm</span><span className="policyCopy">Oracle and desk attestations paid from the reporter bucket.</span></li>
              </ul>
            </section>
          ) : null}
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">Live Status</h2>
          <ul className="metricList">
            <li><span className="metricLabel">Wallet</span><span className="metricValue">{walletAddress ? "Connected" : "Disconnected"}</span></li>
            <li><span className="metricLabel">Section</span><span className="metricValue">{financeSection}</span></li>
            <li><span className="metricLabel">Reserve</span><span className="metricValue">{reserves?.totalValueUsd ? `$${(reserves.totalValueUsd / 1000000).toFixed(2)}M` : "Loading"}</span></li>
          </ul>
        </aside>
      </section>
    </main>
  );
}
