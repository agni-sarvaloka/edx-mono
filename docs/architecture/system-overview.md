# EDX System Overview

## Purpose
EDX is an event-derivatives ecosystem with open market creation, open journalism inputs, and autonomous governance. The platform supports five participant classes:

- Curators: define and propose new event markets.
- Reporters: publish benchmark-relevant content and earn fractional ownership.
- Makers: provide liquidity and improve market quality.
- Traders: trade market outcomes and generate fee flow.
- Developers: build integrations using EDX APIs and SDKs.

## Product Surfaces
- `edx console`: market curation and operator workflows.
- `edx assembly`: proposal discussion, resolutions, disputes, and governance execution visibility.
- `edx news`: reporter publishing and contribution scoring visibility.
- `edx reserve`: treasury, fee accrual, and payout transparency.
- `edx docs`: dedicated frontend with classified technical docs, dev docs, and guides.

## Domain Ownership Model
### Market Curation Domain
- Primary actors: Curators, Governance delegates.
- Responsibilities:
  - Create proposal payloads with market metadata and benchmark definitions.
  - Manage market status transitions from draft to listed.
  - Maintain quality controls for listing standards.

### Governance Domain
- Primary actors: Curators, Developers, token holders.
- Responsibilities:
  - Discussion and signaling in assembly workflows.
  - Governance resolutions for policy, parameter, and operational decisions.
  - Dispute intake, adjudication paths, and final onchain resolution tracking.
  - Onchain voting and timelocked execution.
  - Parameter updates and treasury policy changes.

### Reporting Domain
- Primary actors: Reporters.
- Responsibilities:
  - Publish article/post/media metadata.
  - Link content to markets and benchmark classes.
  - Provide auditable evidence trails for attribution.

### Trading And Liquidity Domain
- Primary actors: Makers, Traders.
- Responsibilities:
  - Execute market trades and liquidity operations.
  - Route fees to protocol treasury.
  - Surface market integrity data for risk monitoring.

### Treasury Domain
- Primary actors: Reporters, Curators, Makers, Developers.
- Responsibilities:
  - Accrue fees and split into configurable buckets.
  - Compute epoch distributions from deterministic formulas.
  - Support claim and settlement workflows.

### Developer Platform Domain
- Primary actors: Developers.
- Responsibilities:
  - Expose APIs and SDKs for external integration.
  - Provide event streams and webhooks.
  - Publish versioned docs and migration guides in `edx docs`.

## High-Level Architecture
### Onchain
- Governance chain owns canonical proposal and policy state.
- Execution chains host market contracts and fee routers.
- Cross-chain bridge synchronizes approved state changes and checkpoints.

### Offchain
- Indexer collects contract events for query APIs.
- Scoring service computes reporter attribution snapshots.
- Risk monitoring service observes manipulation and abnormal behavior.
- Developer gateway unifies auth, metering, and API access.

## End-To-End Lifecycle
1. Curator submits a market proposal in `edx console`.
2. Governance discussion and vote happen through `edx assembly` plus onchain execution.
3. Approved proposal deploys/lists markets on execution chains.
4. Reporters publish linked content in `edx news`.
5. Scoring pipeline computes benchmark-weighted ownership shares.
6. Makers and traders generate fees through market activity.
7. Treasury accrues and redistributes funds in epoch cycles.
8. Developers consume APIs/SDKs and build new ecosystem tools.

## Cross-Product Access Boundaries
- Curators can propose markets; cannot override passed governance constraints.
- Reporters can submit content; scoring remains deterministic and policy-bound.
- Makers/traders can trade when market status is listed and not paused.
- Developers can read public data and write via scoped API keys.
- Governance can update protocol parameters only through timelocked execution.

## Non-Functional Requirements
- Deterministic reward computation per epoch.
- Multi-chain consistency for listed market metadata.
- Auditable governance and payout history.
- Open, versioned external interfaces for APIs and SDKs.
