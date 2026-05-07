"use client";

import { FormEvent, useState } from "react";
import { isAddress, type Address, type EIP1193Provider } from "viem";
import { deployMarketViaWallet, deriveMarketId } from "../lib/evmDeployMarket";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const ASSEMBLY_ORIGIN = process.env.NEXT_PUBLIC_ASSEMBLY_URL || "http://localhost:3002";
const FACTORY_ADDR = (process.env.NEXT_PUBLIC_MARKET_FACTORY_ADDRESS || "").trim() as Address | "";

type Props = {
  walletAddress: string;
  walletChain: "evm" | "solana" | "dev";
  onCreated?: () => void;
};

export function FactoryCreateFlowInline({ walletAddress, walletChain, onCreated }: Props) {
  const [title, setTitle] = useState("Market: BTC > 100k by Q4");
  const [country, setCountry] = useState("IN");
  const [delegateId, setDelegateId] = useState("del-in-001");
  const [stakeRank, setStakeRank] = useState("12");
  const [benchmarks, setBenchmarks] = useState("market_sentiment,macro_signal");
  const [savedDraftId, setSavedDraftId] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const factoryConfigured = isAddress(FACTORY_ADDR);
  const hasEvmSigner = isAddress(walletAddress);

  const deployStatusHint =
    walletChain === "dev"
      ? "Wallet is in Dev mode: saving only creates an API draft — no blockchain transaction or signature."
      : walletChain === "solana"
        ? "Solana is selected: market factory deploy is not wired here yet; save is API-only (no EVM signature)."
        : !factoryConfigured
          ? "EVM is selected but NEXT_PUBLIC_MARKET_FACTORY_ADDRESS is missing or invalid — set it in apps/factory/.env.local after deploy; until then, save is API-only (no contract call)."
          : !hasEvmSigner
            ? "EVM + factory are ready: connect a 0x wallet so saving can open a deployMarket signature prompt."
            : "EVM + factory + wallet: saving will ask your wallet to sign deployMarket on the active chain (e.g. local Anvil).";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus("");
    setBusy(true);
    try {
      const t = title.trim();
      if (!t) {
        setStatus("Title is required.");
        return;
      }

      let deploymentTxHash: string | undefined;
      let marketOnchainId: string | undefined;

      if (walletChain === "evm" && factoryConfigured && !hasEvmSigner) {
        setStatus("Connect an EVM wallet first (0x address) to sign deployMarket, or switch to Dev mode.");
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
        setStatus("Confirm the deployMarket transaction in your wallet...");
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
      if (!res.ok || data?.error) {
        setStatus(`Rejected: ${data?.message || data?.error || "Save failed."}`);
        return;
      }
      const id = typeof data?.id === "string" ? data.id : "";
      setSavedDraftId(id);
      const extraChain = deploymentTxHash ? ` On-chain deploy signed (tx ${String(deploymentTxHash).slice(0, 10)}...).` : "";
      setStatus(`UGC draft saved.${extraChain} Proposal id: ${id || "—"}. Next: submit for listing below.`);
      if (onCreated) onCreated();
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
      setStatus("Save a UGC draft first.");
      return;
    }
    const rank = Number(stakeRank);
    if (!delegateId.trim()) {
      setStatus("Delegate ID is required to submit for EDX Markets listing.");
      return;
    }
    if (!Number.isFinite(rank) || rank > 25) {
      setStatus(`Stake rank ${stakeRank} is not curator-eligible (must be ≤25).`);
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
      setStatus(`Submitted for listing. Stage: ${stage}. Open Assembly to vote -> ${ASSEMBLY_ORIGIN}`);
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
      <p className="factoryFormHint" style={{ margin: 0 }}>
        Step 1: save your draft (optionally with EVM deploy signature). Step 2: submit the saved draft for listing vote.
      </p>
      <p className="status" style={{ marginTop: 0, marginBottom: 8 }}>
        <strong>On-chain deploy:</strong> {deployStatusHint}
      </p>

      <form onSubmit={submit}>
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
        <div className="actions">
          <button type="submit" disabled={busy}>
            {walletChain === "evm" && factoryConfigured && hasEvmSigner ? "Sign deployMarket & save draft" : "Save UGC draft"}
          </button>
        </div>
      </form>

      {savedDraftId ? (
        <form className="factoryListingSubmit" style={{ marginTop: 8 }} onSubmit={submitForListing}>
          <h3 className="sectionTitle" style={{ fontSize: "1rem", marginBottom: 10 }}>
            Submit for EDX Markets listing (delegate required)
          </h3>
          <p className="factoryFormHint" style={{ marginBottom: 12 }}>
            Proposal <code className="factoryInlineCode">{savedDraftId}</code> — curator gate applies here only (≤25 delegates).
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
                Listing country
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
        <p className="status" style={{ marginTop: 4, marginBottom: 0 }}>
          {status}
        </p>
      ) : null}
    </div>
  );
}
