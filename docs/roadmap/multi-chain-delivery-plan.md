# EDX Multi-Chain Delivery Plan

## Delivery Goals
- Launch a secure alpha with governance-led market listing.
- Enable reporter attribution and deterministic epoch payouts.
- Expand safely to multiple execution chains with canonical governance.

## Phase 0: Foundations (Weeks 1-3)
### Scope
- Finalize protocol architecture and role definitions.
- Define benchmark schema and scoring input standards.
- Threat model for governance, bridge, treasury, and payout flows.

### Exit Criteria
- Architecture docs approved.
- Security assumptions documented.
- Initial chain selection and risk matrix signed off.

## Phase 1: Core Alpha (Weeks 4-9)
### Scope
- Implement `GovernanceCore`, `TimelockController`, `MarketFactory`, `MarketRegistry`, `ReserveTreasury`.
- Deploy offchain indexer and read APIs for market/governance visibility.
- Launch `edx console` + `edx assembly` alpha surfaces.

### Exit Criteria
- End-to-end proposal -> vote -> listing on one execution chain.
- Fee routing operational for listed markets.
- Basic monitoring and incident runbooks in place.

## Phase 2: Attribution And Distribution (Weeks 10-15)
### Scope
- Implement reporter content ingestion and benchmark scoring service.
- Publish attribution snapshots to `ReporterAttribution`.
- Enable payout finalization and claim APIs in `edx reserve`.
- Launch `edx news` alpha workflows.

### Exit Criteria
- Deterministic epoch payout run completes on testnet.
- Dispute process tested for attribution correction.
- Treasury dashboard shows reserves and pool splits.

## Phase 3: Multi-Chain Expansion (Weeks 16-20)
### Scope
- Integrate second and third execution chains.
- Implement `CrossChainStateBridge` verification and replay protection.
- Add per-chain fee checkpointing with unified reserve accounting.
- Release SDK v1 and external developer onboarding.

### Exit Criteria
- Governance-approved listing propagated to all supported chains.
- Cross-chain accounting reconciles at epoch close.
- SDK integration examples validated by external builders.

## Phase 4: Hardening And Decentralization (Ongoing)
### Scope
- Independent security audits and remediation.
- Bug bounty launch and incident response drills.
- Progressive decentralization of operational controls.

### Exit Criteria
- Critical audit findings resolved.
- Emergency process tested in simulation.
- Governance participation metrics meet decentralization thresholds.

## Acceptance Criteria Matrix
- Lifecycle clarity: proposal, listing, trading, reporting, payout all documented and testable.
- Attribution correctness: payout roots reproducible from raw inputs.
- Multi-chain integrity: no unauthorized or replayed governance messages.
- API maturity: stable, versioned OpenAPI and SDK release process.
- Operational readiness: monitoring, alerting, and rollback plans for major paths.

## Risk Register (Initial)
- Bridge compromise risk: mitigate with strict verification + paused failover.
- Scoring manipulation risk: mitigate with caps, integrity multipliers, dispute windows.
- Liquidity fragmentation risk: mitigate with maker incentives and chain rollout gates.
- Governance capture risk: mitigate with quorum, delegate transparency, and timelocks.

## Test Strategy
- Contract unit and property tests for payout and fee math.
- Cross-chain integration tests with nonce/replay scenarios.
- Indexer/API consistency checks against onchain events.
- Chaos drills for service outage and delayed checkpoint handling.
