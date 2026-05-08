"use client";

import { useLayoutEffect, useRef } from "react";
import {
  FiCpu,
  FiGrid,
  FiTool,
  FiMessageSquare,
  FiPieChart,
  FiShield,
  FiTrendingUp,
} from "react-icons/fi";
import { localAppUrl } from "./localAppUrl";

const PROTOCOL_DEFAULT_HREF =
  localAppUrl(typeof process !== "undefined" ? process.env.NEXT_PUBLIC_EDX_PROTOCOL_URL : "", 3010);

export type AppLauncherItem = {
  key: string;
  label: string;
  href: string;
  glyph: string;
};

function AppIcon({ appKey }: { appKey: string }) {
  switch (appKey) {
    case "forum":
      return <FiMessageSquare size={20} aria-hidden="true" />;
    case "office":
    case "factory":
      return <FiTool size={20} aria-hidden="true" />;
    case "news":
      return <FiTrendingUp size={20} aria-hidden="true" />;
    case "reserve":
      return <FiShield size={20} aria-hidden="true" />;
    case "market":
      return <FiPieChart size={20} aria-hidden="true" />;
    default:
      return <FiGrid size={20} aria-hidden="true" />;
  }
}

type AppLauncherMenuProps = {
  items: AppLauncherItem[];
  /** Empty string highlights no launcher tile (e.g. Console / Docs surface). */
  activeKey?: string;
  onItemClick: () => void;
  /** EDX Protocol landing / marketing app (defaults to NEXT_PUBLIC_EDX_PROTOCOL_URL or localhost:3010). */
  protocolHref?: string;
};

export function AppLauncherMenu({
  items,
  activeKey = "",
  onItemClick,
  protocolHref = PROTOCOL_DEFAULT_HREF,
}: AppLauncherMenuProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const root = rootRef.current;
    if (!root) return;

    const update = () => {
      const anchor = root.parentElement as HTMLElement | null;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const viewportW = window.innerWidth;
      const desiredTop = Math.round(rect.bottom + 2);

      // Measure menu width in a neutral fixed position first.
      root.style.setProperty("position", "fixed", "important");
      root.style.setProperty("top", "0px", "important");
      root.style.setProperty("left", "0px", "important");
      root.style.setProperty("right", "auto", "important");
      root.style.setProperty("visibility", "hidden", "important");
      const menuWidth = Math.max(220, Math.round(root.getBoundingClientRect().width || 320));

      const anchorCenterX = rect.left + rect.width / 2;
      const unclampedLeft = Math.round(anchorCenterX - menuWidth / 2);
      const left = Math.max(8, Math.min(unclampedLeft, viewportW - menuWidth - 8));

      root.style.setProperty("position", "fixed", "important");
      root.style.setProperty("top", `${desiredTop}px`, "important");
      root.style.setProperty("left", `${left}px`, "important");
      root.style.setProperty("right", "auto", "important");
      root.style.setProperty("bottom", "auto", "important");
      root.style.setProperty("max-height", "calc(100dvh - 16px)", "important");
      root.style.setProperty("overflow", "auto", "important");
      root.style.setProperty("visibility", "visible", "important");
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, []);

  return (
    <div ref={rootRef} className="menuDropdown menuLauncherShell" role="menu" aria-label="Switch EDX application">
      <div className="menuLauncherGrid menuLauncherGrid--twoLead">
        {items.map((item) => {
          const shortLabel = item.label.replace(/^EDX\s+/i, "").trim() || item.label;
          const active = item.key === activeKey;
          return (
            <a
              key={item.key}
              role="menuitem"
              href={item.href}
              className={active ? "menuAppTile menuAppTileActive" : "menuAppTile"}
              onClick={onItemClick}
            >
              <span className="menuAppIcon" aria-hidden="true">
                <AppIcon appKey={item.key} />
              </span>
              <span className="menuAppLabel">{shortLabel}</span>
            </a>
          );
        })}
      </div>
      <a
        className="menuProtocolBanner"
        role="menuitem"
        href={protocolHref}
        onClick={onItemClick}
        aria-label="EDX Protocol — open landing experience"
      >
        <span className="menuProtocolBannerIconWrap" aria-hidden="true">
          <FiCpu size={18} strokeWidth={1.75} />
        </span>
        <span className="menuProtocolBannerBody">
          <span className="menuProtocolBannerKicker">Landing</span>
          <span className="menuProtocolBannerTitle">EDX Protocol</span>
        </span>
        <span className="menuProtocolBannerHint">Open →</span>
      </a>
    </div>
  );
}
