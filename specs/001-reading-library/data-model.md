# Data Model: Reading Library

**Date**: 2026-11-29  
**Plan**: [plan.md](./plan.md)  
**Spec**: [spec.md](./spec.md)

## Entities

### User account

Backed by the existing `users` table. A user owns exactly one collection and can view other users' collections only when they are non-hidden.

| Field | SQLite representation | Rules |
|---|---|---|
| `id` | Integer primary key | Existing identity; preserve during migration |
| `username` | Text | Required, trimmed and normalized to lowercase, unique |
| `email` | Text | Preserve the existing required, unique email value |
| `passwordHash` | Text | Preserve the existing bcrypt hash; never expose it in a UI response |
| `name` | Text | Preserve the existing display name |
| `isHidden` | Integer boolean | Required; defaults to `true`; only the owner may change it |

Existing rows receive a username from the normalized value of their current email. The migration must check uniqueness before enforcing the username constraint. Existing password hashes remain usable; they are not reset or re-hashed as part of this feature.

### Collection

A collection is the set of non-catalog book rows owned by one user; it is not a separate table because the current domain has one collection per account. Visibility is represented by `users.isHidden`.

| State | Owner | Other signed-in users |
|---|---|---|
| Hidden (`isHidden = true`) | Can view and manage books | Cannot view; links must not expose book details |
| Visible (`isHidden = false`) | Can view and manage books | Can view read-only through the in-app collection link |

The visibility checkbox is checked for hidden collections. New and migrated accounts start hidden.

### Book record

Backed by the existing `books` table. Owned records belong to one user. Catalog rows remain separate using the existing `isCatalog` flag and are not treated as a user's collection.

| Field | SQLite representation | Rules |
|---|---|---|
| `id` | Integer primary key | Preserve existing IDs |
| `userId` | Nullable integer foreign key to `users.id` | Required for an owned collection record; nullable catalog records remain supported |
| `title` | Text | Required; trim before validation and saving |
| `author` | Text | Required; trim before validation and saving |
| `annotation` | Nullable text | Optional |
| `pageCount` | Nullable integer | Optional; if present, must be a positive whole number |
| `publishedYear` | Nullable integer | Optional; if present, must be a whole number from 1 through the current year |
| `comment` | Nullable text | Optional owner note; map to the existing physical `notes` column to preserve existing values |
| `coverUrl`, `status`, `rating`, `isCatalog` | Existing columns | Retain values and current catalog/status behavior; new manually entered reading-history records use the `read` status |

Titles and authors are not unique; two books with the same title and author remain separate records.

### Existing shelf data

Keep the existing `shelves` and `book_shelves` tables, their ownership relationships, and their records unchanged. They are outside the core feature data contract, but removing them would risk existing user data.

## Relationships

- One user owns one implicit collection.
- One user has zero or more owned books.
- One user has zero or more shelves.
- Books and shelves have a many-to-many relationship through `book_shelves`.
- Deleting a user continues to cascade through the existing foreign keys; account deletion itself is outside the feature scope.

## Migration and Data Integrity

1. Add the nullable username column and hidden-by-default collection flag without dropping existing columns.
2. Backfill usernames from normalized existing email values and detect collisions before adding the unique constraint.
3. Enforce username requiredness and uniqueness in the final schema; use a reviewed SQLite table rebuild if required by SQLite's alteration limits.
4. Add nullable annotation, page-count, and publication-year columns. Keep `notes` as the persisted owner-comment data.
5. Preserve every existing user, password hash, email, display name, book, shelf, catalog row, and relationship.
6. Apply migrations through Drizzle Kit migration files, not implicit schema push at application startup.
7. Test the migration against a copy of the pre-feature database and verify row counts and representative field values before and after.

## Access Invariants

- Every collection read resolves the authenticated requester on the server.
- A non-owner can read only a collection with `isHidden = false`.
- Every create, update, and delete operation uses the authenticated owner ID in its database predicate.
- A hidden collection is denied even when the requester follows a previously valid link.
