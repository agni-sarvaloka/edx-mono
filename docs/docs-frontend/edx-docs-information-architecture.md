# EDX Docs Information Architecture

## Purpose
`edx docs` is the dedicated frontend for all technical documentation, APIs, SDKs, governance references, and integration guides.

## Primary Classification
- `Technical Docs`
  - Protocol architecture, smart contracts, tokenomics, governance, and operations.
- `Dev Docs`
  - API references, SDK references, authentication, webhooks, and integration specs.
- `Guides`
  - Role-based quickstarts, tutorials, migration guides, and playbooks.

## Audience Segments
- Builders and integrators.
- Market curators and governance participants.
- Reporters onboarding to scoring and attribution.
- Makers/traders requiring protocol and risk references.

## Top-Level Navigation
- `Technical Docs`
- `Dev Docs`
- `Guides`
- `Release Notes`

## Content Tree
### Technical Docs
- Protocol Architecture
- Smart Contracts
- Governance
- Tokenomics
- Operations

### Dev Docs
- APIs
- SDKs
- Authentication
- Webhooks and events
- Version compatibility

### Guides
- What is EDX
- Participant roles
- Quickstart by persona (Curator, Reporter, Maker, Trader, Developer)
- Integration tutorials
- Migration playbooks
- Governance participation guide

### Release Notes
- Changelog by product/API/SDK
- Deprecations and migration guides

## Frontend Functional Requirements
- Full-text search across all docs.
- Version selector for API/SDK docs.
- Copyable code snippets and endpoint examples.
- Role-based entry pages for quick onboarding.
- Diagram support for architecture and flows.

## Docs Source Of Truth
- Markdown-based docs in repository.
- OpenAPI spec generated into API reference pages.
- SDK docs generated from typed source and examples.

## Governance For Docs Content
- All major protocol docs changes via pull request review.
- Breaking API changes require migration note and deprecation window.
- Release notes must be updated for each production release.
