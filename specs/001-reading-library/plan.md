# Implementation Plan: Reading Library

**Branch**: `001-reading-library` (current Git branch: `master`) | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Plan the reading-library feature using Tailwind `@theme` for colors and the existing `drizzle-orm/better-sqlite3` persistence stack.

## Summary

Deliver the reading-library journeys in the existing Next.js App Router application: username/password accounts, private-by-default collections, owner-only book management, read-only access to visible collections, and an accessible monochrome light theme. Reuse the current SQLite database, Drizzle schema, Auth.js credentials flow, bcrypt password hashes, server actions, and Tailwind v4 `@theme inline` token setup. Add a unique username while preserving existing user data and backfill existing usernames from stored email addresses.

## Technical Context

**Language/Version**: TypeScript 5.x; Node.js server runtime (the project does not pin a Node release)

**Primary Dependencies**: Next.js 16.3.4, React 19.2.8, Tailwind CSS 4.x, Auth.js v5 credentials provider, Drizzle ORM 0.45.x, Drizzle Kit 0.31.x, `better-sqlite3` 13.x, and existing `bcryptjs` 3.x

**Storage**: Existing SQLite file at `DATABASE_URL` or `./data/library.db`, accessed through the existing Drizzle better-sqlite3 connection

**Testing**: No test files or test script currently exist. Add focused tests using Node's built-in test runner and the already-installed `tsx`; add the `typecheck` script during setup and run `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build`.

**Target Platform**: Next.js application running in a Node.js environment; the synchronous native SQLite driver is not an Edge-runtime dependency

**Project Type**: Single-project web application using the App Router, React server components, client form components, and server actions

**Performance Goals**: Preserve the spec's user-task outcomes: add and review a book in under 2 minutes and open a linked visible collection and book in under 30 seconds. No server latency or throughput target is specified.

**Constraints**: Preserve existing user credentials and database records; use a staged, reviewed SQLite migration; require authentication for collection browsing; enforce ownership in server actions; default collections to hidden; keep user-specific data out of shared caches; use semantic black/gray/white Tailwind theme tokens; meet the spec's contrast targets and constitution's responsive-design requirements.

**Scale/Scope**: One local SQLite database for a home-library application; no explicit account, book-count, or traffic limit is specified. Keep the existing single-app architecture and avoid adding runtime dependencies.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Test-Driven Quality**: PASS. Add focused failing tests for account migration, validation, visibility, and ownership before implementing those behaviors.
- **Automated Verification**: PASS. Run `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
- **Maintainable Architecture**: PASS. Extend the existing App Router, server actions, Drizzle schema, and auth helpers instead of adding a second application or a new persistence layer.
- **Readable, Typed, and Documented Code**: PASS. Keep explicit form/data types and update directly related setup documentation.
- **Simple, Focused Changes**: PASS. Build the routes and behaviors in the spec; retain existing data and avoid unrelated removal of shelves/catalog fields.
- **Simple User Experience**: PASS. Use the specified add form, visible/hidden checkbox, straightforward collection links, and clear validation feedback.
- **Responsive Design**: PASS. Validate the sign-in, library, book form, and collection views at narrow, medium, and wide widths.
- **Minimal Dependencies**: PASS. Reuse installed packages and Node's built-in test runner; no new application dependency is planned.

**Gate result**: PASS. No constitution exception is required.

## Project Structure

### Documentation (this feature)

```text
specs/001-reading-library/
├── plan.md
├── research.md
├── data-model.md
├── contracts/
│   └── ui.md
└── quickstart.md
```

### Source Code (repository root)

```text
app/
├── actions/                 # Existing auth/book actions plus collection visibility
├── api/auth/[...nextauth]/  # Existing Auth.js handler
├── books/[id]/              # Book details and owner edit controls
├── discover/                # Links to non-hidden collections
├── library/                 # Owner collection and add-book form
├── users/[username]/        # Read-only visible collection view
├── login/
├── register/
├── globals.css              # Existing Tailwind v4 theme tokens
├── layout.tsx
└── page.tsx                 # Replace the starter landing page
components/                  # Existing and feature UI components
db/
├── index.ts                 # Existing better-sqlite3 connection
├── schema.ts                # Existing Drizzle schema, extended in place
└── seed.ts                  # Existing catalog seed retained
drizzle/                     # Generated, reviewed SQLite migrations
lib/                         # Existing session/library helpers plus collection queries
tests/                       # Focused validation, migration, and access tests
```

**Structure Decision**: Keep one Next.js application. Implement page composition in App Router routes, mutations in the existing server-action pattern, session checks in server-side helpers, and persistence through `db/index.ts`. The current repository has the shared actions/components and database foundation, but only the starter root page is currently present; the feature routes will be added to `app/`.

## Complexity Tracking

No constitution violations or additional architectural projects are planned.

## Post-Design Constitution Check

- **TDD and verification**: PASS; the data migration and authorization behaviors have focused test scenarios in the validation guide.
- **Automated verification**: PASS; the implementation is gated on tests, type-checking, lint, and build.
- **Data preservation**: PASS; existing account hashes, names, email addresses, books, notes, shelves, and catalog records are retained.
- **Architecture and dependencies**: PASS; the plan uses existing dependencies, App Router conventions, and the current SQLite connection.
- **UX, accessibility, and responsiveness**: PASS; the monochrome tokens are checked against contrast requirements and the primary views are validated at narrow, medium, and wide widths.

**Post-design gate result**: PASS.
