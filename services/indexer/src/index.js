import { Client } from "pg";

const client = new Client({
  connectionString: process.env.DATABASE_URL || "postgres://edx:edx@localhost:5432/edx",
});

async function ensureCheckpoint(source, cursor = "0") {
  await client.query(
    `insert into indexer_checkpoints(source, cursor)
     values($1, $2)
     on conflict (source) do nothing`,
    [source, cursor],
  );
}

async function run() {
  await client.connect();
  await ensureCheckpoint("evm_logs");
  await ensureCheckpoint("solana_events");
  console.log("Indexer started with resilient checkpoint seeds.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
