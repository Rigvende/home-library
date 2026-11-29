# User Interface Contract: Reading Library

**Date**: 2026-11-29  
**Plan**: [plan.md](../plan.md)  
**Spec**: [spec.md](../spec.md)

This feature exposes a human-facing web interface and no new public JSON API. The routes below describe the visible user contract; mutations remain behind authenticated server actions.

## Routes

| Route | Access | Contract |
|---|---|---|
| `/` | Public | Introduces the library and links to sign-in or registration |
| `/login` | Public | Accepts username and password; invalid credentials produce clear feedback without revealing whether an account exists |
| `/register` | Public | Collects the new unique username and password while retaining the existing name and email account fields |
| `/library` | Signed-in owner | Shows the current user's books, an add-book action, and a checked-by-default "Hide my collection" checkbox |
| `/library/new` | Signed-in owner | Shows the book form; title and author are required, annotation, page count, published year, and comment are optional |
| `/books/[id]` | Owner or signed-in viewer of a visible collection | Shows all available book details; edit and delete controls appear only for the owner |
| `/discover` | Signed-in user | Provides clickable links to non-hidden collections; hidden collections are not listed |
| `/users/[username]` | Owner or signed-in viewer of a visible collection | Shows the user's collection read-only to visitors; a hidden collection reveals no book details to non-owners |

## Form and Action Behavior

- Registration rejects a duplicate normalized username and displays a field-level or form-level error.
- Book creation and updates trim title and author, reject either when empty, and reject non-positive/non-whole page counts or publication years outside the allowed range.
- Book creation, update, and deletion derive the owner ID from the authenticated session; a submitted user ID is never trusted.
- The collection visibility checkbox reflects the stored state and saves the owner's new state. Visitors cannot change it.
- A hidden collection remains unavailable through direct navigation and previously issued links.
- Errors preserve entered form values where possible and do not disclose another user's existence or private records.

## Theme and Accessibility

- All screens use semantic Tailwind color utilities generated from `@theme inline` tokens in `app/globals.css`.
- Use only the requested white, black, and gray palette; avoid conflicting color literals and dark-mode variants.
- Maintain at least 4.5:1 contrast for normal text and 3:1 for large text.
- Inputs have visible labels, required fields are identified, controls remain keyboard-operable, and validation feedback is announced in the form context.
- Layouts keep required content and actions usable at narrow, medium, and wide viewports.
