"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function OfficeCenterNav() {
  const pathname = usePathname() || "";
  /* Avoid matching `/newsdesk/*` paths: they start with the substring `/new…` */
  const marketFactoryActive =
    pathname === "/" ||
    pathname.startsWith("/fullscale") ||
    pathname === "/new" ||
    pathname.startsWith("/new?");
  const newsdeskActive = pathname.startsWith("/newsdesk");
  const broadcastStudioActive = pathname.startsWith("/broadcast-studio");

  return (
    <nav className="topbarCenterNav" aria-label="Office workspaces">
      <Link
        href="/"
        className={`consoleHeaderNavItem${marketFactoryActive ? " consoleHeaderNavItemActive" : ""}`}
      >
        Market Factory
      </Link>
      <Link
        href="/newsdesk"
        className={`consoleHeaderNavItem${newsdeskActive ? " consoleHeaderNavItemActive" : ""}`}
      >
        Public Newsdesk
      </Link>
      <Link
        href="/broadcast-studio"
        className={`consoleHeaderNavItem${broadcastStudioActive ? " consoleHeaderNavItemActive" : ""}`}
      >
        Broadcast Studio
      </Link>
    </nav>
  );
}
