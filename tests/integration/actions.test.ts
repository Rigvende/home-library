import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { after, before, test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "../../db/schema";
import { deleteOwnedBook, updateOwnedBook } from "../../lib/books";
import { createLibrarySchema } from "../helpers/sqlite";

const previousDatabaseUrl = process.env.DATABASE_URL;
const previousAuthSecret = process.env.AUTH_SECRET;
let testDirectory: string;
let testDatabase: InstanceType<typeof Database>;
let workAsyncStorage: typeof import("../../node_modules/next/dist/server/app-render/work-async-storage.external.js").workAsyncStorage;
let booksActions: typeof import("../../app/actions/books");
let collectionActions: typeof import("../../app/actions/collections");
let authActions: typeof import("../../app/actions/auth");
let applicationDatabase: typeof import("../../db");

before(async () => {
  testDirectory = await mkdtemp(
    path.join(tmpdir(), "home-library-actions-"),
  );
  const databasePath = path.join(testDirectory, "library.db");
  testDatabase = new Database(databasePath);
  createLibrarySchema(testDatabase);
  testDatabase.exec(`
    INSERT INTO users (username, email, password_hash, name, is_hidden)
    VALUES ('owner', 'owner@example.test', 'owner-hash', 'Owner', 0),
      ('other', 'other@example.test', 'other-hash', 'Other', 0);
    INSERT INTO books (user_id, title, author)
    VALUES (1, 'Existing book', 'Existing author');
  `);

  process.env.DATABASE_URL = databasePath;
  process.env.AUTH_SECRET ??= "isolated-actions-test-secret";
  Object.assign(globalThis, { AsyncLocalStorage });

  ({ workAsyncStorage } = await import(
    "../../node_modules/next/dist/server/app-render/work-async-storage.external.js"
  ));
  [booksActions, collectionActions, authActions, applicationDatabase] =
    await Promise.all([
      import("../../app/actions/books"),
      import("../../app/actions/collections"),
      import("../../app/actions/auth"),
      import("../../db"),
    ]);
});

const emptyRequestContext = {
  route: "/tests/integration/actions",
  forceStatic: true,
} as Parameters<
  typeof import("../../node_modules/next/dist/server/app-render/work-async-storage.external.js").workAsyncStorage.run
>[0];

function snapshotDatabase() {
  return {
    users: testDatabase.prepare("SELECT * FROM users ORDER BY id").all(),
    books: testDatabase.prepare("SELECT * FROM books ORDER BY id").all(),
  };
}

function isLoginRedirect(error: unknown) {
  return (
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.includes(";/login;")
  );
}

after(async () => {
  if (!testDatabase || !applicationDatabase) return;
  applicationDatabase.db.$client.close();
  testDatabase.close();
  if (previousDatabaseUrl === undefined) {
    delete process.env.DATABASE_URL;
  } else {
    process.env.DATABASE_URL = previousDatabaseUrl;
  }
  if (previousAuthSecret === undefined) {
    delete process.env.AUTH_SECRET;
  } else {
    process.env.AUTH_SECRET = previousAuthSecret;
  }
  await rm(testDirectory, { recursive: true, force: true });
});

test("anonymous mutation actions redirect to sign-in without changing library data", async () => {
  const before = snapshotDatabase();
  const withoutSession = (action: () => Promise<unknown>) =>
    workAsyncStorage.run(emptyRequestContext, action);

  const actions = [
    () =>
      booksActions.createBook({ error: "" }, new FormData()),
    () =>
      booksActions.updateBook(1, { error: "" }, new FormData()),
    () => booksActions.deleteBook(1),
    () => booksActions.updateBookStatus(1, "read"),
    () => booksActions.addCatalogBookToLibrary(1),
    () =>
      collectionActions.saveCollectionVisibility(
        { error: "", message: "" },
        new FormData(),
      ),
  ];

  for (const action of actions) {
    await assert.rejects(() => withoutSession(action), isLoginRedirect);
  }

  assert.deepEqual(snapshotDatabase(), before);
});

test("registration reaches sign-in without requiring shelf tables", async () => {
  const formData = new FormData();
  formData.set("name", "New Reader");
  formData.set("username", "new-reader");
  formData.set("email", "new-reader@example.test");
  formData.set("password", "password123");

  await assert.rejects(
    () =>
      workAsyncStorage.run(emptyRequestContext, () =>
        authActions.registerUser({ error: "" }, formData),
      ),
    /Cookies can only be modified in a Server Action or Route Handler/,
  );

  assert.deepEqual(
    testDatabase
      .prepare("SELECT username, email FROM users WHERE username = ?")
      .get("new-reader"),
    { username: "new-reader", email: "new-reader@example.test" },
  );
});

test("book mutations remain limited to the owning account", () => {
  const database = drizzle(testDatabase, { schema });
  const input = {
    title: "Owner-updated title",
    author: "Existing author",
    coverUrl: null,
    status: "read" as const,
    rating: null,
    annotation: null,
    pageCount: null,
    publishedYear: null,
    comment: null,
  };

  assert.equal(updateOwnedBook(database, 2, 1, input), undefined);
  assert.equal(deleteOwnedBook(database, 2, 1), false);
  assert.deepEqual(updateOwnedBook(database, 1, 1, input), { id: 1 });
  assert.equal(
    database
      .select({ title: schema.books.title })
      .from(schema.books)
      .where(eq(schema.books.id, 1))
      .get()?.title,
    "Owner-updated title",
  );
});
