# EDX Revenue And Distribution

## Objectives
- Convert market activity into transparent, deterministic ecosystem rewards.
- Reward measurable contribution quality, not only activity volume.
- Keep payout computation auditable across chains and epochs.

## Revenue Sources
- Trading fees from `edx markets`.
- Listing fees (optional governance-controlled).
- API premium tiers for advanced developer features (if enabled by governance).

## Treasury Buckets
For each epoch `e`, total net fees after chain costs are `NetFees_e`.

Governance configures bucket weights:
- `w_reporters`
- `w_curators`
- `w_makers`
- `w_developers`
- `w_protocolReserve`

Constraint:
- `w_reporters + w_curators + w_makers + w_developers + w_protocolReserve = 1.0`

Each bucket allocation:
- `Pool_reporters_e = NetFees_e * w_reporters`
- `Pool_curators_e = NetFees_e * w_curators`
- `Pool_makers_e = NetFees_e * w_makers`
- `Pool_developers_e = NetFees_e * w_developers`
- `Pool_protocolReserve_e = NetFees_e * w_protocolReserve`

## Reporter Attribution
Each reporter content item `c` linked to market `m` in epoch `e` has benchmark scores:
- `b1..bk` with benchmark weights `alpha1..alphak` where `sum(alpha)=1`.

Content quality score:
- `ContentScore_c = sum(alpha_i * norm(b_i))`

Reporter market contribution:
- `ReporterScore_{r,m,e} = sum(ContentScore_c * RecencyMultiplier_c * IntegrityMultiplier_c)`

Reporter epoch share:
- `ReporterShare_{r,e} = ReporterScore_{r,e} / sum_all_reporters(ReporterScore_{*,e})`

Reporter payout:
- `ReporterPayout_{r,e} = Pool_reporters_e * ReporterShare_{r,e}`

## Curator Attribution
Curator score by market in epoch:
- `CuratorScore_{u,m,e} = ListedQuality_m * LiquidityHealth_m * TraderParticipation_m`

Curator epoch share:
- `CuratorShare_{u,e} = CuratorScore_{u,e} / sum_all_curators(CuratorScore_{*,e})`

Curator payout:
- `CuratorPayout_{u,e} = Pool_curators_e * CuratorShare_{u,e}`

## Maker Incentives
Maker score per market:
- `MakerScore_{a,m,e} = TimeWeightedLiquidity_{a,m,e} * SpreadQuality_{a,m,e} * FillRate_{a,m,e}`

Maker epoch share:
- `MakerShare_{a,e} = MakerScore_{a,e} / sum_all_makers(MakerScore_{*,e})`

Maker payout:
- `MakerPayout_{a,e} = Pool_makers_e * MakerShare_{a,e}`

## Developer Rewards
Two-path model:
- Core protocol contributors (governance-approved grants).
- Ecosystem integrators weighted by usage metrics.

Example blended score:
- `DevScore_{d,e} = 0.6 * GovernanceGrantScore_{d,e} + 0.4 * UsageImpactScore_{d,e}`

Developer payout:
- `DeveloperPayout_{d,e} = Pool_developers_e * (DevScore_{d,e} / sum_all_devs(DevScore_{*,e}))`

## Fractional Ownership Model For Reporters
- Reporter contributions mint non-transferable reputation shares per epoch and optionally claimable tokenized fractions if enabled by governance.
- Minimum eligibility threshold:
  - Reporter must exceed `MinReporterScore_e`.
- Slashing/penalty path:
  - Proven manipulation can reduce or void epoch score via governance-approved dispute process.

## Epoch Finalization Procedure
1. Collect chain fee checkpoints.
2. Freeze scoring inputs at cutoff timestamp.
3. Compute attribution scores offchain.
4. Publish merkle root to `ReporterAttribution`.
5. Finalize epoch in `ReserveTreasury`.
6. Open claims window.

## Anti-Manipulation Controls
- Sybil-resistant reporter identity scoring inputs.
- Benchmark caps to prevent outlier domination.
- Cooldown periods before large score-impacting edits.
- Governance dispute window for contested attributions.

## Example Epoch Calculation
If `NetFees_e = 1,000,000` and weights are:
- reporters: `0.35`
- curators: `0.20`
- makers: `0.25`
- developers: `0.10`
- reserve: `0.10`

Then:
- reporters pool: `350,000`
- curators pool: `200,000`
- makers pool: `250,000`
- developers pool: `100,000`
- protocol reserve: `100,000`

## Parameters Managed By Governance
- Bucket weights and per-chain fee factors.
- Benchmark weight sets by market class.
- Integrity and recency multipliers.
- Minimum eligibility thresholds and slashing rules.
- Claims window duration and unclaimed fund policy.
