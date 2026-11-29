# Research: Reading Library

**Date**: 2026-11-29  
**Spec**: [spec.md](./spec.md)

## Decisions

### Keep the existing database stack and migrate the current SQLite data

- **Decision**: Continue using the existing `drizzle-orm/better-sqlite3` adapter and `DATABASE_URL` database file. Treat `db/schema.ts` as the schema source of truth and use reviewed, version-controlled Drizzle Kit SQL migrations rather than pushing schema changes at runtime.
- **Rationale**: The repository already has this adapter, SQLite connection setup, foreign-key enforcement, WAL mode, and Drizzle Kit configuration. It avoids introducing a second storage mechanism and protects the current user and book records.
- **Alternatives considered**: Replacing the driver with a remote SQLite service or another database; rejected because the user explicitly requested the existing persistence approach and the repository already depends on it.
- **References**: [Drizzle SQLite setup](https://orm.drizzle.team/docs/sqlite/get-started); [Drizzle migrations](https://orm.drizzle.team/docs/migrations).

### Add a distinct username while retaining existing account information

- **Decision**: Add a unique username to the existing user record and make it the login identifier. Retain the current email, display name, and bcrypt password hash. Backfill existing usernames from normalized email values so existing accounts retain a familiar sign-in value. New registration retains the existing name and email fields and adds username.
- **Rationale**: The spec requires usernames, and the user selected the separate-username option while asking to keep existing account data. Keeping the old fields and hashes avoids resetting accounts or discarding stored data.
- **Alternatives considered**: Continue email-only login, which would not satisfy the username requirement; remove email and replace the existing account model, which risks unnecessary data loss.
- **Migration safeguard**: Before adding the unique constraint, detect any normalized-email collisions and fail with an actionable error rather than silently assigning or overwriting usernames.

### Extend the current schema in place and preserve unrelated data

- **Decision**: Store collection visibility on the user row because each account owns one collection. Add a hidden-by-default flag, plus nullable annotation, page-count, and publication-year fields to books. Reuse the existing `notes` column as the logical owner comment to retain existing notes. Leave existing shelf, join, catalog, cover, status, and rating data intact.
- **Rationale**: The feature has one collection per user and does not require a separate collection-sharing table. Additive migration minimizes risk to the current database.
- **Alternatives considered**: Creating a new collection table and moving all books, which adds migration and relationship complexity without a current requirement; adding a second comment column and abandoning existing notes, which could duplicate or strand user data.

### Use Tailwind v4 theme variables for the monochrome light palette

- **Decision**: Continue the existing `@theme inline` pattern in `app/globals.css`, defining semantic background, foreground, muted, card, border, and accent tokens with white, black, and gray values. Retain the existing font tokens and remove conflicting starter dark-mode overrides as feature screens are created.
- **Rationale**: Tailwind theme variables provide design tokens and generate matching utility classes. The current stylesheet already maps semantic CSS variables into the Tailwind color namespace, so no Tailwind configuration or dependency is needed.
- **Alternatives considered**: Hard-coding individual colors throughout components, which makes the palette inconsistent; adding a separate theme package or config file, which is unnecessary with Tailwind v4.
- **Reference**: [Tailwind CSS theme variables](https://tailwindcss.com/docs/theme).

### Keep account-specific collection reads outside shared caching

- **Decision**: Use authenticated server-side queries for user-owned and visible collection data; do not put account-specific results into a shared cache. Continue using existing cache behavior only for global catalog data where applicable.
- **Rationale**: Visibility and ownership are authorization conditions. A shared cache must not serve one user's private data or a previously visible collection to a different requester after it is hidden.
- **Alternatives considered**: Reusing the global catalog cache for collections, rejected because collection visibility is user-specific and mutable.

### Test without adding a test framework dependency

- **Decision**: Use Node's built-in test APIs and the existing `tsx` package for focused validation and database migration tests. Add a test script and keep lint/build as separate verification gates.
- **Rationale**: The project currently has no tests or test script, but already includes `tsx`; a new test dependency is not justified for the required focused tests.
- **Alternatives considered**: Adding a third-party test framework before demonstrating a need; rejected under the constitution's minimal-dependency principle.

## Source Inspection Notes

- `db/index.ts` opens the local database, enables WAL and foreign keys, and exports a schema-aware Drizzle connection.
- `db/schema.ts` currently stores users with `email`, `passwordHash`, and `name`; books already contain `notes`, status, catalog, rating, and cover fields.
- `auth.ts` uses Auth.js credentials and `bcryptjs`; the existing login/register actions currently look up accounts by email.
- `app/globals.css` already imports Tailwind and declares semantic colors in `@theme inline`.
- The package currently has no test script and no generated migration directory.

## Official References

- [Drizzle SQLite setup, including better-sqlite3](https://orm.drizzle.team/docs/sqlite/get-started)
- [Drizzle migration strategies](https://orm.drizzle.team/docs/migrations)
- [Drizzle transactions](https://orm.drizzle.team/docs/transactions)
- [Drizzle indexes and constraints](https://orm.drizzle.team/docs/indexes-constraints)
- [Tailwind theme variables](https://tailwindcss.com/docs/theme)
