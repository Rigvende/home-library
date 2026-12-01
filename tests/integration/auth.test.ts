import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/better-sqlite3";
import test from "node:test";
import { encode } from "next-auth/jwt";
import { NextRequest } from "next/server";
import { authConfig, shouldPersistSession } from "../../auth.config";
import * as schema from "../../db/schema";
import { isSuccessfulLoginRedirect } from "../../lib/auth-login";
import {
  hasSessionOnlyAuthSession,
  makeSessionOnlyResponse,
} from "../../lib/auth-session-cookie";
import { createLibrarySchema, withTestDatabase } from "../helpers/sqlite";
import {
  createUserWithUsername,
  findUserByUsername,
  normalizeUsername,
} from "../../lib/username";

test("username normalization trims whitespace and lowercases input", () => {
  assert.equal(normalizeUsername("  ReadER  "), "reader");
});

test("normalized usernames are unique and credential lookup uses username", async () => {
  await withTestDatabase((database) => {
    createLibrarySchema(database);
    const testDb = drizzle(database, { schema });
    createUserWithUsername(testDb, {
        username: " Reader ",
        email: "reader@example.test",
        passwordHash: "test-hash",
        name: "Reader",
    });

    assert.throws(() =>
      createUserWithUsername(testDb, {
          username: "READER",
          email: "another@example.test",
          passwordHash: "another-test-hash",
          name: "Another Reader",
      }),
    );

    assert.deepEqual(findUserByUsername(testDb, " READER "), {
      id: 1,
      username: "reader",
      email: "reader@example.test",
      passwordHash: "test-hash",
      name: "Reader",
    });
  });
});

test("anonymous route policy allows public reads and protects account routes", async () => {
  const authorize = authConfig.callbacks?.authorized;
  assert.equal(typeof authorize, "function");
  if (typeof authorize !== "function") return;

  const check = (pathname: string) =>
    authorize({
      auth: null,
      request: new NextRequest(new URL(pathname, "http://localhost")),
    });

  assert.equal(await check("/discover"), true);
  assert.equal(await check("/users/reader"), true);
  assert.equal(await check("/books/1"), true);
  assert.equal(await check("/library"), false);
  assert.equal(await check("/shelves"), true);
  assert.equal(await check("/api/library/books"), false);
});

test("session callbacks preserve remember-me and default legacy sessions to persistent", async () => {
  const callbacks = authConfig.callbacks;
  assert.equal(typeof callbacks?.jwt, "function");
  if (typeof callbacks?.jwt !== "function") {
    return;
  }

  const persistentToken = await callbacks.jwt({
    token: {},
    user: { id: "2" },
  });
  assert.equal(persistentToken.rememberMe, true);

  const token = await callbacks.jwt({
    token: {},
    user: { id: "1", rememberMe: false },
  });
  assert.equal(token.rememberMe, false);
  assert.equal(shouldPersistSession(token.rememberMe), false);
  assert.equal(shouldPersistSession(undefined), true);
});

test("session-only response removes expiry only from Auth.js session cookie chunks", () => {
  const headers = new Headers();
  headers.append(
    "set-cookie",
    "__Secure-authjs.session-token.0=token-part; Path=/; Expires=Wed, 01 Jan 2027 00:00:00 GMT; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax",
  );
  headers.append(
    "set-cookie",
    "__Secure-authjs.callback-url=%2Flibrary; Path=/; HttpOnly; Secure; SameSite=Lax",
  );

  const response = makeSessionOnlyResponse(new Response(null, { headers }));
  const setCookies = response.headers.getSetCookie();
  const sessionCookie = setCookies.find((cookie) =>
    cookie.startsWith("__Secure-authjs.session-token.0="),
  );
  const callbackCookie = setCookies.find((cookie) =>
    cookie.startsWith("__Secure-authjs.callback-url="),
  );

  assert.ok(sessionCookie);
  assert.doesNotMatch(sessionCookie, /(?:Expires|Max-Age)=/i);
  assert.match(sessionCookie, /HttpOnly/);
  assert.match(sessionCookie, /Secure/);
  assert.match(sessionCookie, /SameSite=lax/i);
  assert.ok(callbackCookie);
  assert.match(callbackCookie, /Path=\/.*Secure.*HttpOnly.*SameSite=lax/i);
});

test("login error redirects are not treated as successful authentication", () => {
  assert.equal(isSuccessfulLoginRedirect("https://example.test/library"), true);
  assert.equal(
    isSuccessfulLoginRedirect(
      "https://example.test/login?error=CredentialsSignin&code=credentials",
    ),
    false,
  );
  assert.equal(
    isSuccessfulLoginRedirect("https://example.test/unexpected"),
    false,
  );
});

test("proxy reads the session preference with the configured Auth.js secret", async () => {
  const secret = "isolated-remember-me-test-secret";
  const cookieName = "authjs.session-token";
  const sessionToken = await encode({
    token: { rememberMe: false },
    secret,
    salt: cookieName,
  });
  const request = new NextRequest("http://localhost/library", {
    headers: { cookie: `${cookieName}=${sessionToken}` },
  });

  assert.equal(await hasSessionOnlyAuthSession(request, secret), true);
});
