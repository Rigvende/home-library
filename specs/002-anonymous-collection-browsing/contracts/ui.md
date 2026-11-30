# User Interface Contract: Anonymous Collection Browsing

This feature adds no external API. Its public contract is the behavior of the existing web routes.

## Public read routes

| Route | Anonymous visitor | Signed-in visitor |
|---|---|---|
| `/discover` | Lists all non-hidden collections | Retains existing discovery behavior, including excluding the viewer's own collection |
| `/users/{username}` | Shows a non-hidden collection and available book details; hidden or unknown collections appear unavailable | Shows non-hidden collections; the owner may still view their own hidden collection |
| `/books/{id}` | Shows a personal book's available details only when its owner collection is non-hidden; otherwise appears unavailable | Retains current owner and visible non-owner read behavior; owner-only controls remain owner-only |

Unavailable or hidden collection and book links MUST NOT reveal the hidden record's contents. Use the existing not-found behavior for inaccessible direct links.

## Account-only routes and actions

- `/library`, `/shelves`, and `/api/library/*` remain protected by authentication.
- A visitor following an account-only route is sent to sign in.
- Book, collection-visibility, shelf, and book-shelf-association server actions require an authenticated owner and MUST NOT mutate data for an anonymous visitor.
- Shelf names and shelf membership are private account data; they are not included in anonymous collection or book views.
- Anonymous pages provide sign-in and registration navigation; they do not render owner mutation controls or sign-out controls.

## Displayed data

- Collection pages show the owner's public display name and username and the available book summaries.
- Book detail pages show the available public book fields defined in [data-model.md](../data-model.md).
- Email addresses, password hashes, and hidden collection contents are never included in anonymous page data.

## Navigation

- Anonymous visitors can move between discovery, non-hidden collections, and books.
- Visitors can choose sign-in or registration from the public navigation.
- Signed-in navigation and all existing owner workflows remain available as before.
