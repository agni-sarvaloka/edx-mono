"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiActivity,
  FiClock,
  FiDollarSign,
  FiZap,
  FiFlag,
  FiGlobe,
  FiSearch,
  FiTrendingUp,
  FiX,
} from "react-icons/fi";
import "./headerSearchBar.css";

type HeaderSearchBarProps = {
  placeholder?: string;
};

export function HeaderSearchBar({ placeholder = "Search" }: HeaderSearchBarProps) {
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [quickFilter, setQuickFilter] = useState("new");
  const [isMobile, setIsMobile] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const quickFilters = useMemo(
    () => [
      { id: "new", label: "New" },
      { id: "trending", label: "Trending" },
      { id: "popular", label: "Popular" },
      { id: "liquid", label: "Liquid" },
      { id: "ending", label: "Ending Soon" },
      { id: "competitive", label: "Competitive" },
    ],
    [],
  );

  const topics = useMemo(
    () => [
      { id: "live-crypto", label: "Live Crypto", Icon: FiTrendingUp },
      { id: "politics", label: "Politics", Icon: FiFlag },
      { id: "middle-east", label: "Middle East", Icon: FiGlobe },
      { id: "crypto", label: "Crypto", Icon: FiDollarSign },
      { id: "sports", label: "Sports", Icon: FiActivity },
      { id: "pop-culture", label: "Pop Culture", Icon: FiZap },
      { id: "tech", label: "Tech", Icon: FiSearch },
      { id: "ai", label: "AI", Icon: FiClock },
    ],
    [],
  );

  const filteredTopics = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!query) return topics;
    return topics.filter((topic) => topic.label.toLowerCase().includes(query));
  }, [topics, value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onEscape);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqMobile = window.matchMedia("(max-width: 900px)");
    const update = () => setIsMobile(mqMobile.matches);
    update();
    mqMobile.addEventListener("change", update);
    return () => mqMobile.removeEventListener("change", update);
  }, []);

  return (
    <div ref={rootRef} className={`edxHeaderSearchRoot${isMobile ? " edxHeaderSearchRootDetached" : ""}${open ? " edxHeaderSearchRootOpen" : ""}`}>
      {open && isMobile ? (
        <button
          type="button"
          className="edxHeaderSearchBackdrop"
          aria-label="Close search"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <div
        className="edxHeaderSearchBox"
        role={isMobile ? "button" : undefined}
        tabIndex={isMobile ? 0 : undefined}
        aria-label={isMobile ? "Open search" : undefined}
        onClick={isMobile ? () => setOpen(true) : undefined}
        onKeyDown={
          isMobile
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpen(true);
                }
              }
            : undefined
        }
      >
        <FiSearch size={14} aria-hidden="true" />
        <input
          className="edxHeaderSearchInput"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          aria-label="Search"
          aria-expanded={open}
          aria-controls="edx-header-search-dropdown"
        />
        {value ? (
          <button
            type="button"
            className="edxHeaderSearchClear"
            aria-label="Clear search"
            onClick={() => setValue("")}
          >
            <FiX size={12} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {open ? (
        <div id="edx-header-search-dropdown" className="edxHeaderSearchDropdown" role="dialog" aria-label="Search suggestions">
          <div className="edxHeaderSearchSection">
            <span className="edxHeaderSearchSectionTitle">Browse</span>
            <div className="edxHeaderFilterRow">
              {quickFilters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  className={quickFilter === filter.id ? "edxHeaderFilterChip edxHeaderFilterChipActive" : "edxHeaderFilterChip"}
                  onClick={() => setQuickFilter(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
          <div className="edxHeaderSearchSection">
            <span className="edxHeaderSearchSectionTitle">Topics</span>
            <div className="edxHeaderTopicGrid">
              {filteredTopics.length ? (
                filteredTopics.map((topic) => (
                  <button key={topic.id} type="button" className="edxHeaderTopicChip">
                    <span className="edxHeaderTopicIcon" aria-hidden="true">
                      <topic.Icon size={13} />
                    </span>
                    <span>{topic.label}</span>
                  </button>
                ))
              ) : (
                <div className="edxHeaderTopicEmpty">No topics matched your search.</div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

