# EDX Docs Content And Release Process

## Content Lifecycle
1. Author draft in feature branch.
2. Technical review by domain owner (contracts, API, governance, or product).
3. Editorial review for clarity and consistency.
4. Merge with changelog update.
5. Publish to docs frontend.

## Ownership Model
- Architecture docs: protocol engineering owners.
- Smart contract docs: blockchain/core contracts team.
- API docs: platform/backend team.
- SDK docs: developer platform team.
- Governance/tokenomics docs: governance and treasury owners.

## Documentation Standards
- Use stable terminology for participant roles.
- Include assumptions, prerequisites, and failure modes.
- Provide runnable examples for SDK/API pages.
- Note chain-specific behavior where applicable.

## Classification Rules
- Every page must be tagged as exactly one primary class:
  - `technical-docs`
  - `dev-docs`
  - `guides`
- Allowed secondary tags include:
  - `governance`, `tokenomics`, `smart-contracts`, `api`, `sdk`, `ops`, `tutorial`
- Navigation and search facets in `edx docs` must expose these three primary classes first.

## Versioning Policy
- `latest`: current stable release.
- `v1`: baseline public API/SDK contract line.
- Pre-release versions (`vNext`) for staging features.

Breaking change requirements:
- Publish migration guide before release.
- Announce deprecation timeline.
- Keep compatibility tables updated.

## API Reference Generation
- Source: `docs/api/openapi-v1.yaml`
- Pipeline:
  - Validate OpenAPI schema.
  - Generate endpoint reference pages.
  - Link examples from SDK snippets.

## SDK Documentation Process
- Generate API docs from TypeScript comments.
- Validate all code snippets in CI where possible.
- Provide side-by-side examples for common flows:
  - create market proposal
  - submit governance vote
  - publish reporter content
  - query treasury distributions

## Release Workflow
1. Tag release candidate.
2. Run docs build and link checker.
3. Confirm OpenAPI and SDK docs are in sync.
4. Publish docs site.
5. Publish release notes and migration steps.

## Quality Gates
- No broken links.
- No stale endpoint definitions vs OpenAPI.
- Required pages for every participant persona.
- Security-sensitive docs reviewed by risk/security owner.
- Every new page has a valid primary classification and ownership metadata.

## Incident Communication
- For critical incidents:
  - Add advisory banner on docs home.
  - Publish incident summary and temporary mitigations.
  - Update runbooks and postmortem references after resolution.
