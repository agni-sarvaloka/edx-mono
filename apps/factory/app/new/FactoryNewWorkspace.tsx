"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { isAddress, type Address, type EIP1193Provider } from "viem";
import { WalletControl } from "../../../shared/WalletControl";
import { ProfileAvatarLink } from "../../../shared/ProfileAvatarLink";
import { HeaderSearchBar } from "../../../shared/HeaderSearchBar";
import { getPreferredEvmProvider } from "../../../shared/evmProvider";
import { clearWalletSession, persistWalletSession, restoreWalletSession } from "../../../shared/walletSession";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";
import { OfficeCenterNav } from "../../../shared/OfficeCenterNav";
import { deployMarketViaWallet, deriveMarketId } from "../../lib/evmDeployMarket";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const ASSEMBLY_ORIGIN = process.env.NEXT_PUBLIC_ASSEMBLY_URL || "http://localhost:3002";
const MARKET_URL = process.env.NEXT_PUBLIC_MARKET_URL || "http://localhost:3006";
const DOCS_URL = process.env.NEXT_PUBLIC_DOCS_URL || "http://localhost:3005";
const FACTORY_ADDR = (process.env.NEXT_PUBLIC_MARKET_FACTORY_ADDRESS || "").trim() as Address | "";

export default function FactoryNewWorkspace() {
  const params = useSearchParams();
  const type = params.get("type") || "proposal";
  const [title, setTitle] = useState("Market: BTC > 100k by Q4");
  const [country, setCountry] = useState("IN");
  const [delegateId, setDelegateId] = useState("del-in-001");
  const [stakeRank, setStakeRank] = useState("12");
  const [benchmarks, setBenchmarks] = useState("market_sentiment,macro_signal");
  const [proposalId, setProposalId] = useState("");
  const [status, setStatus] = useState("");
  const [trackedProposal, setTrackedProposal] = useState<Record<string, unknown> | null>(null);
  const [savedDraftId, setSavedDraftId] = useState("");
  const [busy, setBusy] = useState(false);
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
    if (type !== "track") setTrackedProposal(null);
  }, [type]);

  async function connectWallet() {
    try {
      if (walletChain === "dev") {
        const devAddress = `dev_${Math.random().toString(36).slice(2, 10)}`;
        setWalletAddress(devAddress);
        setWalletStatus("Developer wallet connected.");
        return;
      }
      if (walletChain === "evm") {
        const eth =
          getPreferredEvmProvider() || (window as Window & { ethereum?: { request: (a: { method: string }) => Promise<unknown> } }).ethereum;
        if (!eth?.request) return void setWalletStatus("No EVM wallet found.");
        const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
        setWalletAddress(accounts?.[0] || "");
        return void setWalletStatus("EVM wallet connected.");
      }
      const solana = (window as Window & { solana?: { connect: () => Promise<{ publicKey?: { toString: () => string } }> } })
        .solana;
      if (!solana?.connect) return void setWalletStatus("No Solana wallet found.");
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

  const factoryConfigured = isAddress(FACTORY_ADDR);
  const hasEvmSigner = isAddress(walletAddress);

  const deployStatusHint =
    type !== "proposal"
      ? ""
      : walletChain === "dev"
        ? "Wallet is in Dev mode: saving only creates an API draft — no blockchain transaction or signature."
        : walletChain === "solana"
          ? "Solana is selected: market factory deploy is not wired here yet; save is API-only (no EVM signature)."
          : !factoryConfigured
            ? "EVM is selected but NEXT_PUBLIC_MARKET_FACTORY_ADDRESS is missing or invalid — set it in apps/factory/.env.local after deploy; until then, save is API-only (no contract call)."
            : !hasEvmSigner
              ? "EVM + factory are ready: connect a 0x wallet (MetaMask, etc.) so saving can open a deployMarket signature prompt."
              : "EVM + factory + wallet: saving will ask your wallet to sign deployMarket on the active chain (e.g. local Anvil).";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus("");
    setBusy(true);
    try {
      if (type === "track") {
        const id = proposalId.trim();
        if (!id) {
          setStatus("Enter a proposal ID first.");
          setTrackedProposal(null);
          return;
        }
        const res = await fetch(`${API_BASE}/governance/proposals/${encodeURIComponent(id)}`);
        const data = await res.json();
        if (!res.ok || data?.error) {
          setTrackedProposal(null);
          setStatus(data?.message || data?.error || "Could not find that proposal. Check the ID and that the API is running.");
          return;
        }
        setTrackedProposal(data);
        const stage = String(data.stage || data.status || "—");
        setStatus(`Loaded. Current stage: ${stage}.`);
        return;
      }

      /** --- Permissionless UGC draft (delegate only when submitting for listing) --- */

      const t = title.trim();
      if (!t) {
        setStatus("Title is required.");
        return;
      }

      let deploymentTxHash: string | undefined;
      let marketOnchainId: string | undefined;

      if (walletChain === "evm" && factoryConfigured && !hasEvmSigner) {
        setStatus(
          "You chose EVM and a factory address is configured. Connect a real 0x wallet (use the wallet menu → EVM, then Connect) so MetaMask can sign deployMarket — or switch the wallet menu to Dev for an API-only draft.",
        );
        return;
      }

      if (walletChain === "evm" && factoryConfigured && hasEvmSigner) {
        const eth = (window as Window & { ethereum?: { request: (a: { method: string }) => Promise<unknown> } }).ethereum;
        if (!eth?.request) {
          setStatus("No injected EVM provider (window.ethereum). Install MetaMask or use Dev mode for an off-chain draft.");
          return;
        }
        const salt = BigInt(Date.now());
        const marketId = deriveMarketId({
          title: t,
          country,
          delegateId: "",
          creator: walletAddress as Address,
          salt,
        });
        setStatus("Confirm the deployMarket transaction in your wallet…");
        deploymentTxHash = await deployMarketViaWallet({
          ethereum: eth as EIP1193Provider,
          factoryAddress: FACTORY_ADDR,
          marketId,
          rpcFallback: "https://eth.merkle.io",
        });
        marketOnchainId = marketId;
      }

      const payload: Record<string, unknown> = {
        title: t,
        country,
        benchmarkSet: benchmarks.split(",").map((x) => x.trim()).filter(Boolean),
        chain: walletChain === "dev" ? "evm" : walletChain,
      };
      if (deploymentTxHash && marketOnchainId) {
        payload.deploymentTxHash = deploymentTxHash;
        payload.marketOnchainId = marketOnchainId;
      }

      const res = await fetch(`${API_BASE}/markets/proposals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data?.error) {
        setStatus(`Rejected: ${data.message || data.error}`);
        return;
      }
      const id = typeof data?.id === "string" ? data.id : "";
      setSavedDraftId(id);
      const extraChain =
        deploymentTxHash ? ` On-chain: deployMarket signed (tx ${String(deploymentTxHash).slice(0, 10)}…).` : "";
      const extraOffline =
        !deploymentTxHash && type === "proposal"
          ? walletChain === "dev"
            ? " No chain transaction (Dev mode)."
            : walletChain === "solana"
              ? " No EVM transaction (Solana path not implemented for deploy)."
              : walletChain === "evm" && !factoryConfigured
                ? " No chain transaction (factory address not configured)."
                : ""
          : "";
      setStatus(
        `UGC draft saved.${extraChain}${extraOffline} Proposal id: ${id || "—"}. A delegate can use the section below to submit this draft for EDX Markets listing (Assembly).`,
      );
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    } finally {
      setBusy(false);
    }
  }

  async function submitForListing(e: FormEvent) {
    e.preventDefault();
    const id = savedDraftId.trim();
    if (!id) {
      setStatus("Save a UGC draft first (button above).");
      return;
    }
    const rank = Number(stakeRank);
    if (!delegateId.trim()) {
      setStatus("Delegate ID is required to submit for EDX Markets listing.");
      return;
    }
    if (!Number.isFinite(rank) || rank > 25) {
      setStatus(`Stake rank ${stakeRank} is not curator-eligible for listing (must be ≤25).`);
      return;
    }
    setStatus("");
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/markets/proposals/${encodeURIComponent(id)}/submit-for-listing`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delegateId: delegateId.trim(), stakeRank: rank, country }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) {
        setStatus(data?.message || data?.error || "Submit for listing failed.");
        return;
      }
      const stage = String(data.stage || data.status || "Proposed");
      setStatus(`Submitted for EDX Markets listing. Stage: ${stage}. Open Assembly to vote → ${ASSEMBLY_ORIGIN}`);
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <header className="topbar topbarWithCenter">
        <div className="topbarLeading">
          <BrandGeoCluster>
            <div className="brand" aria-label="EDX Office">
              <span className="brandCore">EDX</span>
              <span className="brandDivider" aria-hidden="true" />
              <span className="brandApp">{type === "track" ? "Open a saved listing" : "New listing"}</span>
            </div>
          </BrandGeoCluster>
        </div>
        <OfficeCenterNav />
        <div className="topbarRight">
          <Link href="/" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>
            Back to Office
          </Link>
          <HeaderSearchBar placeholder="Search" />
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
      <section className="workspaceShell">
        <aside className="workspaceSidebar panel">
          <h2 className="sectionTitle">{type === "track" ? "Open saved" : "Your listing"}</h2>
          <p className="status factoryWorkspaceLead">
            {type === "track"
              ? "Enter the ID you were given when you saved. Then tap Look up below."
              : "Anyone can save a UGC draft (title + country). Choose Dev for no blockchain; choose EVM + configured factory + MetaMask to sign deployMarket. A delegate submits the draft for EDX Markets listing (Assembly votes)."}
          </p>
          <details className="factoryDetails factoryDetailsInSidebar">
            <summary>Technical notes</summary>
            <div className="factoryDetailsBody">
              <ul>
                <li>
                  <strong>Dev</strong> in the wallet = practice (no blockchain).{" "}
                  <strong>EVM</strong> = real Ethereum-style transaction if you deployed the factory contract.
                </li>
                <li>
                  EVM + factory:{" "}
                  {isAddress(FACTORY_ADDR) ? (
                    <>
                      contract <code className="factoryInlineCode">{`${FACTORY_ADDR.slice(0, 6)}…${FACTORY_ADDR.slice(-4)}`}</code>
                    </>
                  ) : (
                    <>
                      set <code className="factoryInlineCode">NEXT_PUBLIC_MARKET_FACTORY_ADDRESS</code> after deploy.
                    </>
                  )}
                </li>
                <li>
                  Saving talks to the API at <code className="factoryInlineCode">{API_BASE}</code> (start backend if it fails).
                </li>
                <li>
                  <a href={MARKET_URL}>Markets</a>
                  {" · "}
                  <a href={ASSEMBLY_ORIGIN}>Assembly</a>
                  {" · "}
                  <a href={DOCS_URL}>Docs</a>
                </li>
              </ul>
            </div>
          </details>
        </aside>
        <div className="workspaceCenter">
          <section className="panel factoryFormPanel">
            <h2 className="sectionTitle">{type === "track" ? "Look up by ID" : "Listing details"}</h2>
            <p className="factoryFormHint">
              {type === "track"
                ? "Paste the proposal ID. Office only shows status; voting happens in EDX Assembly once the draft has been submitted for listing."
                : "Step 1: save your draft here. Step 2: after saving, sponsor it with delegate + stake rank ≤25 when you submit for Markets listing."}
            </p>
            {type === "proposal" && deployStatusHint ? (
              <p className="status" style={{ marginTop: 10, marginBottom: 12 }}>
                <strong>On-chain deploy:</strong> {deployStatusHint}
              </p>
            ) : null}
            {type === "proposal" && walletChain === "evm" && !factoryConfigured ? (
              <details className="factoryDetails factoryFactorySetup" style={{ marginBottom: 18 }}>
                <summary>Market factory contract missing — follow these steps to get a MetaMask signature</summary>
                <div className="factoryDetailsBody">
                  <p style={{ marginTop: 0 }}>
                    EVM + MetaMask alone are not enough: this page needs{" "}
                    <code className="factoryInlineCode">NEXT_PUBLIC_MARKET_FACTORY_ADDRESS</code> baked in at dev-server startup.
                  </p>
                  <ol style={{ paddingLeft: 18, marginBottom: 0 }}>
                    <li style={{ marginBottom: 8 }}>
                      Keep a local RPC running (e.g. <code className="factoryInlineCode">anvil</code> →{" "}
                      <code className="factoryInlineCode">http://127.0.0.1:8545</code>).
                    </li>
                    <li style={{ marginBottom: 8 }}>
                      Deploy Registry + market factory (prints the env line):{" "}
                      <code
                        className="factoryInlineCode"
                        style={{
                          whiteSpace: "pre-wrap",
                          display: "block",
                          marginTop: 8,
                          marginBottom: 6,
                          wordBreak: "break-all",
                        }}
                      >
                        {`cd protocol/evm && PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 ./deploy-local.sh`}
                      </code>
                      (same key as Anvil&apos;s default first account.)
                    </li>
                    <li style={{ marginBottom: 8 }}>
                      Copy <code className="factoryInlineCode">apps/factory/.env.example</code> to{" "}
                      <code className="factoryInlineCode">.env.local</code> and set{" "}
                      <code className="factoryInlineCode">NEXT_PUBLIC_MARKET_FACTORY_ADDRESS</code> to the address from the script.
                    </li>
                    <li style={{ marginBottom: 8 }}>
                      In MetaMask, use the same network: chain ID <code className="factoryInlineCode">31337</code>, RPC{" "}
                      <code className="factoryInlineCode">http://127.0.0.1:8545</code>.
                    </li>
                    <li>
                      <strong>Restart</strong> the Office app (<code className="factoryInlineCode">next dev -p 3007</code>) — Next
                      only reads <code className="factoryInlineCode">.env.local</code> on startup.
                    </li>
                  </ol>
                </div>
              </details>
            ) : null}
            <form onSubmit={submit}>
              {type === "proposal" ? (
                <div className="grid">
                  <p>
                    <label>
                      Title
                      <br />
                      <input value={title} onChange={(e) => setTitle(e.target.value)} disabled={busy} />
                    </label>
                  </p>
                  <p>
                    <label>
                      Country
                      <br />
                      <select value={country} onChange={(e) => setCountry(e.target.value)} disabled={busy}>
                        <option>IN</option>
                        <option>US</option>
                        <option>FR</option>
                        <option>SG</option>
                      </select>
                    </label>
                  </p>
                  <p>
                    <label>
                      Benchmarks
                      <br />
                      <input value={benchmarks} onChange={(e) => setBenchmarks(e.target.value)} disabled={busy} />
                    </label>
                  </p>
                </div>
              ) : (
                <p>
                  <label>
                    Proposal ID
                    <br />
                    <input
                      value={proposalId}
                      onChange={(e) => {
                        const next = e.target.value;
                        setProposalId(next);
                        if (trackedProposal && String(trackedProposal.id) !== next.trim()) setTrackedProposal(null);
                      }}
                      disabled={busy}
                    />
                  </label>
                </p>
              )}
              <div className="actions">
                <button type="submit" disabled={busy}>
                  {type === "track"
                    ? "Look up"
                    : walletChain === "evm" && factoryConfigured && hasEvmSigner
                      ? "Sign deployMarket & save draft"
                      : walletChain === "evm"
                        ? "Save UGC draft"
                        : "Save UGC draft"}
                </button>
              </div>
            </form>

            {type === "proposal" && savedDraftId ? (
              <form className="factoryListingSubmit" style={{ marginTop: 28 }} onSubmit={submitForListing}>
                <h3 className="sectionTitle" style={{ fontSize: "1rem", marginBottom: 10 }}>
                  Submit for EDX Markets listing (delegate required)
                </h3>
                <p className="factoryFormHint" style={{ marginBottom: 12 }}>
                  Proposal <code className="factoryInlineCode">{savedDraftId}</code> — curator gate applies here only (≤25 delegates,
                  country cap).
                </p>
                <div className="grid">
                  <p>
                    <label>
                      Delegate ID
                      <br />
                      <input value={delegateId} onChange={(e) => setDelegateId(e.target.value)} disabled={busy} />
                    </label>
                  </p>
                  <p>
                    <label>
                      Stake rank
                      <br />
                      <input value={stakeRank} onChange={(e) => setStakeRank(e.target.value)} disabled={busy} />
                    </label>
                  </p>
                  <p>
                    <label>
                      Listing country (optional override)
                      <br />
                      <select value={country} onChange={(e) => setCountry(e.target.value)} disabled={busy}>
                        <option>IN</option>
                        <option>US</option>
                        <option>FR</option>
                        <option>SG</option>
                      </select>
                    </label>
                  </p>
                </div>
                <div className="actions">
                  <button type="submit" disabled={busy}>
                    Submit to Assembly for listing vote
                  </button>
                </div>
              </form>
            ) : null}
            {status ? (
              <p className="status" style={{ marginTop: 14 }}>
                {status}
              </p>
            ) : null}
            {type === "track" && trackedProposal ? (
              <div className="factoryLookupCard">
                <h3 className="factoryLookupTitle">{String(trackedProposal.title || "Proposal")}</h3>
                <p className="factoryLookupId">{String(trackedProposal.id ?? "")}</p>
                <dl className="factoryLookupDl">
                  <div>
                    <dt>Stage</dt>
                    <dd>{String(trackedProposal.stage || trackedProposal.status || "—")}</dd>
                  </div>
                  <div>
                    <dt>Votes</dt>
                    <dd>
                      For {Number(trackedProposal.votesFor ?? 0).toLocaleString()} · Against{" "}
                      {Number(trackedProposal.votesAgainst ?? 0).toLocaleString()}
                    </dd>
                  </div>
                </dl>
                {(() => {
                  const submitted = trackedProposal.submittedForListing === true;
                  const st = String(trackedProposal.stage || trackedProposal.status || "");
                  const pid = String(trackedProposal.id ?? "");
                  const assemblyUrl = `${ASSEMBLY_ORIGIN}/proposals/${encodeURIComponent(pid)}`;
                  if (!submitted) {
                    return (
                      <p className="factoryLookupNext">
                        This proposal is still a permissionless UGC draft. It does not appear in Assembly yet. Sponsors should open{" "}
                        <Link href="/new?type=proposal" className="factoryPrimaryAction factoryLookupCta" style={{ display: "inline-block" }}>
                          New listing in Office
                        </Link>
                        {" "}
                        and use <strong>Submit for EDX Markets listing</strong> with delegate + curator rank ≤25 for this ID.
                      </p>
                    );
                  }
                  if (st === "Approved") {
                    return (
                      <p className="factoryLookupNext">
                        This proposal is <strong>approved</strong>. You can create or manage the market listing from the
                        Office home, or open Markets to browse.
                      </p>
                    );
                  }
                  if (st === "Rejected") {
                    return <p className="factoryLookupNext">This proposal did not pass voting.</p>;
                  }
                  return (
                    <>
                      <p className="factoryLookupNext">
                        To move past <strong>{st || "this stage"}</strong>, open the same proposal in{" "}
                        <strong>Assembly</strong>, set your choice to <strong>For</strong>, and submit your vote. Then
                        tap <strong>Look up</strong> again here to refresh.
                      </p>
                      <a href={assemblyUrl} className="factoryPrimaryAction factoryLookupCta" target="_blank" rel="noreferrer">
                        Open in Assembly — vote
                      </a>
                    </>
                  );
                })()}
              </div>
            ) : null}
          </section>
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">Quick check</h2>
          <p className="status">
            {type === "track" ? "You’re loading an existing listing." : "You’re creating a new listing."}
          </p>
          <ul className="metricList">
            <li>
              <span className="metricLabel">Wallet</span>
              <span className="metricValue">{walletAddress ? "Connected" : type === "proposal" ? "Optional (unless EVM + factory anchor)" : "—"}</span>
            </li>
            <li>
              <span className="metricLabel">Mode</span>
              <span className="metricValue">{walletChain === "dev" ? "Practice (Dev)" : walletChain.toUpperCase()}</span>
            </li>
          </ul>
        </aside>
      </section>
    </main>
  );
}
