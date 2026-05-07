"use client";

import { useLayoutEffect, useRef, useState, type ElementRef } from "react";

type Layout = {
  sidebarCollapsed: boolean;
  isMid: boolean;
};

/** Measures sidebar × main-column seam for the collapse control (mobile off — no coords). */
export function useRailSeamPosition(enabled: boolean, layout: Layout) {
  const asideRef = useRef<ElementRef<"aside"> | null>(null);
  const centerRef = useRef<HTMLDivElement | null>(null);
  const [seam, setSeam] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    if (typeof document === "undefined") return;

    if (!enabled) {
      setSeam(null);
      return;
    }

    let raf = 0;

    const update = () => {
      const aside = asideRef.current;
      const center = centerRef.current;
      if (!aside || !center) return;
      const ar = aside.getBoundingClientRect();
      const cr = center.getBoundingClientRect();
      const x = Math.round(((ar.right + cr.left) / 2) * 100) / 100;
      const y = Math.round(ar.top * 100) / 100;
      setSeam({ x, y });
    };

    const scheduleUpdate = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => update());
    };

    scheduleUpdate();

    const ro = new ResizeObserver(scheduleUpdate);
    if (asideRef.current) ro.observe(asideRef.current);
    if (centerRef.current) ro.observe(centerRef.current);
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("scroll", scheduleUpdate, true);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("scroll", scheduleUpdate, true);
      setSeam(null);
    };
  }, [enabled, layout.sidebarCollapsed, layout.isMid]);

  return { asideRef, centerRef, seam };
}
