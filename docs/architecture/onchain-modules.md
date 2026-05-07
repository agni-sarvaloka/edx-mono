# EDX Onchain Modules

## Scope
This document defines contract boundaries, key interfaces, and multi-chain responsibilities for EDX.

## Chain Topology
- Governance chain:
  - Canonical source of truth for proposals, voting, policy, and approved upgrades.
- Execution chains:
  - Host market trading contracts, fee routing, and local settlement primitives.
- Cross-chain messaging:
  - Carries governance-approved state updates and periodic accounting checkpoints.

## Core Modules
### `GovernanceCore`
Responsibilities:
- Create proposals with typed payload references.
- Track voting windows, quorum, and threshold checks.
- Queue successful proposals for timelocked execution.

Key storage:
- `proposalId -> ProposalState`
- `proposalId -> VoteSnapshot`
- `role -> permissionBitset`

Key events:
- `ProposalCreated`
- `VoteCast`
- `ProposalQueued`
- `ProposalExecuted`

### `TimelockController`
Responsibilities:
- Enforce execution delay for accepted proposals.
- Allow cancellation only from authorized governance paths.

Key controls:
- Minimum execution delay.
- Emergency cancellation role.

### `MarketFactory`
Responsibilities:
- Deploy new market instances based on approved market templates.
- Validate required metadata references and benchmark set identifiers.

Key events:
- `MarketDeployed`
- `MarketTemplateUpdated`

### `MarketRegistry`
Responsibilities:
- Maintain canonical market metadata and lifecycle status.
- Provide chain map for deployed market addresses.

Lifecycle states:
- `Draft`
- `Proposed`
- `Approved`
- `Listed`
- `Paused`
- `Settled`

### `Market` (per listing)
Responsibilities:
- Track market trading parameters.
- Emit normalized trade/liquidity events for indexing.
- Enforce pause and settlement guards.

### `FeeRouter`
Responsibilities:
- Collect chain-local protocol fees.
- Route funds to local treasury adapter and checkpoint to governance chain.

Key guarantees:
- No fee bypass around registered market contracts.
- Configurable split by fee class.

### `ReserveTreasury`
Responsibilities:
- Receive fee inflows from all chains.
- Store epoch accounting and payout allocations.
- Open claim windows based on finalized contribution snapshots.

### `ReporterAttribution`
Responsibilities:
- Store finalized reporter share snapshots by market and epoch.
- Validate snapshot provenance from authorized offchain signer set or oracle bridge.

### `IncentiveController`
Responsibilities:
- Define maker incentive schedules and reward weights.
- Enforce emissions caps and epoch windows.

### `CrossChainStateBridge`
Responsibilities:
- Receive governance-approved messages and apply them to execution chains.
- Return settlement/accounting commitments to governance chain.

Security requirements:
- Ordered nonce handling per source chain.
- Replay protection.
- Message origin verification.

## Canonical Interfaces (Conceptual)
```solidity
interface IMarketFactory {
    function deployMarket(bytes32 proposalId, bytes calldata params) external returns (address);
}

interface IMarketRegistry {
    function setMarketStatus(bytes32 marketId, uint8 status) external;
    function getMarket(bytes32 marketId) external view returns (address market, uint8 status);
}

interface IReserveTreasury {
    function recordFees(bytes32 marketId, uint256 amount, uint16 chainId) external;
    function finalizeEpoch(uint64 epochId, bytes32 attributionRoot) external;
}

interface IReporterAttribution {
    function publishEpochRoot(uint64 epochId, bytes32 root, bytes calldata proofMeta) external;
}
```

## Access Control Model
- Governance-managed roles:
  - `GOVERNANCE_ADMIN`
  - `RISK_ADMIN`
  - `TREASURY_ADMIN`
  - `PAUSE_GUARDIAN`
- Permission design:
  - Principle of least privilege.
  - Split admin roles between upgrade and operational functions.

## Upgrade Strategy
- Use proxy pattern only where iterative updates are expected (`GovernanceCore`, `ReserveTreasury`, `Registry`).
- Keep immutable minimal market implementations when possible for risk reduction.
- Require timelock + public upgrade proposal metadata before execution.

## Failure And Recovery Paths
- Circuit breaker pauses new listings and trading in severe incidents.
- Treasury claims can be delayed, never skipped, when attribution is disputed.
- Cross-chain bridge fallback permits manual checkpoint submission via governance vote.

## Audit Checklist
- Role escalation and privilege boundaries.
- Reentrancy and unsafe external call ordering.
- Integer precision in fee split and payout math.
- Replay and forged message defenses for bridge paths.
- Upgrade safety for storage layout migrations.
