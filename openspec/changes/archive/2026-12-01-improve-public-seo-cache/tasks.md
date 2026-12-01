# Tasks

## 1. Public Data Caching

- [x] 1.1 Add visibility-filtered cached data helpers for discovery, visible collections, and public book details using Cache Components, a short `cacheLife` profile, and public-data tags; verify integration tests cover visible and hidden collections, safe public fields, and owner-specific uncached reads.

## 2. Mutation Invalidation

- [x] 2.1 Invalidate the relevant global, per-owner, and per-book tags immediately after book create, edit, status, removal, and collection visibility actions; verify tests show subsequent anonymous reads and sitemap data reflect each mutation, including hiding a previously visible collection.

## 3. Search Metadata and Sitemap

- [x] 3.1 Set `metadataBase` from `SITE_URL` and add page-specific titles, descriptions, canonical URLs, and social-sharing metadata for the home, discovery, visible collection, and public book pages; mark reachable private account pages not indexable and verify metadata tests cover public and private routes.
- [x] 3.2 Add App Router sitemap and robots metadata routes using the public-only data helpers; verify sitemap tests include the home, discovery, visible collections, and their books while excluding hidden and private URLs.
- [x] 3.3 Document that production must set `SITE_URL` to the canonical origin; verify the example environment file and deployment guidance distinguish the local example URL from the production value.

## 4. Integration Verification

- [x] 4.1 Run `npm test`, `npm run typecheck`, and `npm run build`; verify the combined output uses the configured canonical origin and does not expose hidden collection URLs.
