create table if not exists indexer_checkpoints (
  source text not null,
  cursor text not null,
  updated_at timestamptz not null default now(),
  primary key (source)
);

create table if not exists proposals (
  proposal_id text primary key,
  chain text not null,
  status text not null,
  created_at timestamptz not null default now()
);

create table if not exists markets (
  market_id text primary key,
  proposal_id text,
  chain text not null,
  status text not null,
  created_at timestamptz not null default now()
);

create table if not exists votes (
  id bigserial primary key,
  proposal_id text not null,
  voter text not null,
  choice text not null,
  voting_power numeric not null default 0,
  chain text not null,
  created_at timestamptz not null default now()
);

create table if not exists content_items (
  content_id text primary key,
  market_id text not null,
  reporter_id text not null,
  content_type text not null,
  uri text not null,
  created_at timestamptz not null default now()
);

create table if not exists attribution_snapshots (
  epoch_id bigint not null,
  reporter_id text not null,
  score numeric not null,
  merkle_root text,
  created_at timestamptz not null default now(),
  primary key (epoch_id, reporter_id)
);

create table if not exists treasury_epochs (
  epoch_id bigint primary key,
  net_fees numeric not null,
  chain text not null,
  created_at timestamptz not null default now()
);

create table if not exists payouts (
  id bigserial primary key,
  epoch_id bigint not null,
  recipient text not null,
  role text not null,
  amount numeric not null,
  created_at timestamptz not null default now()
);
