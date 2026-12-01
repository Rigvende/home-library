# Proposal

## Why

Home Library currently provides generic site-level metadata but no route-specific search metadata or sitemap for its public pages. Adding crawler-friendly metadata and a lightweight cache for public content can improve discoverability and response speed, provided visibility changes and book edits cannot leave hidden or stale information exposed.

## What Changes

- Add page-specific metadata for the home, discovery, visible collection, and public book pages, including canonical and social-sharing metadata.
- Add crawler metadata and a sitemap that includes only pages intended to be public; visible collections and their book details are indexable, while hidden collections and private account pages are excluded.
- Cache only visibility-filtered public collection and book data with a short time-based fallback and tagged invalidation. Invalidate affected public data immediately after book changes or collection visibility changes.
- Keep owner-aware and private library data outside the public cache. Do not add a separate edge function or change the shared product baseline.
- Treat the canonical production origin as a deployment input that must be configured; do not assume or hard-code a URL.

## Capabilities

### New Capabilities

- `search-metadata`: Define page metadata and crawler-facing sitemap and indexing behavior for Home Library's public pages.

### Modified Capabilities

- `collection-discovery`: Define which visible collection and book pages are indexable and ensure hidden content is removed from public cached and crawlable results after visibility changes.
- `personal-library`: Ensure edits and removals to books in visible collections are reflected promptly in cached public collection and book pages.

## Impact

- Affected areas include the root metadata layout, public discovery/collection/book routes, sitemap and robots metadata routes, public collection data access, book and visibility server actions, and related tests.
- Uses the existing Next.js Cache Components and SQLite setup; no new dependency or edge runtime is proposed.
- The production canonical origin remains an open deployment configuration value.
