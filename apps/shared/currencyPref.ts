"use client";

export type LocalCurrency = "USD" | "INR" | "EUR" | "SGD";

const KEY = "edx_local_currency";
const COOKIE_KEY = "edx_local_currency_v1";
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

function parseCurrency(v: string | null): LocalCurrency | null {
  const x = (v || "").trim().toUpperCase();
  return x === "USD" || x === "INR" || x === "EUR" || x === "SGD" ? (x as LocalCurrency) : null;
}

export function getLocalCurrency(): LocalCurrency {
  const w = safeWindow();
  const local = w ? parseCurrency(w.localStorage.getItem(KEY)) : null;
  if (local) return local;
  const cookie = parseCurrency(readCookieValue(COOKIE_KEY));
  if (cookie) {
    if (w) w.localStorage.setItem(KEY, cookie);
    return cookie;
  }
  return "USD";
}

export function setLocalCurrency(c: LocalCurrency) {
  const w = safeWindow();
  if (!w) return;
  w.localStorage.setItem(KEY, c);
  writeCookieValue(COOKIE_KEY, c);
}

