<!--
Sync Impact Report:
- Version change: 1.0.0 -> 1.1.0
- Modified principles: none
- Added principles: VI. Clean Code, VII. Simple User Experience,
  VIII. Responsive Design, IX. Minimal Dependencies
- Added sections: Platform and Dependency Constraints
- Removed sections: none
- Follow-up TODOs: Ratification date is unknown and retained as TODO(RATIFICATION_DATE)
-->

# Home Library Constitution

## Core Principles

### I. Test-Driven Quality (NON-NEGOTIABLE)

Behavior changes MUST begin with a focused failing test that specifies the expected
outcome. Implementation then proceeds until the test passes, followed by a refactor
without changing behavior. Unit, integration, and end-to-end tests MUST remain isolated,
deterministic, and repeatable.

This principle prevents defects by defining observable behavior before implementation and
keeps the test suite trustworthy through repeatable isolation.

### II. Automated Verification

Every application change MUST pass the relevant lint, type-check, build, and test commands
before merge. New or modified behavior MUST include regression coverage; a test suite SHALL
not be weakened, skipped, or deleted to make a change pass. CI is the authoritative merge
gate when CI results differ from local results.

Automated verification provides an objective, reproducible check across environments and
development sessions.

### III. Maintainable Architecture

Code MUST have a clear responsibility and expose the smallest practical public interface.
Cross-cutting concerns MUST use existing project patterns or a documented shared helper;
duplicated infrastructure SHALL NOT be introduced without a stated maintainability benefit.
Dependencies and abstractions MUST be added only when a real, current requirement warrants
them.

Small interfaces and consistent boundaries reduce cognitive load and make behavior easier to
change safely.

### IV. Readable, Typed, and Documented Code

Production code MUST use explicit, accurate types at module boundaries and SHALL avoid
unnecessary casts or unchecked dynamic values. Names, control flow, and public behavior
MUST be understandable without reconstructing hidden state. Directly related documentation
MUST be updated with behavioral or API changes, and non-obvious logic MUST include concise
clarification.

Readability and precise types shorten review time and lower the risk of incorrect reuse.

### V. Simple, Focused Changes

Implementations MUST solve the requested problem and SHALL NOT introduce unrelated
refactoring, speculative features, or broad rewrites. Prefer the smallest complete change,
preserve existing behavior unless a change is explicitly required, and validate that the
change is complete through focused tests and builds.

Focused changes are easier to review, verify, and revert while reducing unintended regressions.

### VI. Clean Code (NON-NEGOTIABLE)

Code MUST be cohesive, explicit, and free of avoidable complexity. Functions and components
MUST do one named responsibility; names MUST describe behavior; dead code, hidden side
effects, and speculative abstractions MUST NOT be retained. Each change MUST leave the
affected code clearer than it found it without introducing unrelated rewrites.

Clean code is mandatory because it makes testing, review, debugging, and safe evolution
possible at low cognitive cost.

### VII. Simple User Experience (NON-NEGOTIABLE)

Every interface MUST minimize required decisions, steps, and explanatory text while
preserving complete, understandable task feedback. Navigation, labels, errors, loading
states, and actions MUST follow consistent, recognizable patterns. Features that do not
resolve a current user need SHALL NOT add UI complexity.

Simple UX keeps software learnable and prevents interface novelty from becoming friction.

### VIII. Responsive Design (NON-NEGOTIABLE)

Every user-facing view MUST adapt to common mobile, tablet, and desktop viewports without
loss of content or required actions. Layout and interaction behavior MUST be verified at
narrow, medium, and wide widths. Horizontal scrolling, truncated required controls,
unreadable text, and unreachable actions SHALL NOT be accepted.

Responsive design ensures the application remains usable across the devices people use.

### IX. Minimal Dependencies (NON-NEGOTIABLE)

Every dependency MUST solve a documented current requirement that cannot be met more
simply with project code or existing dependencies. Existing dependencies MUST be preferred
before alternatives are evaluated. A dependency MAY be added only after documenting its
scope, maintenance cost, license, and replacement or removal plan. Dependencies SHALL NOT
be added for convenience when platform or existing-library capabilities are sufficient.

Minimal dependencies reduce supply-chain, upgrade, bundle, and maintenance risk.

## Platform and Dependency Constraints

These constraints supersede conflicting implementation guidance, conventions, preferences,
and local practices:

- The project MUST use Next.js `16.3.4`, React `19.2.8`, and React DOM `19.2.8`, exactly as
  declared in `package.json`.
- The project MUST use Tailwind CSS within the declared `^4` dependency range and the
  `@tailwindcss/postcss` `^4` integration declared in `package.json`.
- Framework or styling major/minor upgrades require an explicit constitution amendment and
  verification of all affected behavior.
- Any newly introduced dependency MUST pass the Minimal Dependencies principle and MUST be
  recorded in the package manifest.

## Testing and Quality Standards

- Tests MUST cover the externally visible behavior and critical failure paths of changed code.
- Test data and test environment setup MUST be explicit, isolated, and cleaned up after use.
- Test names MUST identify the behavior under test; assertions MUST verify outcomes rather
  than implementation details.
- A known failing test MUST not be merged as an accepted workaround.
- Lint and build failures caused by a change MUST be fixed in that change.
- Performance, security, accessibility, or data-integrity requirements discovered during work
  MUST become testable acceptance criteria before implementation proceeds.

## Development Workflow

- Every change MUST be scoped to a concrete requirement and reviewed against this constitution.
- Pull requests MUST include the intent of the change, relevant verification commands, and
  outcomes. Reviewers MUST verify tests, maintainability, and unintended behavior changes.
- Complexity beyond the smallest viable design MUST be justified by a current requirement,
  measurable constraint, or identified maintenance burden.
- Dependabot, framework, dependency, or generated-file updates MUST preserve the project
  behavior and pass the same verification gates.
- Constitution amendments MUST document rationale, version impact, migration considerations,
  and affected principles or sections.

## Governance

This constitution supersedes informal project practices. It governs repository contributions,
code review, testing policy, maintainability decisions, UX, responsiveness, and dependencies.
The principles marked NON-NEGOTIABLE and this constitution as a whole supersede conflicting
guidance, templates, examples, scripts, preferences, and existing implementation patterns.

Amendments require a documented proposal, repository review, and an explicit migration plan
for existing work. Every amendment MUST update the constitution version, ratification/amendment
dates, and Sync Impact Report.

Semantic versioning applies:

- MAJOR: removing or redefining a principle or governance rule incompatibly.
- MINOR: adding a principle or section or materially expanding existing guidance.
- PATCH: clarifying wording or making non-semantic refinements.

Compliance is reviewed for every pull request and at least when project structure or
verification tooling materially changes. A reviewer MAY require additional tests or a design
rework when a change conflicts with these rules. Runtime guidance may supplement this
constitution but SHALL NOT weaken it.

**Version**: 1.1.0 | **Ratified**: TODO(RATIFICATION_DATE): Determine the original adoption date | **Last Amended**: 2026-11-28
