# Research: Anonymous Collection Browsing

## Decisions

### Keep public reads and protected mutations on separate authorization paths

- **Decision**: Allow anonymous requests to the discovery, collection, and book-detail pages. Preserve authentication requirements for personal library and shelf routes. Keep authentication and ownership checks inside every book, collection-visibility, shelf, and book-shelf-association mutation action.
- **Rationale**: The current route policy marks `/discover`, `/users`, and `/books` as protected, while `/library`, `/shelves`, and `/api/library` are account-only. Making only the read pages public matches the feature without widening write access. Next.js guidance describes Proxy checks as optimistic and recommends authorization close to the data source; Server Actions must be treated as public-facing entry points and verify authorization themselves.
- **Alternatives considered**: Removing authentication checks globally was rejected because it would expose personal routes and writes. Hiding controls in the UI alone was rejected because callers can invoke server actions directly.

Shelf data is not added to public reads: anonymous visitors see only available book information from non-hidden collections, not private shelf names or membership.

### Reuse existing explicit collection and book read queries with an optional viewer

- **Decision**: Extend existing read-query behavior to support an absent viewer identity. Anonymous discovery returns non-hidden collections; direct collection and book reads continue to enforce visibility and return only explicit public fields.
- **Rationale**: `lib/collections.ts` already centralizes visibility checks, hides a non-owner's hidden collection on direct lookup, and selects only public book and owner fields. An optional viewer preserves the existing signed-in owner and non-owner behavior while avoiding a second authorization implementation.
- **Alternatives considered**: Creating separate anonymous-only queries was rejected because it would duplicate visibility and projection rules and risk inconsistent access control. Returning full database entities was rejected because user credentials and internal ownership fields are not public data.

### Keep the existing schema and database

- **Decision**: Use the existing `users.isHidden`, `books.userId`, and public book-detail fields; make no migration.
- **Rationale**: The required hidden-state and ownership relationships already exist. Anonymous access changes who may read qualifying records, not the stored records or their lifecycle.
- **Alternatives considered**: Adding a public-access flag or a separate visitor data model was rejected because non-hidden status already expresses the required visibility rule and visitors are not persisted entities.

### Retain request-scoped reads and avoid introducing shared caching

- **Decision**: Do not add a shared cache or cache user/viewer-specific collection results as part of this feature. Preserve existing route rendering behavior and ensure every public read applies the visibility filter.
- **Rationale**: Anonymous and authenticated visitors can request the same collection route with different owner permissions, including the owner's ability to read their own hidden collection. Next.js documentation warns that static/shared routes and Proxy-only checks can bypass request-time authorization; data-layer filtering is the authoritative control.
- **Alternatives considered**: Caching full collection results across viewers was rejected because it could leak a hidden owner's data to another visitor. Performance tuning is deferred unless measured need appears.

### Use existing visitor navigation and account flows

- **Decision**: Reuse the existing marketing navigation for anonymous discovery, collection, and book pages; retain the authenticated application navigation for signed-in users.
- **Rationale**: The marketing navigation already links to discovery and offers sign-in and registration links, while the authenticated navigation contains owner-only destinations and sign-out.
- **Alternatives considered**: Adding a new navigation system was rejected as duplicate UI and unnecessary complexity.

## Technical Context Findings

- Existing project versions are pinned in `package.json`; no technology selection or package installation is required.
- The project uses Next.js 16 App Router, Auth.js v5, TypeScript, Drizzle ORM, and `better-sqlite3`.
- Existing data helpers and isolated SQLite integration fixtures provide the appropriate places to implement and test the behavior. Existing shelf and book-shelf actions are part of the account-only write boundary.
- No external service, schema change, or data import/export is needed.
- No request latency, traffic volume, uptime, or operational telemetry target is specified by the feature. None is required to define the scoped access-control behavior.

## References

- Next.js Authentication guide, authorization, Proxy checks, DAL, and Server Actions: https://nextjs.org/docs/app/guides/authentication
- Next.js Proxy guide: https://nextjs.org/docs/app/getting-started/proxy
- Repository authorization policy: `auth.config.ts`, `proxy.ts`
- Existing visibility and public-field queries: `lib/collections.ts`
- Existing route and mutation session checks: `lib/session.ts`, `app/actions/books.ts`, `app/actions/collections.ts`
