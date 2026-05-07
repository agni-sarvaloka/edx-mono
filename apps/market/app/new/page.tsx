"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function MarketNewPage() {
  const [marketId, setMarketId] = useState("m-eth-042");
  const [side, setSide] = useState("buy");
  const [size, setSize] = useState("100");
  const [price, setPrice] = useState("0.60");
  const [status, setStatus] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/markets/trades`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ marketId, side, size: Number(size), price: Number(price), chain: "evm" }),
      });
      const data = await res.json();
      setStatus(`Order accepted: ${data.orderId || "-"}`);
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <BrandGeoCluster>
          <div className="brand"><span className="dot">M</span> New Trade Ticket</div>
        </BrandGeoCluster>
        <Link href="/" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>Back to Market</Link>
      </header>
      <section className="workspaceShell">
        <aside className="workspaceSidebar panel">
          <h2 className="sectionTitle">Create Trade</h2>
          <p className="status">Trade creation lives only on this dedicated page.</p>
        </aside>
        <div className="workspaceCenter">
          <section className="panel">
            <form onSubmit={submit}>
              <div className="grid">
                <p><label>Market ID<br /><input value={marketId} onChange={(e) => setMarketId(e.target.value)} /></label></p>
                <p><label>Side<br /><select value={side} onChange={(e) => setSide(e.target.value)}><option value="buy">Buy</option><option value="sell">Sell</option></select></label></p>
                <p><label>Size<br /><input value={size} onChange={(e) => setSize(e.target.value)} /></label></p>
                <p><label>Limit Price<br /><input value={price} onChange={(e) => setPrice(e.target.value)} /></label></p>
              </div>
              <div className="actions"><button type="submit">Place Order</button></div>
              {status ? <p className="status">{status}</p> : null}
            </form>
          </section>
        </div>
        <aside className="workspaceRail panel">
          <h2 className="sectionTitle">New Entry</h2>
          <p className="status">Type: trade</p>
        </aside>
      </section>
    </main>
  );
}
