# Data Model: Home Library Project Baseline

This model describes only the entities required by the project baseline. Shelf lifecycle and public-catalog workflows are outside scope.

## Reader Account

Represents one person who owns a personal collection.

| Field | Requirement | Rules |
|---|---|---|
| Identifier | Required | Uniquely identifies the account. |
| Name | Required | Display name shown with a visible collection. |
| Username | Required | Unique account name; used to sign in and identify a collection. |
| Email | Required | Unique account contact detail; not included in public collection views. |
| Password credential | Required | At least 6 characters at registration; stored and verified as a protected credential, never displayed publicly. |
| Collection visibility | Required | Hidden by default; only the owner may change it. |

**Relationships**: A reader owns zero or more book records. A reader has exactly one personal collection and controls its visibility.

## Book Record

Represents one book saved by a reader.

| Field | Requirement | Rules |
|---|---|---|
| Identifier | Required | Uniquely identifies a book record. |
| Owner | Required in this baseline | Changes are allowed only to the owner. |
| Title | Required | Non-empty. |
| Author | Required | Non-empty. |
| Cover URL | Optional | If supplied, identifies the cover image to display. |
| Annotation | Optional | Descriptive book information. |
| Page count | Optional | Positive whole number when supplied. |
| Publication year | Optional | Whole number from 1 through the current year when supplied. |
| Reading status | Required | One of unread, reading, or read. |
| Rating | Optional | Whole number from 1 through 5 when supplied. |
| Owner comment | Optional | Note written by the owner; visible to others only while the owner's collection is visible. |

**Relationships**: Each book belongs to exactly one reader-owned collection. A visible collection view may expose available book details, but never account credentials or private contact details.

## Personal Collection

The reader's set of owned book records and its visibility state. It is controlled by its owner and is hidden until the owner opts in to sharing.

| State | Owner view | Anonymous/non-owner view |
|---|---|---|
| Hidden | Owner can view and manage their books. | Collection and book details are unavailable, including by direct link. |
| Visible | Owner can view and manage their books. | Collection and available book details are read-only. |

## Derived Views

- **Library results**: The owner's books, optionally narrowed by text matching title or author and by reading status.
- **Reading totals**: Counts derived from the owner's books: total, unread, reading, and read.
- **Discovery results**: Visible collections only; an authenticated reader's own collection is not listed as another reader's collection.
- **Public book details**: Available book fields shown only when the owner is the requester or the collection is visible.

## Integrity and Access Rules

1. A record without a title or author is invalid.
2. Invalid page counts, publication years, reading statuses, and ratings are rejected without saving.
3. Ownership is checked for every book create, update, and delete action.
4. Collection visibility is checked for discovery, collection details, and book details.
5. Hiding a collection immediately removes its details from anonymous and non-owner views.
6. Public collection data excludes the reader's email and password credential.
7. Empty collections and empty filtered results are valid states and have clear user-facing messages.
