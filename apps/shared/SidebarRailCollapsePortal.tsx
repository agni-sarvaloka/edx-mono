"use client";

import { createPortal } from "react-dom";
import type { ReactNode } from "react";

type Seam = { x: number; y: number };

type Props = {
  seam: Seam;
  children: ReactNode;
};

/** Desktop-only: renders at `document.body` so stacking/transform on the rail cannot hide the control. */
export function SidebarRailCollapsePortal({ seam, children }: Props) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      className="sidebarRailTogglePortal"
      style={{
        position: "fixed",
        left: seam.x,
        top: seam.y,
        transform: "translate(-50%, 0)",
        zIndex: 57,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </div>,
    document.body,
  );
}
