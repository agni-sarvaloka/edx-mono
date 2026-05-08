"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { BrandGeoCluster } from "../../../../shared/BrandGeoCluster";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function DiscussionDetailClient() {
  const params = useParams<{ id: string }>();
  const discussionId = params?.id || "";
  const [discussion, setDiscussion] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commentAuthor, setCommentAuthor] = useState("delegate_user");
  const [commentBody, setCommentBody] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    async function load() {
      if (!discussionId) return;
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/governance/discussions/${discussionId}`);
        const data = await res.json();
        if (!res.ok || data?.error) throw new Error(data?.error || "Failed to fetch discussion.");
        setDiscussion(data);
      } catch (err) {
        setError(String(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [discussionId]);

  async function participate() {
    if (!discussionId) return;
    try {
      const res = await fetch(`${API_BASE}/governance/discussions/${discussionId}/participate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta: 1 }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) throw new Error(data?.error || "Participation failed.");
      setDiscussion((prev: any) => (prev ? { ...prev, participants: data.participants } : prev));
      setStatus("Participation registered.");
    } catch (err) {
      setStatus(`Failed: ${String(err)}`);
    }
  }

  async function addComment(e: FormEvent) {
    e.preventDefault();
    if (!discussionId) return;
    if (!commentBody.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/governance/discussions/${discussionId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author: commentAuthor || "delegate_user", body: commentBody.trim() }),
      });
      const data = await res.json();
      if (!res.ok || data?.error) throw new Error(data?.error || "Comment failed.");
      setDiscussion((prev: any) =>
        prev
          ? {
              ...prev,
              comments: [...(prev.comments || []), data.comment],
              replies: data.replies,
              lastActivity: "just now",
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
          <div className="brand"><span className="dot">A</span> Discussion Details</div>
        </BrandGeoCluster>
        <Link href="/" className="menuItem" style={{ width: "auto", padding: "6px 12px" }}>Back to Assembly</Link>
      </header>

      {loading ? <section className="panel"><p>Loading discussion...</p></section> : null}
      {error ? <section className="panel"><p className="status">{error}</p></section> : null}

      {discussion ? (
        <>
          <section className="panel">
            <h1 className="sectionTitle">{discussion.topic}</h1>
            <p className="status">{discussion.summary || "No summary provided."}</p>
            <div className="resultGrid">
              <p>Author: {discussion.author}</p>
              <p>Category: {discussion.category || "General"}</p>
              <p>Status: {discussion.status}</p>
              <p>Participants: {discussion.participants || 0}</p>
              <p>Replies: {discussion.replies || 0}</p>
              <p>Last Activity: {discussion.lastActivity}</p>
            </div>
            <div className="actions">
              <button type="button" onClick={participate}>Participate</button>
            </div>
          </section>

          <section className="panel">
            <h2 className="sectionTitle">Add Comment</h2>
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
          </section>

          <section className="panel">
            <h2 className="sectionTitle">Thread</h2>
            <ul className="feedList">
              {(discussion.comments || []).map((comment: any) => (
                <li key={comment.id}>
                  <span className="feedSource">{comment.author}</span>
                  <p className="feedMessage">{comment.body}</p>
                  <small className="status">{new Date(comment.createdAt).toLocaleString()}</small>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : null}
    </main>
  );
}
