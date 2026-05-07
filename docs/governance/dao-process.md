# EDX DAO Process

## Governance Principles
- Open participation with stake/reputation-based voting.
- Transparent proposal lifecycle and mandatory execution delay.
- Safety-first controls for treasury and cross-chain operations.

## Proposal Types
- Market listing proposals.
- Governance resolution proposals (policy interpretation, process outcomes, and protocol stances).
- Dispute resolution proposals (reporting disputes, market disputes, and adjudication outcomes).
- Parameter change proposals (fees, weights, thresholds).
- Treasury budget and grant proposals.
- Protocol upgrade proposals.
- Emergency response proposals.

## Lifecycle
1. Draft in `edx assembly` with rationale, risk section, and implementation payload.
2. Formal submission onchain via `GovernanceCore`.
3. Voting period with snapshot-based voting power.
4. Quorum and threshold validation.
5. Queue in timelock on success.
6. Execute on governance chain and propagate to execution chains.

## Voting Model
- Voting power components:
  - Governance token stake.
  - Optional reputation multipliers approved by DAO policy.
- Vote options:
  - `For`, `Against`, `Abstain`.
- Suggested defaults (changeable by governance):
  - Quorum: 10% of total eligible voting power.
  - Approval threshold: 60% `For` among non-abstain votes.
  - Voting duration: 5-7 days.
  - Timelock delay: 24-72 hours.

## Roles
- `Community`: propose, discuss, vote.
- `Delegates`: aggregate participation, publish rationale.
- `RiskCouncil`: can propose emergency pauses; cannot bypass timelock without explicit emergency policy.
- `OpsMultisig`: executes narrowly scoped operational actions.

## Emergency Governance
- Trigger conditions:
  - Critical exploit risk.
  - Bridge integrity failure.
  - Catastrophic oracle/scoring corruption.
- Controls:
  - Temporary pause actions.
  - Mandatory post-incident governance review.
  - Auto-expiry for emergency privileges unless renewed by vote.

## Dispute Process For Reporter Attribution
1. Reporter or reviewer opens dispute with evidence.
2. Dispute window opens for fixed duration.
3. Independent reviewers/risk council provide recommendation.
4. `edx assembly` records resolution text and links recommendation evidence.
5. Governance vote confirms correction or dismissal.
6. Outcome is published as an explicit dispute resolution record.
7. Corrected root (if approved) is finalized before payouts.

## Resolution Records
- Every accepted governance or dispute resolution must include:
  - final decision statement
  - scope of impact (markets, treasury, or policy)
  - execution transaction hashes
  - effective timestamp and review window

## Cross-Chain Governance Execution
- Canonical decisions live on governance chain.
- Execution payloads are signed and forwarded through `CrossChainStateBridge`.
- Each destination chain validates:
  - source chain ID
  - authorized sender
  - nonce and replay protection

## Proposal Quality Gate
All proposals must include:
- Problem statement and expected impact.
- Affected contracts/services.
- Security considerations.
- Rollback plan.
- Metrics for post-implementation evaluation.

## Governance Transparency Requirements
- Assembly thread URL linked in onchain proposal metadata.
- Public vote rationale encouraged for delegates.
- Public execution receipts and postmortems for major proposals.
