# Search Metadata Specification

## Purpose

Defines how Home Library presents its public pages to search engines and other link-preview consumers without exposing private account content.

## Requirements

### Requirement: Public pages provide descriptive search metadata
The system SHALL provide page-specific titles and descriptions for its home and discovery pages and for visible collection and book pages.

#### Scenario: A crawler reads a public collection or book
- **WHEN** a crawler requests a visible collection or its available book details
- **THEN** the page metadata describes that collection or book and identifies its canonical public URL

#### Scenario: A visitor shares a public page
- **WHEN** a public home, discovery, collection, or book page is shared with a link-preview consumer
- **THEN** the page provides appropriate social-sharing metadata for its content

### Requirement: The sitemap lists only indexable public pages
The system SHALL publish a sitemap containing the home and discovery pages and currently visible collection and book pages, and SHALL exclude private or hidden content.

#### Scenario: A crawler requests the sitemap
- **WHEN** the sitemap is generated
- **THEN** it lists the home and discovery pages and only currently visible collection and book URLs

#### Scenario: A collection is hidden
- **WHEN** a collection is hidden
- **THEN** its collection and book URLs are absent from the sitemap

### Requirement: Private account pages are not search-indexed
The system SHALL keep private account pages out of the sitemap and mark reachable private account pages as not indexable.

#### Scenario: A crawler encounters a private account page
- **WHEN** a crawler can reach a private account page
- **THEN** the page is marked as not indexable and is not included in the sitemap
