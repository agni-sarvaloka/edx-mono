"use client";

type Eip1193Provider = {
  request: (args: { method: string; params?: unknown[] | unknown }) => Promise<unknown>;
  isMetaMask?: boolean;
  isPhantom?: boolean;
};

const PROVIDER_KEY = "edx_evm_provider";
const COOKIE_KEY = "edx_evm_provider_v1";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

function safeWindow(): Window | null {
  return typeof window !== "undefined" ? window : null;
}

function readCookieValue(key: string): string | null {
  const w = safeWindow();
  if (!w) return null;
  const cookies = w.document.cookie ? w.document.cookie.split("; ") : [];
  for (const part of cookies) {
    if (!part.startsWith(`${key}=`)) continue;
    return decodeURIComponent(part.slice(key.length + 1));
  }
  return null;
}

function writeCookieValue(key: string, value: string) {
  const w = safeWindow();
  if (!w) return;
  w.document.cookie = `${key}=${encodeURIComponent(value)}; Max-Age=${COOKIE_MAX_AGE}; Path=/; SameSite=Lax`;
}

export type EvmProviderId = "metamask" | "phantom" | "unknown";

export function setPreferredEvmProvider(id: EvmProviderId) {
  const w = safeWindow();
  if (!w) return;
  w.localStorage.setItem(PROVIDER_KEY, id);
  writeCookieValue(COOKIE_KEY, id);
}

export function getPreferredEvmProviderId(): EvmProviderId | null {
  const w = safeWindow();
  if (!w) return null;
  const local = (w.localStorage.getItem(PROVIDER_KEY) || "").trim();
  if (local === "metamask" || local === "phantom" || local === "unknown") return local;
  const cookie = (readCookieValue(COOKIE_KEY) || "").trim();
  if (cookie === "metamask" || cookie === "phantom" || cookie === "unknown") return cookie;
  return null;
}

function inferProviderId(p: Eip1193Provider): EvmProviderId {
  if (p?.isMetaMask) return "metamask";
  if (p?.isPhantom) return "phantom";
  return "unknown";
}

/**
 * Returns a concrete EIP-1193 provider without triggering the browser's
 * "choose extension" prompt. Prefers MetaMask if multiple providers exist.
 */
export function getPreferredEvmProvider(): Eip1193Provider | null {
  const w = safeWindow();
  if (!w) return null;
  const anyEth = (w as unknown as { ethereum?: Eip1193Provider & { providers?: Eip1193Provider[] } }).ethereum;
  if (!anyEth) return null;

  const providers = Array.isArray(anyEth.providers) ? anyEth.providers : null;
  if (!providers || providers.length === 0) return anyEth;

  const preferredId = getPreferredEvmProviderId();
  const byId =
    preferredId === "metamask"
      ? providers.find((p) => Boolean((p as Eip1193Provider).isMetaMask))
      : preferredId === "phantom"
        ? providers.find((p) => Boolean((p as Eip1193Provider).isPhantom))
        : undefined;
  if (byId) return byId;

  // Default: MetaMask if present, else first.
  const mm = providers.find((p) => Boolean((p as Eip1193Provider).isMetaMask));
  if (mm) {
    setPreferredEvmProvider("metamask");
    return mm;
  }
  const first = providers[0] as Eip1193Provider;
  setPreferredEvmProvider(inferProviderId(first));
  return first;
}

