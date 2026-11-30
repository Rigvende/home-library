# Research: Home Library Project Baseline

## Context

This feature is a documentation-only baseline for the existing application. The repository and constitution already fix its framework and dependencies; this plan does not choose, upgrade, or replace them. The installed Next.js 16.3.4 documentation was checked to accurately describe the browser-facing form and access-control boundaries.

## Decision 1: Describe forms and mutations as user-facing contracts

**Decision**: Record each form's inputs, validation outcomes, visible success/error feedback, and resulting view in the UI contract. Do not define a separate public application API for this baseline.

**Rationale**: The product's normal user interface is composed of browser pages and forms. The installed Next.js documentation describes Server Functions as invocable through forms and notes that actions can also be reached by direct POST requests. Therefore the product contract must include both what the form shows and the requirement that its actions independently verify authorization. The form guide also documents server-side validation and returning field feedback to the user.

**Sources**:

- [Next.js: Mutating Data](https://nextjs.org/docs/app/getting-started/mutating-data) explains form invocation and warns that Server Functions are directly reachable, so authentication and authorization must be checked in the function. Checked against the installed Next.js 16.3.4 documentation.
- [Next.js: Forms](https://nextjs.org/docs/app/guides/forms) describes form inputs, server-side validation, validation feedback, and pending states. Checked against the installed Next.js 16.3.4 documentation.

**Alternatives considered**:

- Define a REST or other external API contract: not appropriate because the baseline does not define an external API.
- Specify only visible controls and omit server-side outcomes: rejected because requests can reach mutation actions without using those controls.

## Decision 2: Specify access by both reader identity and collection visibility

**Decision**: Document page-view and mutation rules separately: owners manage their own books; visitors and non-owners read only visible collections; each mutation must be authorized for the specific resource; public views omit private account fields.

**Rationale**: Authentication answers who the requester is, while authorization determines which resource they can access or change. The installed Next.js authentication and data-security guides distinguish these checks and recommend rechecking authorization in server actions rather than relying on rendered UI alone. The visible-collection contract must also bound the returned information to what visitors are allowed to see.

**Sources**:

- [Next.js: Authentication](https://nextjs.org/docs/app/guides/authentication) separates authentication, session management, and authorization, and discusses checks at page and action boundaries. Checked against the installed Next.js 16.3.4 documentation.
- [Next.js: Data Security](https://nextjs.org/docs/app/guides/data-security) says page-level checks do not protect server actions and calls for authentication and resource-authorization checks in each action. Checked against the installed Next.js 16.3.4 documentation.
- [Next.js: Server Actions and Mutations](https://nextjs.org/docs/app/guides/server-actions) treats actions as untrusted entry points, calls for input validation and constrained return values, and states that action arguments must not be trusted as proof of resource ownership. Checked against the installed Next.js 16.3.4 documentation.

**Alternatives considered**:

- Treat a hidden or absent edit control as sufficient access control: rejected because a visitor can call the mutation entry point without the rendered UI.
- Return full account or database records to public views: rejected because the public contract needs only visible owner and book details.

## Fixed Project Context

- The package manifest and constitution fix the existing framework versions and dependencies; no alternatives were evaluated because choosing a new stack is outside this baseline.
- SQLite is the existing local storage choice. No storage migration or new data model is proposed; `data-model.md` expresses the user-facing entities and constraints.
- No extra throughput, concurrent-user, or latency requirement is stated in the specification. The plan retains the user-facing completion targets in the specification rather than inventing infrastructure targets.
