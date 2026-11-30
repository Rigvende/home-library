# Implementation Plan: Home Library Project Baseline

**Branch**: `003-reading-library-baseline` (feature identifier; active Git branch remains `master`) | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

**Input**: Product baseline from `specs/003-reading-library-baseline/spec.md`

**Note**: This plan records the existing product and its validation design for methodology comparison. It does not authorize implementation changes.

## Summary

Describe the existing Home Library product as a consistent, testable baseline: account holders manage personal book records and reading progress, search and filter their own collections, and choose whether visitors can discover and read those collections. The plan preserves the existing application architecture and translates the baseline into user-facing contracts, data entities, and repeatable validation flows. A root-level `baseline.md` is planned as the shared, methodology-neutral comparison input for Spec Kit, OpenSpec, and BMAD. No application code or dependencies are planned.

## Technical Context

**Language/Version**: TypeScript 5.x as declared by the project; runtime version is not pinned in the manifest.

**Primary Dependencies**: Existing Next.js 16.3.4, React 19.2.8, NextAuth 5 beta, Drizzle ORM, better-sqlite3, and Tailwind CSS 4. No dependency changes.

**Storage**: SQLite. The application stores account, book, and shelf records in the local library database; this baseline covers account-owned book records and collection visibility only.

**Testing**: `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build`. The existing test command runs the unit and integration test files. The quickstart also defines manual end-to-end user journeys.

**Target Platform**: Browser-based web application, run locally or deployed to a compatible server environment.

**Project Type**: Web application.

**Performance Goals**: Use the user-facing completion thresholds in SC-001 and SC-006. No additional throughput, concurrency, or latency target is part of this product baseline.

**Constraints**: This is a descriptive, documentation-only plan. Preserve the existing framework and dependency versions; add no code, migrations, dependencies, APIs, or product scope. Visible collections are read-only to visitors and non-owners; hidden collections must not disclose book details.

**Scale/Scope**: One personal collection per reader, with book-level details and opt-in public discovery. No capacity or concurrent-user target is specified.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle or constraint | Gate result | Application to this plan |
|---|---|---|
| I. Test-Driven Quality | Pass | No application behavior is being changed. Any future behavior change must start with a focused failing test. |
| II. Automated Verification | Pass | Existing test, lint, type-check, and build commands are documented for future implementation; documentation work does not require application builds. |
| III. Maintainable Architecture | Pass | The plan retains the current single web application and existing data boundaries. |
| IV. Readable, Typed, and Documented Code | Pass | No production code is added; the product scope, contracts, data, and validation are documented explicitly. |
| V. Simple, Focused Changes | Pass | The work is limited to a methodology-comparison baseline and its design artifacts. |
| VI. Clean Code | Pass | No code changes are proposed. |
| VII. Simple User Experience | Pass | Primary journeys, empty states, invalid-input feedback, and access-denied outcomes are included. |
| VIII. Responsive Design | Pass | SC-007 requires required content and actions to remain usable at narrow, medium, and wide viewport sizes. |
| IX. Minimal Dependencies | Pass | No dependency is added or upgraded. |
| Platform and dependency constraints | Pass | The documented plan retains the framework and styling versions already required by the constitution. |

**Gate decision**: Pass. There are no implementation changes, unresolved technical choices, or constitution violations in scope.

## Project Structure

### Documentation (this feature)

```text
baseline.md                         # Shared methodology-neutral comparison baseline
specs/003-reading-library-baseline/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ui.md
├── checklists/
│   └── requirements.md
└── tasks.md                 # Created by /speckit-tasks, not by this plan
```

### Source Code (repository root)

```text
app/                         # Public pages, account pages, authenticated library, and form actions
components/                  # Shared navigation, book, filter, and form views
db/                          # Database connection, schema, and seed data
drizzle/                     # Database migrations
lib/                         # Library queries, ownership rules, validation, and collection visibility
tests/
├── helpers/                 # Isolated test database setup
├── integration/             # Account, book, collection, and migration behavior
└── unit/                    # Focused presentation and helper behavior
```

**Structure Decision**: Keep the existing single Next.js web application. The feature adds specification artifacts only; it does not change the source tree or introduce a separate client, service, or public API.

## Phase 0: Research

No unresolved technical unknowns remain for this descriptive baseline. The existing project stack is fixed by the repository and constitution, not being chosen or evaluated here. Research records the existing context and the user-facing contract boundaries; it does not recommend framework changes.

## Phase 1: Design

- `data-model.md` captures the reader, owned book, and visibility concepts and their validation/ownership rules.
- `contracts/ui.md` describes the existing browser-facing journeys, including errors and hidden-collection behavior.
- `quickstart.md` provides reproducible automated checks and a manual end-to-end walkthrough.
- No external API contract is required; the product's comparison surface is its user-facing web experience.

## Post-Design Constitution Check

**Gate decision**: Pass. The design artifacts introduce no application code, dependency, API, or schema changes. The validation guide keeps testing repeatable and explicitly includes access-control, data-integrity, and responsive-view checks.

## Complexity Tracking

No constitution violations or added architectural complexity.
