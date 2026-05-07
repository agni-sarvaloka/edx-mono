"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FiChevronDown, FiPlus } from "react-icons/fi";
import { createPortal } from "react-dom";
import "./sidebarCreateAction.css";

export type SidebarCreateEntry =
  | { label: string; href: string }
  | { label: string; onClick: () => void };

export type SidebarCreateActionProps = {
  sidebarCollapsed: boolean;
  items: SidebarCreateEntry[];
  tip?: string;
};

function entryKey(e: SidebarCreateEntry, index: number) {
  return "href" in e ? `${e.href}-${index}` : `fn-${index}`;
}

export function SidebarCreateAction({ sidebarCollapsed, items, tip }: SidebarCreateActionProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<{ top: number; left: number } | null>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const floatingMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onDoc(e: MouseEvent | TouchEvent) {
      const target = e.target as Node;
      const inShell = shellRef.current?.contains(target);
      const inFloatingMenu = floatingMenuRef.current?.contains(target);
      if (!inShell && !inFloatingMenu) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("touchstart", onDoc, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("touchstart", onDoc);
    };
  }, [menuOpen]);

  const toggleMenu = useCallback(() => setMenuOpen((v) => !v), []);

  useEffect(() => {
    setMenuOpen(false);
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (!menuOpen || !sidebarCollapsed || items.length < 2) return;
    const shell = shellRef.current;
    if (!shell) return;
    const rect = shell.getBoundingClientRect();
    setMenuAnchor({
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  }, [menuOpen, sidebarCollapsed, items.length]);

  if (!items.length) return null;

  const combinedTip = tip ?? items.map((i) => i.label).join(" · ");

  const renderMenu = () =>
    menuOpen ? (
      <div className={`edxSidebarCreateMenu${sidebarCollapsed ? " edxSidebarCreateMenu--collapsed" : ""}`} role="menu">
        {items.map((entry, idx) =>
          "href" in entry ? (
            <Link
              key={entryKey(entry, idx)}
              href={entry.href}
              role="menuitem"
              className="edxSidebarCreateMenuItem"
              onClick={() => setMenuOpen(false)}
            >
              {entry.label}
            </Link>
          ) : (
            <button
              key={entryKey(entry, idx)}
              type="button"
              role="menuitem"
              className="edxSidebarCreateMenuItem"
              onClick={() => {
                setMenuOpen(false);
                entry.onClick();
              }}
            >
              {entry.label}
            </button>
          ),
        )}
      </div>
    ) : null;

  const renderFloatingCollapsedMenu = () => {
    if (!menuOpen || !sidebarCollapsed || items.length < 2 || !menuAnchor || typeof document === "undefined") return null;
    return createPortal(
      <div
        ref={floatingMenuRef}
        className="edxSidebarCreateMenu edxSidebarCreateMenu--floating"
        role="menu"
        style={{ top: menuAnchor.top, left: menuAnchor.left }}
      >
        {items.map((entry, idx) =>
          "href" in entry ? (
            <Link
              key={entryKey(entry, idx)}
              href={entry.href}
              role="menuitem"
              className="edxSidebarCreateMenuItem"
              onClick={() => setMenuOpen(false)}
            >
              {entry.label}
            </Link>
          ) : (
            <button
              key={entryKey(entry, idx)}
              type="button"
              role="menuitem"
              className="edxSidebarCreateMenuItem"
              onClick={() => {
                setMenuOpen(false);
                entry.onClick();
              }}
            >
              {entry.label}
            </button>
          ),
        )}
      </div>,
      document.body,
    );
  };

  /* Collapsed rail: compact control */
  if (sidebarCollapsed) {
    if (items.length === 1) {
      const only = items[0];
      if ("href" in only) {
        return (
          <div ref={shellRef} className="edxSidebarCreateShell" data-collapsed="true">
            <Link href={only.href} className="edxSidebarCreate edxSidebarCreate--iconOnly" title={combinedTip} data-sidebar-tip={combinedTip} aria-label={only.label}>
              <FiPlus size={18} strokeWidth={2.25} aria-hidden />
            </Link>
          </div>
        );
      }
      return (
        <div ref={shellRef} className="edxSidebarCreateShell" data-collapsed="true">
          <button type="button" className="edxSidebarCreate edxSidebarCreate--iconOnly" title={combinedTip} data-sidebar-tip={combinedTip} aria-label={only.label} onClick={only.onClick}>
            <FiPlus size={18} strokeWidth={2.25} aria-hidden />
          </button>
        </div>
      );
    }

    return (
      <div ref={shellRef} className="edxSidebarCreateShell" data-collapsed="true" data-multi="true">
        <button
          type="button"
          className="edxSidebarCreate edxSidebarCreate--iconOnly edxSidebarCreate--iconOnlyMulti"
          title={combinedTip}
          data-sidebar-tip={combinedTip}
          aria-label="Create options"
          aria-expanded={menuOpen}
          onClick={toggleMenu}
        >
          <FiPlus size={17} strokeWidth={2.25} aria-hidden />
          <FiChevronDown size={16} strokeWidth={2.25} aria-hidden />
        </button>
        {renderFloatingCollapsedMenu()}
      </div>
    );
  }

  /* Expanded: single row CTA */
  if (items.length === 1) {
    const only = items[0];
    if ("href" in only) {
      return (
        <div ref={shellRef} className="edxSidebarCreateShell">
          <Link href={only.href} className="edxSidebarCreate" title={combinedTip} data-sidebar-tip={combinedTip}>
            <span className="edxSidebarCreateLead">
              <FiPlus size={16} strokeWidth={2.25} aria-hidden />
            </span>
            <span className="edxSidebarCreateBody">
              <span className="edxSidebarCreateLabel">{only.label}</span>
            </span>
          </Link>
        </div>
      );
    }
    return (
      <div ref={shellRef} className="edxSidebarCreateShell">
        <button type="button" className="edxSidebarCreate" title={combinedTip} data-sidebar-tip={combinedTip} onClick={only.onClick}>
          <span className="edxSidebarCreateLead">
            <FiPlus size={16} strokeWidth={2.25} aria-hidden />
          </span>
          <span className="edxSidebarCreateBody">
            <span className="edxSidebarCreateLabel">{only.label}</span>
          </span>
        </button>
      </div>
    );
  }

  const first = items[0];
  const firstIsLink = "href" in first;

  return (
    <div ref={shellRef} className="edxSidebarCreateShell">
      <div className="edxSidebarCreate edxSidebarCreate--split" title={combinedTip} data-sidebar-tip={combinedTip}>
        <span className="edxSidebarCreateLead">
          <FiPlus size={16} strokeWidth={2.25} aria-hidden />
        </span>
        {firstIsLink ? (
          <Link href={first.href} className="edxSidebarCreateMainLink" onClick={() => setMenuOpen(false)}>
            {first.label}
          </Link>
        ) : (
          <button type="button" className="edxSidebarCreateMainLink" onClick={() => first.onClick()}>
            {first.label}
          </button>
        )}
        <button
          type="button"
          className="edxSidebarCreateCaret"
          aria-label="Other create actions"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleMenu();
          }}
        >
          <FiChevronDown size={16} strokeWidth={2.25} aria-hidden />
        </button>
      </div>
      {renderMenu()}
    </div>
  );
}
