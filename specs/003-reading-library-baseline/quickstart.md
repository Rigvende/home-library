# Quickstart: Validate the Home Library Baseline

Use this guide to run the same baseline checks after comparing plans or implementations. It covers the current local application; it does not require changes to product code.

## Prerequisites

- Node.js and npm installed.
- Project dependencies installed with `npm install`.
- A local environment file based on `.env.example`, with a locally generated `AUTH_SECRET` and local application/database URLs. Do not reuse a production secret.

## Automated Checks

Run from the repository root:

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

**Expected result**: Each command exits successfully. The test command runs the existing unit and integration tests against isolated test databases.

## Manual End-to-End Validation

For the empty-discovery check, use an isolated local/test database with no visible collections; do not clear or reset a shared database to create this condition.

1. Start the application with `npm run db:migrate` followed by `npm run dev`. Before creating a visible collection, open discovery while signed out.
   - **Expected**: A clear empty state appears without disclosing hidden collection details.
2. Register a reader with a unique name, username, email, and password.
   - **Expected**: The reader is signed in and their empty personal library is shown.
3. Add a book with a title and author; provide a reading status and at least one optional detail.
   - **Expected**: The saved book and supplied details appear in the owner's library and detail view.
4. Add another book with a different author and status. Search by title, search by author, and filter by each status.
   - **Expected**: Only matching books appear; status totals match the complete collection; clearing filters restores all records.
5. Edit a book and then remove it.
   - **Expected**: Each saved change is reflected in the owner's library; the removed record is no longer listed.
6. As the owner, make the collection visible. Open discovery in a signed-out browser and open that collection and one of its books.
   - **Expected**: The collection and available book details are readable without signing in. Account email and credentials are not displayed, and no edit controls are offered.
7. Hide the collection again, then refresh discovery and revisit the previously opened collection and book links while signed out.
   - **Expected**: The collection is no longer discoverable and its details are unavailable through the old links.
8. While signed out, attempt to open an owner's library-management page or submit an account-only change.
   - **Expected**: The visitor cannot change library data and is directed to sign in or denied access without data changes.
9. Repeat the main library, book-detail, and collection journeys at narrow, medium, and wide viewport widths.
   - **Expected**: Required text and controls remain readable and available without horizontal scrolling.

## Participant Outcome Protocol

Measure SC-001 and SC-006 with two separate cohorts of 20 participants each. Participants must be new to Home Library and must not have seen the application or received task coaching before their session. Use one attempt per participant, record a study date and browser/device environment, and assign anonymous participant IDs.

| Criterion | Starting state and timing | Count a participant as successful when | Passing result |
|---|---|---|---|
| SC-001 | Present the registration form; start timing when it is ready for input. | On the first attempt, the participant registers, adds a book, and finds that book in their library within 2 minutes, without assistance. | At least 18 of 20 participants succeed. |
| SC-006 | Sign out and prepare at least one visible test collection with a book; start timing when the discovery page is ready. | On the first attempt, the participant finds a visible collection and opens a book's available details within 30 seconds, without signing in or receiving assistance. | At least 19 of 20 participants succeed. |

For each participant, record the anonymous ID, criterion, pass/fail, elapsed time, and whether assistance or a first-attempt condition was violated. Report the numerator and denominator for each criterion; do not count coached or previously exposed participants as first-time successes.

## Acceptance Review

Record pass/fail for SC-001 through SC-007 in [the project specification](./spec.md), using the participant protocol above for SC-001 and SC-006. Treat privacy and ownership failures as blockers even if the primary happy path succeeds.
