"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FiCalendar, FiFilm, FiGrid, FiImage, FiMapPin } from "react-icons/fi";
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

type BroadcastPanel = "studio" | "library" | "routing" | "schedule";

function WireIcon({ shape }: { shape: BroadcastPanel }) {
  if (shape === "studio") return <FiFilm size={18} aria-hidden="true" />;
  if (shape === "library") return <FiImage size={18} aria-hidden="true" />;
  if (shape === "routing") return <FiMapPin size={18} aria-hidden="true" />;
  return <FiCalendar size={18} aria-hidden="true" />;
}

const ROUTING = {
  columns: ["Live briefings", "Signal cuts", "Creator explainers", "Market wrap"],
  regions: ["AMER studios", "EMEA partners", "APAC field teams"],
  markets: ["m-401 Retail flow", "m-512 Creator syndication", "m-620 Institutional reels"],
};

export default function BroadcastStudioWorkspace() {
  const activeApp = NAV_ITEMS.find((i) => i.key === "office")!;
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [isMid, setIsMid] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activePanel, setActivePanel] = useState<BroadcastPanel>("studio");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletChain, setWalletChain] = useState<"evm" | "solana" | "dev">("dev");
  const [walletStatus, setWalletStatus] = useState("Wallet disconnected");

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

  const sidebarPanels: { id: BroadcastPanel; tip: string; label: string }[] = [
    { id: "studio", tip: "Studio", label: "Studio" },
    { id: "library", tip: "Library", label: "Library" },
    { id: "routing", tip: "Rails", label: "Rails" },
    { id: "schedule", tip: "Schedule", label: "Schedule" },
  ];

  return (
    <main className="page">
      {menuOpen ? (
        <button type="button" className="menuBackdrop" aria-label="Close app switcher" onClick={() => setMenuOpen(false)} />
      ) : null}
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand" aria-label="EDX Office — Broadcast Studio">
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">Office · Studio</span>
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
          <ProfileAvatarLink href="/broadcast-studio/profile" />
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
                { label: "New episode", href: "/broadcast-studio/new?type=episode" },
                { label: "Asset bundle", href: "/broadcast-studio/new?type=assets" },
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
            <p className="status sidebarTitle">Influencer toolkit for shoot, ingest, versioning, and cross-market drops.</p>
          ) : null}
        </aside>
        <div ref={railSeam.centerRef} className="workspaceCenter">
          {activePanel === "studio" ? (
            <section className="panel">
              <h2 className="sectionTitle">
                <WireIcon shape="studio" /> Production studio
              </h2>
              <p className="status" style={{ marginTop: 8 }}>
                Storyboard <strong>news</strong>, <strong>insights</strong>, and <strong>signal cuts</strong> with motion graphics, captions, and safe-area
                templates tuned for EDX surfaces.
              </p>
              <div className="panelSubtle" style={{ marginTop: 14 }}>
                <p className="status" style={{ margin: 0 }}>
                  Launch the capture flow for a new episode or multi-clip package.
                </p>
                <div className="actions" style={{ marginTop: 10 }}>
                  <Link href="/broadcast-studio/new?type=episode" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>
                    Start new episode
                  </Link>
                </div>
              </div>
              <div className="tableWrap" style={{ marginTop: 16 }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Format</th>
                      <th>Ready</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>16:9 hero</td>
                      <td>12</td>
                      <td>Market wrap</td>
                    </tr>
                    <tr>
                      <td>9:16 vertical</td>
                      <td>20</td>
                      <td>Creator insights</td>
                    </tr>
                    <tr>
                      <td>1:1 cards</td>
                      <td>9</td>
                      <td>Reserve explainers</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {activePanel === "library" ? (
            <section className="panel">
              <h2 className="sectionTitle">
                <WireIcon shape="library" /> Asset library
              </h2>
              <p className="status">Versioned b-roll, licensed music beds, lower-thirds, and sponsor locks—ready for syndication.</p>
              <div className="panelSubtle" style={{ marginTop: 12 }}>
                <div className="actions">
                  <Link href="/broadcast-studio/new?type=assets" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>
                    Register new bundle
                  </Link>
                </div>
              </div>
              <ul className="metricList" style={{ marginTop: 16 }}>
                <li>
                  <span className="metricLabel">4K masters</span>
                  <span className="metricValue">42</span>
                </li>
                <li>
                  <span className="metricLabel">Caption tracks</span>
                  <span className="metricValue">128</span>
                </li>
                <li>
                  <span className="metricLabel">Brand kits</span>
                  <span className="metricValue">7</span>
                </li>
              </ul>
            </section>
          ) : null}

          {activePanel === "routing" ? (
            <section className="panel">
              <h2 className="sectionTitle">
                <WireIcon shape="routing" /> Columns · regions · markets
              </h2>
              <p className="status">Route each drop to the same taxonomy journalists use so visual and text assets stay aligned on EDX.</p>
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

          {activePanel === "schedule" ? (
            <section className="panel">
              <h2 className="sectionTitle">
                <WireIcon shape="schedule" /> Distribution schedule
              </h2>
              <p className="status">Coordinate embargo lifts, platform holds, and partner co-posts across regions.</p>
              <div className="tableWrap" style={{ marginTop: 14 }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Slot</th>
                      <th>Region</th>
                      <th>Surface</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>08:00 UTC</td>
                      <td>EMEA</td>
                      <td>Market open insight</td>
                    </tr>
                    <tr>
                      <td>14:30 UTC</td>
                      <td>AMER</td>
                      <td>Macro news cut</td>
                    </tr>
                    <tr>
                      <td>21:00 UTC</td>
                      <td>APAC</td>
                      <td>Creator AMA reel</td>
                    </tr>
                  </tbody>
                </table>
              </div>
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
              <span className="metricLabel">Syndication</span>
              <span className="metricValue">Staged</span>
            </li>
          </ul>
        </aside>
      </section>
    </main>
  );
}
