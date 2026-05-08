"use client";

import Link from "next/link";
import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BrandGeoCluster } from "../../../shared/BrandGeoCluster";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

function ForumNewPageInner() {
  const params = useSearchParams();
  const type = params.get("type") || "discussion";
  const [topic, setTopic] = useState("New governance discussion");
  const [author, setAuthor] = useState("delegate_user");
  const [proposalId, setProposalId] = useState("p-901");
  const [choice, setChoice] = useState("For");
  const [votingPower, setVotingPower] = useState("1000");
  const [disputeText, setDisputeText] = useState("");
  const [delegateId, setDelegateId] = useState("del-in-new");
  const [country, setCountry] = useState("IN");
  const [stake, setStake] = useState("25000");
  const [status, setStatus] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      if (type === "discussion") {
        const res = await fetch(`${API_BASE}/governance/discussions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic, author, category: "General" }),
        });
        const data = await res.json();
        setStatus(`Created discussion: ${data.id || "-"}`);
        return;
      }
      if (type === "proposal-vote" || type === "referendum") {
        const res = await fetch(`${API_BASE}/governance/proposals/${proposalId}/vote`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ choice, votingPower: Number(votingPower), author }),
        });
        const data = await res.json();
        setStatus(data?.accepted ? "Vote submitted." : `Failed: ${data?.error || "unknown_error"}`);
        return;
      }
      if (type === "dispute") {
        const res = await fetch(`${API_BASE}/governance/disputes`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ marketId: proposalId || "M-NA", reporter: author, text: disputeText }),
        });
        const data = await res.json();
        setStatus(`Dispute submitted: ${data.id || "-"}`);
        return;
      }
      const res = await fetch(`${API_BASE}/governance/delegates/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: delegateId, country, stake: Number(stake) }),
      });
      const data = await res.json();
      setStatus(`Delegate onboarded: ${data.id || "-"}`);
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <BrandGeoCluster>
          <div className="brand"><span className="dot">A</span> New {type}</div>
        </BrandGeoCluster>
        <Link href="/" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>Back to Assembly</Link>
      </header>
      <section className="workspaceShell">
        <aside className="workspaceSidebar panel">
          <h2 className="sectionTitle">Create Flow</h2>
          <p className="status">Assembly create flows now run only from this dedicated page.</p>
        </aside>
        <div className="workspaceCenter">
          <section className="panel">
            <form onSubmit={submit}>
              {type === "discussion" ? (
                <div className="grid">
                  <p><label>Topic<br /><input value={topic} onChange={(e) => setTopic(e.target.value)} /></label></p>
                  <p><label>Author<br /><input value={author} onChange={(e) => setAuthor(e.target.value)} /></label></p>
                </div>
              ) : null}
              {type === "proposal-vote" || type === "referendum" ? (
                <div className="grid">
                  <p className="status" style={{ marginTop: 0 }}>
                    {type === "referendum" ? "Referendum vote (same flow as on-chain proposal vote demo)." : null}
                  </p>
                  <p><label>Proposal ID<br /><input value={proposalId} onChange={(e) => setProposalId(e.target.value)} /></label></p>
                  <p><label>Choice<br /><select value={choice} onChange={(e) => setChoice(e.target.value)}><option>For</option><option>Against</option><option>Abstain</option></select></label></p>
                  <p><label>Voting Power<br /><input value={votingPower} onChange={(e) => setVotingPower(e.target.value)} /></label></p>
                  <p><label>Author<br /><input value={author} onChange={(e) => setAuthor(e.target.value)} /></label></p>
                </div>
              ) : null}
              {type === "dispute" ? (
                <div className="grid">
                  <p><label>Market / Proposal ID<br /><input value={proposalId} onChange={(e) => setProposalId(e.target.value)} /></label></p>
                  <p><label>Reporter<br /><input value={author} onChange={(e) => setAuthor(e.target.value)} /></label></p>
                  <p><label>Dispute Note<br /><textarea rows={4} value={disputeText} onChange={(e) => setDisputeText(e.target.value)} /></label></p>
                </div>
              ) : null}
              {type === "delegate" ? (
                <div className="grid">
                  <p><label>Delegate ID<br /><input value={delegateId} onChange={(e) => setDelegateId(e.target.value)} /></label></p>
                  <p><label>Country<br /><select value={country} onChange={(e) => setCountry(e.target.value)}><option>IN</option><option>US</option><option>FR</option><option>SG</option></select></label></p>
                  <p><label>Initial Stake<br /><input value={stake} onChange={(e) => setStake(e.target.value)} /></label></p>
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

export default function ForumNewPage() {
  return (
    <Suspense fallback={<main className="page"><section className="panel">Loading…</section></main>}>
      <ForumNewPageInner />
    </Suspense>
  );
}
