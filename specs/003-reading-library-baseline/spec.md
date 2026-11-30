# Feature Specification: Home Library Project Baseline

**Feature Branch**: `documentation baseline (no new branch)`

**Created**: 2026-11-30

**Status**: Draft - baseline for methodology comparison

**Input**: "Define a technology-agnostic baseline for the existing Home Library product: account-based personal book tracking, book details and reading status, collection visibility, and anonymous discovery."

## Project Idea

Home Library is a small reading-tracker for people who want to keep a personal record of books and optionally share that record with other readers. A reader can create an account, manage book details and reading progress, find books in their own collection, and choose whether other people can browse it. Visitors can discover and read collections that their owners have made visible without signing in.

This specification describes the current product baseline, not a request to add a new feature. Use the same user needs and acceptance criteria when comparing work produced with different product-development methodologies. The comparison is about whether each approach leads to a complete, usable result—not whether its documents use the same structure.

## Scope

### In scope

- Account registration, sign-in, and sign-out.
- A personal collection where its owner can add, view, edit, and remove book records.
- Book title and author, plus optional cover URL, annotation, page count, publication year, and owner comment.
- Reading status (unread, reading, or read) and an optional 1–5 rating.
- Searching an owner's collection by title or author, filtering by reading status, and seeing collection totals by status.
- A collection that starts hidden and can be made visible or hidden again by its owner.
- Anonymous discovery of visible collections and read-only access to their available book details.
- Private account and collection data, and clear empty, validation, and access-denied states.
- A responsive interface that keeps required information and actions available at narrow, medium, and wide viewport sizes.

### Out of scope

- Shelf creation, shelf browsing, and a complete shelf-management journey.
- A public book catalog or a book-recommendation workflow.
- Social features such as following, discussion, or comments from other readers.
- Password recovery, account deletion, and third-party sign-in.
- Import/export, reading goals, notifications, and multi-user household libraries.
- New technical architecture, implementation, or deployment work as part of this baseline.

## Inputs

| User input | When used | Rules |
|---|---|---|
| Name, username, email, and password | Account registration | All are required; username and email identify one account each; password is at least 6 characters. |
| Username and password | Sign-in | Both are required; invalid credentials do not grant access. |
| Title and author | Add or edit a book | Both are required. |
| Cover URL, annotation, page count, publication year, owner comment | Add or edit a book | Optional; page count must be a positive whole number and publication year a whole number from 1 through the current year. |
| Reading status and rating | Add or edit a book | Status is unread, reading, or read; rating is optional and, when provided, is a whole number from 1 through 5. |
| Search text and reading-status filter | Find books in the owner's collection | Search matches title or author; the selected status narrows the results. |
| Hidden or visible choice | Manage collection privacy | Only the owner can change this setting; new collections are hidden. |
| Collection link or discovery selection | Browse another reader's collection | Only visible collections and their available book information can be opened. |

## Expected Outputs

| User action | Expected result |
|---|---|
| Register or sign in successfully | An authenticated reader can open their own library; invalid or duplicate account details produce a clear error. |
| Add, edit, or remove a book | The owner's collection and book details reflect the saved change; invalid values are identified and are not saved. |
| Open the personal library | The owner sees their books, total/read/reading/unread counts, search and status filters, and a useful empty state when appropriate. |
| Search or filter the personal library | Only books matching the title/author search and selected status are shown; clearing filters restores the full collection. |
| Make a collection visible | The collection appears in discovery and can be read by anonymous visitors, without exposing account credentials or enabling changes. |
| Hide a collection | It is absent from discovery and its books are unavailable to anonymous visitors, including through a previously copied link. |
| Attempt a change without ownership or sign-in | The change is refused, no data is altered, and private information remains undisclosed. |

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Keep a personal reading library (Priority: P1)

A reader registers or signs in, records books they own or have read, tracks their reading status, and revisits or updates those records later.

**Why this priority**: Personal book tracking is the core value of Home Library.

**Independent Test**: Register a new reader, add a book with required and optional details, verify its saved information and status, edit it, and remove it.

**Acceptance Scenarios**:

1. **Given** a visitor with no account, **When** they register with valid name, username, email, and password, **Then** they can open a personal library.
2. **Given** an authenticated reader, **When** they save a book with a title and author, **Then** it appears in their library with the supplied optional details and reading status.
3. **Given** a book in the reader's library, **When** its owner edits or removes it, **Then** the owner's library reflects the change.
4. **Given** missing required book fields or invalid page count, publication year, status, or rating, **When** the reader submits the form, **Then** the system identifies the error and does not save invalid data.

### User Story 2 - Find books in the personal library (Priority: P2)

A reader searches their own collection by title or author, filters it by reading status, and uses the status totals to understand their reading progress.

**Why this priority**: Finding and reviewing saved books makes the personal collection useful as it grows.

**Independent Test**: Add books with different titles, authors, and statuses; search by title and author, apply each status filter, and compare the results and totals with the saved books.

**Acceptance Scenarios**:

1. **Given** a library with multiple books, **When** the owner searches for a title or author, **Then** only matching books are shown.
2. **Given** a library with books in different reading states, **When** the owner selects a status, **Then** only books with that status are shown and the status totals remain accurate.
3. **Given** a search or status filter with no matching books, **When** the results are displayed, **Then** the owner sees an empty result message and can change or clear the filters.

### User Story 3 - Share and discover visible collections (Priority: P3)

A reader chooses to make their collection visible. Anyone, including a visitor who is not signed in, can find and read that collection; only its owner can change it.

**Why this priority**: Opt-in sharing enables discovery while preserving the owner's control over private books.

**Independent Test**: Verify a new collection is hidden, make it visible, open it as an anonymous visitor, and verify that hiding it again blocks both discovery and a previously copied collection or book link.

**Acceptance Scenarios**:

1. **Given** a new reader account, **When** a visitor browses discovery, **Then** the new reader's hidden collection and its books are not shown.
2. **Given** there are no visible collections, **When** an anonymous visitor opens discovery, **Then** a clear empty-discovery message appears and hidden collection details remain undisclosed.
3. **Given** a collection its owner has made visible, **When** an anonymous visitor opens discovery and selects that collection, **Then** its available book details are readable without signing in.
4. **Given** a visible collection, **When** its owner hides it, **Then** it disappears from discovery and direct links no longer reveal collection or book details to visitors or non-owners.
5. **Given** a visitor or another reader viewing a visible collection, **When** they attempt to change its books or privacy, **Then** no change is made.
6. **Given** a reader uses the library at a narrow, medium, or wide viewport, **When** they complete a primary library journey, **Then** required content and actions remain readable and available without horizontal scrolling.

### Edge Cases

- The owner has no books, a search/filter returns no matches, or there are no visible collections in discovery; show a clear empty state for the relevant view.
- Optional book details are blank; allow the book to be saved and omit unavailable details when displayed.
- Two books have the same title and author; each remains independently viewable and manageable by its owner.
- A username or email is already in use, or sign-in credentials are incorrect; explain the failure without granting access.
- A visible collection is hidden after someone has copied its link; the hidden collection and its book details are no longer disclosed.
- A visitor or non-owner attempts a direct change rather than using a visible control; refuse it and preserve the original data.
- A book link refers to a missing book or a book in a hidden collection; do not reveal its details.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST allow a visitor to register with a name, unique username, unique email, and password of at least 6 characters.
- **FR-002**: The system MUST allow an account holder to sign in and sign out, and MUST refuse invalid credentials without granting access.
- **FR-003**: The system MUST provide each account holder with a personal collection and MUST restrict adding, editing, and removing books to that collection's owner.
- **FR-004**: A book record MUST require a title and author and MAY include a cover URL, annotation, page count, publication year, owner comment, reading status, and rating.
- **FR-005**: The system MUST accept only positive whole-number page counts, publication years from 1 through the current year, one of the three defined reading statuses, and optional whole-number ratings from 1 through 5.
- **FR-006**: The system MUST allow an owner to view, add, edit, and remove their book records and MUST show saved details accurately.
- **FR-007**: The system MUST allow an owner to search their collection by book title or author and filter it by reading status.
- **FR-008**: The system MUST show the owner's total number of books and counts for unread, reading, and read books.
- **FR-009**: A collection MUST be hidden by default. Its owner MUST be able to make it visible or hidden and receive confirmation of the saved state.
- **FR-010**: The system MUST allow anonymous visitors to discover and read visible collections and their available book details.
- **FR-011**: The system MUST NOT disclose a hidden collection or its book details to anonymous visitors or non-owner account holders, including through direct links.
- **FR-012**: Anonymous visitors and non-owners MUST NOT be able to create, edit, remove, or change the privacy of another person's records.
- **FR-013**: The system MUST NOT include passwords, password hashes, or private account contact details in public collection or book information.
- **FR-014**: The system MUST show clear empty states for an empty library, empty discovery results, and searches or filters with no matches.
- **FR-015**: Invalid form submissions and refused actions MUST provide understandable feedback and MUST NOT silently change data.
- **FR-016**: Every user-facing view MUST adapt to narrow, medium, and wide viewports without hiding required content or actions or requiring horizontal scrolling.

### Key Entities *(include if feature involves data)*

- **Reader account**: A person identified by a unique username and email who can sign in and owns a personal collection.
- **Book record**: A reader-owned book with required title and author, optional descriptive details, a reading status, and an optional rating.
- **Personal collection**: One reader's set of book records, controlled by that reader and hidden unless they choose to make it visible.
- **Visible collection view**: The read-only information about an opted-in collection and its books that visitors and other readers may see.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 90% of first-time test participants can register, add a book, and find it in their library on their first attempt; the flow takes no more than 2 minutes.
- **SC-002**: In all book-record checks, valid required and optional fields are saved and displayed accurately, and invalid values are rejected without saving.
- **SC-003**: In all library search and status-filter checks, the results contain exactly the matching owner records and the displayed status totals match the saved records.
- **SC-004**: In all visibility checks, anonymous visitors can discover visible collections, while hidden collections and their book details remain undisclosed through discovery and direct links.
- **SC-005**: In all ownership checks, visitors and non-owners cannot change another reader's books or privacy setting, and refused attempts leave the original data unchanged.
- **SC-006**: At least 95% of first-time test participants can find a visible collection and open a book's available details within 30 seconds without signing in.
- **SC-007**: All primary user journeys remain readable and usable at narrow, medium, and wide viewport sizes, with no required action inaccessible and no horizontal scrolling.

SC-001 and SC-006 are participant-outcome measures, not buildable feature requirements. Use the fixed participant protocol and pass-count mapping in [quickstart.md](./quickstart.md) when measuring them.

## Assumptions

- This is a descriptive product baseline for comparing planning methodologies; it does not authorize implementation changes by itself.
- Anonymous visitors can browse and read visible collections but must create an account and sign in before managing a personal library.
- A collection's visible setting applies to its book details; credentials and account contact details are never public.
- Book comments are notes written by the owner, not comments from other readers; collection visibility controls whether they can be viewed publicly.
- Complete shelf-management and public-catalog user journeys are excluded from this baseline; they are not required to pass its acceptance criteria.
- A clean, readable interface is expected, but no new visual redesign or technology choice is prescribed.
