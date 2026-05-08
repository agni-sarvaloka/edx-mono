"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BrandGeoCluster } from "../../../../shared/BrandGeoCluster";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const FACTORY_URL = process.env.NEXT_PUBLIC_FACTORY_URL || "http://localhost:3007";

export default function ProposalDetailClient() {
  const params = useParams<{ id: string }>();
  const proposalId = params?.id || "";
  const [proposal, setProposal] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [choice, setChoice] = useState("For");
  const [power, setPower] = useState("1000");
  const [commentAuthor, setCommentAuthor] = useState("delegate_user");
  const [commentBody, setCommentBody] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    async function load() {
      if (!proposalId) return;
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/governance/proposals/${proposalId}`);
        const data = await res.json();
        if (!res.ok || data?.error) throw new Error(data?.error || "Failed to fetch proposal.");
        setProposal(data);
      } catch (err) {
        setError(String(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [proposalId]);

  async function vote(e: FormEvent) {
    e.preventDefault();
    if (!proposalId) return;
    try {
      const res = await fetch(`${API_BASE}/governance/proposals/${proposalId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice, votingPower: Number(power), author: commentAuthor }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) throw new Error(data?.error || "Vote failed.");
      const refresh = await fetch(`${API_BASE}/governance/proposals/${proposalId}`).then((r) => r.json());
      if (refresh && !refresh.error) setProposal(refresh);
      else {
        setProposal((prev: any) =>
          prev
            ? {
                ...prev,
                votesFor: data.totals?.for ?? prev.votesFor,
                votesAgainst: data.totals?.against ?? prev.votesAgainst,
                status: data.status ?? prev.status,
                stage: data.stage ?? prev.stage,
              }
            : prev,
        );
      }
      setStatus("Vote submitted.");
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    }
  }

  async function addComment(e: FormEvent) {
    e.preventDefault();
    if (!proposalId) return;
    if (!commentBody.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/governance/proposals/${proposalId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author: commentAuthor || "delegate_user", body: commentBody.trim() }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) throw new Error(data?.error || "Comment failed.");
      setProposal((prev: any) =>
        prev
          ? {
              ...prev,
              comments: [...(prev.comments || []), data.comment],
              commentsCount: data.commentsCount,
            }
          : prev,
      );
      setCommentBody("");
      setStatus("Comment posted.");
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    }
  }

  return (
    <main className="page">
      <header className="topbar">
        <BrandGeoCluster>
          <div className="brand"><span className="dot">A</span> Proposal Details</div>
        </BrandGeoCluster>
        <Link href="/" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>Back to Assembly</Link>
      </header>

      {loading ? <section className="panel"><p>Loading proposal...</p></section> : null}
      {error ? <section className="panel"><p className="status">{error}</p></section> : null}

      {proposal ? (
        <>
          {proposal.submittedForListing !== true ? (
            <section className="panel">
              <h2 className="sectionTitle">UGC draft · not yet in Assembly</h2>
              <p className="status">
                This market exists as a permissionless draft. Assembly voting and Markets listing start only after a delegate submits it for EDX Markets listing from Factory using this proposal ID:{" "}
                <strong>{proposal.id}</strong>.
              </p>
              <p style={{ marginTop: 14 }}>
                <a
                  href={`${FACTORY_URL}/new?type=proposal`}
                  className="menuItem"
                  style={{ display: "inline-block", padding: "10px 16px", width: "auto" }}
                  rel="noreferrer"
                >
                  Open EDX Office → submit for listing
                </a>
              </p>
            </section>
          ) : null}

          <section className="panel">
            <h1 className="sectionTitle">{proposal.id} · {proposal.title}</h1>
            <p className="status">{proposal.summary || "No summary provided."}</p>
            <div className="resultGrid">
              <p>Category: {proposal.category || "General"}</p>
              <p>Stage: {proposal.stage || proposal.status}</p>
              <p>Country: {proposal.country || "-"}</p>
              <p>ETA: {proposal.eta || "-"}</p>
              <p>For: {proposal.votesFor}</p>
              <p>Against: {proposal.votesAgainst}</p>
              <p>Total Votes: {Number(proposal.votesFor || 0) + Number(proposal.votesAgainst || 0)}</p>
              <p>Comments: {proposal.commentsCount || (proposal.comments || []).length || 0}</p>
            </div>
          </section>

          {proposal.submittedForListing === true ? (
          <section className="panel">
            <h2 className="sectionTitle">Participate in Vote</h2>
            <form onSubmit={vote}>
              <div className="grid">
                <div>
                  <label>
                    Choice
                    <br />
                    <select value={choice} onChange={(e) => setChoice(e.target.value)}>
                      <option>For</option>
                      <option>Against</option>
                      <option>Abstain</option>
                    </select>
                  </label>
                </div>
                <div>
                  <label>
                    Voting Power
                    <br />
                    <input value={power} onChange={(e) => setPower(e.target.value)} />
                  </label>
                </div>
              </div>
              <button type="submit">Submit Vote</button>
            </form>
          </section>
          ) : null}

          {proposal.submittedForListing === true ? (
          <section className="panel">
            <h2 className="sectionTitle">Proposal Discussion</h2>
            <form onSubmit={addComment}>
              <p>
                <label>
                  Author
                  <br />
                  <input value={commentAuthor} onChange={(e) => setCommentAuthor(e.target.value)} />
                </label>
              </p>
              <p>
                <label>
                  Comment
                  <br />
                  <textarea rows={4} value={commentBody} onChange={(e) => setCommentBody(e.target.value)} />
                </label>
              </p>
              <button type="submit">Post Comment</button>
            </form>
            {status ? <p className="status" style={{ marginTop: 8 }}>{status}</p> : null}
            <ul className="feedList" style={{ marginTop: 12 }}>
              {(proposal.comments || []).map((comment: any) => (
                <li key={comment.id}>
                  <span className="feedSource">{comment.author}</span>
                  <p className="feedMessage">{comment.body}</p>
                  <small className="status">{new Date(comment.createdAt).toLocaleString()}</small>
                </li>
              ))}
            </ul>
          </section>
          ) : null}
        </>
      ) : null}
    </main>
  );
}
