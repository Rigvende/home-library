# Spec Delta

## ADDED Requirements

### Requirement: Public collection visibility changes take effect immediately
The system SHALL ensure that subsequent public requests reflect an owner's collection visibility change and do not disclose previously visible content after it is hidden.

#### Scenario: An owner hides a visible collection
- **WHEN** an owner hides a collection that was previously visible
- **THEN** subsequent anonymous requests to discovery, the collection, its books, and the sitemap do not disclose that collection or its book details

#### Scenario: An owner makes a hidden collection visible
- **WHEN** an owner makes a hidden collection visible
- **THEN** subsequent anonymous requests can discover and read its available book details and the sitemap includes its public URLs
