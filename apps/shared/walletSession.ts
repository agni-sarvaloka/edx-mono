"use client";

export type WalletChain = "evm" | "solana" | "dev";

type WalletSession = {
  address: string;
  chain: WalletChain;
};

const SESSION_KEY = "edx_wallet_session";
const COOKIE_KEY = "edx_wallet_session_v1";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

function safeWindow(): Window | null {
  return typeof window !== "undefined" ? window : null;
}

function parseSession(raw: string | null): WalletSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    const address = typeof parsed?.address === "string" ? parsed.address : "";
    const chain = parsed?.chain;
    if (!address) return null;
    if (chain !== "evm" && chain !== "solana" && chain !== "dev") return null;
    return { address, chain };
  } catch {
    return null;
  }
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

function clearCookieValue(key: string) {
  const w = safeWindow();
  if (!w) return;
  w.document.cookie = `${key}=; Max-Age=0; Path=/; SameSite=Lax`;
}

export function restoreWalletSession(): WalletSession | null {
  const w = safeWindow();
  if (!w) return null;

  const local = parseSession(w.localStorage.getItem(SESSION_KEY));
  if (local) return local;

  const cookie = parseSession(readCookieValue(COOKIE_KEY));
  if (cookie) {
    w.localStorage.setItem(SESSION_KEY, JSON.stringify(cookie));
    return cookie;
  }
  return null;
}

export function persistWalletSession(address: string, chain: WalletChain) {
  const w = safeWindow();
  if (!w || !address) return;
  const session: WalletSession = { address, chain };
  const raw = JSON.stringify(session);
  w.localStorage.setItem(SESSION_KEY, raw);
  writeCookieValue(COOKIE_KEY, raw);
}

export function clearWalletSession() {
  const w = safeWindow();
  if (!w) return;
  w.localStorage.removeItem(SESSION_KEY);
  clearCookieValue(COOKIE_KEY);
}
