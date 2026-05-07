"use client";

import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

type Props = {
  sidebarCollapsed: boolean;
  onToggle: () => void;
};

/** Used inline on mobile / inside portal on desktop; styling from globals `.sidebarToggleBtnRail`. */
export function SidebarRailCollapseButton({ sidebarCollapsed, onToggle }: Props) {
  return (
    <button
      type="button"
      aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      className="sidebarToggleBtn sidebarToggleBtnRail"
      onClick={() => onToggle()}
    >
      {sidebarCollapsed ? <FiChevronRight size={15} aria-hidden="true" /> : <FiChevronLeft size={15} aria-hidden="true" />}
    </button>
  );
}
