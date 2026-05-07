"use client";

import { useEffect, useRef, useState } from "react";
import { FiHelpCircle } from "react-icons/fi";
import "./howItWorksTrigger.css";

export function HowItWorksTrigger() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="howItWorksWrap">
      {open ? <button type="button" className="howItWorksBackdrop" aria-label="Close how it works" onClick={() => setOpen(false)} /> : null}
      <button
        type="button"
        className="howItWorksTrigger"
        aria-label="How it works"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <FiHelpCircle size={16} aria-hidden="true" />
        <span className="howItWorksLabel">HOW IT WORKS</span>
      </button>
      {open ? (
        <div className="howItWorksPanel" role="dialog" aria-label="How it works">
          <h3>How it Works</h3>
          <p>Use the left rail to switch workspace tools, and use the center pane to perform core actions.</p>
          <ul className="howItWorksList">
            <li>Top header controls navigation, search, wallet, and profile.</li>
            <li>Category chips filter the active module feed.</li>
            <li>Main content scrolls in the center pane; rails stay pinned.</li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
