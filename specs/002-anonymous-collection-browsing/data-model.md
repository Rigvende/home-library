# Data Model: Anonymous Collection Browsing

The feature adds no persisted entities or schema fields. It changes read eligibility for existing collection and book records and explicitly retains authentication for existing shelf-management records and actions.

## Visitor

A request without an authenticated user session. A visitor is not persisted.

- May list non-hidden collections and read available book information from them.
- Cannot read hidden collections belonging to other accounts.
- Cannot create, update, delete, or change collection data.
- Cannot create or delete shelves or change book-to-shelf associations.
- May use navigation links to sign in or register.

## User account and collection visibility

The existing user record owns one collection.

| Field | Existing representation | Feature use |
|---|---|---|
| `id` | Integer primary key | Collection identity and book owner relationship; not exposed as a credential |
| `username` | Unique text | Public collection lookup and display |
| `name` | Text | Public display name for a non-hidden collection |
| `isHidden` | Boolean, default `true` | Controls whether visitors and non-owners may read the collection |
| `email` | Unique text | Private account field; not selected for anonymous reads |
| `passwordHash` | Text | Private credential field; never selected for anonymous reads |

Visibility behavior:

- A new account's collection remains hidden by the existing default.
- The owner may reveal or hide their collection using existing owner controls.
- An anonymous visitor or signed-in non-owner may read only a non-hidden collection.
- The owner retains access to their own collection regardless of its visibility.

## Book record

Books remain stored in the existing `books` table and belong to a user collection when `userId` is set and `isCatalog` is false.

Publicly readable book information is limited to the existing public projection: `id`, `title`, `author`, `coverUrl`, `annotation`, `pageCount`, `publishedYear`, `status`, `rating`, and `comment`. The owner identifier, catalog marker, and account fields are not returned in the public view model.

Access rules:

- A visitor can read a personal book only when its collection is non-hidden.
- A signed-in owner can read and manage their own books.
- A signed-in non-owner can read personal books only in a non-hidden collection and cannot mutate them.
- Catalog records and records without an owner are not exposed through these collection-read routes.

## Shelf and book-shelf association

Shelves are private, account-owned organization data. They are not listed or displayed to anonymous visitors as part of public collection or book reads.

| Entity field | Existing representation | Feature constraint |
|---|---|---|
| `Shelf.id` | Integer primary key | Identifies a shelf for owner-scoped deletion |
| `Shelf.userId` | Required integer foreign key to `User account.id` | Only the owning account may manage the shelf |
| `Shelf.name` | Required text | Shelf creation requires a non-empty name after trimming |
| `BookShelf.bookId` | Required integer foreign key to `Book record.id` | Association is changed only by an authenticated owner |
| `BookShelf.shelfId` | Required integer foreign key to `Shelf.id` | A book may be associated only with a shelf owned by the same account |

The `(BookShelf.bookId, BookShelf.shelfId)` pair is unique. Shelf creation, shelf deletion, and book-shelf association changes require authentication. Shelf records and membership data are not included in anonymous page data.

## Relationships and lifecycle

- One user account owns zero or more personal books.
- One user account owns zero or more private shelves; shelves link to books through the unique book-shelf association.
- A collection's visibility is represented by the existing user's `isHidden` value; no additional lifecycle states are introduced.
- A book's ownership and visibility are evaluated together when resolving a direct book-detail link.
- Shelf changes do not alter public visibility: only the collection visibility state controls anonymous access to book information.
- No database migration or backfill is required.
