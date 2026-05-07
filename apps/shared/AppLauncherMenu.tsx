"use client";

import {
  FiCpu,
  FiGrid,
  FiTool,
  FiMessageSquare,
  FiPieChart,
  FiShield,
  FiTrendingUp,
} from "react-icons/fi";

const PROTOCOL_DEFAULT_HREF =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_EDX_PROTOCOL_URL) ||
  "http://localhost:3010";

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
  return (
    <div className="menuDropdown menuLauncherShell" role="menu" aria-label="Switch EDX application">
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
