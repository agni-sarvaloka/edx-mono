"use client";

import { useState } from "react";

export function AppealForm({ onSubmit }: { onSubmit: (text: string, url: string) => void }) {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  return (
    <div className="panel">
      <h4 style={{ marginTop: 0 }}>Appeal</h4>
      <p className="status">Deposit is slashed if appeal fails.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} minLength={100} maxLength={500} rows={4} placeholder="Why should this be overturned?" />
      <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Optional support URL" />
      <button type="button" onClick={() => onSubmit(text, url)} disabled={text.trim().length < 100}>
        Submit appeal
      </button>
    </div>
  );
}
