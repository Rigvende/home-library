import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/better-sqlite3";
import test from "node:test";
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
