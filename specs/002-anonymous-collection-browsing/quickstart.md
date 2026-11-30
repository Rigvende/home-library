# Quickstart and Validation: Anonymous Collection Browsing

**Date**: 2026-11-30
**Plan**: [plan.md](./plan.md)
**Data model**: [data-model.md](./data-model.md)
**UI contract**: [contracts/ui.md](./contracts/ui.md)

This guide verifies public read access without changing existing collection or book records.

## Prerequisites

- Node.js and dependencies installed for the repository.
- A local `.env.local` with a private `AUTH_SECRET` and a writable SQLite `DATABASE_URL` (or the existing `./data/library.db` default).
- A database with the existing schema and at least two test accounts, a book, and both hidden and non-hidden collections.
- Use an isolated database for manual checks when possible; automated SQLite tests use temporary databases and must not touch the developer's library database.

No schema migration is required for this feature.

## Start the application

```powershell
npm run dev
```

Open `http://localhost:3000`. If test accounts are not available, register two accounts and use one to add a book and reveal its collection. Keep another collection hidden for the denial checks.

## Automated checks

```powershell
npm run test
npm run typecheck
npm run lint
npm run build
```

The focused regression coverage should verify:

1. Anonymous discovery returns all and only non-hidden collections.
2. Anonymous direct collection and book reads succeed for visible records and fail for hidden or unknown records.
3. Anonymous results omit email, password hash, owner foreign key, and other non-public fields.
4. Signed-in owner access to a hidden own collection and signed-in non-owner access to visible collections remain unchanged.
5. Existing book create/update/delete, collection-visibility, shelf create/delete, and book-shelf association actions remain authenticated and owner-scoped.

## Manual acceptance walkthrough

1. Reveal one test account's collection and leave another test account's collection hidden.
2. Open a private browsing window with no session and navigate to `/discover`. Confirm the revealed collection is listed and the hidden one is absent.
3. Open the revealed collection and a book detail link. Confirm available book information is shown, with no email address, credential data, or owner controls.
4. Open a direct link to the hidden collection and one of its books. Confirm neither reveals collection or book information.
5. Confirm the anonymous navigation offers sign-in and registration. Attempt to visit `/library` and `/shelves`; confirm sign-in is required and shelf data is not exposed on public pages.
6. With no session, attempt direct book, visibility, shelf creation/deletion, and book-to-shelf assignment actions; confirm they are refused and leave data unchanged.
7. Sign in as the collection owner and confirm existing book, visibility, and shelf management works. Sign in as a different user and confirm a visible collection remains read-only and a hidden collection remains unavailable.
8. Verify discovery, collection, and book-detail pages at narrow, medium, and wide viewport widths; confirm navigation and content remain usable without horizontal overflow.

## Expected outcome

- Anonymous visitors can discover and read all non-hidden collections and their available book information.
- Hidden collections remain undisclosed to visitors and non-owners, including through direct links.
- No anonymous request changes collection, book, shelf, or book-shelf association data.
- Signed-in owner and non-owner behavior remains consistent with the existing access rules.
