# Tasks: Home Library Project Baseline

**Input**: Design documents from `specs/003-reading-library-baseline/`

**Prerequisites**: `plan.md`, `spec.md`, `data-model.md`, `contracts/ui.md`, `research.md`, and `quickstart.md`

**Scope**: These are verification tasks for the existing application plus a documentation task for the shared methodology baseline. Do not implement new behavior or change application source as part of this baseline. Data-model field citations identify canonical sources for verification; they are not implementation coverage, and no application-field implementation tasks are expected here. Record any mismatch as a finding and address it in a separately scoped change.

**Tests**: No new tests are requested. Run the existing automated suite and the independent user-story walkthroughs.

**Organization**: Tasks are grouped by user story and ordered by priority. User-story checks must be independently runnable with their own test account and data.

## Phase 1: Setup

**Purpose**: Prepare a safe local environment for the baseline walkthrough.

- [X] T001 Prepare a non-production local environment from `.env.example` and `specs/003-reading-library-baseline/quickstart.md`; keep secrets local, run `npm run db:migrate`, and confirm `npm run dev` serves the application.

## Phase 2: Foundational

**Purpose**: Establish that the existing automated checks run before comparing user journeys.

- [X] T002 Run `npm test` and verify test data is isolated and cleaned up as described in `tests/helpers/sqlite.ts`; record failures without changing application code.

**Checkpoint**: Local application and existing test baseline are ready; proceed with the story checks independently.

## Phase 3: User Story 1 - Keep a personal reading library (Priority: P1) - MVP

**Goal**: Verify that a reader can register, authenticate, and manage their own book records.

**Independent Test**: Using one fresh account, register, sign in, add a book, verify its details, edit it, remove it, and sign out. Confirm invalid/duplicate account inputs and invalid book values fail without unauthorized access or saved invalid data.

- [X] T003 [US1] Verify registration, sign-in, duplicate-account handling, invalid-credential denial, sign-out, and protected library access against `app/actions/auth.ts`, `components/auth-form.tsx`, and `tests/integration/auth.test.ts`. Use `data-model.md` as the canonical source for Reader Account.Identifier, Reader Account.Name, Reader Account.Username, Reader Account.Email, and Reader Account.Password credential.
- [X] T004 [US1] Verify book create/view/edit/delete and invalid-input feedback against `components/book-form.tsx`, `app/actions/books.ts`, `lib/book-validation.ts`, `lib/books.ts`, and `tests/integration/books.test.ts`. Use `data-model.md` as the canonical source for Book Record.Identifier, Book Record.Owner, Book Record.Title, Book Record.Author, Book Record.Cover URL, Book Record.Annotation, Book Record.Page count, Book Record.Publication year, Book Record.Reading status, Book Record.Rating, and Book Record.Owner comment.

**Checkpoint**: The complete owner journey passes independently, including account and book validation.

## Phase 4: User Story 2 - Find books in the personal library (Priority: P2)

**Goal**: Verify that search, status filters, totals, and no-match feedback agree with the reader's saved books.

**Independent Test**: Use a separate account with books having distinct titles, authors, and statuses; search by both title and author, select each status, clear filters, and produce a no-match result.

- [X] T005 [P] [US2] Verify search, status filtering, status totals, empty-library and no-match states using `app/library/page.tsx`, `components/library-filters.tsx`, `lib/library.ts`, and `specs/003-reading-library-baseline/data-model.md` (Derived Views.Library results and Derived Views.Reading totals). Confirm the results contain exactly the expected books and clearing filters restores the full collection.

**Checkpoint**: Search and filtering results are independently verified against a controlled collection.

## Phase 5: User Story 3 - Share and discover visible collections (Priority: P3)

**Goal**: Verify opt-in public reading while keeping hidden collections and owner-only actions protected.

**Independent Test**: Use a fresh owner account and a separate signed-out browser. Confirm the collection starts hidden, make it visible and read it anonymously, then hide it and retry previously opened links.

- [X] T006 [P] [US3] Verify the empty-discovery message with no visible collections, default-hidden and owner-controlled visibility, anonymous discovery, public book details, and hidden direct-link behavior using `app/actions/collections.ts`, `lib/collections.ts`, `app/discover/page.tsx`, `app/users/[username]/page.tsx`, `app/books/[id]/page.tsx`, and `tests/integration/collections.test.ts`. Use an isolated local/test database for the empty state, then a fresh owner account and signed-out browser for visibility checks. Use `data-model.md` as the canonical source for Reader Account.Collection visibility, Personal Collection hidden/visible states, and the Book Record fields shown in public details.
- [X] T007 [P] [US3] Verify that anonymous and non-owner mutation attempts leave books and collection visibility unchanged using `app/actions/books.ts`, `app/actions/collections.ts`, `tests/integration/actions.test.ts`, and `tests/integration/collections.test.ts`. Confirm the public view excludes Reader Account.Email and Reader Account.Password credential as defined in `data-model.md`.
- [X] T008 [P] [US3] Verify the registration, sign-in, library, book-detail, discovery, and public-collection views at 375x812, 768x1024, and 1440x900 using `app/register/page.tsx`, `app/login/page.tsx`, `app/library/page.tsx`, `app/books/[id]/page.tsx`, `app/discover/page.tsx`, and `app/users/[username]/page.tsx`. Confirm required content and actions remain readable and available without horizontal scrolling.

**Checkpoint**: Visibility, ownership, public-data boundaries, and responsive behavior pass independently of the other story checks.

## Phase 6: Polish and Cross-Cutting Verification

**Purpose**: Check the project-wide quality gates and preserve discrepancies for follow-up work.

- [ ] T009 Run `npm run lint`, `npm run typecheck`, and `npm run build`; compare the recorded story outcomes with SC-001 through SC-007 in `specs/003-reading-library-baseline/spec.md`, using the participant protocol in `specs/003-reading-library-baseline/quickstart.md` for SC-001 and SC-006. If a check fails, leave its task unchecked and record the failing scenario and observed result in this file under `## Validation Findings`; do not implement a fix within this baseline.
- [X] T010 [P] Create the methodology-neutral shared project baseline in root `baseline.md` for Spec Kit, OpenSpec, and BMAD. Consolidate the project idea, scope, user inputs, expected outputs, functional requirements, success criteria and participant protocol, assumptions, out-of-scope workflows, and verification-only boundary; link to `specs/003-reading-library-baseline/` as the detailed source of truth and require each methodology comparison to use the same scope and acceptance criteria.

## Dependencies and Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: T001 prepares local configuration and application access.
- **Foundational (Phase 2)**: T002 runs the existing automated test suite after setup.
- **User stories (Phases 3-5)**: Begin after T002; each story uses independent account data and is independently verifiable.
- **Polish (Phase 6)**: T009 runs after the user-story checks. T010 can run once the design artifacts exist; it is independent of application-check results and can run in parallel with verification work.

### User Story Dependencies

- **US1 (P1)**: Starts after the foundational check; T004 follows T003 because the account is created in T003.
- **US2 (P2)**: Starts after the foundational check and is independent of US1 when using a separate account and dataset.
- **US3 (P3)**: Starts after the foundational check and is independent of US1/US2 when using its own owner account and signed-out browser.

### Dependency Graph

```text
T001 -> T002 -> {
  T003 -> T004,
  T005 [US2],
  T006 [US3],
  T007 [US3],
  T008 [US3]
} -> T009
T010 (independent documentation task; design artifacts are its prerequisites)
```

### Parallel Opportunities

- **US1**: T003 and T004 are sequential; T004 uses the account established by T003.
- **US2**: T005 can run in parallel with US3 checks after T002 by using its own account and dataset.
- **US3**: T006, T007, and T008 can run in parallel with separate browser sessions and test accounts.
- **Cross-story**: T005 and the US3 tasks can run in parallel with US1 checks after T002 if each walkthrough uses independent accounts.
- **Polish**: T010 can run in parallel with T009; it creates a separate root-level documentation artifact.

## Parallel Examples

```text
# After T002, run the independent search and sharing checks with separate accounts:
Task: T005 Verify personal-library search and status filters.
Task: T006 Verify visible/hidden collection browsing.
Task: T007 Verify anonymous and non-owner mutation refusal.
Task: T008 Verify responsive behavior at the three specified viewport sizes.
```

```text
# US1 must remain sequential because the owner account is created first:
Task: T003 Verify account registration and sign-in.
Task: T004 Verify book management using that account.
```

```text
# Once the design artifacts exist, run the final quality checks and baseline document in parallel:
Task: T009 Run final automated quality checks and compare acceptance outcomes.
Task: T010 Create the shared root-level methodology baseline.
```

## Implementation Strategy

This is a verification plan, not an application implementation plan. The MVP comparison scope is User Story 1: validate account access and the complete owner book-management journey. Then verify search/filter behavior (US2) and opt-in sharing, authorization, and responsive behavior (US3). T010 adds a documentation artifact for cross-methodology comparison only. Do not expand scope to shelves, catalog features, or code fixes here.

## Validation Findings

- T009: Lint, typecheck, build, and the automated test suite passed. The SC-001 and SC-006 participant outcomes remain unverified because neither required 20-person cohort was conducted; keep T009 unchecked until both studies are run.
