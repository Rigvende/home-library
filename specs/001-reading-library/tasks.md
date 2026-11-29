# Tasks: Reading Library

**Input**: Design documents in `specs/001-reading-library/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/ui.md](./contracts/ui.md), [quickstart.md](./quickstart.md)

**Tests**: Included because the project constitution requires behavior changes to begin with focused failing tests. Reuse Node's test runner and the installed `tsx` package.

**Organization**: Tasks are grouped by the three prioritized user stories in the feature specification.

## Phase 1: Setup

**Purpose**: Add the minimal scripts and isolated test support needed for implementation.

- [X] T001 [P] Add `test`, `typecheck`, `db:generate`, and `db:migrate` scripts to `package.json`, using the existing `tsx`, TypeScript, and Drizzle Kit dependencies.
- [X] T002 [P] Create an isolated SQLite test fixture with temporary database setup and cleanup in `tests/helpers/sqlite.ts`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Safely evolve the existing schema and preserve existing accounts and library records before any user-story work.

- [X] T003 Add migration regression tests using the current database schema in `tests/integration/migrations.test.ts`; verify account/book/shelf/catalog preservation, email-to-username backfill, hidden defaults, and normalized-username collision failure.
- [X] T004 Extend `db/schema.ts` and generate a reviewed SQLite migration under `drizzle/` for `User.id`, `User.username`, `User.email`, `User.passwordHash`, `User.name`, `User.isHidden`, and `Book.id`, `Book.userId`, `Book.title`, `Book.author`, `Book.annotation`, `Book.pageCount`, `Book.publishedYear`, `Book.comment`, `Book.coverUrl`, `Book.status`, `Book.rating`, and `Book.isCatalog` as defined in [data-model.md](./data-model.md); backfill usernames, default collections to hidden, preserve existing values and shelf relationships, and retain `notes` as persisted comment data.

**Checkpoint**: The schema and migration are tested against a copy of the old database; user-story work can begin without discarding existing records.

---

## Phase 3: User Story 1 - Manage a personal reading collection (Priority: P1) 🎯 MVP

**Goal**: Register and sign in by username, add books with required and optional details, and view, update, and remove books in the signed-in owner's collection.

**Independent Test**: Register and sign in, add a book with only title and author, verify it appears in the owner's collection, update and remove it, and verify invalid required or numeric values are rejected.

### Tests for User Story 1

> Write these tests first and verify they fail before implementation.

- [X] T005 [P] [US1] Add tests for username registration, duplicate normalized usernames, and username-based credential lookup in `tests/integration/auth.test.ts`.
- [X] T006 [P] [US1] Add tests for book creation/update validation, optional details, duplicate title-author pairs, and owner-scoped CRUD in `tests/integration/books.test.ts`.

### Implementation for User Story 1

- [X] T007 [P] [US1] Implement trimmed, lowercase username handling and update credential lookup/registration in `lib/username.ts`, `app/actions/auth.ts`, and `auth.ts`; preserve `User.email`, `User.name`, and `User.passwordHash` as defined in [data-model.md](./data-model.md), and keep existing password hashing behavior.
- [X] T008 [P] [US1] Build the landing, login, and registration screens in `app/page.tsx`, `app/login/page.tsx`, `app/register/page.tsx`, and `components/auth-form.tsx`; collect username/password and retain the existing name/email fields.
- [X] T009 [US1] Implement reusable input parsing and validation in `lib/book-validation.ts` for `Book.title`, `Book.author`, `Book.annotation`, `Book.pageCount`, `Book.publishedYear`, and `Book.comment` as defined in [data-model.md](./data-model.md); permit duplicate title-author pairs.
- [X] T010 [US1] Extend create/update/delete actions in `app/actions/books.ts` to persist `Book.annotation`, `Book.pageCount`, `Book.publishedYear`, and `Book.comment` (backed by the existing `notes` column), enforce `Book.userId` ownership, preserve `Book.coverUrl`, `Book.rating`, and `Book.isCatalog`, and set new reading-history entries to the `read` value of `Book.status` as defined in [data-model.md](./data-model.md).
- [X] T011 [US1] Extend `components/book-form.tsx` with the required title/author and optional annotation/page-count/year/comment fields while retaining existing cover, status, rating, and shelf controls.
- [X] T012 [US1] Add the signed-in owner's collection, add-book, and book-detail pages in `app/library/page.tsx`, `app/library/new/page.tsx`, and `app/books/[id]/page.tsx`, including empty-state and validation feedback.

**Checkpoint**: A user can independently create an account, sign in, and manage and review books in their own collection.

---

## Phase 4: User Story 2 - View another user's non-hidden collection (Priority: P2)

**Goal**: Let signed-in users discover and read non-hidden collections while allowing only the owner to change visibility or books.

**Independent Test**: With two accounts, verify the second cannot see a hidden collection, can open and read it after the owner clears the hide checkbox, cannot edit its books, and loses access when the owner checks the box again.

### Tests for User Story 2

> Write these tests first and verify they fail before implementation.

- [X] T013 [US2] Add tests for hidden-by-default visibility, discovery filtering, direct-link denial, non-owner read-only access, and absence of `User.passwordHash` from public collection responses in `tests/integration/collections.test.ts`, as defined in [data-model.md](./data-model.md).

### Implementation for User Story 2

- [X] T014 [P] [US2] Implement server-side collection queries in `lib/collections.ts`; filter on `User.isHidden`, resolve owners by `User.username`, return only owned non-catalog `Book.userId` records, and exclude `User.passwordHash` from public collection projections as defined in [data-model.md](./data-model.md).
- [X] T015 [P] [US2] Add the owner-only visibility server action and checkbox component in `app/actions/collections.ts` and `components/collection-visibility-form.tsx`, and integrate it into `app/library/page.tsx`; update `User.isHidden` only for the authenticated owner, as defined in [data-model.md](./data-model.md).
- [X] T016 [P] [US2] Add the signed-in discovery list and username collection page in `app/discover/page.tsx` and `app/users/[username]/page.tsx`, render only the safe collection data returned by `lib/collections.ts`, and connect the existing navigation in `components/app-nav.tsx` to visible collection links.
- [X] T017 [P] [US2] Protect discovery and user routes in `auth.config.ts` and `proxy.ts`, and update `app/books/[id]/page.tsx` so non-owners can read book details only when the owner's `User.isHidden` is false and never receive edit/delete controls.

**Checkpoint**: A second signed-in user can read a visible collection, cannot mutate it, and cannot access it after it is hidden.

---

## Phase 5: User Story 3 - Use a clear light interface (Priority: P3)

**Goal**: Apply the consistent black/gray/white light theme and satisfy the stated contrast and responsive usability criteria.

**Independent Test**: Review the sign-in, registration, collection, book form, discovery, and book-detail screens; verify the monochrome palette, contrast thresholds, and usable layouts at narrow, medium, and wide widths.

### Tests for User Story 3

> Write these tests first and verify they fail before implementation.

- [X] T018 [P] [US3] Add tests that read the semantic color values in `app/globals.css` and verify the monochrome palette and required text contrast in `tests/unit/theme-colors.test.ts`.

### Implementation for User Story 3

- [X] T019 [P] [US3] Replace the existing warm/teal color values with semantic white, black, and gray tokens in the `@theme inline` block in `app/globals.css`, retaining the existing font tokens.
- [X] T020 [P] [US3] Remove conflicting dark-mode and explicit colored styles from `app/page.tsx`, `components/auth-form.tsx`, and `components/book-form.tsx`; use the semantic tokens and neutral validation feedback instead.
- [X] T021 [US3] Validate contrast and keyboard-visible form feedback, and check narrow/medium/wide layouts; record results and any required corrections in `specs/001-reading-library/quickstart.md`.

**Checkpoint**: All primary screens use the monochrome light palette, meet contrast requirements, and retain usable actions across viewport sizes.

---

## Phase 6: Polish and Cross-Cutting Verification

**Purpose**: Verify the full feature, migration safety, and documented acceptance flow.

- [X] T022 Run `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build`, then complete the migration and end-to-end walkthrough in `specs/001-reading-library/quickstart.md`; document the type-check command there and fix failures in the relevant source and test files.

---

## Dependencies and Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No prerequisites; T001 and T002 can run in parallel.
- **Foundational (Phase 2)**: Depends on Setup. T003 verifies the old-schema migration before T004 changes it. This phase blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on the completed migration. It is the MVP.
- **User Story 2 (Phase 4)**: Depends on User Story 1's owner collection and book-detail routes.
- **User Story 3 (Phase 5)**: Depends on the screens from User Stories 1 and 2 so the theme is verified consistently.
- **Polish (Phase 6)**: Depends on all selected stories.

### User Story Dependencies

- **US1 (P1)**: Starts after Phase 2; no dependency on another story.
- **US2 (P2)**: Starts after US1 because it extends the owner collection and book-detail views with visitor access.
- **US3 (P3)**: Starts after US1 and US2 so every primary screen can be checked against one theme.

### Within Each User Story

- Write and fail focused tests before implementing the behavior.
- For US1, T005/T006 run in parallel; T007/T009 can then run in parallel, followed by their dependent forms/actions and pages.
- For US2, after T013, implement T014 first; T015, T016, and T017 can then run in parallel in distinct files.
- For US3, after T018, T019/T020 can run in parallel; perform the viewport and contrast walkthrough after both.
- Complete each checkpoint before moving to the next story.

### Parallel Opportunities

- **Setup**: T001 and T002.
- **US1 tests**: T005 and T006; **US1 implementation**: T007 with T009 after their respective tests, then T008 with T010 where files do not overlap.
- **US2 implementation**: T014 after T013; T015, T016, and T017 can run in parallel once the query helper is ready.
- **US3 implementation**: T019 and T020 after T018.
- Do not parallelize schema migration work with user-story implementation or theme work with unfinished primary screens.

## Parallel Examples

### User Story 1

```text
After T004, write T005 in tests/integration/auth.test.ts and T006 in tests/integration/books.test.ts concurrently.
After both tests fail as expected, implement T007 in auth files and T009 in lib/book-validation.ts concurrently.
```

### User Story 2

```text
After T013 fails as expected, implement T014 in lib/collections.ts.
Once the query helper is ready, implement T015 visibility controls, T016 browse routes, and T017 route guards/book-detail access concurrently.
```

### User Story 3

```text
After T018 fails as expected, update app/globals.css in T019 and neutralize component/page colors in T020 concurrently.
```

## Implementation Strategy

### MVP First

1. Complete Setup and Foundational phases, including the migration-preservation test.
2. Complete User Story 1 only: username login, personal library, and book form/details/CRUD.
3. Validate account creation, book validation, persistence, and owner-only changes before expanding visibility.

### Incremental Delivery

1. Deliver the US1 MVP and verify its independent test.
2. Add US2 visible-collection discovery and read-only access without weakening owner authorization.
3. Add US3 monochrome theme and accessibility/viewport verification.
4. Run all checks and migration acceptance scenarios in the final phase.
