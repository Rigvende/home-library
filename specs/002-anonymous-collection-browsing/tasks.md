# Tasks: Anonymous Collection Browsing

**Input**: Design documents from `specs/002-anonymous-collection-browsing/`

**Prerequisites**: `plan.md`, `spec.md`; supporting details are in `research.md`, `data-model.md`, `contracts/ui.md`, and `quickstart.md`.

**Testing**: Focused failing regression tests are included because the project constitution requires test-first behavior changes.

**Organization**: Tasks are grouped by user story so public browsing can be delivered and verified before the signed-in behavior regression pass.

## Phase 1: Setup

**Purpose**: No project initialization is needed. The current dependencies, test runner, App Router, Auth.js setup, and isolated SQLite test fixture already exist.

No tasks.

---

## Phase 2: Foundational

**Purpose**: No shared schema, package, or infrastructure changes block these stories. Keep the existing SQLite schema and authentication foundation.

No tasks.

---

## Phase 3: User Story 1 - Browse public collections anonymously (Priority: P1) MVP

**Goal**: Allow visitors without a session to discover and read every non-hidden collection and its available book details, without exposing hidden or private data.

**Independent Test**: With no session, list collections, open a visible collection and book, verify the expected public fields, and confirm hidden collection and book links disclose no data. Existing signed-in visibility behavior remains unchanged.

### Tests for User Story 1

> Write these regression tests first and verify they fail before implementation.

- [X] T001 [P] [US1] Add temporary-SQLite integration tests for anonymous discovery, visible and hidden collection/book reads, and public-field exclusions in `tests/integration/collections.test.ts`.
- [X] T002 [P] [US1] Add authorization-policy tests for anonymous `/discover`, `/users/*`, and `/books/*` access while `/library`, `/shelves`, and `/api/library/*` remain protected in `tests/integration/auth.test.ts`.

### Implementation for User Story 1

- [X] T003 [P] [US1] Extend the optional-viewer collection queries in `lib/collections.ts`; enforce the canonical `data-model.md` fields `User account.id`, `User account.username`, `User account.name`, and `User account.isHidden`, and `Book record.id`, `Book record.title`, `Book record.author`, `Book record.coverUrl`, `Book record.annotation`, `Book record.pageCount`, `Book record.publishedYear`, `Book record.status`, `Book record.rating`, `Book record.comment`, `Book record.userId`, and `Book record.isCatalog`; return only the public fields and keep `User account.email` and `User account.passwordHash` private.
- [X] T004 [P] [US1] Update the authorization callback in `auth.config.ts` to allow anonymous read routes for discovery, collections, and books while retaining authentication for library, shelves, and library API routes.
- [X] T005 [P] [US1] Update `app/discover/page.tsx` to load public collections without requiring a session and show visitor navigation with sign-in and registration links.
- [X] T006 [P] [US1] Update `app/users/[username]/page.tsx` to accept an optional viewer, display non-hidden collections to visitors, preserve owner access to their hidden collection, and render navigation appropriate to the viewer.
- [X] T007 [P] [US1] Update `app/books/[id]/page.tsx` to accept an optional viewer, display only books permitted by the collection visibility rules, and render edit/delete controls only for the authenticated owner.

**Checkpoint**: A visitor can browse non-hidden collections and their books without signing in; hidden links remain unavailable and signed-in owner access is preserved.

---

## Phase 4: User Story 2 - Sign in to manage library data (Priority: P2)

**Goal**: Preserve owner management and ensure anonymous direct attempts to mutate books, collection visibility, shelves, or book-shelf associations are refused without writes.

**Independent Test**: As a visitor, attempt account-only routes and direct book, visibility, shelf, and book-shelf actions and verify sign-in is required and no data changes. Then sign in as an owner and verify existing management works; sign in as a non-owner and verify visible collections remain read-only.

### Tests for User Story 2

> Write or extend regression tests before changing any mutation guards.

- [X] T008 [US2] Add regression coverage for anonymous calls to book, visibility, shelf create/delete, and book-shelf association mutation actions and for signed-in owner/non-owner permissions in `tests/integration/actions.test.ts`.

### Implementation for User Story 2

- [X] T009 [US2] Ensure `requireUserId()` guards remain before database writes in `app/actions/books.ts`, `app/actions/collections.ts`, and `app/actions/shelves.ts`; preserve owner-scoped writes and the unique `BookShelf.bookId`/`BookShelf.shelfId` pair using canonical `data-model.md` fields `Shelf.id`, `Shelf.userId`, `Shelf.name`, `BookShelf.bookId`, and `BookShelf.shelfId`; make any guard corrections required by T008.

**Checkpoint**: Anonymous requests cannot change books, collection visibility, shelves, or book-shelf associations, while existing signed-in owner and non-owner behavior remains intact.

---

## Phase 5: Polish & Cross-Cutting Validation

**Purpose**: Verify the full feature against the contract, constitution, and local validation guide.

- [X] T010 Run the anonymous-access and signed-in-role walkthrough in `specs/002-anonymous-collection-browsing/quickstart.md`; verify visible and hidden direct links, account-only routes, and unchanged owner/non-owner behavior.
- [X] T011 Run `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build`; complete the responsive walkthrough at narrow, medium, and wide widths and record any required follow-up in `specs/002-anonymous-collection-browsing/quickstart.md`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No tasks; existing project setup is sufficient.
- **Foundational (Phase 2)**: No tasks; existing authentication, schema, and test infrastructure are sufficient.
- **User Story 1 (Phase 3)**: Starts immediately; T001 and T002 precede implementation, T003 and T004 can run in parallel, and T005-T007 follow both shared implementation tasks.
- **User Story 2 (Phase 4)**: Follows User Story 1 because it verifies that the now-public read routes do not weaken existing account and mutation protections. T008 precedes T009.
- **Polish (Phase 5)**: Follows both user stories.

### User Story Dependencies

- **US1 (P1)**: No dependency on another story; delivers the anonymous browsing MVP.
- **US2 (P2)**: Depends on US1's public route changes so the protected account and mutation behavior can be verified against the new anonymous experience.

### Dependency Graph

```text
T001 -> T003 ─┐
              ├─> T005 ─┐
T002 -> T004 ─┼─> T006 ─┼─> T008 -> T009 -> T010 -> T011
              └─> T007 ─┘
```

### Parallel Opportunities

- T001 and T002 edit different test files and can be authored in parallel.
- T003 and T004 edit separate files and can be implemented in parallel after the tests are in place.
- T005, T006, and T007 edit separate route files and can proceed in parallel after T003 and T004.
- User Story 2 and polish remain sequential because they verify the completed public-route changes.

## Parallel Example: User Story 1

```text
Task: T001 - Add anonymous collection and book query tests in tests/integration/collections.test.ts
Task: T002 - Add public/protected route policy tests in tests/integration/auth.test.ts
```

After both tests are in place:

```text
Task: T003 - Extend visibility-filtered optional-viewer reads in lib/collections.ts
Task: T004 - Adjust anonymous route authorization in auth.config.ts
```

After T003 and T004:

```text
Task: T005 - Update app/discover/page.tsx
Task: T006 - Update app/users/[username]/page.tsx
Task: T007 - Update app/books/[id]/page.tsx
```

## Execution Example: User Story 2

User Story 2 has no safe parallel implementation tasks: write and run T008 first, then make any guard corrections in T009 based on its result.

## Implementation Strategy

### MVP First (User Story 1)

1. Write T001 and T002 and verify the new expectations fail.
2. Implement T003 and T004, then update the three public pages in T005-T007.
3. Run the focused tests and independently verify anonymous discovery, visible details, hidden-link denial, and signed-in owner access.

### Incremental Delivery

1. Deliver US1 as the anonymous read-only browsing MVP.
2. Complete US2 regression tests and ensure mutation and ownership checks remain enforced.
3. Complete the responsive and full verification walkthrough in Phase 5.

## Notes

- Every task uses the required checkbox, sequential ID, optional parallel marker, story label where applicable, and a concrete repository path.
- Data-field constraints in the query implementation task cite their canonical definitions in `data-model.md`.
- No database migration or package changes are planned.
