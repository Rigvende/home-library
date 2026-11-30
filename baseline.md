# Home Library: Shared Methodology Baseline

## Purpose

Use this document as the same product input when comparing outputs from Spec Kit,
OpenSpec, and BMAD. Each methodology must work from the same scope, requirements,
assumptions, and success criteria. Compare the completeness and traceability of the
resulting artifacts, not differences in product scope.

This is a descriptive baseline of the existing Home Library product. It does not
authorize application implementation or deployment work.

## Project Idea

Home Library lets readers maintain a personal record of books and reading progress.
Readers can manage their own books, search and filter their collection, and choose
whether other people can discover and read it. Visitors can read visible collections
without signing in; hidden collections remain private.

## Scope

### Included

- Account registration, sign-in, and sign-out.
- Owner-managed personal book collections: add, view, edit, and remove books.
- Required title and author; optional cover URL, annotation, page count, publication
  year, and owner comment.
- Reading status (unread, reading, or read) and optional whole-number rating from 1
  through 5.
- Search by title or author, filter by reading status, and counts by status.
- Collections hidden by default, with visibility controlled by their owner.
- Anonymous discovery and read-only access to visible collections and available book
  details.
- Private account data, understandable validation and access-denied feedback, empty
  states, and responsive views.

### Out of Scope

- Shelf creation, shelf browsing, or a complete shelf-management journey.
- A public book catalog or book-recommendation workflow.
- Following, discussion, or comments from other readers.
- Password recovery, account deletion, or third-party sign-in.
- Import/export, reading goals, notifications, or household libraries.
- New application architecture, product implementation, or deployment work.

## Inputs

| Action | Inputs and constraints |
|---|---|
| Register | Required name, unique username, unique email, and password of at least 6 characters. |
| Sign in | Username and password; invalid credentials must not grant access. |
| Add or edit a book | Required title and author; optional cover URL, annotation, page count, publication year, owner comment, reading status, and rating. |
| Validate book details | Page count is a positive whole number; publication year is a whole number from 1 through the current year; status is unread, reading, or read; optional rating is a whole number from 1 through 5. |
| Find books | Search text matches title or author; an optional status filter narrows the owner's results. |
| Set collection privacy | Owner chooses hidden or visible; collections start hidden. |
| Discover a collection | Visitor opens discovery or a collection link; only visible collections and their available book details are readable. |

## Expected Outputs

- Successful registration or sign-in opens the reader's personal library. Invalid or
  duplicate account inputs show understandable feedback and do not grant unauthorized
  access.
- Book changes appear accurately in the owner's library. Invalid values are identified
  and are not saved.
- The owner can see their books, total/read/reading/unread counts, search and status
  filters, and clear empty-library or no-match messages.
- Visible collections appear in discovery and can be read anonymously without exposing
  credentials or enabling changes.
- Hidden collections and their book details are not disclosed through discovery or
  direct links.
- Refused unauthorized changes leave data unchanged.
- Required content and actions remain usable at narrow, medium, and wide viewports
  without horizontal scrolling.

## Functional Requirements

- **FR-001**: Allow registration with a name, unique username, unique email, and
  password of at least 6 characters.
- **FR-002**: Allow account holders to sign in and out; refuse invalid credentials.
- **FR-003**: Provide a personal collection and restrict book changes to its owner.
- **FR-004**: Require a book title and author; support the specified optional book
  details.
- **FR-005**: Enforce page-count, publication-year, reading-status, and rating rules.
- **FR-006**: Allow owners to view, add, edit, and remove their books and show saved
  details accurately.
- **FR-007**: Support title/author search and reading-status filtering in the owner's
  collection.
- **FR-008**: Show total books and unread, reading, and read counts.
- **FR-009**: Keep collections hidden by default; allow the owner to change visibility
  and confirm the saved state.
- **FR-010**: Allow anonymous visitors to discover and read visible collections and
  available book details.
- **FR-011**: Keep hidden collections and book details undisclosed to visitors and
  non-owners, including through direct links.
- **FR-012**: Refuse visitor and non-owner attempts to change another person's books
  or privacy setting.
- **FR-013**: Exclude passwords, password hashes, and private account contact details
  from public information.
- **FR-014**: Show clear empty states for an empty library, empty discovery results,
  and searches or filters with no matches.
- **FR-015**: Give understandable feedback for invalid submissions and refused actions
  without silently changing data.
- **FR-016**: Adapt every user-facing view to narrow, medium, and wide viewports without
  hiding required content/actions or requiring horizontal scrolling.

## Success Criteria

- **SC-001**: At least 90% of first-time participants register, add a book, and find
  it in their library on the first attempt within 2 minutes.
- **SC-002**: Valid required and optional book fields save and display accurately;
  invalid values are rejected without saving.
- **SC-003**: Search and status-filter results contain exactly the matching owner
  records, and displayed status totals match saved records.
- **SC-004**: Anonymous visitors can discover visible collections; hidden collections
  and book details remain undisclosed through discovery and direct links.
- **SC-005**: Visitors and non-owners cannot change another reader's books or privacy;
  refused attempts leave the original data unchanged.
- **SC-006**: At least 95% of first-time participants find a visible collection and
  open a book's available details within 30 seconds without signing in.
- **SC-007**: Primary journeys remain usable at narrow, medium, and wide viewport sizes,
  with required actions accessible and no horizontal scrolling.

### Participant Measurement Protocol

Measure SC-001 and SC-006 with separate cohorts of 20 participants each. Participants
must be new to Home Library, with no prior exposure to the application or coaching.
Allow one attempt per participant. Record an anonymous participant ID, criterion,
pass/fail, elapsed time, study date, and browser/device environment.

- **SC-001**: Start timing when the registration form is ready. A participant passes by
  registering, adding a book, and finding it in their library on the first attempt
  within 2 minutes and without assistance. Pass threshold: 18 of 20.
- **SC-006**: Start signed out with at least one visible test collection and book;
  timing begins when discovery is ready. A participant passes by finding a visible
  collection and opening available book details on the first attempt within 30 seconds,
  without signing in or receiving assistance. Pass threshold: 19 of 20.

Report each criterion's numerator and denominator. Do not count coached participants or
participants who have previously seen the application as first-time successes.

## Assumptions

- The baseline describes current user-facing behavior; it does not prescribe a
  technology choice or authorize changes to application code.
- Anonymous visitors may read visible collections but must register and sign in to
  manage a personal library.
- Collection visibility applies to its book details; credentials and private account
  contact details are never public.
- Book comments are owner-written notes, not comments from other readers.
- Complete shelf-management and public-catalog journeys are not required for this
  baseline.

## Comparison Boundary

Give each methodology the same project idea, scope, inputs, outputs, functional
requirements, success criteria, assumptions, and out-of-scope list in this document.
Assess whether its artifacts preserve those boundaries, trace requirements to
verifiable acceptance criteria and tasks, and make dependencies and validation clear.
Do not treat this document or the verification plan as authorization to change
application behavior. Record mismatches for a separately scoped implementation effort.

## Hybrid Methodology Layout

This repository intentionally keeps methodology-specific artifacts in their native
locations. Do not move or merge these directories:

- Spec Kit artifacts remain under
  [specs/](./specs/003-reading-library-baseline/).
- OpenSpec uses its standard root-level
  [openspec/](./openspec/) directory: current capability specs live in
  [openspec/specs/](./openspec/specs/), and proposed or in-progress changes live in
  [openspec/changes/](./openspec/changes/).
- [openspec/config.yaml](./openspec/config.yaml) explains the shared-baseline
  relationship to OpenSpec workflows.
- BMAD Method v7 skills for GitHub Copilot live under
  [.agents/skills/](./.agents/skills/); project configuration and team
  customizations use BMAD's native [_bmad/](./_bmad/) directory, and planning
  artifacts use BMAD's default `_bmad-output/` directory. Keep `baseline.md` as the
  shared, read-only product source and follow BMAD's standard locations rather than
  renaming them to `bmad/`.

Use this baseline as the common comparison input. The Spec Kit and OpenSpec
artifacts are methodology-specific representations; if they disagree with this
baseline during comparison, record the drift rather than silently changing the
shared scope.

## Detailed Artifacts

The following artifacts provide methodology-specific detail and supporting
verification. The participant protocol is described in the quickstart.

- [Feature specification](./specs/003-reading-library-baseline/spec.md)
- [Implementation plan](./specs/003-reading-library-baseline/plan.md)
- [Data model](./specs/003-reading-library-baseline/data-model.md)
- [UI contract](./specs/003-reading-library-baseline/contracts/ui.md)
- [Quickstart and participant protocol](./specs/003-reading-library-baseline/quickstart.md)
- [Verification tasks](./specs/003-reading-library-baseline/tasks.md)
- [OpenSpec current-state capabilities](./openspec/specs/)
- [OpenSpec change proposals](./openspec/changes/)
- [BMAD project defaults](./_bmad/config.toml)
- [BMAD shared project configuration](./_bmad/custom/config.toml)
- [BMAD shared baseline rules](./_bmad/custom/rules.toml)
