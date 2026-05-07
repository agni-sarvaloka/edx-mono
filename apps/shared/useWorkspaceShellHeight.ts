"use client";

import { CSSProperties, useEffect, useMemo, useState } from "react";

type ShellHeightResult = {
  pageStyle: CSSProperties | undefined;
  shellStyle: CSSProperties | undefined;
};

export function useWorkspaceShellHeight(baseShellStyle?: CSSProperties): ShellHeightResult {
  const [dynamicPageMinHeight, setDynamicPageMinHeight] = useState<number | null>(null);
  const [dynamicShellHeight, setDynamicShellHeight] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const applyDynamicHeights = () => {
      const page = document.querySelector("main.page") as HTMLElement | null;
      const shell = document.querySelector("section.workspaceShell") as HTMLElement | null;
      if (!page || !shell) return;

      const pageTop = page.getBoundingClientRect().top;
      const shellTop = shell.getBoundingClientRect().top;
      const pageH = Math.max(0, Math.round(window.innerHeight - pageTop));
      const shellH = Math.max(0, Math.round(window.innerHeight - shellTop));

      setDynamicPageMinHeight(pageH);
      setDynamicShellHeight(shellH);
      page.style.setProperty("min-height", `${pageH}px`, "important");
      shell.style.setProperty("height", `${shellH}px`, "important");
      shell.style.setProperty("min-height", `${shellH}px`, "important");
      shell.style.setProperty("max-height", `${shellH}px`, "important");
    };

    applyDynamicHeights();
    const ro = new ResizeObserver(applyDynamicHeights);
    const page = document.querySelector("main.page") as HTMLElement | null;
    const topbar = document.querySelector("header.topbar") as HTMLElement | null;
    const category = document.querySelector(".newsCategorySlick, .marketCategorySlick") as HTMLElement | null;
    const shell = document.querySelector("section.workspaceShell") as HTMLElement | null;
    if (page) ro.observe(page);
    if (topbar) ro.observe(topbar);
    if (category) ro.observe(category);
    if (shell) ro.observe(shell);
    window.addEventListener("resize", applyDynamicHeights);
    window.addEventListener("scroll", applyDynamicHeights, true);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", applyDynamicHeights);
      window.removeEventListener("scroll", applyDynamicHeights, true);
    };
  }, []);

  const pageStyle = useMemo(
    () => (dynamicPageMinHeight !== null ? { minHeight: `${dynamicPageMinHeight}px` } : undefined),
    [dynamicPageMinHeight],
  );

  const shellStyle = useMemo(() => {
    if (dynamicShellHeight === null) return baseShellStyle;
    return {
      ...(baseShellStyle || {}),
      height: `${dynamicShellHeight}px`,
      minHeight: `${dynamicShellHeight}px`,
      maxHeight: `${dynamicShellHeight}px`,
    };
  }, [baseShellStyle, dynamicShellHeight]);

  return { pageStyle, shellStyle };
}
