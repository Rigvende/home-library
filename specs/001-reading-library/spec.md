# Feature Specification: Reading Library

**Feature Branch**: `not created (current branch: master)`

**Created**: 2026-11-29

**Status**: Draft

**Input**: "A simple reading library with username-and-password sign-in, personal book collections, and book details (title, author, annotation, page count, published year, and comment). Users can add a book through a button and form, hide or reveal their collection with a checkbox, open another user's non-hidden collection through a link, and use a modern light theme with black, gray, and white colors."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manage a personal reading collection (Priority: P1)

A person creates an account or signs in with a username and password, opens their collection, and adds a book using an add-book button and form. The form requires a title and author; annotation, page count, published year, and comment are optional. The person can then review, update, or remove books in their own collection.

**Why this priority**: Signing in and maintaining a personal collection are the core value of the app.

**Independent Test**: Create an account, sign in, open the collection, use the add-book button and form to save a book, and verify that it appears with the supplied details. Update and remove it and verify each change.

**Acceptance Scenarios**:

1. **Given** a person has no account, **When** they create an account with an unused username and password, **Then** they can sign in with those credentials.
2. **Given** a signed-in person viewing their collection, **When** they click the add-book button, **Then** a form is shown with title and author marked as required and the other book fields marked as optional.
3. **Given** a signed-in person filling out the form, **When** they submit a title and author with any optional details, **Then** the book is saved in their collection and its available details can be viewed.
4. **Given** a book in a person's collection, **When** its owner updates or removes it, **Then** the collection reflects that change.
5. **Given** an incorrect username or password, **When** someone attempts to sign in, **Then** access is denied and no collection details are shown.

---

### User Story 2 - View another user's non-hidden collection (Priority: P2)

A signed-in person follows a link in the app to another user's non-hidden collection and views its books and their available details. The owner uses a checkbox to hide or reveal their collection. Other users can view but cannot change someone else's collection.

**Why this priority**: Viewing other non-hidden collections lets users discover and read one another's book records while preserving each owner's control.

**Independent Test**: Sign in as one user, follow an in-app link to another user's non-hidden collection, and verify the collection and book details are visible. Hide the collection and verify that it can no longer be opened by the other user.

**Acceptance Scenarios**:

1. **Given** a signed-in person and a link to another user's non-hidden collection, **When** they click the link, **Then** they can view the collection and its available book details.
2. **Given** a signed-in person viewing another user's collection, **When** they attempt to add, change, or remove a book, **Then** the change is not made.
3. **Given** a hidden collection, **When** another signed-in person follows a previously available link to it, **Then** the collection and its book details are not shown.
4. **Given** a collection owner viewing their collection settings, **When** they check or clear the "Hide my collection" checkbox, **Then** the collection is hidden or revealed accordingly and the checkbox reflects the saved visibility state.

---

### User Story 3 - Use a clear light interface (Priority: P3)

A person uses the reading library through a consistent light appearance that uses white, black, and gray colors and makes text and controls easy to distinguish.

**Why this priority**: A readable, consistent appearance helps users comfortably navigate the library and understand its content.

**Independent Test**: Review the sign-in, collection, book form, and book details screens and verify they share the specified light palette and readable contrast.

**Acceptance Scenarios**:

1. **Given** a person opens any app screen, **When** they view its content, **Then** the screen uses a white background, black primary text, and gray secondary text or interface elements in a consistent, uncluttered layout.
2. **Given** text or controls appear on a screen, **When** their contrast is measured against adjacent backgrounds, **Then** they meet the specified minimum contrast levels.

### Edge Cases

- A new collection contains no books and is clearly shown as empty.
- A book has the same title and author as another entry; both entries remain distinguishable and can be managed separately.
- A required title or author is missing, the page count is not a positive whole number, or the publication year is not a whole number from 1 through the current year; the record is not saved and the user is told what needs correction.
- Optional annotation, page count, publication year, or comment is unknown or left blank; the book can still be saved.
- A user attempts to open a hidden collection using a link; no collection details are disclosed.
- A person submits invalid sign-in credentials; access remains denied without exposing whether another user's collection exists.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST allow a person to create an account with a unique username and password.
- **FR-002**: The system MUST allow an account holder to sign in with their username and password and MUST deny access when the credentials are invalid.
- **FR-003**: The system MUST allow an owner to view and manage their own collection; a signed-in non-owner MUST be able to view another user's collection only when it is non-hidden.
- **FR-004**: A signed-in owner MUST be able to start adding a book by clicking an add-book button and completing a form.
- **FR-005**: The book form MUST require a title and author and MUST allow annotation, page count, published year, and comment to be left blank.
- **FR-006**: The system MUST reject a book record without a title or author, with a page count that is not a positive whole number, or with a publication year that is not a whole number from 1 through the current year, and MUST identify the invalid value before saving.
- **FR-007**: An owner MUST be able to view, update, and remove books in their own collection.
- **FR-008**: The system MUST display each saved book's available details to its owner and to signed-in users viewing a non-hidden collection.
- **FR-009**: A collection MUST be hidden by default. Its settings MUST include a "Hide my collection" checkbox that is checked when the collection is hidden and unchecked when it is revealed; changing the checkbox MUST save the visibility state.
- **FR-010**: The system MUST provide signed-in users with clickable in-app links to non-hidden collections, and MUST allow them to open those collections through the links.
- **FR-011**: A signed-in user who is not the owner MUST NOT be able to add, update, or remove books in another user's collection.
- **FR-012**: The system MUST deny access to a hidden collection, including when a user follows a previously available link.
- **FR-013**: The system MUST NOT display a user's password to other users.
- **FR-014**: Every user-facing screen MUST use a consistent light theme with white backgrounds, black primary text, and gray secondary text, surfaces, and dividers.
- **FR-015**: Text MUST meet a minimum contrast ratio of 4.5:1 for normal-sized text and 3:1 for large text against its background.

### Key Entities *(include if feature involves data)*

- **User account**: A person identified by a unique username and password who owns a collection.
- **Book record**: A book in one user's collection, with required title and author and optional annotation, page count, published year, and owner comment.
- **Collection**: A user's set of book records, with a hidden or non-hidden visibility state controlled by its owner.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At least 90% of first-time users can create an account, sign in, and save a book with a title and author on their first attempt.
- **SC-002**: A user can add a book through the form and review its saved details in under 2 minutes.
- **SC-003**: In usability testing, users can open another user's non-hidden collection from an in-app link and view a book's available details in under 30 seconds.
- **SC-004**: In all access-control acceptance tests, hidden collections and other users' book-editing actions remain unavailable to non-owners.
- **SC-005**: All user-facing screens use the specified white, black, and gray light palette.
- **SC-006**: All text meets a minimum contrast ratio of 4.5:1 for normal-sized text and 3:1 for large text.

## Assumptions

- Each collection is hidden by default. A non-hidden collection can be viewed by any signed-in user through an in-app link.
- Other users can view non-hidden collections but cannot add, update, or remove their books; adding and managing books is limited to the collection owner.
- Title and author are required. Annotation, page count, published year, and comment are optional so users can save records when some details are unknown.
- The comment is a note written by the collection owner about the book, not a discussion thread for other users.
- A username identifies one account; password recovery and account deletion are outside this feature's scope.
- The light theme is the default appearance; a separate dark theme is outside this feature's scope.
- "Modern" means a clean, uncluttered appearance with a clear visual hierarchy and consistent styling across screens.
