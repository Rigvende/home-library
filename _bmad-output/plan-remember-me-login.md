---
title: 'Add remember-me option to login'
type: feature
ticket: ''
created: '2026-12-01'
status: complete
baseline_revision: '52d234b36d40c407ba787b4ddd3224ec495541ff'
route: full
route_source: auto
risk: medium
review: ''
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context:
  - '{project-root}/AGENTS.md'
  - '{project-root}/baseline.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The login form has no Remember me control, so users cannot choose whether a successful login should persist beyond the current browser session.

**Approach:** Add a login-only, unchecked-by-default checkbox. When checked, keep the Auth.js session persistent for up to 30 days; when unchecked, use a browser-session cookie that expires when the browser closes. Never store a raw password in application-managed browser storage.

**Success signal:** The checkbox changes only session persistence; credential validation and the successful-login redirect continue to work.

**Always:** Preserve credential checks, login errors, and the `/library` redirect. Keep registration's automatic sign-in behavior unchanged. Preserve HttpOnly, SameSite, path, and production Secure cookie protections.

**Never:** Store a password in local storage, session storage, or another application-managed browser store. Do not change registration, the database schema, or the baseline.

</frozen-after-approval>

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Remembered login | Valid username/password; checkbox checked | User reaches `/library`; session cookie persists across browser restarts and expires within 30 days | Existing sign-in errors remain |
| Session-only login | Valid username/password; checkbox unchecked | User reaches `/library`; session cookie has no persistent expiry and remains a browser-session cookie after Auth.js refreshes it | Existing sign-in errors remain |
| Invalid login | Invalid credentials; either checkbox state | User remains signed out; no authenticated session is issued | Existing invalid-credentials message remains |
| Registration | Valid new-account form | Registration auto-signs in as before; no remember-me control is added to registration | Existing registration behavior remains |

## Code Map

- `components/auth-form.tsx` -- shared login/registration UI; add the checkbox only when `mode === "login"`.
- `app/actions/auth.ts` -- parses login FormData and calls Auth.js `signIn`; carry the selected value without changing registration.
- `auth.ts` -- credentials provider validates username/password and creates the signed JWT user data.
- `auth.config.ts` -- JWT/session callbacks and session strategy; preserve the preference so middleware can select cookie persistence.
- `types/next-auth.d.ts` -- current augmentation adds session/JWT IDs; extend types for the session preference if needed.
- `proxy.ts` -- `auth` middleware refreshes session cookies on matched routes; keep unchecked cookies session-only after refresh.
- `lib/auth-login.ts` and `lib/auth-session-cookie.ts` -- validate the Auth.js login redirect and apply session-only cookie persistence.
- `node_modules/@auth/core/src/lib/init.ts` and `node_modules/@auth/core/src/lib/actions/session.ts` -- installed Auth.js defaults to 30 days and renews JWT cookies; passing a sign-in flag alone does not alter cookie expiry.
- `tests/integration/auth.test.ts` and `tests/integration/actions.test.ts` -- current auth and server-action tests; extend focused coverage for persistence selection and unchanged invalid-login behavior.

## Tasks & Acceptance

**Execution:**
- [x] `components/auth-form.tsx` -- add an unchecked login-only checkbox named `rememberMe`; keep it out of registration and preserve autocomplete behavior.
- [x] `app/actions/auth.ts`, `auth.ts`, `auth.config.ts`, `types/next-auth.d.ts` -- pass the choice through credential sign-in and the signed JWT/session; default missing values to the existing persistent behavior for registration and older sessions.
- [x] `proxy.ts` and the login action -- apply the selected persistence policy to the session-token cookie both after sign-in and when middleware refreshes it; preserve security attributes and unrelated Auth.js cookies.
- [x] `tests/integration/auth.test.ts`, `tests/integration/actions.test.ts` -- cover persistence defaults, session-only refresh cookies, invalid-login redirects, and unchanged registration behavior.

**Acceptance Criteria:**
- Given valid credentials and Remember me checked, when login succeeds, then the user reaches `/library` and the HttpOnly session cookie persists for no more than 30 days.
- Given valid credentials and Remember me unchecked, when login succeeds and protected pages refresh the session, then the session cookie remains browser-session-only and the user still reaches `/library`.
- Given invalid credentials, when either checkbox state is submitted, then the user remains signed out and sees the existing error.
- Given a valid registration, when account creation completes, then its existing automatic sign-in behavior is unchanged and no checkbox is shown.
- Given either login choice, when storage is inspected, then no raw password is saved by the application.

## Implementation Notes

The change touches the form, server action, Auth.js callbacks, middleware, types, and tests; per-login cookie lifetime needs coordinated handling across sign-in and session refresh.

## Plan Change Log

## Review Triage Log

## Design Notes

Auth.js currently uses a fixed 30-day JWT/session-cookie expiry, and `proxy.ts` refreshes matched sessions. A checkbox passed only to `signIn` will not change that policy. Carry the preference in the signed JWT/session, then ensure the session-token cookie is non-persistent for unchecked logins both on initial sign-in and on middleware refresh. Checked logins, registration auto-sign-in, legacy tokens without the preference, and all non-session cookies retain current behavior.

## Verification

**Commands:**
- `node --import tsx --test tests/integration/auth.test.ts tests/integration/actions.test.ts` -- expected: existing auth behavior and focused persistence coverage pass.
- `npm.cmd run typecheck` -- expected: no type errors.
- `npm.cmd run lint` -- expected: no lint errors.
- `npm.cmd run build` -- expected: production build succeeds.

**Results:** Full test suite (27 tests), typecheck, lint, and production build pass. A regression test verifies that Proxy passes the configured Auth.js secret when decoding the session token. The build reports a dynamic-filesystem tracing warning in `db/index.ts`.
