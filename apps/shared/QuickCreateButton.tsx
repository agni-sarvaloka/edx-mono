"use client";

import { useEffect, useRef, useState } from "react";
import { FiPlus } from "react-icons/fi";

export type QuickCreateAction = {
  label: string;
  onClick: () => void;
};

type QuickCreateButtonProps = {
  actions: QuickCreateAction[];
  buttonLabel?: string;
};

export function QuickCreateButton({ actions, buttonLabel = "Create" }: QuickCreateButtonProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const onDocClick = (event: MouseEvent) => {
      const node = rootRef.current;
      if (!node) return;
      if (!node.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onDocClick);
    return () => window.removeEventListener("mousedown", onDocClick);
  }, [open]);

  return (
    <div ref={rootRef} className="quickCreateRoot" style={{ position: "relative" }}>
      <button
        type="button"
        className="quickCreateTrigger"
        aria-label={buttonLabel}
        onClick={() => setOpen((v) => !v)}
        style={{
          margin: 0,
          minWidth: 34,
          height: 34,
          padding: "0 10px",
          borderRadius: 999,
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <FiPlus size={15} aria-hidden="true" />
        <span style={{ fontSize: "0.76rem", fontWeight: 700 }}>{buttonLabel}</span>
      </button>
      {open ? (
        <div
          className="quickCreateMenu"
          style={{
            position: "absolute",
            right: 0,
            top: "calc(100% + 6px)",
            zIndex: 120,
            minWidth: 190,
            background: "#ffffff",
            border: "1px solid #cfcfcf",
            borderRadius: 10,
            padding: 6,
            display: "grid",
            gap: 5,
            boxShadow: "0 10px 24px rgba(98, 98, 98, 0.16)",
          }}
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              className="quickCreateMenuItem"
              onClick={() => {
                action.onClick();
                setOpen(false);
              }}
              style={{
                margin: 0,
                textAlign: "left",
                padding: "7px 9px",
                borderRadius: 8,
                fontSize: "0.78rem",
                fontWeight: 600,
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
