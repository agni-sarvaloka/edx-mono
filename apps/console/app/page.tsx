"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { FiCode, FiGrid, FiKey, FiLayers, FiSettings } from "react-icons/fi";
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

const API_BASE = localAppUrl(process.env.NEXT_PUBLIC_API_URL, 4000);
const NEWS_URL = localAppUrl(process.env.NEXT_PUBLIC_NEWS_URL, 3003);
const MARKET_URL = localAppUrl(process.env.NEXT_PUBLIC_MARKET_URL, 3006);
const OFFICE_URL = localAppUrl(process.env.NEXT_PUBLIC_OFFICE_URL, 3007);
const ASSEMBLY_URL = localAppUrl(process.env.NEXT_PUBLIC_ASSEMBLY_URL, 3002);
const FINANCE_URL = localAppUrl(process.env.NEXT_PUBLIC_FINANCE_URL, 3004);
type ConsoleModule = "API Keys" | "SDK" | "Config" | "Resolution Buckets";
type FarmKey = { keyId: string; keyName: string; scopes: string[]; status: string; createdAt: string };
const NAV_ITEMS = [
  { key: "news", label: "EDX News", href: NEWS_URL, glyph: "N" },
  { key: "market", label: "EDX Markets", href: MARKET_URL, glyph: "M" },
  { key: "office", label: "EDX Office", href: OFFICE_URL, glyph: "◇" },
  { key: "forum", label: "EDX Assembly", href: ASSEMBLY_URL, glyph: "A" },
  { key: "reserve", label: "EDX Finance", href: FINANCE_URL, glyph: "R" },
];

export default function ConsolePage() {
  const marketsAppHref = NAV_ITEMS.find((i) => i.key === "market")?.href ?? localAppUrl(process.env.NEXT_PUBLIC_MARKET_URL, 3006);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [isMid, setIsMid] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeModule, setActiveModule] = useState<ConsoleModule>("API Keys");
  const [walletAddress, setWalletAddress] = useState("");
  const [walletChain, setWalletChain] = useState<"evm" | "solana" | "dev">("dev");
  const [walletStatus, setWalletStatus] = useState("Wallet disconnected");
  const [keyName, setKeyName] = useState("console-service");
  const [keyScopes, setKeyScopes] = useState("governance:read,market:write");
  const [keyStatus, setKeyStatus] = useState("");
  const [keys, setKeys] = useState<FarmKey[]>([]);
  const [sdkLang, setSdkLang] = useState("TypeScript");
  const [sdkResult, setSdkResult] = useState("");
  const [configEnv, setConfigEnv] = useState("local");
  const [configRegion, setConfigRegion] = useState("global");
  const [configStatus, setConfigStatus] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/farms/keys`).then((res) => res.json()).then((data) => {
      if (Array.isArray(data)) setKeys(data);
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
        : { gridTemplateColumns: `${collapsedRailPx}px minmax(0, 1fr) minmax(220px, 360px)`, gap: shellGap }
      : isMid
        ? { gridTemplateColumns: "minmax(176px, 252px) minmax(0, 1fr)", gap: shellGap }
        : { gridTemplateColumns: "minmax(176px, 252px) minmax(0, 1fr) minmax(220px, 360px)", gap: shellGap };

  const railSeam = useRailSeamPosition(!isMobile, { sidebarCollapsed, isMid });
  const { pageStyle, shellStyle } = useWorkspaceShellHeight(shellGridStyle);

  async function connectWallet() {
    try {
      if (walletChain === "dev") {
        setWalletAddress(`dev_${Math.random().toString(36).slice(2, 10)}`);
        setWalletStatus("Developer wallet connected.");
        return;
      }
      if (walletChain === "evm") {
        const eth = getPreferredEvmProvider() || (window as any).ethereum;
        if (!eth?.request) return setWalletStatus("No EVM wallet found.");
        const accounts = await eth.request({ method: "eth_requestAccounts" });
        setWalletAddress(accounts?.[0] || "");
        setWalletStatus("EVM wallet connected.");
        return;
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

  async function createApiKey(e: FormEvent) {
    e.preventDefault();
    if (!walletAddress) return setKeyStatus("Connect wallet first.");
    setKeyStatus("Generating API key...");
    try {
      const res = await fetch(`${API_BASE}/farms/keys`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyName,
          scopes: keyScopes.split(",").map((s) => s.trim()).filter(Boolean),
          chain: walletChain === "dev" ? "evm" : walletChain,
        }),
      });
      const data = await res.json();
      setKeys((prev) => [data, ...prev]);
      setKeyStatus(`Key issued: ${data.keyId}`);
    } catch (err) {
      setKeyStatus(`Failed: ${String(err)}`);
    }
  }

  function generateSdkSnippet() {
    setSdkResult(
      `// ${sdkLang} starter for EDX API\n` +
      `const base = "${API_BASE}";\n` +
      `const key = process.env.EDX_API_KEY;\n` +
      `fetch(\`\${base}/governance/proposals\`, { headers: { Authorization: \`Bearer \${key}\` } });`,
    );
  }

  function saveConfig() {
    setConfigStatus(`Developer portal config saved for ${configEnv}/${configRegion}.`);
  }

  return (
    <main className="page" style={pageStyle}>
      {menuOpen ? <button type="button" className="menuBackdrop" aria-label="Close app switcher" onClick={() => setMenuOpen(false)} /> : null}
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand" aria-label="EDX Console">
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">Console</span>
            </div>
          </BrandGeoCluster>
        </div>
        <nav className="topbarCenterNav" aria-label="Console navigation">
          <button
            type="button"
            className={`consoleHeaderNavItem${activeModule === "SDK" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => setActiveModule("SDK")}
          >
            Terminal SDK
          </button>
          <a className="consoleHeaderNavItem" href={marketsAppHref}>
            Markets API
          </a>
          <button
            type="button"
            className={`consoleHeaderNavItem${activeModule === "Resolution Buckets" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => setActiveModule("Resolution Buckets")}
          >
            Resolution Buckets
          </button>
          <button
            type="button"
            className={`consoleHeaderNavItem${activeModule === "API Keys" ? " consoleHeaderNavItemActive" : ""}`}
            onClick={() => setActiveModule("API Keys")}
          >
            Farm Toolkits
          </button>
        </nav>
        <div className="topbarRight">
          <div className="menuWrap">
            <button type="button" className="menuButton" onClick={() => setMenuOpen((v) => !v)} aria-label="Open app launcher"><FiGrid size={18} aria-hidden="true" /></button>
            {menuOpen ? <AppLauncherMenu items={NAV_ITEMS} activeKey="" onItemClick={() => setMenuOpen(false)} /> : null}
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
                { label: "API key", href: "/new?type=api-key" },
                { label: "SDK snippet", href: "/new?type=sdk" },
                { label: "Config preset", href: "/new?type=config" },
              ]}
            />
            <button type="button" className={activeModule === "API Keys" ? "tab tabActive" : "tab"} onClick={() => setActiveModule("API Keys")} title="API Keys" data-sidebar-tip="API Keys" style={{ padding: "6px 8px" }}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span aria-hidden="true" style={{ display: "inline-flex", color: "#5a5a5a" }}><FiKey size={18} /></span>
                <span className="sidebarNavLabel">API Keys</span>
              </span>
            </button>
            <button type="button" className={activeModule === "SDK" ? "tab tabActive" : "tab"} onClick={() => setActiveModule("SDK")} title="SDK" data-sidebar-tip="SDK" style={{ padding: "6px 8px" }}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span aria-hidden="true" style={{ display: "inline-flex", color: "#5a5a5a" }}><FiCode size={18} /></span>
                <span className="sidebarNavLabel">SDK</span>
              </span>
            </button>
            <button type="button" className={activeModule === "Config" ? "tab tabActive" : "tab"} onClick={() => setActiveModule("Config")} title="Config" data-sidebar-tip="Config" style={{ padding: "6px 8px" }}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 8, width: "100%" }}>
                <span aria-hidden="true" style={{ display: "inline-flex", color: "#5a5a5a" }}><FiSettings size={18} /></span>
                <span className="sidebarNavLabel">Config</span>
              </span>
            </button>
            {isMobile ? (
              <div className="mobileBottomNavItem mobileBottomWalletItem">
                <WalletControl walletAddress={walletAddress} walletStatus={walletStatus} walletChain={walletChain} setWalletChain={setWalletChain} connectWallet={connectWallet} disconnectWallet={disconnectWallet} compact />
                <span className="sidebarNavLabel">Wallet</span>
              </div>
            ) : null}
          </div>
          {!sidebarCollapsed ? <p className="status sidebarTitle">Developer portal for all EDX apps, APIs, and SDKs.</p> : null}
        </aside>

        <div ref={railSeam.centerRef} className="workspaceCenter">
          {activeModule === "API Keys" ? (
            <section className="panel">
              <h2 className="sectionTitle"><FiKey size={16} /> API Key Management</h2>
              <div className="panelSubtle">
                <p className="status" style={{ margin: 0 }}>API key creation is available only in dedicated create page.</p>
                <div className="actions" style={{ marginTop: 8 }}>
                  <Link href="/new?type=api-key" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>Open New API Key Page</Link>
                </div>
              </div>
              <div className="tableWrap">
                <table className="table">
                  <thead><tr><th>Key ID</th><th>Name</th><th>Scopes</th><th>Status</th><th>Created</th></tr></thead>
                  <tbody>{keys.map((item) => (<tr key={item.keyId}><td>{item.keyId}</td><td>{item.keyName}</td><td>{item.scopes.join(", ")}</td><td>{item.status}</td><td>{new Date(item.createdAt).toLocaleString()}</td></tr>))}</tbody>
                </table>
              </div>
            </section>
          ) : null}

          {activeModule === "SDK" ? (
            <section className="panel">
              <h2 className="sectionTitle"><FiCode size={16} /> SDK Access</h2>
              <div className="panelSubtle">
                <p className="status" style={{ margin: 0 }}>SDK snippet creation is available only in dedicated create page.</p>
                <div className="actions" style={{ marginTop: 8 }}>
                  <Link href="/new?type=sdk" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>Open New SDK Page</Link>
                </div>
              </div>
              <div className="panelSubtle" style={{ marginTop: 10 }}>
                <p className="status">Use your API key with the EDX SDK and governance endpoints.</p>
                <pre>{"// New SDK flows are available in /new?type=sdk"}</pre>
              </div>
            </section>
          ) : null}

          {activeModule === "Resolution Buckets" ? (
            <section className="panel">
              <h2 className="sectionTitle"><FiLayers size={16} /> Resolution Buckets</h2>
              <div className="panelSubtle">
                <p className="status" style={{ margin: 0 }}>
                  Track how liquidity and coverage are partitioned for governance resolutions. Wire these buckets to arbitrator pools and Finance app reserve lines from one place.
                </p>
              </div>
              <ul className="policyList">
                <li><span className="policyTitle">Operational</span><span className="policyCopy">Day-to-day settlement buffer for tribunal outcomes.</span></li>
                <li><span className="policyTitle">Liquidity backstop</span><span className="policyCopy">Cross-market stabilization used when resolutions trigger coordinated unwinds.</span></li>
                <li><span className="policyTitle">Coverage</span><span className="policyCopy">Arbitrator escrow and delegated curator stakes routed through governance.</span></li>
              </ul>
            </section>
          ) : null}

          {activeModule === "Config" ? (
            <section className="panel">
              <h2 className="sectionTitle"><FiSettings size={16} /> Platform Configuration</h2>
              <div className="grid">
                <div><label>Environment<br /><select value={configEnv} onChange={(e) => setConfigEnv(e.target.value)}><option>local</option><option>staging</option><option>production</option></select></label></div>
                <div><label>Region<br /><select value={configRegion} onChange={(e) => setConfigRegion(e.target.value)}><option>global</option><option>IN</option><option>US</option><option>EU</option></select></label></div>
              </div>
              <div className="actions"><Link href="/new?type=config" className="menuItem" style={{ width: "auto", padding: "6px 10px" }}>Open New Config Page</Link></div>
              {configStatus ? <p className="status">{configStatus}</p> : null}
              <ul className="policyList">
                <li><span className="policyTitle">API Base</span><span className="policyCopy">{API_BASE}</span></li>
                <li><span className="policyTitle">Governance Apps</span><span className="policyCopy">Assembly, Factory, Markets, Finance, News and Docs integrations are managed here.</span></li>
                <li><span className="policyTitle">SDK Rollout</span><span className="policyCopy">Track language adapters and environment-specific keys from one console.</span></li>
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">Developer Status</h2>
          <ul className="metricList">
            <li><span className="metricLabel">Active module</span><span className="metricValue">{activeModule}</span></li>
            <li><span className="metricLabel">Wallet</span><span className="metricValue">{walletAddress ? "Connected" : "Disconnected"}</span></li>
            <li><span className="metricLabel">Issued keys</span><span className="metricValue">{keys.length}</span></li>
            <li><span className="metricLabel">Environment</span><span className="metricValue">{configEnv}</span></li>
          </ul>
        </aside>
      </section>
    </main>
  );
}
