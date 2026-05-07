import { EdxClient } from "../src/client.js";

async function run() {
  const client = new EdxClient(process.env.EDX_API_URL || "http://localhost:4000");

  const proposal = await client.createProposal({
    title: "Market: BTC > 100k by Q4",
    benchmarkSet: ["market_sentiment", "macro_signal"],
  });
  console.log("create proposal:", proposal);

  const vote = await client.castVote(proposal.id, {
    choice: "For",
    votingPower: "1000",
  });
  console.log("cast vote:", vote);

  const content = await client.submitReporterContent({
    marketId: "m-001",
    contentType: "article",
    uri: "ipfs://sample",
  });
  console.log("submit content:", content);

  const distribution = await client.getTreasuryDistribution(1);
  console.log("treasury distribution:", distribution);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
