"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiCheckCircle, FiCopy, FiCreditCard, FiDroplet, FiHelpCircle, FiLayers, FiLogOut, FiMoreHorizontal, FiPlusCircle, FiRefreshCw, FiSettings, FiXCircle } from "react-icons/fi";
import { getPreferredEvmProvider, setPreferredEvmProvider } from "./evmProvider";
import { getLocalCurrency, setLocalCurrency, type LocalCurrency } from "./currencyPref";
import { useFeedback } from "./FeedbackProvider";

function MetaMaskMark({ size = 16 }: { size?: number }) {
  // Minimal monochrome mark (fox-like) for a wireframe UI.
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M12 14l18 8 4 6 4-6 18-8-6 20-6 6 2 12-12-6-12 6 2-12-6-6-6-20z"
        fill="currentColor"
        opacity="0.95"
      />
      <path d="M26 30l6 5 6-5" stroke="rgba(0,0,0,0.45)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function PhantomMark({ size = 16 }: { size?: number }) {
  // Minimal monochrome ghost mark for a wireframe UI.
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M32 10c-11 0-20 9-20 20v22c0 2 2 3 4 2l4-2 6 3 6-3 6 3 6-3 4 2c2 1 4 0 4-2V30c0-11-9-20-20-20z"
        fill="currentColor"
        opacity="0.95"
      />
      <circle cx="24" cy="30" r="4" fill="rgba(0,0,0,0.45)" />
      <circle cx="40" cy="30" r="4" fill="rgba(0,0,0,0.45)" />
    </svg>
  );
}

function CoinbaseMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="22" fill="currentColor" opacity="0.95" />
      <circle cx="32" cy="32" r="10" fill="rgba(0,0,0,0.45)" />
    </svg>
  );
}

function XpsCoinMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="24" fill="currentColor" opacity="0.2" />
      <circle cx="32" cy="32" r="22" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" />
      <path d="M20 20l10 12-10 12h6l8-9 8 9h6L38 32l10-12h-6l-8 9-8-9h-6z" fill="currentColor" />
    </svg>
  );
}

type WalletChain = "evm" | "solana" | "dev";

export const SPECTRE_NAME = "Spectre";
export const SPECTRE_TICKER = "XPS";

type WalletControlProps = {
  walletAddress: string;
  walletStatus: string;
  walletChain: WalletChain;
  setWalletChain: (chain: WalletChain) => void;
  connectWallet: () => void;
  disconnectWallet: () => void;
  compact?: boolean;
};

/** Deterministic demo Spectre (XPS) amount from wallet string — not on-chain. */
export function spectreBalanceFromAddress(address: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < address.length; i += 1) {
    h ^= address.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const abs = Math.abs(h) % 999_999_99;
  const v = abs / 100;
  return v;
}

function formatAddressShort(address: string) {
  if (address.length <= 14) return address;
  return `${address.slice(0, 6)}...${address.slice(-5)}`;
}

const EVM_ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;

function formatCompactNumber(value: number) {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  const units: Array<{ v: number; s: string }> = [
    { v: 1e12, s: "T" },
    { v: 1e9, s: "B" },
    { v: 1e6, s: "M" },
    { v: 1e3, s: "K" },
  ];

  for (const u of units) {
    if (abs >= u.v) {
      const n = abs / u.v;
      const decimals = n >= 10 ? 1 : 2;
      let s = n.toFixed(decimals);
      s = s.replace(/\.0+$/, "").replace(/(\.\d*?[1-9])0+$/, "$1");
      return `${sign}${s}${u.s}`;
    }
  }

  return `${sign}${abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function currencyMeta(c: LocalCurrency): { usdPerUnit: number } {
  // Lightweight built-ins (no network calls). XPS uses fixed peg: 100 XPS = 1 USD.
  if (c === "INR") return { usdPerUnit: 1 / 83.0 };
  if (c === "EUR") return { usdPerUnit: 1 / 0.92 };
  if (c === "SGD") return { usdPerUnit: 1 / 1.35 };
  return { usdPerUnit: 1 };
}

function formatFiatFromUsd(usd: number, c: LocalCurrency): string {
  const meta = currencyMeta(c);
  const v = usd / meta.usdPerUnit;
  return formatCompactNumber(v);
}

/** Spectre.sol `drip()` — mints 1M XPS to caller when chainId is 31337 or 1337. */
const SPECTRE_DRIP_SELECTOR = "0x9f678cca";

/** EIP-155 Anvil default — must match Spectre drip() guards (31337; 1337 is separate preset). */
const ANVIL_CHAIN_ID_HEX = "0x7a69";
const GANACHE_CHAIN_ID_HEX = "0x539";
const XPS_USD_PEG = 0.01; // 1 XPS = 0.01 USD
const NETWORK_LABEL_BY_CHAIN_ID: Record<number, string> = {
  31337: "Anvil",
  1337: "Ganache",
};

function readAnvilRpcUrl(): string {
  const raw = ((typeof process !== "undefined" ? process.env.NEXT_PUBLIC_RPC_URL : "") || "").trim();
  const fallback = "http://127.0.0.1:8545";
  if (!raw) return fallback;
  if (/^https?:\/\//i.test(raw)) return raw;
  return `http://${raw}`;
}

function metamaskChainErrorCode(e: unknown): number | undefined {
  return e && typeof e === "object" && "code" in e && typeof (e as { code?: unknown }).code === "number"
    ? ((e as { code: number }).code)
    : undefined;
}

async function refetchWalletChainId(
  eth: { request: (a: { method: string }) => Promise<unknown> },
  setChainIdDecimal: (n: number | null) => void
) {
  const cid = await eth.request({ method: "eth_chainId" });
  const hex = typeof cid === "string" ? cid : "";
  const n = hex.startsWith("0x") ? parseInt(hex, 16) : parseInt(hex, 10);
  setChainIdDecimal(Number.isFinite(n) ? n : null);
}

async function waitForTxReceipt(
  eth: { request: (a: { method: string; params?: unknown[] | unknown }) => Promise<unknown> },
  txHash: string,
  timeoutMs = 15000
) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const receipt = await eth.request({
      method: "eth_getTransactionReceipt",
      params: [txHash],
    });
    if (receipt) return receipt;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return null;
}

/** ERC-20 balanceOf(address) selector. */
function encodeBalanceOfCalldata(holder: string): string {
  const addr = holder.replace(/^0x/i, "").toLowerCase();
  if (addr.length !== 40) throw new Error("Invalid holder");
  return `0x70a08231${"0".repeat(24)}${addr}`;
}

function tenPowBig(decimals: number): bigint {
  let x = BigInt(1);
  const ten = BigInt(10);
  for (let i = 0; i < decimals; i += 1) x *= ten;
  return x;
}

function formatErc20BalanceHex(rawHex: string, decimals: number): string {
  const hex = rawHex.startsWith("0x") ? rawHex.slice(2) : rawHex;
  const word = hex.slice(-64).replace(/^0+/, "") || "0";
  const raw = BigInt("0x" + word);
  if (raw === BigInt(0)) return "0";
  const base = tenPowBig(decimals);
  const whole = raw / base;
  const frac = raw % base;
  if (frac === BigInt(0)) {
    if (whole >= BigInt(1_000_000) && whole <= BigInt(Number.MAX_SAFE_INTEGER)) {
      return formatCompactNumber(Number(whole));
    }
    return whole.toString();
  }
  let fracStr = frac.toString().padStart(decimals, "0").replace(/0+$/, "");
  const combined = `${whole}.${fracStr}`;
  const n = Number(whole) + Number(frac) / Number(base);
  if (!Number.isFinite(n)) return combined.slice(0, 18);
  if (n >= 1_000_000) return formatCompactNumber(n);
  return combined.replace(/\.?0+$/, "").slice(0, 18);
}

function readSpectreTokenEnv(): { token: string; decimals: number } {
  const token = (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_SPECTRE_TOKEN_ADDRESS : "") || "";
  const trimmed = token.trim();
  const decRaw = (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_SPECTRE_DECIMALS : "") || "18";
  const d = parseInt(String(decRaw), 10);
  const decimals = Number.isFinite(d) && d >= 0 && d <= 36 ? d : 18;
  return { token: trimmed, decimals };
}

function readFactoryAddressEnv(): string {
  const v = (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_MARKET_FACTORY_ADDRESS : "") || "";
  return v.trim();
}

export function WalletControl({
  walletAddress,
  walletStatus,
  walletChain,
  setWalletChain,
  connectWallet,
  disconnectWallet,
  compact = false,
}: WalletControlProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [popupStyle, setPopupStyle] = useState<React.CSSProperties>({});
  const [spectreDisplay, setSpectreDisplay] = useState<string | null>(null);
  const [spectreRaw, setSpectreRaw] = useState<bigint | null>(null);
  const [spectreLoading, setSpectreLoading] = useState(false);
  const [spectreFromChain, setSpectreFromChain] = useState(false);
  const [spectreRefreshNonce, setSpectreRefreshNonce] = useState(0);
  const [chainIdDecimal, setChainIdDecimal] = useState<number | null>(null);
  const [dripBusy, setDripBusy] = useState(false);
  const [dripHint, setDripHint] = useState("");
  const [switchAnvilBusy, setSwitchAnvilBusy] = useState(false);
  const [switchAnvilHint, setSwitchAnvilHint] = useState("");
  const [nativeEthDisplay, setNativeEthDisplay] = useState<string | null>(null);
  const [nativeEthBusy, setNativeEthBusy] = useState(false);
  const [watchAssetHint, setWatchAssetHint] = useState("");
  const [showHelpInfo, setShowHelpInfo] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [showNetworkMenu, setShowNetworkMenu] = useState(false);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);
  const [showAllWalletsModal, setShowAllWalletsModal] = useState(false);
  const [showAddressMenu, setShowAddressMenu] = useState(false);
  const [availableAddresses, setAvailableAddresses] = useState<string[]>([]);
  const [addressCopied, setAddressCopied] = useState(false);
  const [mintEthBusy, setMintEthBusy] = useState(false);
  const [mintEthHint, setMintEthHint] = useState("");
  const [localCurrency, setLocalCurrencyState] = useState<LocalCurrency>("USD");
  const { notify } = useFeedback();
  const anvilRpcUrl = useMemo(() => readAnvilRpcUrl(), []);
  const marketFactoryAddress = useMemo(() => readFactoryAddressEnv(), []);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const walletLabel = walletAddress ? formatAddressShort(walletAddress) : walletStatus;
  const isConnected = Boolean(walletAddress);
  const looksLikeEvmAccount = Boolean(walletAddress && EVM_ADDRESS_RE.test(walletAddress));
  const { token: spectreTokenAddress, decimals: spectreDecimals } = useMemo(() => readSpectreTokenEnv(), []);
  const spectreContractOk = EVM_ADDRESS_RE.test(spectreTokenAddress);

  const spectreDemoCompact = useMemo(() => {
    if (!walletAddress) return "—";
    return formatCompactNumber(spectreBalanceFromAddress(walletAddress));
  }, [walletAddress]);

  useEffect(() => {
    setLocalCurrencyState(getLocalCurrency());
  }, []);

  useEffect(() => {
    if (walletChain !== "evm" || !looksLikeEvmAccount) {
      setSpectreDisplay(null);
      setSpectreRaw(null);
      setSpectreFromChain(false);
      setSpectreLoading(false);
      return;
    }
    let cancelled = false;
    async function refresh() {
      setSpectreLoading(true);
      const eth = getPreferredEvmProvider();
      if (!eth?.request) {
        if (!cancelled) {
          setSpectreDisplay(null);
          setSpectreRaw(null);
          setSpectreFromChain(false);
          setSpectreLoading(false);
        }
        return;
      }
      if (!spectreContractOk) {
        if (!cancelled) {
          setSpectreDisplay(spectreDemoCompact);
          setSpectreFromChain(false);
          setSpectreLoading(false);
        }
        return;
      }
      try {
        const data = encodeBalanceOfCalldata(walletAddress);
        const result = (await eth.request({
          method: "eth_call",
          params: [{ to: spectreTokenAddress, data }, "latest"],
        })) as string;
        if (!cancelled) {
          const hex = result.startsWith("0x") ? result.slice(2) : result;
          const word = hex.slice(-64).replace(/^0+/, "") || "0";
          setSpectreRaw(BigInt("0x" + word));
          setSpectreDisplay(formatErc20BalanceHex(result, spectreDecimals));
          setSpectreFromChain(true);
        }
      } catch {
        if (!cancelled) {
          setSpectreDisplay("—");
          setSpectreRaw(null);
          setSpectreFromChain(false);
        }
      } finally {
        if (!cancelled) setSpectreLoading(false);
      }
    }
    void refresh();
    return () => {
      cancelled = true;
    };
  }, [
    walletChain,
    walletAddress,
    looksLikeEvmAccount,
    menuOpen,
    spectreContractOk,
    spectreTokenAddress,
    spectreDecimals,
    spectreDemoCompact,
    spectreRefreshNonce,
  ]);

  const headlineBalance =
    walletChain === "evm" && looksLikeEvmAccount
      ? {
          value: spectreLoading ? "…" : (spectreDisplay ?? "—"),
          label: `${SPECTRE_TICKER}`,
          note: spectreFromChain ? "" : (spectreContractOk ? "" : ""),
          showSpectreDisclaimer: !spectreFromChain,
        }
      : {
          value: spectreDemoCompact,
          label: `${SPECTRE_TICKER}`,
          note: "",
          showSpectreDisclaimer: true,
        };

  const fiatWorth = useMemo(() => {
    // Stable coin dynamics: 100 XPS = 1 USD
    try {
      if (walletChain === "evm" && looksLikeEvmAccount && spectreRaw !== null) {
        const base = tenPowBig(spectreDecimals);
        const whole = spectreRaw / base;
        const frac = spectreRaw % base;
        const xps = Number(whole) + Number(frac) / Number(base);
        const usd = xps * XPS_USD_PEG;
        if (!Number.isFinite(usd)) return null;
        return formatFiatFromUsd(usd, localCurrency);
      }
      if (walletAddress) {
        const usd = spectreBalanceFromAddress(walletAddress) * XPS_USD_PEG;
        return formatFiatFromUsd(usd, localCurrency);
      }
      return null;
    } catch {
      return null;
    }
  }, [walletChain, looksLikeEvmAccount, spectreRaw, spectreDecimals, localCurrency, walletAddress]);

  useLayoutEffect(() => {
    if (!menuOpen) return;
    const el = buttonRef.current;
    if (typeof window === "undefined" || !el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const desiredTop = rect.bottom + 8;
      const top = Math.max(8, Math.min(desiredTop, window.innerHeight - 320));
      setPopupStyle({
        position: "fixed",
        top,
        right: Math.max(12, window.innerWidth - rect.right),
        left: "auto",
        bottom: "auto",
      });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen || typeof document === "undefined") return;
    document.body.classList.add("edxScrollbarLock");
    return () => document.body.classList.remove("edxScrollbarLock");
  }, [menuOpen]);

  useEffect(() => {
    if (!looksLikeEvmAccount || walletChain !== "evm") {
      setChainIdDecimal(null);
      return;
    }
    const eth = getPreferredEvmProvider();
    if (!eth?.request) {
      setChainIdDecimal(null);
      return;
    }
    let cancelled = false;
    void eth.request({ method: "eth_chainId" }).then((cid) => {
      if (cancelled) return;
      const hex = typeof cid === "string" ? cid : "";
      const n = hex.startsWith("0x") ? parseInt(hex, 16) : parseInt(hex, 10);
      setChainIdDecimal(Number.isFinite(n) ? n : null);
    });
    return () => {
      cancelled = true;
    };
  }, [looksLikeEvmAccount, walletChain, walletAddress]);

  useEffect(() => {
    const eth =
      typeof window !== "undefined"
        ? (window as Window & { ethereum?: { on?: (...a: unknown[]) => void; removeListener?: (...a: unknown[]) => void } })
            .ethereum
        : undefined;
    if (!looksLikeEvmAccount || walletChain !== "evm" || typeof eth?.on !== "function") return undefined;
    const onChainChanged = (chainHex: unknown) => {
      const hex = typeof chainHex === "string" ? chainHex : "";
      const n = hex.startsWith("0x") ? parseInt(hex, 16) : parseInt(hex, 10);
      setChainIdDecimal(Number.isFinite(n) ? n : null);
    };
    eth.on("chainChanged", onChainChanged as (...args: unknown[]) => void);
    return () => {
      if (typeof eth.removeListener === "function") eth.removeListener("chainChanged", onChainChanged as (...args: unknown[]) => void);
    };
  }, [looksLikeEvmAccount, walletChain]);

  const isLocalSpectreChain = chainIdDecimal === 31337 || chainIdDecimal === 1337;

  useEffect(() => {
    if (walletChain !== "evm" || !looksLikeEvmAccount || !walletAddress || chainIdDecimal === null || !isLocalSpectreChain) {
      setNativeEthDisplay(null);
      setNativeEthBusy(false);
      return;
    }
    let cancelled = false;
    async function refreshNative() {
      setNativeEthBusy(true);
      const eth = getPreferredEvmProvider();
      if (!eth?.request) {
        if (!cancelled) {
          setNativeEthDisplay(null);
          setNativeEthBusy(false);
        }
        return;
      }
      try {
        const result = (await eth.request({
          method: "eth_getBalance",
          params: [walletAddress, "latest"],
        })) as string;
        if (!cancelled) setNativeEthDisplay(formatErc20BalanceHex(result, 18));
      } catch {
        if (!cancelled) setNativeEthDisplay(null);
      } finally {
        if (!cancelled) setNativeEthBusy(false);
      }
    }
    void refreshNative();
    return () => {
      cancelled = true;
    };
  }, [
    walletChain,
    looksLikeEvmAccount,
    walletAddress,
    chainIdDecimal,
    isLocalSpectreChain,
    menuOpen,
    spectreRefreshNonce,
  ]);

  const handleConnectToggle = () => {
    if (isConnected) disconnectWallet();
    else connectWallet();
    setMenuOpen(false);
  };

  const handleSwitchAddress = () => {
    setShowAddressMenu((v) => !v);
  };

  const handleSwitchWallet = () => {
    disconnectWallet();
    setTimeout(() => connectWallet(), 50);
    setMenuOpen(false);
  };

  const selectWalletOption = (kind: "metamask" | "phantom" | "unknown", label: string) => {
    setPreferredEvmProvider(kind);
    setSwitchAnvilHint(`Preferred wallet set: ${label}.`);
    notify({ kind: "info", message: `Switched wallet preference to ${label}.` });
    setWalletChain("evm");
    setShowAllWalletsModal(false);
    handleSwitchWallet();
  };

  const loadAvailableAddresses = async () => {
    if (walletChain !== "evm" || !looksLikeEvmAccount) return;
    const eth = getPreferredEvmProvider();
    if (!eth?.request) return;
    try {
      const accountsRaw = (await eth.request({ method: "eth_accounts" })) as unknown;
      const accounts = Array.isArray(accountsRaw) ? accountsRaw.filter((x): x is string => typeof x === "string") : [];
      if (accounts.length > 0) {
        setAvailableAddresses(accounts);
        return;
      }
      const reqRaw = (await eth.request({ method: "eth_requestAccounts" })) as unknown;
      const req = Array.isArray(reqRaw) ? reqRaw.filter((x): x is string => typeof x === "string") : [];
      setAvailableAddresses(req);
    } catch {
      setAvailableAddresses(walletAddress ? [walletAddress] : []);
    }
  };

  const selectAddress = async (address: string) => {
    if (walletChain !== "evm" || !looksLikeEvmAccount) return;
    const eth = getPreferredEvmProvider();
    if (!eth?.request) return;
    setShowAddressMenu(false);
    try {
      await eth.request({ method: "eth_requestAccounts" });
    } catch {
      // ignore and refresh below
    }
    connectWallet();
    if (walletAddress && address.toLowerCase() !== walletAddress.toLowerCase()) {
      setSwitchAnvilHint(`If needed, pick ${formatAddressShort(address)} in your wallet prompt, then reconnect.`);
    }
  };

  const copyWalletAddress = async () => {
    if (!walletAddress) return;
    try {
      await navigator.clipboard.writeText(walletAddress);
      setAddressCopied(true);
      notify({ kind: "success", message: "Wallet address copied." });
      setTimeout(() => setAddressCopied(false), 1200);
    } catch {
      setAddressCopied(false);
      notify({ kind: "error", message: "Could not copy address." });
    }
  };

  const handleSwitchNetwork = (chain: WalletChain) => {
    setWalletChain(chain);
    if (isConnected) connectWallet();
    setMenuOpen(false);
  };

  async function promptSwitchMetaMaskToAnvil(targetChainHex = ANVIL_CHAIN_ID_HEX) {
    setSwitchAnvilHint("");
    if (walletChain !== "evm" || !looksLikeEvmAccount) return;
    const eth = getPreferredEvmProvider();
    if (!eth?.request) {
      setSwitchAnvilHint("No injected wallet.");
      return;
    }
    setSwitchAnvilBusy(true);
    try {
      try {
        await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: targetChainHex }] });
      } catch (e: unknown) {
        if (metamaskChainErrorCode(e) === 4902) {
          const targetChainDecimal = parseInt(targetChainHex, 16);
          await eth.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: targetChainHex,
                chainName: targetChainDecimal === 1337 ? "Local chain 1337" : "Anvil (local 31337)",
                nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
                rpcUrls: [anvilRpcUrl],
              },
            ],
          });
        } else {
          throw e;
        }
      }
      await refetchWalletChainId(eth, setChainIdDecimal);
      setSwitchAnvilHint("If MetaMask asked to switch or add a network, approve it.");
    } catch (e: unknown) {
      const msg = e && typeof e === "object" && "message" in e ? String((e as { message?: string }).message) : "";
      setSwitchAnvilHint(msg || "Could not switch network — pick Anvil manually in MetaMask’s network dropdown.");
    } finally {
      setSwitchAnvilBusy(false);
    }
  }

  async function requestSpectreDrip() {
    setDripHint("");
    if (!spectreContractOk || walletChain !== "evm" || !looksLikeEvmAccount || !walletAddress) return;
    if (!isLocalSpectreChain) {
      setDripHint(`Spectre drip() works on local Anvil (chain 31337 or 1337). This network is chainId ${chainIdDecimal ?? "unknown"}.`);
      return;
    }
    const eth = getPreferredEvmProvider();
    if (!eth?.request) {
      setDripHint("No injected wallet.");
      return;
    }
    setDripBusy(true);
    try {
      const txHash = (await eth.request({
        method: "eth_sendTransaction",
        params: [{ from: walletAddress, to: spectreTokenAddress, data: SPECTRE_DRIP_SELECTOR }],
      })) as string;
      if (txHash && typeof txHash === "string" && txHash.startsWith("0x")) {
        await waitForTxReceipt(eth, txHash);
      }
      setDripHint("drip confirmed - refreshing balance.");
      notify({ kind: "success", message: "Claim successful. XPS balance updated." });
      setSpectreRefreshNonce((k) => k + 1);
    } catch (e: unknown) {
      const msg = e && typeof e === "object" && "message" in e ? String((e as { message?: string }).message) : "";
      setDripHint(msg || `drip declined or reverted ${SPECTRE_TICKER}.`);
      notify({ kind: "error", message: "Claim failed. Please try again." });
    } finally {
      setDripBusy(false);
    }
  }

  async function requestMintEth() {
    setMintEthHint("");
    if (walletChain !== "evm" || !looksLikeEvmAccount || !walletAddress) {
      setMintEthHint("Connect an EVM wallet first.");
      return;
    }
    if (!chainIdDecimal || !isLocalSpectreChain) {
      setMintEthHint("Switch MetaMask to Anvil chain 31337 first.");
      return;
    }

    setMintEthBusy(true);
    try {
      const apiBase = ((typeof process !== "undefined" ? process.env.NEXT_PUBLIC_API_URL : "") || "").trim() || "http://localhost:4000";
      const amountEth = 1;
      const res = await fetch(`${apiBase}/evm/faucet/eth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: walletAddress, amountEth }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || data?.error || `HTTP ${res.status}`);
      }
      const data = await res.json().catch(() => ({}));
      setMintEthHint(`Minted ~${data?.creditedEth ?? amountEth} ETH to your wallet. Refreshing balances…`);
      notify({ kind: "success", message: "Test ETH minted to your wallet." });
      // Native ETH effect is tied to spectre refresh; this will refresh the native balance too.
      setSpectreRefreshNonce((k) => k + 1);
    } catch (e: unknown) {
      const msg = e && typeof e === "object" && "message" in e ? String((e as { message?: string }).message) : "";
      setMintEthHint(msg || "Mint ETH failed.");
      notify({ kind: "error", message: "Mint ETH failed." });
    } finally {
      setMintEthBusy(false);
    }
  }

  async function promptAddSpectreToken() {
    setWatchAssetHint("");
    if (!spectreContractOk || walletChain !== "evm") {
      setWatchAssetHint(`Set NEXT_PUBLIC_SPECTRE_TOKEN_ADDRESS in .env.local and restart Next.js first.`);
      return;
    }
    const eth = getPreferredEvmProvider();
    if (!eth?.request) {
      setWatchAssetHint("No injected wallet.");
      return;
    }
    try {
      await eth.request({
        method: "wallet_watchAsset",
        params: {
          type: "ERC20",
          options: {
            address: spectreTokenAddress,
            symbol: SPECTRE_TICKER,
            decimals: spectreDecimals,
          },
        },
      });
      setWatchAssetHint(`${SPECTRE_TICKER} add request sent — confirm in MetaMask.`);
    } catch {
      try {
        await eth.request({
          method: "wallet_watchAsset",
          params: [
            {
              type: "ERC20",
              options: {
                address: spectreTokenAddress,
                symbol: SPECTRE_TICKER,
                decimals: spectreDecimals,
              },
            },
          ],
        });
        setWatchAssetHint(`${SPECTRE_TICKER} add request sent — confirm in MetaMask.`);
      } catch {
        setWatchAssetHint(`MetaMask declined or does not support watchAsset — import manually (Tokens → Import).`);
      }
    }
  }

  useEffect(() => {
    if (!menuOpen) {
      setWatchAssetHint("");
      setDripHint("");
      setSwitchAnvilHint("");
      setMintEthHint("");
      setMintEthBusy(false);
      setShowHelpInfo(false);
      setShowPrefs(false);
      setShowModeMenu(false);
      setShowNetworkMenu(false);
      setShowDisconnectConfirm(false);
      setShowAllWalletsModal(false);
      setShowAddressMenu(false);
    }
  }, [menuOpen]);

  const chainStatusText =
    chainIdDecimal === null
      ? "Reading network..."
      : isLocalSpectreChain
        ? `${NETWORK_LABEL_BY_CHAIN_ID[chainIdDecimal] || "EVM"} (${chainIdDecimal})`
        : `Unsupported chain ${chainIdDecimal}`;

  const chainStatusPillStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.14)",
    color: "rgba(255,255,255,0.96)",
  };

  const modeLabel = walletChain === "dev" ? "DEV" : walletChain === "evm" ? "EVM" : "SOL";
  const wireText = "rgba(255,255,255,0.96)";
  const wireSubtext = "rgba(255,255,255,0.82)";
  const wireBorder = "rgba(255,255,255,0.10)";
  const wireSurface = "rgba(255,255,255,0.06)";
  const wireSurfaceStrong = "rgba(255,255,255,0.12)";

  const wireButton: React.CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 12,
    background: wireSurfaceStrong,
    border: `1px solid ${wireBorder}`,
    color: wireText,
    fontSize: "0.86rem",
    fontWeight: 700,
    letterSpacing: "0.01em",
  };

  const popup =
    menuOpen && typeof document !== "undefined" ? (
      <div
        className="walletPopup walletPopupPortaled"
        style={{
          ...popupStyle,
          width: 360,
          maxWidth: "min(92vw, 360px)",
          background: "rgba(12,12,12,0.985)",
          color: wireText,
          border: `1px solid ${wireBorder}`,
          borderRadius: 16,
          overflow: "visible",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
        }}
        role="dialog"
        aria-label="Wallet actions"
      >
        <div
          className="walletPopupBanner"
          style={{
            display: "grid",
            gap: 12,
            padding: "12px 14px",
            borderRadius: 16,
            background: "linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))",
            border: "1px solid rgba(255,255,255,0.14)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.10)",
          }}
        >
          <div style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
            <button
              type="button"
              onClick={() => {
                setShowNetworkMenu((v) => !v);
                setShowModeMenu(false);
                setShowPrefs(false);
                setShowHelpInfo(false);
              }}
              aria-label="Select mode and network"
              title="Select mode and network"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 10px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.10)",
                color: "inherit",
                fontSize: "0.72rem",
                fontWeight: 700,
                letterSpacing: "0.02em",
                opacity: 0.98,
              }}
            >
              <FiLayers size={16} aria-hidden="true" style={{ opacity: 0.95 }} />
              <span style={{ opacity: 0.95 }}>{modeLabel}</span>
              <span style={{ opacity: 0.6 }}>|</span>
              <span>{switchAnvilBusy ? "Switching..." : chainStatusText}</span>
              <span aria-hidden="true" style={{ marginLeft: 2, opacity: 0.85, fontSize: "0.72rem" }}>▾</span>
            </button>
            {showNetworkMenu ? (
              <div
                role="menu"
                aria-label="Mode and network selector"
                style={{
                  position: "absolute",
                  top: 40,
                  left: 0,
                  zIndex: 60,
                  width: 176,
                  background: "rgba(24,24,24,0.98)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  borderRadius: 9,
                  padding: 6,
                  display: "grid",
                  gap: 6,
                }}
              >
                <p style={{ margin: "0 4px", fontSize: "0.56rem", opacity: 0.62, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  Mode
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {([
                    { id: "dev" as const, label: "DEV" },
                    { id: "evm" as const, label: "EVM" },
                    { id: "solana" as const, label: "SOL" },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        setWalletChain(opt.id);
                        setShowNetworkMenu(false);
                      }}
                      style={{
                        padding: "6px 8px",
                        borderRadius: 999,
                        background: opt.id === walletChain ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.07)",
                        border: "1px solid rgba(255,255,255,0.10)",
                        color: "rgba(255,255,255,0.92)",
                        fontSize: "0.64rem",
                        fontWeight: opt.id === walletChain ? 800 : 650,
                        letterSpacing: "0.02em",
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {walletChain === "evm" ? (
                  <>
                    <p style={{ margin: "2px 4px 0", fontSize: "0.56rem", opacity: 0.62, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                      Network
                    </p>
                    {([
                      { hex: ANVIL_CHAIN_ID_HEX, label: "Anvil", id: 31337 },
                      { hex: GANACHE_CHAIN_ID_HEX, label: "Ganache", id: 1337 },
                    ] as const)
                      .filter((opt) => opt.id !== chainIdDecimal)
                      .map((opt) => (
                        <button
                          key={opt.hex}
                          role="menuitem"
                          type="button"
                          onClick={() => {
                            setShowNetworkMenu(false);
                            void promptSwitchMetaMaskToAnvil(opt.hex);
                          }}
                          disabled={!looksLikeEvmAccount || switchAnvilBusy}
                          style={{
                            textAlign: "left",
                            padding: "7px 9px",
                            borderRadius: 7,
                            background: "rgba(255,255,255,0.07)",
                            border: "1px solid rgba(255,255,255,0.08)",
                            color: "rgba(255,255,255,0.92)",
                            fontSize: "0.66rem",
                            fontWeight: 700,
                            letterSpacing: "0.01em",
                            opacity: !looksLikeEvmAccount ? 0.5 : 1,
                          }}
                        >
                          Switch to {opt.label}
                        </button>
                      ))}
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
          <div
            style={{
              display: "grid",
              gap: 10,
              padding: "4px 0 0",
              minWidth: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                minWidth: 0,
                width: "100%",
              }}
            >
              <span
                title="XPS"
                aria-label="XPS coin"
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 999,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(255,255,255,0.10)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  color: "rgba(255,255,255,0.96)",
                  flex: "0 0 auto",
                }}
              >
                <XpsCoinMark size={26} />
              </span>
              <div style={{ display: "grid", gap: 2, minWidth: 0, flex: "1 1 auto" }}>
                <p
                  className="walletPopupBalance"
                  style={{
                    margin: 0,
                    fontSize: "2.75rem",
                    lineHeight: 0.95,
                    fontWeight: 900,
                    opacity: 1,
                    color: wireText,
                    letterSpacing: "-0.025em",
                    textShadow: "0 2px 0 rgba(0,0,0,0.5)",
                    minWidth: 0,
                    maxWidth: "100%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {isConnected ? headlineBalance.value : "—"}
                </p>
                {isConnected && fiatWorth ? (
                  <p
                    style={{
                      margin: 0,
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      color: "rgba(255,255,255,0.9)",
                      letterSpacing: "-0.005em",
                      minWidth: 0,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {fiatWorth} {localCurrency}
                  </p>
                ) : null}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                minWidth: 0,
                width: "100%",
                position: "relative",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  opacity: 0.96,
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  letterSpacing: "0.01em",
                  minWidth: 0,
                  flex: "1 1 0%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  textAlign: "right",
                }}
              >
                {walletAddress ? formatAddressShort(walletAddress) : "not connected"}
              </p>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, flex: "0 0 auto" }}>
                {walletAddress ? (
                  <button
                    type="button"
                    onClick={() => void copyWalletAddress()}
                    title={addressCopied ? "Copied" : "Copy address"}
                    aria-label={addressCopied ? "Address copied" : "Copy address"}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 24,
                      height: 24,
                      padding: 0,
                      borderRadius: 999,
                      background: "rgba(255,255,255,0.08)",
                      border: "1px solid rgba(255,255,255,0.10)",
                      color: wireText,
                      opacity: 0.9,
                    }}
                  >
                    <FiCopy size={12} />
                  </button>
                ) : null}
                {isConnected ? (
                  <button
                    type="button"
                    onClick={() => {
                      handleSwitchAddress();
                      void loadAvailableAddresses();
                    }}
                    title="Switch address"
                    aria-label="Switch address"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 26,
                      height: 26,
                      padding: 0,
                      borderRadius: 999,
                      background: "rgba(255,255,255,0.16)",
                      border: "1px solid rgba(255,255,255,0.10)",
                      opacity: 0.98,
                      color: wireText,
                    }}
                  >
                    <FiRefreshCw size={14} />
                  </button>
                ) : null}
              </span>
              {showAddressMenu ? (
                <div
                  role="menu"
                  aria-label="Select address"
                  style={{
                    position: "absolute",
                    top: "100%",
                    right: 0,
                    marginTop: 6,
                    zIndex: 70,
                    width: "min(100%, 220px)",
                    background: "rgba(24,24,24,0.98)",
                    border: "1px solid rgba(255,255,255,0.10)",
                    borderRadius: 10,
                    padding: 6,
                    display: "grid",
                    gap: 6,
                  }}
                >
                  {(availableAddresses.length > 0 ? availableAddresses : [walletAddress]).map((addr) => (
                    <button
                      key={addr}
                      role="menuitem"
                      type="button"
                      onClick={() => void selectAddress(addr)}
                      style={{
                        textAlign: "left",
                        padding: "8px 10px",
                        borderRadius: 8,
                        background:
                          walletAddress && addr.toLowerCase() === walletAddress.toLowerCase()
                            ? "rgba(255,255,255,0.14)"
                            : "rgba(255,255,255,0.07)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        color: "rgba(255,255,255,0.92)",
                        fontSize: "0.72rem",
                        fontWeight: 650,
                        letterSpacing: "0.01em",
                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                      }}
                    >
                      {formatAddressShort(addr)}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          {headlineBalance.note ? (
            <p className="walletPopupBalanceNote" style={{ margin: 0, fontSize: "0.66rem", opacity: 0.86, lineHeight: 1.35 }}>
              {headlineBalance.note}
            </p>
          ) : null}
        </div>
        {showHelpInfo ? (
          <div
            className="walletPopupSection"
            style={{
              position: "fixed",
              top: typeof popupStyle.top === "number" ? popupStyle.top + 92 : 120,
              right: typeof popupStyle.right === "number" ? popupStyle.right + 84 : 96,
              width: 280,
              display: "grid",
              gap: 8,
              padding: "10px",
              borderRadius: 12,
              border: `1px solid ${wireBorder}`,
              background: "rgba(16,16,16,0.98)",
              zIndex: 75,
              boxShadow: "0 14px 30px rgba(0,0,0,0.35)",
            }}
          >
            <p style={{ margin: 0, color: wireSubtext, fontSize: "0.64rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>Help</p>
            <div style={{ display: "grid", gap: 6 }}>
              <div style={{ display: "grid", gap: 2 }}>
                <span style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.62)", letterSpacing: "0.04em", textTransform: "uppercase" }}>Token</span>
                <code style={{ fontSize: "0.72rem", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", wordBreak: "break-all", color: "rgba(255,255,255,0.9)" }}>
                  {spectreTokenAddress || "not set"}
                </code>
              </div>
              <div style={{ display: "grid", gap: 2 }}>
                <span style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.62)", letterSpacing: "0.04em", textTransform: "uppercase" }}>Factory</span>
                <code style={{ fontSize: "0.72rem", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", wordBreak: "break-all", color: "rgba(255,255,255,0.9)" }}>
                  {marketFactoryAddress || "not set"}
                </code>
              </div>
              <div style={{ display: "grid", gap: 2 }}>
                <span style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.62)", letterSpacing: "0.04em", textTransform: "uppercase" }}>RPC</span>
                <code style={{ fontSize: "0.72rem", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", wordBreak: "break-all", color: "rgba(255,255,255,0.9)" }}>
                  {anvilRpcUrl}
                </code>
              </div>
              <div style={{ display: "grid", gap: 2 }}>
                <span style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.62)", letterSpacing: "0.04em", textTransform: "uppercase" }}>Chain</span>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "rgba(255,255,255,0.9)" }}>{chainIdDecimal ?? "unknown"}</span>
              </div>
            </div>
          </div>
        ) : null}
        {showPrefs ? (
          <div
            className="walletPopupSection"
            style={{
              position: "fixed",
              top: typeof popupStyle.top === "number" ? popupStyle.top + 92 : 120,
              right: typeof popupStyle.right === "number" ? popupStyle.right + 84 : 96,
              width: 248,
              display: "grid",
              gap: 8,
              padding: "10px",
              borderRadius: 12,
              border: `1px solid ${wireBorder}`,
              background: "rgba(16,16,16,0.98)",
              zIndex: 75,
              boxShadow: "0 14px 30px rgba(0,0,0,0.35)",
            }}
          >
            <p style={{ margin: 0, fontSize: "0.64rem", color: wireSubtext, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Preferences
            </p>
            <label style={{ display: "grid", gap: 4 }}>
              <span style={{ fontSize: "0.66rem", color: wireSubtext }}>Currency</span>
              <select
                value={localCurrency}
                onChange={(e) => {
                  const next = e.target.value as LocalCurrency;
                  setLocalCurrency(next);
                  setLocalCurrencyState(next);
                }}
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: 10,
                  background: wireSurfaceStrong,
                  border: `1px solid ${wireBorder}`,
                  color: wireText,
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  letterSpacing: "0.01em",
                }}
              >
                <option value="USD">USD</option>
                <option value="INR">INR</option>
                <option value="EUR">EUR</option>
                <option value="SGD">SGD</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => {
                setPreferredEvmProvider("metamask");
                setSwitchAnvilHint("EVM wallet preference: MetaMask.");
                notify({ kind: "info", message: "MetaMask set as preferred EVM wallet." });
              }}
              style={{ ...wireButton, padding: "8px 10px", fontSize: "0.74rem", borderRadius: 10 }}
            >
              Use MetaMask
            </button>
            <button type="button" onClick={() => void promptAddSpectreToken()} style={{ ...wireButton, padding: "8px 10px", fontSize: "0.74rem", borderRadius: 10 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <FiPlusCircle size={14} /> Import XPS
              </span>
            </button>
            <button
              type="button"
              disabled={mintEthBusy || !looksLikeEvmAccount || walletChain !== "evm" || !isLocalSpectreChain || chainIdDecimal === null}
              onClick={() => void requestMintEth()}
              style={{ ...wireButton, padding: "8px 10px", fontSize: "0.74rem", borderRadius: 10 }}
              title={!isLocalSpectreChain ? `Switch to Anvil chain 31337 to mint ETH.` : undefined}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <FiDroplet size={14} /> {mintEthBusy ? "Minting..." : "Mint ETH"}
              </span>
            </button>
          </div>
        ) : null}
        {walletChain === "evm" && spectreContractOk ? (
          <div className="walletPopupSection" style={{ display: "grid", gap: 8 }}>
            {looksLikeEvmAccount && spectreContractOk ? (
              <>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "10px 12px",
                    borderTop: `1px solid ${wireBorder}`,
                  }}
                >
                  <div style={{ display: "grid", gap: 4, minWidth: 0 }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                      <span
                        aria-hidden="true"
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 10,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(255,255,255,0.10)",
                          border: `1px solid ${wireBorder}`,
                          flex: "0 0 auto",
                        }}
                      >
                        <FiDroplet size={16} />
                      </span>
                      <span
                        style={{
                          fontSize: "0.78rem",
                          fontWeight: 850,
                          color: wireText,
                          letterSpacing: "0.01em",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        Claim 1M XPS
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={dripBusy || !isLocalSpectreChain || chainIdDecimal === null}
                    title={
                      !isLocalSpectreChain && chainIdDecimal !== null
                        ? `Current chainId ${chainIdDecimal} does not allow this reserve flow — switch MetaMask to 31337 or 1337.`
                        : undefined
                    }
                    onClick={() => void requestSpectreDrip()}
                    style={{
                      width: 136,
                      padding: "9px 10px",
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.18)",
                      border: "1px solid rgba(255,255,255,0.22)",
                      color: wireText,
                      fontWeight: 800,
                      fontSize: "0.78rem",
                      letterSpacing: "0.01em",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flex: "0 0 auto",
                      opacity: dripBusy ? 0.9 : 1,
                    }}
                  >
                    {dripBusy ? "Claiming..." : "Claim 1M"}
                  </button>
                </div>
                {chainIdDecimal !== null && !isLocalSpectreChain && !showPrefs ? (
                  <button
                    type="button"
                    disabled={switchAnvilBusy}
                    onClick={() => void promptSwitchMetaMaskToAnvil()}
                    style={wireButton}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <FiRefreshCw size={16} /> {switchAnvilBusy ? "Asking MetaMask..." : `Switch to Anvil (31337)`}
                    </span>
                  </button>
                ) : null}
                {/* Native ETH helper removed for compactness */}
              </>
            ) : null}
            {watchAssetHint ? (
              <p className="walletPopupBalanceNote" style={{ marginTop: 10 }}>
                {watchAssetHint}
              </p>
            ) : null}
            {dripHint ? (
              <p className="walletPopupBalanceNote" style={{ marginTop: 8 }}>
                {dripHint}
              </p>
            ) : null}
            {switchAnvilHint ? (
              <p className="walletPopupBalanceNote" style={{ marginTop: 8 }}>
                {switchAnvilHint}
              </p>
            ) : null}
          </div>
        ) : null}
        <div className="walletPopupSection" style={{ display: "grid", gap: 8, paddingTop: 6, borderTop: `1px solid ${wireBorder}` }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              color: wireSubtext,
              fontWeight: 700,
              fontSize: "0.68rem",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Switch Wallet
          </span>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", alignItems: "center", gap: 12, minWidth: 0 }}>
            <div
              style={{
                display: "grid",
                gap: 8,
                minWidth: 0,
                flex: "1 1 auto",
              }}
            >
              <span style={{ display: "inline-flex", gap: 8, opacity: 0.98, flexWrap: "nowrap" }}>
                <span
                  title="MetaMask"
                  aria-label="MetaMask"
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,255,255,0.14)",
                    border: `1px solid rgba(255,255,255,0.16)`,
                    color: wireText,
                    cursor: "pointer",
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    selectWalletOption("metamask", "MetaMask");
                  }}
                >
                  <MetaMaskMark size={19} />
                </span>
                <span
                  title="Phantom"
                  aria-label="Phantom"
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,255,255,0.14)",
                    border: `1px solid rgba(255,255,255,0.16)`,
                    color: wireText,
                    cursor: "pointer",
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    selectWalletOption("phantom", "Phantom");
                  }}
                >
                  <PhantomMark size={19} />
                </span>
                <span
                  title="Coinbase Wallet"
                  aria-label="Coinbase Wallet"
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,255,255,0.14)",
                    border: `1px solid rgba(255,255,255,0.16)`,
                    color: wireText,
                    cursor: "pointer",
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    selectWalletOption("unknown", "Coinbase Wallet");
                  }}
                >
                  <CoinbaseMark size={19} />
                </span>
                <span
                  title="Other wallets"
                  aria-label="Other wallets"
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,255,255,0.12)",
                    border: `1px solid rgba(255,255,255,0.16)`,
                    color: wireText,
                    cursor: "pointer",
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowAllWalletsModal(true);
                  }}
                >
                  <FiMoreHorizontal size={16} />
                </span>
              </span>
            </div>
            {isConnected ? (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  flex: "0 0 auto",
                  paddingLeft: 12,
                  borderLeft: `1px solid ${wireBorder}`,
                }}
              >
                <button
                  type="button"
                  aria-label="Preferences"
                  title="Preferences"
                  onClick={() => {
                    setShowPrefs((v) => !v);
                    setShowHelpInfo(false);
                  }}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,255,255,0.16)",
                    border: "1px solid rgba(255,255,255,0.10)",
                    opacity: 0.98,
                    color: wireText,
                  }}
                >
                  <FiSettings size={17} />
                </button>
                <button
                  type="button"
                  aria-label="Help info"
                  title="Help info"
                  onClick={() => {
                    setShowHelpInfo((v) => !v);
                    setShowPrefs(false);
                  }}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 999,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,255,255,0.16)",
                    border: "1px solid rgba(255,255,255,0.10)",
                    opacity: 0.98,
                    color: wireText,
                  }}
                >
                  <FiHelpCircle size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowDisconnectConfirm(true)}
                  title="Disconnect wallet"
                  aria-label="Disconnect wallet"
                  style={{
                    width: 38,
                    height: 38,
                    padding: 0,
                    borderRadius: 999,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,255,255,0.12)",
                    border: `1px solid rgba(255,255,255,0.16)`,
                    color: wireText,
                  }}
                >
                  <FiLogOut size={17} />
                </button>
              </div>
            ) : (
              <div style={{ paddingLeft: 12, borderLeft: `1px solid ${wireBorder}` }}>
                <button type="button" onClick={handleConnectToggle} style={{ ...wireButton, width: 132 }}>
                Connect
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    ) : null;

  const disconnectConfirmModal =
    menuOpen && showDisconnectConfirm && typeof document !== "undefined" ? (
      <div
        role="dialog"
        aria-label="Confirm disconnect"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 80,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(0,0,0,0.5)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          padding: 16,
        }}
      >
        <div
          style={{
            width: "min(92vw, 360px)",
            background: "rgba(18,18,18,0.98)",
            border: "1px solid rgba(255,255,255,0.14)",
            borderRadius: 14,
            padding: "14px 14px 12px",
            color: "rgba(255,255,255,0.95)",
            display: "grid",
            gap: 10,
          }}
        >
          <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 800 }}>Disconnect wallet?</p>
          <p style={{ margin: 0, fontSize: "0.75rem", color: "rgba(255,255,255,0.78)", lineHeight: 1.35 }}>
            You will be logged out from this session and must reconnect to continue.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 2 }}>
            <button
              type="button"
              onClick={() => setShowDisconnectConfirm(false)}
              style={{
                padding: "9px 10px",
                borderRadius: 10,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.9)",
                fontWeight: 700,
                fontSize: "0.78rem",
              }}
            >
              Abort
            </button>
            <button
              type="button"
              onClick={() => {
                setShowDisconnectConfirm(false);
                handleConnectToggle();
              }}
              style={{
                padding: "9px 10px",
                borderRadius: 10,
                background: "rgba(255,255,255,0.16)",
                border: "1px solid rgba(255,255,255,0.2)",
                color: "rgba(255,255,255,0.98)",
                fontWeight: 800,
                fontSize: "0.78rem",
              }}
            >
              Disconnect
            </button>
          </div>
        </div>
      </div>
    ) : null;

  const allWalletsModal =
    menuOpen && showAllWalletsModal && typeof document !== "undefined" ? (
      <div
        role="dialog"
        aria-label="Select wallet"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 85,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(0,0,0,0.5)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
          padding: 16,
        }}
      >
        <div
          style={{
            width: "min(92vw, 380px)",
            background: "rgba(16,16,16,0.98)",
            border: "1px solid rgba(255,255,255,0.14)",
            borderRadius: 14,
            padding: "12px",
            color: "rgba(255,255,255,0.95)",
            display: "grid",
            gap: 8,
          }}
        >
          <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 800 }}>Other wallets</p>
          {[
            "Rabby Wallet",
            "Rainbow",
            "Trust Wallet",
            "Frame",
            "Brave Wallet",
            "WalletConnect",
          ].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => selectWalletOption("unknown", name)}
              style={{
                textAlign: "left",
                padding: "9px 10px",
                borderRadius: 10,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.94)",
                fontWeight: 650,
                fontSize: "0.78rem",
              }}
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowAllWalletsModal(false)}
            style={{
              marginTop: 2,
              padding: "9px 10px",
              borderRadius: 10,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.10)",
              color: "rgba(255,255,255,0.9)",
              fontWeight: 700,
              fontSize: "0.78rem",
            }}
          >
            Close
          </button>
        </div>
      </div>
    ) : null;

  const backdrop =
    menuOpen && typeof document !== "undefined" ? (
      <div
        className="edxWalletBackdropPortal"
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.45)",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)",
          zIndex: 40,
        }}
      />
    ) : null;

  const miniPanelBackdrop =
    menuOpen && (showPrefs || showHelpInfo) && typeof document !== "undefined" ? (
      <div
        aria-hidden="true"
        onClick={() => {
          setShowPrefs(false);
          setShowHelpInfo(false);
        }}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 74,
          background: "rgba(0,0,0,0.18)",
          backdropFilter: "blur(2px)",
          WebkitBackdropFilter: "blur(2px)",
        }}
      />
    ) : null;

  const compactSpectreValue =
    walletChain === "evm" && looksLikeEvmAccount
      ? spectreLoading
        ? "…"
        : (spectreDisplay ?? "—")
      : spectreDemoCompact;

  return (
    <>
      {backdrop ? createPortal(backdrop, document.body) : null}
      {miniPanelBackdrop ? createPortal(miniPanelBackdrop, document.body) : null}
      {popup ? createPortal(popup, document.body) : null}
      {disconnectConfirmModal ? createPortal(disconnectConfirmModal, document.body) : null}
      {allWalletsModal ? createPortal(allWalletsModal, document.body) : null}
      <div className="walletControlWrap">
        <div
          className="walletControl"
          aria-label="Wallet control"
          style={{ border: "none", background: "transparent", boxShadow: "none", padding: 0 }}
        >
          <button
            ref={buttonRef}
            type="button"
            className={`${walletAddress ? "walletControlButton walletControlButtonConnected" : "walletControlButton"}${compact ? " walletControlButtonCompact" : ""}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Open wallet popup"
            aria-expanded={menuOpen}
            style={compact ? { boxShadow: "none", width: 38, minWidth: 38, maxWidth: 38, height: 38, minHeight: 38, padding: 0, borderRadius: 10 } : { boxShadow: "none" }}
          >
            <span className="walletControlIcon" aria-hidden="true">
              {compact ? <FiCreditCard size={17} /> : walletAddress ? <FiCheckCircle size={15} /> : <FiXCircle size={15} />}
            </span>
            {!compact ? (
              <span className="walletControlMain">
                <span className="walletControlAddress">{walletLabel}</span>
                <span className="walletSpectreRow">
                  <span className="walletSpectreValue">{compactSpectreValue}</span>
                  <span className="walletSpectreBadge">{SPECTRE_TICKER}</span>
                </span>
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </>
  );
}
