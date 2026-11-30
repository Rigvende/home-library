# Implementation Plan: Anonymous Collection Browsing

**Branch**: `002-anonymous-collection-browsing` (current Git branch: `master`) | **Date**: 2026-11-30 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-anonymous-collection-browsing/spec.md`

## Summary

Allow visitors without an account session to discover and read every non-hidden collection and its available book details. Keep private collections inaccessible, retain signed-in ownership behavior, and ensure book, collection-visibility, shelf, and book-shelf-association mutations remain protected. Reuse the existing App Router pages, Auth.js session helpers, explicit Drizzle read queries, and SQLite database; no schema or dependency changes are needed.

## Technical Context

**Language/Version**: TypeScript 5.x; Node.js server runtime (the project does not pin a Node release)

**Primary Dependencies**: Next.js 16.3.4, React 19.2.8, Auth.js v5, Drizzle ORM 0.45.x, `better-sqlite3` 13.x, and existing Tailwind CSS 4.x

**Storage**: Existing SQLite database at `DATABASE_URL` or `./data/library.db`; collection visibility is stored on the existing user record and book ownership on existing book records

**Testing**: Node.js built-in test runner with `tsx`; focused integration tests use temporary SQLite databases. Project checks are `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build`.

**Target Platform**: Next.js 16 App Router running in the Node.js environment required by the existing SQLite driver

**Project Type**: Single-project web application with server-rendered App Router pages and server actions

**Performance Goals**: Meet SC-004: at least 95% of first-time visitors can find a public collection and inspect a book within 30 seconds. No request-latency or throughput target is specified.

**Constraints**: Public collection and book reads must filter out hidden collections; only explicit public fields may be returned; shelf details and membership remain private; all book, collection, and shelf mutation actions must retain authentication and ownership checks. Preserve the existing schema, signed-in behavior, and dependency set. Follow the constitution's test-first, responsive-design, and accessibility requirements.

**Scale/Scope**: Public read access to non-hidden collections in the existing single SQLite-backed home-library application, with shelf data remaining account-only. The specification defines no numeric account, book-count, or traffic limits; no infrastructure or data migration is planned.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Test-Driven Quality**: PASS. Add isolated tests for anonymous collection discovery, collection/book visibility, DTO privacy, anonymous book/visibility/shelf mutation denial, and unchanged signed-in owner permissions before implementation.
- **Automated Verification**: PASS. Run the existing test, type-check, lint, and production build commands.
- **Maintainable Architecture**: PASS. Extend the existing auth policy, public collection queries, and page composition; do not add a parallel data or authorization layer.
- **Readable, Typed, and Documented Code**: PASS. Keep viewer identity optional only at public read boundaries, retain explicit data shapes, and update the feature validation guide.
- **Simple, Focused Changes**: PASS. Limit changes to anonymous read routes and navigation; do not alter book ownership, schema, or unrelated features.
- **Simple User Experience**: PASS. Reuse existing discovery and marketing navigation, expose sign-in links to visitors, and preserve clear empty and unavailable states.
- **Responsive Design**: PASS. Validate discovery, collection, and book-detail pages at narrow, medium, and wide widths.
- **Minimal Dependencies**: PASS. Existing packages and built-in test tools are sufficient.
- **Platform and dependency constraints**: PASS. Preserve the pinned Next.js and React versions and the existing SQLite runtime.

**Gate result**: PASS. No constitution exception is required.

## Project Structure

### Documentation (this feature)

```text
specs/002-anonymous-collection-browsing/
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── ui.md
└── quickstart.md
```

### Source Code (repository root)

```text
auth.config.ts                         # Allow public reads while retaining protected routes
proxy.ts                               # Keep existing auth proxy matcher
app/
├── discover/page.tsx                  # Public collection discovery
├── users/[username]/page.tsx           # Public collection read page
├── books/[id]/page.tsx                 # Public book detail, owner controls only
├── actions/
│   ├── books.ts                        # Book writes and book-shelf associations remain guarded
│   ├── collections.ts                  # Collection visibility writes remain guarded
│   └── shelves.ts                      # Shelf writes remain guarded
components/
└── marketing-nav.tsx                  # Existing visitor navigation and sign-in links
lib/
├── collections.ts                     # Visibility-filtered optional-viewer queries
└── session.ts                         # Existing optional-session helper
tests/
└── integration/
    ├── collections.test.ts             # Anonymous and signed-in visibility regression tests
    ├── auth.test.ts                    # Public and protected route policy tests
    └── actions.test.ts                 # Anonymous mutation-denial regression tests
```

**Structure Decision**: Keep the existing single Next.js application and file layout. The main changes belong at the public-page authorization boundary and the existing collection read helpers. Continue to protect personal library and shelf pages and keep book, collection, shelf, and book-shelf-association server actions responsible for their own authentication checks.

## Complexity Tracking

No constitution violations or additional architectural projects are planned.

## Post-Design Constitution Check

- **TDD and verification**: PASS; the data-model and quickstart artifacts identify isolated regression checks for public reads, hidden collections, private fields, and protected book, visibility, shelf, and association writes.
- **Authorization and data integrity**: PASS; public visibility is checked in the data queries as well as the route policy, while existing server-action ownership checks remain.
- **Architecture and dependencies**: PASS; the design reuses current routes, session helpers, Drizzle queries, SQLite tables, and navigation; no schema migration or new dependency is required.
- **UX, accessibility, and responsiveness**: PASS; use the existing visitor navigation and verify the three public page types at the project's established viewport widths.

**Post-design gate result**: PASS.
