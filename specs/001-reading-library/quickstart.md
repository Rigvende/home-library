# Quickstart and Validation: Reading Library

**Date**: 2026-11-29  
**Plan**: [plan.md](./plan.md)  
**Data model**: [data-model.md](./data-model.md)  
**UI contract**: [contracts/ui.md](./contracts/ui.md)

This guide describes the end-to-end checks for the reading-library implementation.

## Prerequisites

- A Node.js release supported by the locked Next.js dependencies.
- Dependencies installed with `npm install`.
- A local `.env.local` based on `.env.example`, with a private `AUTH_SECRET`.
- `DATABASE_URL` pointing to a writable SQLite file; the current default is `./data/library.db`.
- Before the first migration of an existing database, make a restorable copy of that file.

## Start the Application

```powershell
Copy-Item .env.example .env.local
# Set AUTH_SECRET in .env.local to a long, random value.
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`, register a user, and sign in with the username and password.

## Automated Checks

Run the focused tests and project checks:

```powershell
npm run test
npm run typecheck
npm run lint
npm run build
```

The focused test suite should cover:

1. Username normalization and duplicate detection.
2. Required title/author and optional page/year validation boundaries.
3. The migration from the current schema, including preservation of user IDs, emails, password hashes, books, notes, shelves, and catalog records.
4. Existing emails backfilled as usernames and existing collections initialized hidden.
5. Owner-only create/update/delete and non-owner read access only for visible collections.
6. Visibility changes and direct-link denial after a collection is hidden.

Tests that touch SQLite use a temporary database file and clean it up after each run; they must not operate on a developer's real `data/library.db`.

### Current Workspace Verification

- `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build` pass on Node.js 24.15.0.
- The production build reports a non-blocking Turbopack filesystem-tracing warning for `db/index.ts`.
- `npm run db:migrate` applied successfully to the configured local SQLite database; `/register` loaded successfully afterward.
- An isolated-database browser walkthrough verified registration and username login for two users, book creation with optional details, collection visibility/discovery, read-only access, denial after hiding, and persistence across a server restart.
- Contrast tests pass. Keyboard tab navigation showed a 2px visible outline on the login username field. The library, add-book, discovery, registration, and login pages had no horizontal overflow at 390px, 768px, and 1280px viewport widths.
- The browser walkthrough used a temporary SQLite database, which was removed after testing.

## Manual Acceptance Walkthrough

1. Register two accounts and verify both can sign in by username.
2. In the first account, add a book with only title and author; verify it saves. Add another with annotation, page count, publication year, and comment and verify the details are shown.
3. Confirm the new collection starts hidden. Verify the second account cannot see it in discovery or open it by a direct link.
4. Clear the first account's "Hide my collection" checkbox. Verify the second account can follow the collection link and read its books, but cannot add, update, or delete them.
5. Check the visibility box again. Verify the collection disappears from discovery and its previously visited link no longer reveals details.
6. Submit missing title/author, invalid page counts, and invalid years. Verify saving is blocked with clear feedback.
7. Verify the neutral light palette and minimum text contrast on sign-in, registration, collection, book form, discovery, and book-detail screens. `npm run test` includes automated grayscale-token and contrast checks.
8. Repeat the main flows at narrow, medium, and wide viewport widths; confirm no required action is hidden or unreachable.

## Expected Outcome

- User and book records persist across a server restart.
- Existing account hashes and stored user data remain unchanged by migration.
- Hidden collections are private to their owners; visible collections are read-only to other signed-in users.
- Book fields and validation match the feature specification.
- The interface consistently uses the black/gray/white light theme and remains usable at the tested viewport sizes.
