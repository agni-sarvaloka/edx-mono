"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FiGrid } from "react-icons/fi";
import { WalletControl } from "../../../shared/WalletControl";
import { ProfileAvatarLink } from "../../../shared/ProfileAvatarLink";
import { AppLauncherMenu } from "../../../shared/AppLauncherMenu";
import { HeaderSearchBar } from "../../../shared/HeaderSearchBar";
import { getPreferredEvmProvider } from "../../../shared/evmProvider";
import { clearWalletSession, persistWalletSession, restoreWalletSession } from "../../../shared/walletSession";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";
import { OfficeCenterNav } from "../../../shared/OfficeCenterNav";
import { useAmbiguityLinter } from "../../factory/hooks/useAmbiguityLinter";
import { useDraftPersistence } from "../../factory/hooks/useDraftPersistence";
import { useMarketStatus } from "../../factory/hooks/useMarketStatus";
import { computeQuestionHash, computeResolutionRuleHash } from "../../factory/utils/hashDraft";
import type { FieldStageStatus, MarketDraftForm } from "../../factory/types/market";
import { WizardShell } from "../../factory/components/WizardShell";
import { Stage1Form } from "../../factory/components/stages/Stage1Form";
import { Stage2Wallet } from "../../factory/components/stages/Stage2Wallet";
import { Stage3Curator } from "../../factory/components/stages/Stage3Curator";
import { Stage4Assembly } from "../../factory/components/stages/Stage4Assembly";
import { Stage5Live } from "../../factory/components/stages/Stage5Live";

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

function emptyDraft(now: number): MarketDraftForm {
  return {
    draftId: "",
    questionText: "",
    categoryDomain: "",
    categorySubcategory: "",
    categoryId: 0,
    outcomeType: "Binary",
    outcomes: ["Yes", "No"],
    resolutionSourceType: "Official",
    resolutionSourceUrl: "",
    resolutionCondition: "",
    edgeCases: { sourceUnavailable: "No Contest", eventCancelled: "No Contest", outcomeAmbiguous: "No Contest" },
    closesAtUnix: 0,
    resolveDeadlineUnix: 0,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    seedAmount: 0,
    seedAllocationBps: [5000, 5000],
    creatorFeeBps: 100,
    updatedAt: now,
    createdAt: now,
  };
}

function FullscaleFactoryPageInner() {
  const officeApp = NAV_ITEMS.find((item) => item.key === "office")!;
  const params = useSearchParams();
  const queryDraftId = params.get("draft_id") || "";
  const [menuOpen, setMenuOpen] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [walletChain, setWalletChain] = useState<"evm" | "solana" | "dev">("dev");
  const [walletStatus, setWalletStatus] = useState("Wallet disconnected");
  const [stage, setStage] = useState(1);
  const [draft, setDraft] = useState<MarketDraftForm>(() => emptyDraft(Date.now()));
  const [submitting, setSubmitting] = useState(false);
  const [txStep, setTxStep] = useState<1 | 2 | 3>(1);

  const persistence = useDraftPersistence(queryDraftId);
  const { status, setStatus } = useMarketStatus(draft.draftId || queryDraftId);
  const lints = useAmbiguityLinter(draft.questionText, draft.resolutionCondition, draft.outcomes, draft.resolutionSourceUrl);

  useEffect(() => {
    const session = restoreWalletSession();
    if (!session) return;
    setWalletAddress(session.address);
    setWalletChain(session.chain);
    setWalletStatus("Wallet restored.");
  }, []);

  useEffect(() => {
    if (!walletAddress) return clearWalletSession();
    persistWalletSession(walletAddress, walletChain);
  }, [walletAddress, walletChain]);

  useEffect(() => {
    if (!queryDraftId) return;
    persistence.load(queryDraftId).then(({ draft: loaded, resumeStage }) => {
      if (!loaded) return;
      setDraft(loaded);
      persistence.setDraftId(queryDraftId);
      setStage(resumeStage);
    });
  }, [queryDraftId, persistence]);

  const stageStatus: FieldStageStatus[] = useMemo(() => {
    const s1ok = Boolean(draft.questionText && draft.categorySubcategory && draft.resolutionCondition && draft.closesAtUnix && draft.resolveDeadlineUnix);
    const s2ok = Boolean(draft.authorSig);
    const s3ok = Boolean(draft.submittedTxHash);
    const s4ok = status === "APPROVED" || status === "LISTED" || status === "RESOLVED";
    const s5ok = status === "LISTED" || status === "RESOLVED";
    return [s1ok ? "complete" : "active", s2ok ? "complete" : "incomplete", s3ok ? "complete" : "incomplete", s4ok ? "complete" : "incomplete", s5ok ? "complete" : "incomplete"];
  }, [draft, status]);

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
        setWalletStatus("EVM wallet connected.");
        return;
      }
      const solana = (window as any).solana;
      if (!solana?.connect) return setWalletStatus("No Solana wallet found.");
      const result = await solana.connect();
      setWalletAddress(result?.publicKey?.toString() || "");
      setWalletStatus("Solana wallet connected.");
    } catch (e) {
      setWalletStatus(`Wallet connection failed: ${String(e)}`);
    }
  }

  function disconnectWallet() {
    setWalletAddress("");
    setWalletStatus("Wallet disconnected");
    clearWalletSession();
  }

  function patchDraft(patch: Partial<MarketDraftForm>) {
    setDraft((prev) => ({ ...prev, ...patch, updatedAt: Date.now() }));
  }

  async function saveDraft() {
    const id = persistence.createDraftIdIfNeeded(draft.questionText, walletAddress || "anon");
    const questionHash = computeQuestionHash(draft.questionText || "");
    const resolutionRuleHash = computeResolutionRuleHash(draft.resolutionCondition || "", draft.resolutionSourceUrl || "", draft.edgeCases);
    const next = { ...draft, draftId: id, questionHash, resolutionRuleHash, updatedAt: Date.now() };
    setDraft(next);
    persistence.setDraftId(id);
    await persistence.saveLocal(next);
    setStatus("DRAFT_LOCAL");
  }

  async function signDraft() {
    if (!walletAddress || !draft.draftId) return;
    const fakeSig = `0xsig_${Date.now().toString(16)}_${walletAddress.slice(2, 8)}`;
    const cid = await persistence.pinSignedDraft({ ...draft, authorAddress: walletAddress, authorSig: fakeSig });
    patchDraft({ authorAddress: walletAddress, authorSig: fakeSig, ipfsCid: cid });
    setStatus("DRAFT_SIGNED");
  }

  async function submitToAssembly() {
    setSubmitting(true);
    setTxStep(1);
    setTimeout(() => setTxStep(2), 300);
    setTimeout(() => setTxStep(3), 900);
    await new Promise((r) => setTimeout(r, 1200));
    const tx = `0x${Date.now().toString(16)}${Math.random().toString(16).slice(2, 14)}`;
    patchDraft({ submittedTxHash: tx });
    setStatus("IN_REVIEW");
    setSubmitting(false);
  }

  const whereYouAre = (
    <ul className="metricList">
      <li><span className="metricLabel">Mode</span><span className="metricValue">Fullscale Wizard</span></li>
      <li><span className="metricLabel">Wallet</span><span className="metricValue">{walletAddress ? "Connected" : "Not connected"}</span></li>
      <li><span className="metricLabel">Active markets</span><span className="metricValue">IN: 21 / 25</span></li>
      <li><span className="metricLabel">Status</span><span className="metricValue">{status}</span></li>
      <li><span className="metricLabel">Draft</span><span className="metricValue">{draft.draftId ? draft.draftId.slice(0, 8) : "—"}</span></li>
      <li><span className="metricLabel">Last save</span><span className="metricValue">{persistence.lastSavedAt ? new Date(persistence.lastSavedAt).toLocaleString() : "—"}</span></li>
    </ul>
  );

  return (
    <main className="page">
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand" aria-label={`${officeApp.label} fullscale wizard`}>
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">Office · Fullscale</span>
            </div>
          </BrandGeoCluster>
        </div>
        <OfficeCenterNav />
        <div className="topbarRight">
          <Link href="/" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>
            Back to Office
          </Link>
          <div className="menuWrap">
            <button type="button" className="menuButton" onClick={() => setMenuOpen((v) => !v)} aria-label="Open app launcher"><FiGrid size={18} /></button>
            {menuOpen ? <AppLauncherMenu items={NAV_ITEMS} activeKey="office" onItemClick={() => setMenuOpen(false)} /> : null}
          </div>
          <HeaderSearchBar placeholder="Search" />
          <WalletControl walletAddress={walletAddress} walletStatus={walletStatus} walletChain={walletChain} setWalletChain={setWalletChain} connectWallet={connectWallet} disconnectWallet={disconnectWallet} />
          <ProfileAvatarLink />
        </div>
      </header>

      <WizardShell stage={stage} stageStatus={stageStatus} onSelectStage={setStage} whereYouAre={whereYouAre}>
        {stage === 1 ? (
          <Stage1Form
            draft={draft}
            lints={lints}
            onDraftChange={patchDraft}
            onSave={() => void saveDraft()}
            onLoadById={() => {
              const input = window.prompt("Enter draft_id");
              if (!input) return;
              const nextUrl = new URL(window.location.href);
              nextUrl.searchParams.set("draft_id", input.trim());
              window.location.href = nextUrl.toString();
            }}
          />
        ) : null}
        {stage === 2 ? <Stage2Wallet walletAddress={walletAddress} onConnect={connectWallet} onSign={signDraft} signed={Boolean(draft.authorSig)} /> : null}
        {stage === 3 ? <Stage3Curator draft={draft} onDraftChange={patchDraft} onSubmit={submitToAssembly} submitting={submitting || txStep < 3} /> : null}
        {stage === 4 ? <Stage4Assembly status={status} onSetStatus={setStatus} onFix={() => setStage(1)} /> : null}
        {stage === 5 ? <Stage5Live draft={draft} status={status} onSeed={() => patchDraft({ seedAmount: 1000 })} onClaim={() => window.alert("Claim transaction queued.")} /> : null}
      </WizardShell>
    </main>
  );
}

export default function FullscaleFactoryPage() {
  return (
    <Suspense fallback={<main className="page"><section className="panel">Loading…</section></main>}>
      <FullscaleFactoryPageInner />
    </Suspense>
  );
}
