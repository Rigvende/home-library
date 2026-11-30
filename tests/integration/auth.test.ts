import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/better-sqlite3";
import test from "node:test";
import { NextRequest } from "next/server";
import { authConfig } from "../../auth.config";
import * as schema from "../../db/schema";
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
  assert.equal(await check("/shelves"), false);
  assert.equal(await check("/api/library/books"), false);
});
