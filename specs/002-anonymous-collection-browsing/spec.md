# Feature Specification: Anonymous Collection Browsing

**Feature Branch**: `not created`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "Let anonymous users, without authentication, browse alongside authorized users. Anonymous users can see any non-hidden collections and book information but cannot perform actions until they sign in."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse public collections anonymously (Priority: P1)

An unauthenticated visitor can browse non-hidden collections and view the available information for their books without creating an account or signing in.

**Why this priority**: Allowing people to discover publicly shared collections without an account is the primary purpose of this feature.

**Independent Test**: Without signing in, browse the available collections, open a non-hidden collection, and verify its books and available details are visible. Verify hidden collections and their contents are not disclosed.

**Acceptance Scenarios**:

1. **Given** a visitor is not signed in, **When** they browse collections, **Then** they can find and open every non-hidden collection.
2. **Given** a visitor is not signed in and opens a non-hidden collection, **When** they view its books, **Then** the available book information is displayed.
3. **Given** a visitor is not signed in, **When** they browse collections or try a direct link to a hidden collection, **Then** neither the hidden collection nor its book information is disclosed.
4. **Given** a visitor is not signed in, **When** they browse collections and book information, **Then** no account credentials are displayed.

---

### User Story 2 - Sign in to manage library data (Priority: P2)

A visitor who wants to create or change books, collection visibility, shelves, or shelf memberships signs in first. After signing in, an account holder retains the existing ability to manage their own library and view other non-hidden collections.

**Why this priority**: Anonymous browsing must not weaken collection ownership or the existing capabilities available to account holders.

**Independent Test**: While signed out, attempt book changes, collection-visibility changes, shelf creation/deletion, and book-to-shelf assignment changes; verify no data changes. Sign in as the collection owner and verify existing management actions work; sign in as a non-owner and verify they cannot change another owner's collection, books, or shelves.

**Acceptance Scenarios**:

1. **Given** a visitor is not signed in, **When** they attempt to add, update, or remove a book; change collection visibility; create or delete a shelf; or assign or remove a book from a shelf, **Then** the action is unavailable or refused, no data is changed, and they are directed to sign in.
2. **Given** an account holder is signed in, **When** they manage their own books, collection visibility, shelves, and book-shelf associations, **Then** their existing owner actions remain available.
3. **Given** an account holder is signed in, **When** they view another person's non-hidden collection, **Then** they can read its available book information but cannot change the collection, books, or shelves.

### Edge Cases

- A visitor follows a previously copied link to a collection that has since been hidden; no collection or book information is disclosed.
- A visitor attempts a collection-changing action by a direct request instead of a visible control; the action is refused and no data changes.
- A visitor directly invokes a shelf or book-to-shelf mutation; the action is refused and neither the shelf nor its book associations change.
- A collection contains no books; its non-hidden state is still viewable and its empty state is clear.
- A visitor signs in while viewing a non-hidden collection; the collection remains accessible, and account-only actions follow the signed-in user's ownership permissions.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST allow people who are not signed in to browse and open non-hidden collections.
- **FR-002**: The system MUST display the available book information for books in a non-hidden collection to visitors who are not signed in.
- **FR-003**: The system MUST exclude hidden collections from anonymous collection browsing and MUST NOT disclose their collection or book information when a visitor follows a direct link.
- **FR-004**: A person who is not signed in MUST NOT be able to create, update, or remove books; change collection visibility; create or delete shelves; or add or remove book-shelf associations.
- **FR-005**: When a person who is not signed in attempts an account-only action, the system MUST refuse the action without changing data and provide a clear path to sign in.
- **FR-006**: The system MUST continue to allow signed-in owners to manage their own collections, books, shelves, and book-shelf associations.
- **FR-007**: The system MUST continue to allow signed-in non-owners to view non-hidden collections while preventing them from changing another owner's collection, books, or shelves.
- **FR-008**: The system MUST NOT expose account credentials as part of anonymous browsing.

### Key Entities *(include if feature involves data)*

- **Visitor**: A person using the library without an authenticated account; may read non-hidden collections and book information but cannot manage collection data.
- **User account**: An authenticated person whose existing permissions determine which collection-management actions are available.
- **Collection**: A user's set of book records with a visibility state that determines whether visitors and other users can view it.
- **Book record**: A book and its available descriptive information, readable by visitors only when its collection is non-hidden.
- **Shelf**: An account-owned organization of books; shelf details and membership are private and require authentication to manage.
- **Book-shelf association**: A link between an account-owned book and one of that account's shelves; it is not part of anonymous book information.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In all anonymous-access checks, a visitor can find and view non-hidden collections and their available book information without signing in.
- **SC-002**: In all checks involving hidden collections, anonymous visitors receive no collection or book information, including when using a direct link.
- **SC-003**: In all anonymous action checks, attempts to create, update, or remove books; change collection visibility; create or delete shelves; or change book-shelf associations leave library data unchanged.
- **SC-004**: At least 95% of first-time visitors in usability testing can find a non-hidden collection and view a book's available information within 30 seconds.
- **SC-005**: All existing signed-in owner and non-owner permission checks continue to produce their expected outcomes.

## Assumptions

- Anonymous browsing is read-only. Following navigation links and choosing to sign in are allowed; creating or changing library data and changing visibility require authentication.
- Anonymous book details do not include shelf names or shelf membership. Shelf creation, deletion, and book-shelf assignment are account-only actions.
- A collection is publicly viewable only when its owner has made it non-hidden. Hidden collections remain inaccessible to both anonymous visitors and signed-in non-owners.
- Book information means the available book details already shown for a non-hidden collection; account credentials and other private account information are never public.
- Existing signed-in behavior and ownership permissions remain unchanged.
- Account creation and signing in remain available to visitors who want to perform account-only actions.
