# EDX Local MVP Runbook

## 1. Start local dependencies
- Copy `.env.example` to `.env`.
- Start infra:
  - `npm run local:up`

## 2. Start chain simulators
- Solana local validator:
  - `sh infra/local/start-solana.sh`
- EVM node:
  - `sh infra/local/start-anvil.sh`

## 3. Start backend services
- API:
  - `node services/api/src/server.js`
- Indexer:
  - `node services/indexer/src/index.js`
- Scoring:
  - `node services/scoring/src/index.js`

## 4. Run frontend apps
- Protocol landing: `npm run dev -w @edx/app-protocol` (port `3010`)
- Console: `npm run dev -w @edx/app-console`
- Assembly (package `@edx/app-forum`, port `3002`): `npm run dev -w @edx/app-forum`
- News: `npm run dev -w @edx/app-news`
- Reserve: `npm run dev -w @edx/app-reserve`
- Docs: `npm run dev -w @edx/app-docs`

## 5. Validate SDK workflows
- Run:
  - `node sdk/typescript/examples/workflows.js`

Expected flow:
- proposal created
- vote accepted
- reporter content submitted
- treasury distribution returned
