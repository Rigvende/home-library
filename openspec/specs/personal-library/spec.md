# Personal Library

## Purpose

Defines how readers manage, validate, search, and review the books in their personal collections.

## Requirements

### Requirement: Owner-managed book records (FR-003, FR-006, FR-012, SC-005)

The system SHALL allow a reader to view, add, edit, and remove books in their own collection and SHALL refuse book mutations by visitors and non-owners.

#### Scenario: Managing an owned book

- **WHEN** a signed-in reader adds, views, edits, or removes a book in their collection
- **THEN** the collection reflects the requested change and saved details

#### Scenario: Refusing a book mutation by a visitor or non-owner

- **WHEN** a visitor or non-owner attempts to add, edit, or remove another reader's book
- **THEN** the system refuses the mutation, leaves the data unchanged, and provides understandable feedback

### Requirement: Required and optional book details (FR-004, SC-002)

Each book SHALL have a title and author and MAY include a cover URL, annotation, page count, publication year, owner comment, reading status, and rating.

#### Scenario: Saving required and optional book details

- **WHEN** an owner saves a book with a title and author and any supported optional details
- **THEN** the system saves and displays the supplied details accurately

#### Scenario: Saving a book without optional details

- **WHEN** an owner saves a book with only its required title and author
- **THEN** the system accepts the book and does not require optional details

### Requirement: Validate book fields (FR-005, SC-002)

The system SHALL accept only positive whole-number page counts, publication years from 1 through the current year, reading statuses of unread, reading, or read, and optional whole-number ratings from 1 through 5.

#### Scenario: Saving valid constrained values

- **WHEN** an owner submits valid page count, publication year, reading status, and optional rating values
- **THEN** the system saves those values with the book

#### Scenario: Refusing invalid constrained values

- **WHEN** an owner submits an invalid page count, publication year, reading status, or rating
- **THEN** the system identifies the invalid value and does not save it

### Requirement: Search and filter the personal collection (FR-007, SC-003)

The system SHALL allow an owner to search their collection by title or author and filter results by reading status.

#### Scenario: Searching and filtering books

- **WHEN** an owner searches by title or author and selects a reading status
- **THEN** the system shows only books matching the search and selected status

#### Scenario: Clearing search and status filters

- **WHEN** an owner clears the search text and status filter
- **THEN** the system shows the owner's full collection

### Requirement: Show reading totals (FR-008, SC-003)

The system SHALL show the total number of books and the number of unread, reading, and read books in the owner's collection.

#### Scenario: Reviewing collection counts

- **WHEN** an owner opens their personal library
- **THEN** the displayed total and status counts match the books in that collection

### Requirement: Show personal library empty states (FR-014)

The system SHALL show a clear message when the owner's collection is empty or a search or filter has no matches.

#### Scenario: Opening an empty collection

- **WHEN** an owner opens a collection with no books
- **THEN** the system displays a clear empty-library message

#### Scenario: Finding no matching books

- **WHEN** an owner's search or status filter matches no books
- **THEN** the system displays a no-results message and allows the owner to change or clear the search and filter

### Requirement: Explain invalid submissions (FR-015)

The system SHALL provide understandable feedback for invalid book submissions and SHALL NOT silently change saved data.

#### Scenario: Submitting invalid book details

- **WHEN** an owner submits invalid book details
- **THEN** the system identifies the invalid input and preserves the previously saved data

### Requirement: Public book changes appear on subsequent requests
The system SHALL ensure that changes to books in visible collections are reflected in subsequent public collection and book requests.

#### Scenario: An owner adds or edits a book in a visible collection
- **WHEN** an owner adds a book to or edits a book in a visible collection
- **THEN** subsequent anonymous requests show the current book details in the collection and book page

#### Scenario: An owner removes a book from a visible collection
- **WHEN** an owner removes a book from a visible collection
- **THEN** subsequent anonymous requests no longer show the removed book in the collection or its public book page
