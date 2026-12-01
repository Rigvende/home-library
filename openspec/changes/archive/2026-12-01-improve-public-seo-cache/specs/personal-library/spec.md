# Spec Delta

## ADDED Requirements

### Requirement: Public book changes appear on subsequent requests
The system SHALL ensure that changes to books in visible collections are reflected in subsequent public collection and book requests.

#### Scenario: An owner adds or edits a book in a visible collection
- **WHEN** an owner adds a book to or edits a book in a visible collection
- **THEN** subsequent anonymous requests show the current book details in the collection and book page

#### Scenario: An owner removes a book from a visible collection
- **WHEN** an owner removes a book from a visible collection
- **THEN** subsequent anonymous requests no longer show the removed book in the collection or its public book page
