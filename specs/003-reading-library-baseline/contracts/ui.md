# User-Facing Contract: Home Library

This is a browser-facing web application, not a separately specified public API. The contract records the user-visible inputs, outcomes, and access rules that methodology outputs should preserve.

## Account Access

### Register

- **Input**: Name, unique username, unique email, and password of at least 6 characters.
- **Success**: Create the account, sign the reader in, and open their personal library.
- **Failure**: Keep the visitor unauthenticated and show a useful message for missing/invalid or already-used details.

### Sign in and sign out

- **Sign-in input**: Username and password.
- **Sign-in success**: Open the reader's personal library.
- **Sign-in failure**: Deny access and show a generic invalid-credentials message.
- **Sign-out**: End the signed-in session and return to the public entry point.

## Personal Library

- **Audience**: Signed-in owner.
- **Information**: Owned books, total/read/reading/unread counts, title/author search, status filter, and collection visibility state.
- **Actions**: Add a book, open its details, edit or remove it, search/filter the list, and change collection visibility.
- **Empty state**: Explain that the library is empty and offer the add-book action.
- **No-match state**: Explain that the search or status filter has no matches and allow the reader to change or clear filters.

## Add or Edit a Book

- **Input**: Required title and author; optional cover URL, reading status, 1-5 rating, annotation, page count, publication year, and owner comment.
- **Success**: Save the record in the signed-in owner's library and show the saved book details.
- **Validation failure**: Identify the field to correct; do not save invalid data.
- **Authorization**: A visitor or non-owner cannot create, edit, or remove another person's book.

## Discover and Read a Collection

- **Audience**: Anonymous visitor or signed-in reader.
- **Discovery output**: Visible collections only; the signed-in reader's own collection is managed from their personal library.
- **Collection output**: Owner's display name and available book records, including available descriptions and ratings.
- **Book detail output**: Available book details without account email or password information.
- **Authorization**: A visitor or non-owner has read-only access. Attempts to change another reader's collection or books are refused without changing data.
- **Hidden or missing resource**: Do not reveal collection or book details. A hidden collection remains unavailable through a previously copied link.

## Collection Privacy

- **Initial state**: Hidden.
- **Input**: Owner selects hidden or visible.
- **Success**: Save the selection, reflect the current setting, and confirm the result.
- **Visibility effect**: Visible collections appear in discovery and can be read anonymously; hidden collections and their book details are not disclosed to visitors or non-owners.

## Responsive Behavior

Primary screens and required controls remain readable and usable at narrow, medium, and wide viewport sizes. Required content and actions are not lost or made inaccessible, and horizontal scrolling is not required.
