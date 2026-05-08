"use client";

import { type ChangeEvent, type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import "./geoCountryBadge.css";

const STORAGE_KEY = "edx_geo_country_override";

export const GEO_QUICK_COUNTRIES = [
  { code: "US", label: "United States" },
  { code: "IN", label: "India" },
  { code: "GB", label: "United Kingdom" },
  { code: "FR", label: "France" },
  { code: "DE", label: "Germany" },
  { code: "SG", label: "Singapore" },
  { code: "JP", label: "Japan" },
  { code: "AU", label: "Australia" },
  { code: "BR", label: "Brazil" },
  { code: "CA", label: "Canada" },
  { code: "NL", label: "Netherlands" },
  { code: "CH", label: "Switzerland" },
  { code: "AE", label: "UAE" },
] as const;

export function iso2ToFlagEmoji(cc: string | null | undefined): string {
  if (!cc || cc.length !== 2) return "🌍";
  const u = cc.toUpperCase();
  if (!/^[A-Z]{2}$/.test(u)) return "🌍";
  const A = 0x1f1e6;
  return (
    String.fromCodePoint(A + u.charCodeAt(0) - 65) + String.fromCodePoint(A + u.charCodeAt(1) - 65)
  );
}

function normalizeOverride(raw: string | null): string | null {
  if (raw === null || raw === "" || raw === "AUTO") return null;
  if (raw.length === 2 && /^[a-z]{2}$/i.test(raw)) return raw.toUpperCase();
  return null;
}

function readOverride(): string | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    return normalizeOverride(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function writeOverride(code: string | null) {
  try {
    if (code === null) sessionStorage.removeItem(STORAGE_KEY);
    else sessionStorage.setItem(STORAGE_KEY, code);
  } catch {
    /* ignore */
  }
}

function GeoGlobeMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={12}
      height={12}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.25" />
      <path d="M12 2.75v18.5M2.75 12h18.5" />
      <ellipse cx="12" cy="12" rx="9.25" ry="3.75" />
    </svg>
  );
}

function showGeoSelector(): boolean {
  const flag = process.env.NEXT_PUBLIC_EDX_GEO_SELECTOR;
  if (flag === "true" || flag === "1") return true;
  if (flag === "false" || flag === "0") return false;
  return process.env.NODE_ENV !== "production";
}

async function fetchCountryFromIp(): Promise<string | null> {
  try {
    const res = await fetch("https://ipwho.is/me", { cache: "no-store" });
    const data = (await res.json()) as { success?: boolean; country_code?: string };
    if (data?.success && typeof data.country_code === "string") {
      const c = data.country_code.trim().toUpperCase().slice(0, 2);
      return /^[A-Z]{2}$/.test(c) ? c : null;
    }
  } catch {
    /* ignore */
  }
  return null;
}

function GeoCountryBadge() {
  const [mounted, setMounted] = useState(false);
  const [ipCode, setIpCode] = useState<string | null>(null);
  const [resolved, setResolved] = useState(false);
  const [overrideCycle, bumpOverride] = useState(0);
  const allowSelector = useMemo(() => showGeoSelector(), []);

  const effectiveCode = useMemo(() => readOverride() ?? ipCode, [ipCode, overrideCycle]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const c = await fetchCountryFromIp();
      if (!cancelled) {
        setIpCode(c);
        setResolved(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const onSelect = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value;
    if (v === "AUTO") writeOverride(null);
    else writeOverride(v);
    bumpOverride((k) => k + 1);
  }, []);

  if (!mounted) {
    return (
      <div className="edxGeoBadge" aria-hidden="true">
        <span className="edxGeoBadgeMark">
          <GeoGlobeMark />
        </span>
      </div>
    );
  }

  const label = effectiveCode ? `Country ${effectiveCode}` : "Detecting region";

  return (
    <div className="edxGeoBadge" title={effectiveCode ?? "IP-based estimate"} aria-label={label}>
      <span className="edxGeoBadgeFlag" aria-hidden>
        {iso2ToFlagEmoji(effectiveCode)}
      </span>
      <span className="edxGeoBadgeMark">
        <GeoGlobeMark />
      </span>
      {!allowSelector && resolved && effectiveCode ? (
        <span className="edxGeoBadgeIso" aria-hidden>
          {effectiveCode}
        </span>
      ) : null}
      {allowSelector ? (
        <select
          className="edxGeoBadgeSelect"
          aria-label="Override country (dev)"
          title="Auto uses IP-based country; pick a country to override (session)"
          value={readOverride() ?? "AUTO"}
          onChange={onSelect}
        >
          <option value="AUTO">Auto</option>
          {GEO_QUICK_COUNTRIES.map((row) => (
            <option key={row.code} value={row.code}>
              {row.label}
            </option>
          ))}
        </select>
      ) : null}
    </div>
  );
}

export function BrandGeoCluster({ children }: { children: ReactNode }) {
  return (
    <div className="edxGeoBrandCluster">
      {children}
      <GeoCountryBadge />
    </div>
  );
}
