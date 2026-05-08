"use client";

import Link from "next/link";
import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function ConsoleNewPageInner() {
  const params = useSearchParams();
  const type = params.get("type") || "api-key";
  const [keyName, setKeyName] = useState("console-service");
  const [scopes, setScopes] = useState("governance:read,market:write");
  const [sdkLang, setSdkLang] = useState("TypeScript");
  const [env, setEnv] = useState("local");
  const [region, setRegion] = useState("global");
  const [status, setStatus] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      if (type === "api-key") {
        const res = await fetch(`${API_BASE}/farms/keys`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keyName, scopes: scopes.split(",").map((s) => s.trim()).filter(Boolean), chain: "evm" }),
        });
        const data = await res.json();
        setStatus(`Key issued: ${data.keyId || "-"}`);
        return;
      }
      if (type === "sdk") {
        setStatus(`${sdkLang} SDK starter generated.`);
        return;
      }
      setStatus(`Config profile saved for ${env}/${region}.`);
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <BrandGeoCluster>
          <div className="brand"><span className="dot">C</span> New {type}</div>
        </BrandGeoCluster>
        <Link href="/" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>Back to Console</Link>
      </header>
      <section className="workspaceShell">
        <aside className="workspaceSidebar panel">
          <h2 className="sectionTitle">Developer Create</h2>
          <p className="status">Use dedicated page for new API key, SDK and config flows.</p>
        </aside>
        <div className="workspaceCenter">
          <section className="panel">
            <form onSubmit={submit}>
              {type === "api-key" ? (
                <div className="grid">
                  <p><label>Key Name<br /><input value={keyName} onChange={(e) => setKeyName(e.target.value)} /></label></p>
                  <p><label>Scopes<br /><input value={scopes} onChange={(e) => setScopes(e.target.value)} /></label></p>
                </div>
              ) : null}
              {type === "sdk" ? (
                <p><label>SDK Language<br /><select value={sdkLang} onChange={(e) => setSdkLang(e.target.value)}><option>TypeScript</option><option>JavaScript</option><option>Python</option></select></label></p>
              ) : null}
              {type === "config" ? (
                <div className="grid">
                  <p><label>Environment<br /><select value={env} onChange={(e) => setEnv(e.target.value)}><option>local</option><option>staging</option><option>production</option></select></label></p>
                  <p><label>Region<br /><select value={region} onChange={(e) => setRegion(e.target.value)}><option>global</option><option>IN</option><option>US</option><option>EU</option></select></label></p>
                </div>
              ) : null}
              <div className="actions"><button type="submit">Submit</button></div>
              {status ? <p className="status">{status}</p> : null}
            </form>
          </section>
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">New Entry</h2>
          <p className="status">Selected flow: {type}</p>
        </aside>
      </section>
    </main>
  );
}

export default function ConsoleNewPage() {
  return (
    <Suspense fallback={<main className="page"><section className="panel">Loading…</section></main>}>
      <ConsoleNewPageInner />
    </Suspense>
  );
}
