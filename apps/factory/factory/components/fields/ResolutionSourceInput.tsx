"use client";

import { useEffect, useState } from "react";
import type { SourceType } from "../../types/market";

type Props = {
  sourceType: SourceType;
  url: string;
  secondaryUrl?: string;
  onChange: (type: SourceType, url: string, secondaryUrl?: string) => void;
};

export function ResolutionSourceInput({ sourceType, url, secondaryUrl, onChange }: Props) {
  const [meta, setMeta] = useState<{ title?: string; domain?: string; loading: boolean }>({ loading: false });

  useEffect(() => {
    let cancelled = false;
    if (!/^https?:\/\//i.test(url)) {
      setMeta({ loading: false });
      return;
    }
    setMeta({ loading: true });
    setTimeout(() => {
      if (cancelled) return;
      try {
        const u = new URL(url);
        setMeta({ loading: false, domain: u.hostname, title: `${u.hostname} source` });
      } catch {
        setMeta({ loading: false });
      }
    }, 500);
    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div className="panel">
      <strong>Resolution Source</strong>
      <div className="grid" style={{ marginTop: 8 }}>
        <select value={sourceType} onChange={(e) => onChange(e.target.value as SourceType, url, secondaryUrl)}>
          <option>Official</option>
          <option>News</option>
          <option>API</option>
          <option>On-chain</option>
        </select>
        <input value={url} onChange={(e) => onChange(sourceType, e.target.value, secondaryUrl)} placeholder="https://source.example" />
      </div>
      {meta.loading ? <p className="status">Fetching source preview…</p> : null}
      {meta.title ? <p className="status">📄 {meta.title} — {meta.domain}</p> : null}
      <details>
        <summary>Add secondary source</summary>
        <input value={secondaryUrl || ""} onChange={(e) => onChange(sourceType, url, e.target.value)} placeholder="https://secondary.example" />
      </details>
    </div>
  );
}
