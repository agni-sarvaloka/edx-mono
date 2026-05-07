"use client";

import {
  type ChangeEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { FiActivity, FiBookOpen, FiGlobe, FiHeadphones, FiMoreHorizontal, FiSettings, FiVolume2 } from "react-icons/fi";
import "./utilityTopBar.css";
import "./chromeTopbarAlignment.css";

const K_THEME = "edx_prefs_theme";
const K_FONT = "edx_prefs_font";
const K_MOTION = "edx_prefs_motion";
const K_LOCALE = "edx_prefs_locale";

type ThemePref = "light" | "dark" | "system";
type FontPref = "sm" | "md" | "lg";

function readStored(key: string): string | null {
  if (typeof localStorage === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

function parseTheme(v: string | null): ThemePref {
  if (v === "dark" || v === "light" || v === "system") return v;
  return "system";
}

function parseFont(v: string | null): FontPref {
  if (v === "sm" || v === "md" || v === "lg") return v;
  return "md";
}

function applyDomTheme(resolved: "light" | "dark") {
  const el = document.documentElement;
  if (resolved === "dark") el.setAttribute("data-edx-theme", "dark");
  else el.removeAttribute("data-edx-theme");
}

function applyFontClass(size: FontPref) {
  const el = document.documentElement;
  el.classList.remove("edx-font-sm", "edx-font-md", "edx-font-lg");
  el.classList.add(`edx-font-${size}`);
}

function applyMotionClass(reduced: boolean) {
  document.documentElement.classList.toggle("edx-pref-reduce-motion", reduced);
}

export function UtilityTopBar() {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<ThemePref>("system");
  const [font, setFont] = useState<FontPref>("md");
  const [reduceMotion, setReduceMotion] = useState(false);
  const [locale, setLocale] = useState("en");
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);

  const resolvedDark = useCallback(
    (t: ThemePref) => {
      if (t === "dark") return true;
      if (t === "light") return false;
      if (typeof window === "undefined" || !window.matchMedia) return false;
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    },
    [],
  );

  const syncThemeToDom = useCallback(
    (t: ThemePref) => {
      applyDomTheme(resolvedDark(t) ? "dark" : "light");
    },
    [resolvedDark],
  );

  useLayoutEffect(() => {
    setMounted(true);
    const th = parseTheme(readStored(K_THEME));
    const ft = parseFont(readStored(K_FONT));
    const mo = readStored(K_MOTION) === "reduced";
    const loc = readStored(K_LOCALE) || "en";
    setTheme(th);
    setFont(ft);
    setReduceMotion(mo);
    setLocale(loc);
    applyFontClass(ft);
    applyMotionClass(mo);
    syncThemeToDom(th);
    document.documentElement.lang = loc;
  }, [syncThemeToDom]);

  useEffect(() => {
    if (!mounted || theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => syncThemeToDom("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mounted, theme, syncThemeToDom]);

  useEffect(() => {
    if (!mounted) return;
    syncThemeToDom(theme);
    writeStored(K_THEME, theme);
  }, [mounted, theme, syncThemeToDom]);

  useEffect(() => {
    if (!mounted) return;
    applyFontClass(font);
    writeStored(K_FONT, font);
  }, [mounted, font]);

  useEffect(() => {
    if (!mounted) return;
    applyMotionClass(reduceMotion);
    writeStored(K_MOTION, reduceMotion ? "reduced" : "full");
  }, [mounted, reduceMotion]);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.lang = locale;
    writeStored(K_LOCALE, locale);
  }, [mounted, locale]);

  useEffect(() => {
    if (!prefsOpen && !helpOpen && !moreOpen) return;
    function close(e: MouseEvent | TouchEvent) {
      const root = shellRef.current;
      if (root && !root.contains(e.target as Node)) {
        setPrefsOpen(false);
        setHelpOpen(false);
        setMoreOpen(false);
      }
    }
    document.addEventListener("mousedown", close);
    document.addEventListener("touchstart", close, { passive: true });
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("touchstart", close);
    };
  }, [prefsOpen, helpOpen, moreOpen]);

  const onLocaleChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
    setLocale(e.target.value);
  }, []);

  const docsBase = useMemo(
    () => ((typeof process !== "undefined" && process.env.NEXT_PUBLIC_DOCS_URL) || "").trim() || "http://localhost:3005",
    [],
  );
  const protocolBase = useMemo(
    () => ((typeof process !== "undefined" && process.env.NEXT_PUBLIC_EDX_PROTOCOL_URL) || "").trim() || "http://localhost:3010",
    [],
  );
  const consoleBase = useMemo(
    () => ((typeof process !== "undefined" && process.env.NEXT_PUBLIC_CONSOLE_URL) || "").trim() || "http://localhost:3001",
    [],
  );
  const shoutItems = useMemo(() => {
    if (typeof window === "undefined") return ["Tip: use /new flows for guided actions 🧭"];
    const port = window.location.port;
    const path = window.location.pathname;
    if (port === "3003" || path.includes("/newsdesk")) {
      return [
        "Newsroom: verify source chain before publish 📰",
        "Desk tip: keep headline under 90 characters ✍️",
        "Premiers queue: prioritize high-volatility events ⚡",
      ];
    }
    if (port === "3006") {
      return [
        "Markets: monitor spread before large orders 📈",
        "Watchlist: re-check depth after macro prints 📊",
        "Portfolio: track hedge exposure per event contract 🧾",
      ];
    }
    if (port === "3004") {
      return [
        "Finance: track treasury bucket drift hourly 🧮",
        "Reserves: verify epoch settlement weights 💼",
        "Farms: review reward routes before rebalance 🌾",
      ];
    }
    if (port === "3002") {
      return [
        "Assembly: keep proposals concise and scoped 🏛️",
        "Tribunal: attach resolution evidence before vote ⚖️",
        "Counsel: publish delegate notes with clear rationale 📜",
      ];
    }
    if (port === "3001") {
      return [
        "Console: rotate API keys on fixed cadence 🔐",
        "SDK: validate env presets before rollout 🧪",
        "Config: ship regional toggles in staged batches 🛠️",
      ];
    }
    return [
      "Tip: use /new flows for guided actions 🧭",
      "Protocol: keep governance and market metadata aligned 🔗",
      "Status: check incidents before operational changes 🚦",
    ];
  }, []);

  if (!mounted) {
    return <div className="edxUtilityTopBar" aria-hidden="true" style={{ minHeight: "var(--edx-utility-h)" }} />;
  }

  return (
    <div ref={shellRef} className="edxUtilityTopBar" role="navigation" aria-label="Site utilities">
      <div className="edxUtilityTopBarInner">
        <div className="edxUtilityCluster">
          <button
            type="button"
            className="edxUtilityChip"
            title="24×7 Helpdesk"
            aria-label="24×7 Helpdesk"
            onClick={() => {
              setHelpOpen((v) => !v);
              setPrefsOpen(false);
              setMoreOpen(false);
            }}
          >
            <FiHeadphones size={14} strokeWidth={2} aria-hidden />
            <span className="edxUtilityChipLabel">Helpdesk</span>
          </button>
          <a className="edxUtilityChip edxUtilityChipPlain" href="#status" title="Operational status (demo)" aria-label="System status">
            <FiActivity size={14} strokeWidth={2} aria-hidden />
            <span className="edxUtilityChipLabel">Status</span>
          </a>
          <a
            className="edxUtilityChip edxUtilityChipPlain"
            href={docsBase}
            target="_blank"
            rel="noreferrer"
            title="Open documentation"
            aria-label="Documentation"
          >
            <FiBookOpen size={14} strokeWidth={2} aria-hidden />
            <span className="edxUtilityChipLabel">Docs</span>
          </a>
        </div>
        <div className="edxUtilityShoutbar" role="status" aria-live="polite" aria-label="Quick updates">
          <span className="edxUtilityShoutLead" aria-hidden="true">
            <FiVolume2 size={13} strokeWidth={2} />
          </span>
          <div className="edxUtilityShoutViewport">
            <div className="edxUtilityShoutbarTrack">
              {[...shoutItems, ...shoutItems].map((item, idx) => (
                <span key={`${item}-${idx}`} className="edxUtilityShoutItem">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="edxUtilityCluster">
          <div className="edxUtilityLangWrap edxUtilityLangWrapPlain">
            <FiGlobe size={14} strokeWidth={2} aria-hidden />
            <span className="edxUtilityLangHeading">Language</span>
            <select className="edxUtilitySelectLabeled" aria-label="Language" value={locale} onChange={onLocaleChange}>
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="zh">中文</option>
            </select>
          </div>
          <div className="edxUtilityMenuShell">
            <button
              type="button"
              className="edxUtilityChip"
              title="Site preferences"
              aria-expanded={prefsOpen}
              aria-label="Preferences"
              onClick={() => {
                setPrefsOpen((v) => !v);
                setHelpOpen(false);
                setMoreOpen(false);
              }}
            >
              <FiSettings size={14} strokeWidth={2} aria-hidden />
              <span className="edxUtilityChipLabel">Preferences</span>
            </button>
            {prefsOpen ? (
              <div className="edxUtilityFlyout" role="dialog" aria-label="Site preferences">
                <span className="edxUtilityFieldLabel">Theme</span>
                <div className="edxUtilitySegRow">
                  {(["light", "dark", "system"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`edxUtilitySegBtn${theme === t ? " edxUtilitySegBtnActive" : ""}`}
                      onClick={() => setTheme(t)}
                    >
                      {t === "system" ? "System" : t[0].toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
                <span className="edxUtilityFieldLabel">Text size</span>
                <div className="edxUtilitySegRow">
                  {([
                    { id: "sm" as const, label: "S" },
                    { id: "md" as const, label: "M" },
                    { id: "lg" as const, label: "L" },
                  ]).map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      className={`edxUtilitySegBtn${font === row.id ? " edxUtilitySegBtnActive" : ""}`}
                      onClick={() => setFont(row.id)}
                    >
                      {row.label}
                    </button>
                  ))}
                </div>
                <span className="edxUtilityFieldLabel">Motion</span>
                <label className="edxUtilityCheckRow">
                  <input
                    type="checkbox"
                    checked={reduceMotion}
                    onChange={(e) => setReduceMotion(e.target.checked)}
                  />
                  Reduce animations
                </label>
                <p className="edxUtilityHint">Preferences are saved in this browser (local storage).</p>
              </div>
            ) : null}
          </div>
          <div className="edxUtilityMenuShell">
            <button
              type="button"
              className="edxUtilityChip"
              title="More utilities"
              aria-expanded={moreOpen}
              aria-label="More utilities"
              onClick={() => {
                setMoreOpen((v) => !v);
                setPrefsOpen(false);
                setHelpOpen(false);
              }}
            >
              <FiMoreHorizontal size={16} strokeWidth={2} aria-hidden />
              <span className="edxUtilityChipLabel">More</span>
            </button>
            {moreOpen ? (
              <div className="edxUtilityFlyout" role="menu" aria-label="More utilities" style={{ width: "min(240px, 92vw)" }}>
                <button type="button" className="edxUtilitySegBtn" style={{ width: "100%", textAlign: "left" }} role="menuitem" onClick={() => setMoreOpen(false)}>
                  Keyboard shortcuts (see app help)
                </button>
                <a
                  className="edxUtilitySegBtn"
                  style={{ width: "100%", textAlign: "left", textDecoration: "none", display: "block" }}
                  href={`${docsBase}/new?type=search`}
                  role="menuitem"
                  onClick={() => setMoreOpen(false)}
                >
                  Search docs
                </a>
                <a
                  className="edxUtilitySegBtn"
                  style={{ width: "100%", textAlign: "left", textDecoration: "none", display: "block" }}
                  href={protocolBase}
                  role="menuitem"
                  onClick={() => setMoreOpen(false)}
                >
                  Open EDX Protocol
                </a>
                <a
                  className="edxUtilitySegBtn"
                  style={{ width: "100%", textAlign: "left", textDecoration: "none", display: "block" }}
                  href={consoleBase}
                  role="menuitem"
                  onClick={() => setMoreOpen(false)}
                >
                  Open developer console
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {helpOpen ? (
        <div
          className="edxUtilityFlyout edxUtilityFlyoutFixed"
          role="dialog"
          aria-label="Helpdesk"
          style={{ zIndex: 90 }}
        >
          <p className="edxUtilityFlyoutHead">EDX Assist</p>
          <p className="edxUtilityFlyoutBody">
            Operators respond around the clock. Email{" "}
            <a className="edxUtilityFlyoutLink" href="mailto:support@edx.local">
              support@edx.local
            </a>{" "}
            or use your tenant Slack bridge if configured.
          </p>
          <button type="button" className="edxUtilitySegBtn" style={{ marginTop: 12, width: "100%" }} onClick={() => setHelpOpen(false)}>
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}
