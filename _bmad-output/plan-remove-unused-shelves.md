---
title: 'Remove unused shelf capability'
type: refactor
ticket: ''
created: '2026-12-01'
status: built
baseline_revision: '0809ae6746bda12251f7b2f9a0139a9f7b3e5277'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - '{project-root}/baseline.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Shelf organization has no current user need, yet shelf tables and application logic remain coupled to registration and book editing. This adds unused behavior and maintenance surface.

**Approach:** Remove shelf behavior and its unused dependencies without changing account, book, collection-visibility, or public-browsing behavior. The user explicitly chose to discard existing shelf names and book memberships in the forward migration; preserve all account, book, and catalog data. The baseline already excludes shelves; re-check it at completion and edit only if it no longer describes the product.

## Boundaries & Constraints

**Always:** Preserve users, books, catalog records, ownership checks, authentication, and all non-shelf journeys. Use a forward database migration and validate it against an isolated database. Keep the shared baseline's product scope and comparison purpose intact.

**Never:** Add replacement organization features, delete user or book data, or alter unrelated historical methodology artifacts. Drop only the shelf names and book memberships covered by the user's explicit decision.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Register | Valid new account | Account is created and signed in; no default shelves are created | Existing validation and sign-in errors remain |
| Add or edit book | Valid book form | Book fields save normally; no shelf controls or membership writes remain | Existing validation and ownership errors remain |
| Existing database migration | Users, books, and shelf records exist | Users and books remain intact; both shelf tables and their records are dropped; foreign keys remain valid | Migration fails explicitly on invalid schema/data |
| Removed route | Request to `/shelves` | No shelf route or shelf-specific auth behavior remains | Normal not-found behavior |

</frozen-after-approval>

## Code Map

- `db/schema.ts` -- declares `shelves`, `book_shelves`, and `Shelf`; remove shelf entities while keeping users/books.
- `lib/library.ts` -- shelf query helpers occupy the tail of the module; preserve book and stats queries.
- `app/actions/auth.ts` -- registration inserts three default shelves after account creation.
- `app/actions/books.ts` -- parses shelf form IDs, synchronizes memberships on create/update, and revalidates `/shelves`.
- `app/actions/shelves.ts` -- shelf create/delete server actions; no `app/shelves` route currently exists.
- `components/book-form.tsx`, `app/library/new/page.tsx`, `app/books/[id]/page.tsx` -- render/load shelf selections on book forms.
- `components/app-nav.tsx`, `app/library/page.tsx`, `app/layout.tsx` -- shelf link or shelf-specific metadata copy.
- `auth.config.ts`, `proxy.ts`, `app/robots.ts` -- protect/match or disallow the nonexistent `/shelves` route.
- `drizzle/0000_curious_harry_osborn.sql`, `0001_unknown_jazinda.sql`, `drizzle/meta/` -- historical migrations create shelf tables; add a forward migration and generated snapshot/journal entry rather than rewriting history.
- `tests/helpers/sqlite.ts`, `tests/integration/actions.test.ts`, `tests/integration/migrations.test.ts`, `tests/integration/auth.test.ts`, `tests/unit/public-sitemap.test.ts` -- fixture schema, action/auth assertions, migration preservation coverage, and robots expectations.
- `baseline.md` -- already lists shelf creation/browsing as out of scope; preserve unless a final consistency check finds inaccurate wording.
- `specs/001-reading-library/data-model.md` and `specs/002-anonymous-collection-browsing/` -- older artifacts explicitly preserve or describe shelf behavior; leave these historical records unchanged.

## Tasks & Acceptance

**Execution:**
- [x] Remove shelf queries, actions, registration seeding, book-form fields, navigation, route matching, metadata, and robots references; retain all book and account behavior.
- [x] Generate a new Drizzle migration that removes both shelf tables and their records while keeping earlier migration history intact.
- [x] Update isolated SQLite fixtures and focused tests to cover shelf-free registration/forms/routes and migration outcomes while proving user/book records remain intact.
- [x] Check `baseline.md` for consistency; do not make a redundant edit because its current scope already excludes shelves.

**Acceptance Criteria:**
- Given a new account is registered, when setup completes, then no shelf records or shelf UI are created and sign-in behaves as before.
- Given a user creates or edits a book, when it is saved, then all supported book fields persist without shelf form data or writes.
- Given the migration runs on a database with users, books, and shelf records, when it completes, then users/books are unchanged, shelf tables and records are gone, and `foreign_key_check` reports no violations.
- Given an unauthenticated request targets a core protected route, when authorization runs, then existing protection remains; shelf-specific route handling is absent.
- Given automated checks run, when tests, typecheck, lint, and build complete, then all pass.

## Implementation Notes

## Plan Change Log

## Review Triage Log

## Design Notes

Treat existing migration files as immutable history. The new migration and migration test must agree on the disposition of both `shelves` and `book_shelves`; dropping the association table first avoids foreign-key dependency problems. Do not run migrations against the developer's configured database during validation.

## Verification

**Commands:**
- `npm run test` -- expected: migration, action, auth, robots, and all other tests pass on temporary databases.
- `npm run typecheck` -- expected: no removed shelf symbols remain in typed application code.
- `npm run lint` -- expected: no lint errors.
- `npm run build` -- expected: production build succeeds.

