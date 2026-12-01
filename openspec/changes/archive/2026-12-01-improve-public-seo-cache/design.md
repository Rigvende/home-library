# Design

## Context

See proposal.md for motivation and the spec deltas for required behavior. The App Router already has Cache Components enabled, and `lib/catalog.ts` demonstrates `use cache`, `cacheLife`, and `cacheTag`. The public collection queries in `lib/collections.ts` are currently uncached and accept a requester ID; the same routes also render owner-only controls for authenticated owners. Visibility and book mutations currently revalidate some paths, but do not invalidate a shared set of public data tags.

The app uses `better-sqlite3` and is expected to run as a single Node.js instance. `.env.example` defines `SITE_URL` for local development, but its production value is not known.

## Goals / Non-Goals

**Goals:**
- Keep public page metadata, sitemap entries, and cached public content consistent with collection visibility and book mutations.
- Reuse Next.js Cache Components and the App Router metadata conventions.
- Keep owner-only views and account data outside the public cache.

**Non-Goals:**
- Add an edge function, external cache service, database migration, or a new visibility setting.
- Cache complete personalized page responses or change what data is currently exposed on visible collections.
- Change the shared baseline or implement unrelated SEO work such as generated social images or keyword metadata.

## Decisions

### Use Next.js metadata and sitemap conventions

Add route metadata for static public pages and generated metadata for visible collection and book pages. Set `metadataBase` from the existing `SITE_URL` environment variable rather than hard-coding a host. Use the existing book cover when an appropriate social preview image is available; do not generate new images as part of this change.

Use the App Router sitemap and robots conventions. The sitemap is derived only from currently visible collections and their non-catalog books, along with the home and discovery routes. Private account routes are omitted and marked non-indexable where they can return a page. Hidden collections and their book routes must not receive public metadata.

Alternative considered: a separate edge function or additional middleware logic. This would duplicate framework behavior and would not improve SQLite-backed page data access. Keep the existing NextAuth `proxy.ts` focused on authentication.

### Cache public data, not personalized route output

Add async cached data helpers for anonymous-safe collection lists, collection details, and public book details. Each helper must apply the visible-owner predicate as part of its query and return only the existing public fields. Use an explicit short `cacheLife` profile (initially `minutes`) as a time-based fallback.

Do not cache `getCollectionByUsername` or `getVisibleBookById` as currently shaped: both accept a requester ID and can return hidden content to the owner. Keep owner-aware reads, session checks, and edit controls uncached. For the discovery route, apply any requester-specific filtering after retrieving the shared public list.

Use tags at the data boundaries: a global visible-collections tag for discovery and sitemap data, a per-owner public-collection tag for collection contents and related book data, and a per-book tag for an individual book. Public metadata should use the same visibility-filtered data helpers so it follows their invalidation.

### Invalidate immediately after public mutations

After a server action changes a visible book or a collection's visibility, immediately expire the relevant tags with the existing server-action invalidation pattern. Book creation and removal also invalidate collection-list/sitemap data; book edits and status changes invalidate the owner collection and individual book data. Visibility changes invalidate the global visible list, sitemap, owner collection, and all associated public book data through the owner tag.

This makes the next request observe the new public state rather than relying on the time-based fallback. Keep existing path revalidation where it serves the owner's interactive UI.

Alternative considered: only use time-based revalidation. That could leave a previously visible collection or book available after its owner hides it, so it is insufficient for privacy-sensitive changes.

### Do not add edge-runtime code

The existing single-instance Node deployment and native SQLite driver fit Next's built-in cache. Keep database access in the Node.js render/data layer; do not move it to Proxy or an Edge runtime.

## Risks / Trade-offs

- **A requester-aware result is accidentally cached** → Cache only public-only helpers whose database query requires visible ownership; keep owner-specific reads outside cached scopes.
- **A hide or delete leaves stale public content** → Apply owner/global/book tags to every relevant cached data helper and invalidate them in the same server action that commits the mutation.
- **A sitemap or metadata path bypasses the visibility check** → Build all dynamic crawler output from the same public-only helpers and test hidden records against both page routes and sitemap output.
- **The production canonical host is unknown** → Read it from `SITE_URL` and avoid a guessed fallback that could publish incorrect canonical URLs.

## Migration Plan

No schema or data migration is required. Set `SITE_URL` to the canonical production origin before deployment, then deploy the metadata and cache changes together. Rollback consists of reverting the change; the underlying collection visibility and book data remain unchanged.

## Open Questions

- What production origin should be assigned to `SITE_URL`? This deployment value does not change the implementation plan, but it must be configured before release.
