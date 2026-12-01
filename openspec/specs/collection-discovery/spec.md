# Collection Discovery and Visibility

## Purpose

Defines opt-in collection visibility and anonymous, read-only discovery of collections made visible by their owners.

## Requirements

### Requirement: Collection visibility is owner-controlled (FR-009, FR-012, SC-005)

Each collection SHALL be hidden by default, and only its owner SHALL be able to make it visible or hidden.

#### Scenario: A new collection is private

- **WHEN** a reader creates an account and opens their collection
- **THEN** the collection is hidden from anonymous discovery

#### Scenario: The owner changes collection visibility

- **WHEN** the owner makes their collection visible or hidden
- **THEN** the system saves the selected visibility and confirms its state

#### Scenario: A non-owner attempts to change visibility

- **WHEN** a visitor or non-owner attempts to change another reader's collection visibility
- **THEN** the system refuses the change and leaves the visibility unchanged

### Requirement: Discover visible collections anonymously (FR-010, SC-004)

The system SHALL allow anonymous visitors to discover and read visible collections and their available book details without allowing changes.

#### Scenario: Opening a visible collection

- **WHEN** an anonymous visitor selects a visible collection
- **THEN** the visitor can read its available book details without signing in

#### Scenario: A visitor attempts to change public information

- **WHEN** an anonymous visitor attempts to change a visible collection or its books
- **THEN** the system refuses the change and leaves the collection unchanged

### Requirement: Keep hidden collections undisclosed (FR-011, SC-004)

The system SHALL not disclose hidden collections or their book details to anonymous visitors or non-owners, including through direct links.

#### Scenario: A visitor opens a hidden collection link

- **WHEN** an anonymous visitor or non-owner opens a direct link to a hidden collection or one of its books
- **THEN** the system does not disclose the collection or book details

#### Scenario: An owner hides a previously visible collection

- **WHEN** the owner hides a collection that was previously visible
- **THEN** it is removed from discovery and its collection and book details are no longer disclosed to visitors or non-owners

### Requirement: Show empty discovery results (FR-014, SC-004)

The system SHALL show a clear empty state when no visible collections are available for discovery.

#### Scenario: No collections are visible

- **WHEN** an anonymous visitor opens discovery and there are no visible collections
- **THEN** the system displays a clear empty-discovery message without revealing hidden collection details

### Requirement: Public collection visibility changes take effect immediately
The system SHALL ensure that subsequent public requests reflect an owner's collection visibility change and do not disclose previously visible content after it is hidden.

#### Scenario: An owner hides a visible collection
- **WHEN** an owner hides a collection that was previously visible
- **THEN** subsequent anonymous requests to discovery, the collection, its books, and the sitemap do not disclose that collection or its book details

#### Scenario: An owner makes a hidden collection visible
- **WHEN** an owner makes a hidden collection visible
- **THEN** subsequent anonymous requests can discover and read its available book details and the sitemap includes its public URLs
