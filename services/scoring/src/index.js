import crypto from "node:crypto";

export function benchmarkWeightedScore(benchmarks) {
  return benchmarks.reduce((sum, b) => sum + (b.weight * b.value), 0);
}

export function finalizeEpoch(contributions) {
  const total = contributions.reduce((s, c) => s + c.score, 0) || 1;
  const payouts = contributions.map((c) => ({
    reporterId: c.reporterId,
    share: c.score / total,
  }));
  const root = crypto
    .createHash("sha256")
    .update(JSON.stringify(payouts))
    .digest("hex");
  return { payouts, merkleRoot: root };
}

if (process.argv[1]?.endsWith("index.js")) {
  const sample = finalizeEpoch([
    { reporterId: "r1", score: 70 },
    { reporterId: "r2", score: 30 },
  ]);
  console.log(JSON.stringify(sample, null, 2));
}
