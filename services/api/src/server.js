import Fastify from "fastify";
import jwt from "@fastify/jwt";
import cors from "@fastify/cors";
import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = Fastify({ logger: true });

const currentDirPath = typeof __dirname !== "undefined" ? __dirname : path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(currentDirPath, "../../.."); // /services/api/src -> / (repo root)
const ANVIL_FUND_SCRIPT = path.join(REPO_ROOT, "protocol/evm/anvil-fund.sh");

function isValidEvmAddress(addr) {
  return typeof addr === "string" && /^0x[a-fA-F0-9]{40}$/.test(addr.trim());
}

function isLoopbackIp(ip) {
  if (typeof ip !== "string") return false;
  return ip === "127.0.0.1" || ip === "::1" || ip.startsWith("::ffff:127.");
}
app.register(jwt, { secret: "edx-dev-secret" });
app.register(cors, {
  origin(origin, cb) {
    if (!origin) return cb(null, true);
    const allowed =
      /^http:\/\/localhost:(3001|3002|3003|3004|3005|3006|3007|3010)$/.test(origin) ||
      /^https:\/\/([a-z0-9-]+\.)?edx\.watch$/.test(origin);
    cb(null, allowed);
  },
  credentials: true,
  methods: ["GET", "POST", "OPTIONS"],
});
const makeTx = (chain = "evm") =>
  chain === "solana"
    ? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`
    : `0x${Date.now().toString(16)}${Math.random().toString(16).slice(2, 18)}`;

const store = {
  discussions: [
    {
      id: "d-101",
      topic: "Oracle benchmark weighting update",
      author: "curator_alan",
      category: "Risk",
      tags: ["oracle", "weights"],
      summary: "Refine benchmark weight buckets to reduce single-source drift during high-volatility windows.",
      replies: 2,
      participants: 18,
      createdAt: "2026-05-05T17:10:00.000Z",
      lastActivityAt: "2026-05-05T18:20:00.000Z",
      lastActivity: "2m ago",
      status: "Active",
      comments: [
        {
          id: "dc-1001",
          author: "maker_delta",
          body: "Support this with a volatility cap for event-driven markets.",
          createdAt: "2026-05-05T17:35:00.000Z",
        },
        {
          id: "dc-1002",
          author: "risk_node_3",
          body: "Need backtest snapshots for at least the last 3 epochs.",
          createdAt: "2026-05-05T18:20:00.000Z",
        },
      ],
    },
    {
      id: "d-102",
      topic: "Liquidity depth concerns on EDX-ETH-042",
      author: "maker_delta",
      category: "Liquidity",
      tags: ["eth", "depth"],
      summary: "Current spread widens too quickly under medium order flow; propose maker incentives update.",
      replies: 1,
      participants: 9,
      createdAt: "2026-05-05T16:45:00.000Z",
      lastActivityAt: "2026-05-05T18:05:00.000Z",
      lastActivity: "5m ago",
      status: "Active",
      comments: [
        {
          id: "dc-2001",
          author: "curator_alan",
          body: "Please include fee impact estimate before pushing proposal.",
          createdAt: "2026-05-05T18:05:00.000Z",
        },
      ],
    },
  ],
  proposals: [
    {
      id: "p-901",
      title: "List Election-Outcome-IND-2026 market",
      summary: "Introduce a regulated election-outcome market with staged liquidity controls.",
      category: "New Market",
      country: "IN",
      delegateId: "del-in-001",
      stakeRank: 3,
      benchmarkSet: ["market_sentiment"],
      tags: ["election", "listing"],
      source: "assembly_seed",
      submittedForListing: true,
      status: "Voting",
      votesFor: 12420,
      votesAgainst: 1100,
      eta: "16h",
      createdAt: "2026-05-05T15:50:00.000Z",
      comments: [
        {
          id: "pc-1001",
          author: "delegate_us_1",
          body: "Need stronger regional data source requirements in final text.",
          createdAt: "2026-05-05T16:10:00.000Z",
        },
      ],
    },
    {
      id: "p-903",
      title: "Enable cross-chain fee checkpoint v2",
      summary: "Upgrade settlement checkpoints for lower reconciliation lag between EVM and Solana.",
      category: "Protocol",
      country: "US",
      delegateId: "del-us-014",
      stakeRank: 11,
      benchmarkSet: ["governance_health"],
      tags: ["cross-chain", "fees"],
      source: "assembly_seed",
      submittedForListing: true,
      status: "Queued",
      votesFor: 9840,
      votesAgainst: 3200,
      eta: "4h",
      createdAt: "2026-05-05T14:30:00.000Z",
      comments: [],
    },
  ],
  resolutions: [
    { id: "r-301", subject: "Reporter attribution policy clarification", decision: "Accepted", effectiveAt: "2026-05-05 18:20 UTC" },
  ],
  disputes: [
    { id: "x-701", marketId: "M-119", reporter: "rep_042", reason: "Benchmark evidence mismatch", status: "In Review" },
  ],
  delegates: [
    { id: "del-in-001", country: "IN", stake: 198000, rank: 3, curatorEligible: "Yes", activeMarkets: 21 },
    { id: "del-us-014", country: "US", stake: 164000, rank: 11, curatorEligible: "Yes", activeMarkets: 25 },
    { id: "del-fr-009", country: "FR", stake: 71000, rank: 26, curatorEligible: "No", activeMarkets: 13 },
  ],
  markets: [
    { id: "m-eth-042", country: "IN", title: "ETH > 6k by Q4", last: 0.62, spread: "0.8%", volume: "$1.2M", status: "Live" },
    { id: "m-btc-021", country: "US", title: "BTC > 120k by Q4", last: 0.48, spread: "0.9%", volume: "$2.1M", status: "Live" },
  ],
  trades: [],
  farmKeys: [
    {
      keyId: "farm-key-001",
      keyName: "primary-maker-bot",
      scopes: ["quotes:read", "liquidity:write"],
      status: "active",
      createdAt: new Date().toISOString(),
    },
  ],
  content: [],
  epochs: [
    {
      epochId: 1,
      netFees: 1000000,
      pools: { reporters: 350000, curators: 200000, makers: 250000, developers: 100000, reserve: 100000 },
    },
  ],
};

const toRelativeMinutes = (iso) => {
  const ms = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(ms) || ms < 0) return "just now";
  const mins = Math.max(1, Math.round(ms / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs}h ago`;
};

const discussionSummary = (item) => ({
  id: item.id,
  topic: item.topic,
  author: item.author,
  category: item.category || "General",
  tags: item.tags || [],
  summary: item.summary || "",
  replies: item.comments?.length ?? item.replies ?? 0,
  participants: item.participants || 0,
  lastActivityAt: item.lastActivityAt || item.createdAt || new Date().toISOString(),
  lastActivity: item.lastActivity || toRelativeMinutes(item.lastActivityAt || item.createdAt || new Date().toISOString()),
  status: item.status || "Active",
});

const proposalSummary = (item) => ({
  ...item,
  // Prefer `status` as lifecycle source so stale `stage` cannot mask an updated status.
  stage: item.status || item.stage || "Discussion",
  category: item.category || "General",
  commentsCount: item.comments?.length ?? 0,
});

/** Listed on EDX Markets only after Assembly approves a submitted listing request. */
function promoteProposalToListedMarket(proposal) {
  if (!proposal || proposal.submittedForListing !== true) return;
  const st = proposal.status || proposal.stage;
  if (st !== "Approved") return;
  const exists = store.markets.some((m) => m.proposalId === proposal.id && m.status === "Live");
  if (exists) return;
  store.markets.unshift({
    id: `m-${Date.now()}`,
    proposalId: proposal.id,
    country: proposal.country || "IN",
    title: proposal.title || "Market",
    last: 0.5,
    spread: "1.0%",
    volume: "$0",
    status: "Live",
  });
}

function isAutoStagedMarketProposal(proposal) {
  if (proposal.submittedForListing !== true) return false;
  if (process.env.EDX_GOV_AUTO_STAGE === "1") return true;
  if (/^p-\d{12,}$/.test(String(proposal?.id || ""))) return true;
  if (proposal?.source === "factory_ugc") return true;
  if (proposal?.source === "assembly_seed") return true;
  if (proposal?.source === "factory_market") return true;
  return false;
}

/** Advance mock governance from tallies (only after listing is submitted to Assembly — not during UGC draft). */
function syncProposalLifecycle(proposal) {
  if (!proposal) return;
  proposal.votesFor = Number(proposal.votesFor) || 0;
  proposal.votesAgainst = Number(proposal.votesAgainst) || 0;

  if (proposal.submittedForListing !== true) {
    proposal.status = "Draft";
    proposal.stage = "Draft";
    return;
  }

  const vf = proposal.votesFor;
  const va = proposal.votesAgainst;
  const total = vf + va;
  let next = String(proposal.status ?? "Proposed").trim() || "Proposed";
  const auto = isAutoStagedMarketProposal(proposal);

  if (next === "Proposed" && total > 0) {
    next = "Voting";
  }
  if (next === "Voting" && auto) {
    if (vf > va && vf > 0) {
      next = "Approved";
    } else if (va > vf && va > 0) {
      next = "Rejected";
    }
  }

  proposal.status = next;
  proposal.stage = next;
  if (next === "Approved") {
    proposal.listingStatus = "listed";
    proposal.eta = proposal.eta === "24h" || !proposal.eta ? "Ready" : proposal.eta;
    promoteProposalToListedMarket(proposal);
  }
  if (next === "Rejected") {
    proposal.eta = "—";
  }
}

app.get("/health", async () => ({ ok: true }));

app.post("/evm/faucet/eth", async (req, res) => {
  const { address, amountEth = 1 } = req.body || {};
  if (!isValidEvmAddress(address)) {
    return res.code(400).send({ error: "invalid_address", message: "Provide a valid 0x...40 hex address." });
  }

  const ip = req.ip || req?.raw?.socket?.remoteAddress;
  if (!isLoopbackIp(ip)) {
    return res.code(403).send({ error: "forbidden", message: "Faucet is only allowed from localhost." });
  }

  const amount = Number(amountEth);
  if (!Number.isFinite(amount) || amount <= 0) {
    return res.code(400).send({ error: "invalid_amount", message: "amountEth must be a positive number." });
  }

  const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545";
  const AMOUNT_ETH = String(amount);

  try {
    const { stdout, stderr } = await new Promise((resolve, reject) => {
      execFile(
        "bash",
        [ANVIL_FUND_SCRIPT, address.trim()],
        {
          env: { ...process.env, RPC_URL, AMOUNT_ETH },
          maxBuffer: 1024 * 1024,
        },
        (err, out, errOut) => {
          if (err) {
            err.stdout = out;
            err.stderr = errOut;
            reject(err);
          } else {
            resolve({ stdout: out, stderr: errOut });
          }
        },
      );
    });

    return { ok: true, creditedEth: amount, stdout, stderr };
  } catch (e) {
    return res.code(500).send({
      error: "faucet_failed",
      message: e?.message || "Failed to mint ETH via anvil-fund.sh",
      stdout: e?.stdout,
      stderr: e?.stderr,
    });
  }
});

app.post("/auth/token", async (req) => {
  const { role = "developer", subject = "local-user" } = req.body || {};
  const token = app.jwt.sign({ role, sub: subject });
  return { token };
});

/** Permissionless UGC market draft — no delegate. EDX Markets listing requires Assembly (submit-for-listing). */
app.post("/markets/proposals", async (req) => {
  const payload = req.body || {};
  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  if (!title) {
    return { error: "title_required", message: "A market title is required." };
  }
  const country =
    typeof payload.country === "string" && payload.country.trim() ? payload.country.trim() : payload.country || "IN";
  const deploymentTxHash = typeof payload.deploymentTxHash === "string" ? payload.deploymentTxHash.trim() : "";
  const marketOnchainId =
    typeof payload.marketOnchainId === "string" ? payload.marketOnchainId.trim() : "";
  const hex64 = /^0x[0-9a-fA-F]{64}$/;
  const resolvedTxHash = hex64.test(deploymentTxHash) ? deploymentTxHash : makeTx(payload.chain || "evm");
  const summaryIn =
    typeof payload.summary === "string" && payload.summary.trim() ? payload.summary.trim() : "";

  const proposal = {
    ...payload,
    id: `p-${Date.now()}`,
    source: "factory_ugc",
    submittedForListing: false,
    listingStatus: "ugc",
    status: "Draft",
    stage: "Draft",
    title,
    country,
    votesFor: 0,
    votesAgainst: 0,
    eta: "—",
    chain: payload.chain || "evm",
    txHash: resolvedTxHash,
    summary: summaryIn || "UGC draft. Submit for EDX Markets listing when a delegate sponsors it in Assembly.",
    ...(hex64.test(marketOnchainId) ? { marketOnchainId } : {}),
  };
  proposal.submittedForListing = false;
  delete proposal.delegateId;
  delete proposal.stakeRank;
  store.proposals.push(proposal);
  return proposalSummary(proposal);
});

/** Curator / delegate gate: move UGC draft into EDX Assembly for Markets listing. */
app.post("/markets/proposals/:id/submit-for-listing", async (req, res) => {
  const proposal = store.proposals.find((p) => p.id === req.params.id);
  if (!proposal) return res.code(404).send({ error: "Not found" });
  if (proposal.submittedForListing === true) {
    return res.code(409).send({
      error: "already_submitted",
      message: "This proposal is already in the Assembly listing process.",
    });
  }
  const payload = req.body || {};
  const country =
    typeof payload.country === "string" && payload.country.trim()
      ? payload.country.trim()
      : proposal.country || "IN";
  const delegateId = typeof payload.delegateId === "string" ? payload.delegateId.trim() : "";
  const rank = Number(payload.stakeRank || 999);
  const delegate = store.delegates.find((d) => d.id === delegateId);
  const countryActiveMarkets = store.markets.filter((m) => m.country === country && m.status === "Live").length;
  if (!delegate) {
    return res.code(400).send({ error: "delegate_required", message: "A delegate must sponsor listing on EDX Markets." });
  }
  if (rank > 25) {
    return res.code(400).send({
      error: "curator_ineligible",
      message: "Only top 25 delegates per country can submit a market for listing.",
    });
  }
  if (countryActiveMarkets >= 25) {
    return res.code(400).send({
      error: "country_cap_reached",
      message: `${country} reached maximum 25 active markets.`,
    });
  }
  proposal.country = country;
  proposal.delegateId = delegateId;
  proposal.stakeRank = rank;
  proposal.submittedForListing = true;
  proposal.listingStatus = "assembly";
  proposal.status = "Proposed";
  proposal.stage = "Proposed";
  proposal.eta = "24h";
  syncProposalLifecycle(proposal);
  return proposalSummary(proposal);
});

app.get("/markets/proposals/:id", async (req, res) => {
  const item = store.proposals.find((p) => p.id === req.params.id);
  if (!item) return res.code(404).send({ error: "Not found" });
  syncProposalLifecycle(item);
  return proposalSummary(item);
});

app.get("/governance/proposals", async () => {
  const inAssembly = store.proposals.filter((p) => p.submittedForListing === true);
  inAssembly.forEach(syncProposalLifecycle);
  return inAssembly.map(proposalSummary);
});

app.get("/governance/proposals/:id", async (req, res) => {
  const proposal = store.proposals.find((p) => p.id === req.params.id);
  if (!proposal) return res.code(404).send({ error: "Not found" });
  syncProposalLifecycle(proposal);
  return proposalSummary(proposal);
});

app.post("/governance/proposals/:id/vote", async (req, res) => {
  const proposal = store.proposals.find((p) => p.id === req.params.id);
  if (!proposal) return res.code(404).send({ error: "Not found" });
  if (proposal.submittedForListing !== true) {
    return res.code(403).send({
      error: "ugc_draft",
      message:
        "This market is still a permissionless draft. Submit it for EDX Markets listing (delegate required) before Assembly can vote.",
    });
  }
  proposal.votesFor = Number(proposal.votesFor) || 0;
  proposal.votesAgainst = Number(proposal.votesAgainst) || 0;
  const payload = req.body || {};
  const power = Number(payload.votingPower || 0);
  if (payload.choice === "For") proposal.votesFor += power;
  if (payload.choice === "Against") proposal.votesAgainst += power;
  if (payload.choice === "Abstain") {
    proposal.comments = proposal.comments || [];
    proposal.comments.push({
      id: `pc-${Date.now()}`,
      author: payload.author || "delegate_user",
      body: `Recorded abstain vote with power ${power}.`,
      createdAt: new Date().toISOString(),
    });
  }
  syncProposalLifecycle(proposal);
  return {
    proposalId: req.params.id,
    ...payload,
    accepted: true,
    totals: { for: proposal.votesFor, against: proposal.votesAgainst },
    status: proposal.status,
    stage: proposal.stage,
  };
});

app.post("/governance/proposals/:id/comments", async (req, res) => {
  const proposal = store.proposals.find((p) => p.id === req.params.id);
  if (!proposal) return res.code(404).send({ error: "Not found" });
  if (proposal.submittedForListing !== true) {
    return res.code(403).send({
      error: "ugc_draft",
      message:
        "Assembly discussion opens after a delegate submits this market for EDX Markets listing.",
    });
  }
  const payload = req.body || {};
  const comment = {
    id: `pc-${Date.now()}`,
    author: payload.author || "delegate_user",
    body: payload.body || "No comment body provided.",
    createdAt: new Date().toISOString(),
  };
  proposal.comments = proposal.comments || [];
  proposal.comments.push(comment);
  return { proposalId: proposal.id, comment, commentsCount: proposal.comments.length };
});

app.get("/governance/discussions", async () => store.discussions.map(discussionSummary));
app.get("/governance/discussions/:id", async (req, res) => {
  const discussion = store.discussions.find((d) => d.id === req.params.id);
  if (!discussion) return res.code(404).send({ error: "Not found" });
  return {
    ...discussionSummary(discussion),
    comments: discussion.comments || [],
    createdAt: discussion.createdAt || new Date().toISOString(),
  };
});

app.post("/governance/discussions", async (req) => {
  const payload = req.body || {};
  const discussion = {
    id: `d-${Date.now()}`,
    topic: payload.topic || "Untitled discussion",
    author: payload.author || "delegate_user",
    category: payload.category || "General",
    tags: Array.isArray(payload.tags)
      ? payload.tags
      : typeof payload.tags === "string"
        ? payload.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [],
    summary: payload.summary || "",
    participants: 1,
    createdAt: new Date().toISOString(),
    lastActivityAt: new Date().toISOString(),
    lastActivity: "just now",
    status: "Active",
    comments: [],
  };
  store.discussions.unshift(discussion);
  return discussionSummary(discussion);
});

app.post("/governance/discussions/:id/comments", async (req, res) => {
  const discussion = store.discussions.find((d) => d.id === req.params.id);
  if (!discussion) return res.code(404).send({ error: "Not found" });
  const payload = req.body || {};
  const comment = {
    id: `dc-${Date.now()}`,
    author: payload.author || "delegate_user",
    body: payload.body || "No comment body provided.",
    createdAt: new Date().toISOString(),
  };
  discussion.comments = discussion.comments || [];
  discussion.comments.push(comment);
  discussion.replies = discussion.comments.length;
  discussion.lastActivityAt = comment.createdAt;
  discussion.lastActivity = "just now";
  return { discussionId: discussion.id, comment, replies: discussion.comments.length };
});

app.post("/governance/discussions/:id/participate", async (req, res) => {
  const discussion = store.discussions.find((d) => d.id === req.params.id);
  if (!discussion) return res.code(404).send({ error: "Not found" });
  const payload = req.body || {};
  const delta = Number(payload.delta || 1);
  discussion.participants = Math.max(1, Number(discussion.participants || 1) + delta);
  discussion.lastActivityAt = new Date().toISOString();
  discussion.lastActivity = "just now";
  return { discussionId: discussion.id, participants: discussion.participants };
});

app.get("/governance/resolutions", async () => store.resolutions);
app.post("/governance/resolutions", async (req) => {
  const payload = req.body || {};
  const resolution = {
    id: `r-${Date.now()}`,
    subject: payload.subject || payload.text || "Resolution",
    decision: payload.decision || "Accepted",
    effectiveAt: new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC",
  };
  store.resolutions.unshift(resolution);
  return resolution;
});

app.get("/governance/disputes", async () => store.disputes);
app.post("/governance/disputes", async (req) => {
  const payload = req.body || {};
  const dispute = {
    id: `x-${Date.now()}`,
    marketId: payload.marketId || "M-NA",
    reporter: payload.reporter || "current_user",
    reason: payload.reason || payload.text || "Dispute",
    status: "Pending",
  };
  store.disputes.unshift(dispute);
  return dispute;
});

app.get("/governance/delegates", async () => store.delegates);
app.post("/governance/delegates/apply", async (req) => {
  const payload = req.body || {};
  const country = payload.country || "IN";
  const sameCountry = store.delegates.filter((d) => d.country === country);
  const rank = sameCountry.length + 1;
  const stake = Number(payload.stake || 0);
  const delegate = {
    id: payload.id || `del-${country.toLowerCase()}-${Date.now()}`,
    country,
    stake,
    rank,
    curatorEligible: rank <= 25 ? "Yes" : "No",
    activeMarkets: store.markets.filter((m) => m.country === country && m.status === "Live").length,
  };
  store.delegates.unshift(delegate);
  return delegate;
});

app.post("/governance/delegates/:id/stake", async (req, res) => {
  const delegate = store.delegates.find((d) => d.id === req.params.id);
  if (!delegate) return res.code(404).send({ error: "Not found" });
  const delta = Number((req.body || {}).amount || 0);
  delegate.stake += delta;
  delegate.rank = Math.max(1, delegate.rank - 1);
  delegate.curatorEligible = delegate.rank <= 25 ? "Yes" : "No";
  return delegate;
});

app.post("/governance/delegates/:id/curator-privilege", async (req, res) => {
  const delegate = store.delegates.find((d) => d.id === req.params.id);
  if (!delegate) return res.code(404).send({ error: "Not found" });
  if (delegate.rank > 25) {
    return { granted: false, reason: "rank_outside_top_25" };
  }
  if (delegate.activeMarkets >= 25) {
    return { granted: false, reason: "country_market_cap_reached" };
  }
  delegate.curatorEligible = "Yes";
  return { granted: true, delegate };
});

app.post("/reporters/content", async (req) => {
  const item = {
    id: `c-${Date.now()}`,
    ...(req.body || {}),
    createdAt: new Date().toISOString(),
    chain: (req.body || {}).chain || "solana",
    txHash: makeTx((req.body || {}).chain || "solana"),
  };
  store.content.push(item);
  return item;
});
app.get("/reporters/content", async () => store.content);

app.get("/markets/live", async () => store.markets);
app.post("/markets/trades", async (req) => {
  const payload = req.body || {};
  const trade = {
    orderId: `ord-${Date.now()}`,
    marketId: payload.marketId,
    side: payload.side,
    size: payload.size,
    price: payload.price,
    status: "accepted",
    createdAt: new Date().toISOString(),
    chain: payload.chain || "evm",
    txHash: makeTx(payload.chain || "evm"),
  };
  store.trades.unshift(trade);
  return trade;
});
app.get("/markets/trades", async () => store.trades.slice(0, 20));

app.get("/farms/keys", async () => store.farmKeys);
app.post("/farms/keys", async (req) => {
  const payload = req.body || {};
  const key = {
    keyId: `farm-key-${Date.now()}`,
    keyName: payload.keyName || "unnamed-farm-key",
    scopes: Array.isArray(payload.scopes) ? payload.scopes : [],
    status: "active",
    createdAt: new Date().toISOString(),
    chain: payload.chain || "evm",
    txHash: makeTx(payload.chain || "evm"),
  };
  store.farmKeys.unshift(key);
  return key;
});

app.get("/treasury/reserves", async () => ({
  totalValueUsd: 1840000,
  buckets: { reporters: 35, curators: 20, makers: 25, developers: 10, reserve: 10 },
}));

app.get("/treasury/epochs/:id/distribution", async (req) => {
  const epoch = store.epochs.find((e) => String(e.epochId) === req.params.id);
  return epoch || { epochId: Number(req.params.id), netFees: 0, pools: {} };
});

export { app };

if (!process.env.NETLIFY && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  app.listen({ host: "0.0.0.0", port: Number(process.env.API_PORT || 4000) });
}
