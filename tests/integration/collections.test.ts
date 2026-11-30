import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { eq } from "drizzle-orm";
import test from "node:test";
import * as schema from "../../db/schema";
import {
  getCollectionByUsername,
  getCollectionVisibility,
  getPublicBookById,
  getPublicCollectionByUsername,
  getPublicCollections,
  getPublicSitemapEntries,
  getVisibleBookById,
  getVisibleCollections,
  updateCollectionVisibility,
} from "../../lib/collections";
import { createLibrarySchema, withTestDatabase } from "../helpers/sqlite";

function createUser(
  testDb: ReturnType<typeof drizzle<typeof schema>>,
  username: string,
) {
  return testDb
    .insert(schema.users)
    .values({
      username,
      email: `${username}@example.test`,
      passwordHash: `${username}-hash`,
      name: username,
    })
    .returning({ id: schema.users.id })
    .get();
}

function createBook(
  testDb: ReturnType<typeof drizzle<typeof schema>>,
  userId: number,
) {
  return testDb
    .insert(schema.books)
    .values({ userId, title: "Shared title", author: "Shared author" })
    .returning({ id: schema.books.id })
    .get();
}

test("collections start hidden and discovery lists only visible other users", async () => {
  await withTestDatabase((database) => {
    createLibrarySchema(database);
    const testDb = drizzle(database, { schema });
    const requester = createUser(testDb, "reader");
    const hidden = createUser(testDb, "hidden");
    const visible = createUser(testDb, "visible");

    assert.deepEqual(getVisibleCollections(testDb, requester.id), []);
    assert.equal(
      testDb
        .select({ isHidden: schema.users.isHidden })
        .from(schema.users)
        .where(eq(schema.users.id, hidden.id))
        .get()?.isHidden,
      true,
    );

    assert.equal(getCollectionVisibility(testDb, visible.id), true);
    assert.equal(updateCollectionVisibility(testDb, visible.id, false), true);

    assert.deepEqual(getVisibleCollections(testDb, requester.id), [
      { id: visible.id, username: "visible", name: "visible" },
    ]);
  });
});

test("hidden collections deny direct links to other users but remain available to owners", async () => {
  await withTestDatabase((database) => {
    createLibrarySchema(database);
    const testDb = drizzle(database, { schema });
    const owner = createUser(testDb, "owner");
    const viewer = createUser(testDb, "viewer");
    const book = createBook(testDb, owner.id);

    assert.equal(getCollectionByUsername(testDb, viewer.id, "owner"), undefined);
    assert.equal(
      getVisibleBookById(testDb, viewer.id, book.id),
      undefined,
    );

    const ownerCollection = getCollectionByUsername(
      testDb,
      owner.id,
      " OWNER ",
    );
    assert.equal(ownerCollection?.books.length, 1);
    assert.equal(ownerCollection?.books[0].id, book.id);

    assert.equal(updateCollectionVisibility(testDb, owner.id, false), true);

    const visibleCollection = getCollectionByUsername(
      testDb,
      viewer.id,
      "owner",
    );
    assert.equal(visibleCollection?.books.length, 1);
    assert.equal(
      "passwordHash" in (visibleCollection?.owner ?? {}),
      false,
    );

    const visibleBook = getVisibleBookById(testDb, viewer.id, book.id);
    assert.equal(visibleBook?.book.id, book.id);
    assert.deepEqual(visibleBook?.owner, {
      id: owner.id,
      username: "owner",
      name: "owner",
    });
    assert.equal("passwordHash" in (visibleBook?.owner ?? {}), false);
    assert.equal("userId" in (visibleBook?.book ?? {}), false);
  });
});

test("anonymous visitors can discover and read visible collections only", async () => {
  await withTestDatabase((database) => {
    createLibrarySchema(database);
    const testDb = drizzle(database, { schema });
    const visibleOwner = createUser(testDb, "public-reader");
    const hiddenOwner = createUser(testDb, "private-reader");
    const visibleBook = createBook(testDb, visibleOwner.id);
    const hiddenBook = createBook(testDb, hiddenOwner.id);

    updateCollectionVisibility(testDb, visibleOwner.id, false);

    assert.deepEqual(getPublicCollections(testDb), [
      {
        id: visibleOwner.id,
        username: "public-reader",
        name: "public-reader",
      },
    ]);
    assert.deepEqual(getPublicSitemapEntries(testDb), [
      { type: "collection", username: "public-reader" },
      { type: "book", id: visibleBook.id },
    ]);

    const collection = getPublicCollectionByUsername(testDb, "public-reader");
    assert.equal(collection?.books[0].id, visibleBook.id);
    assert.deepEqual(Object.keys(collection?.owner ?? {}).sort(), [
      "id",
      "name",
      "username",
    ]);
    assert.deepEqual(Object.keys(collection?.books[0] ?? {}).sort(), [
      "annotation",
      "author",
      "comment",
      "coverUrl",
      "id",
      "pageCount",
      "publishedYear",
      "rating",
      "status",
      "title",
    ]);

    assert.equal(
      getPublicCollectionByUsername(testDb, "private-reader"),
      undefined,
    );
    assert.equal(getPublicBookById(testDb, hiddenBook.id), undefined);

    const publicBook = getPublicBookById(testDb, visibleBook.id);
    assert.equal(publicBook?.book.id, visibleBook.id);
    assert.equal("userId" in (publicBook?.book ?? {}), false);
    assert.equal("email" in (publicBook?.owner ?? {}), false);
  });
});

test("public collection, book, and sitemap data reflect edits, removals, and visibility changes", async () => {
  await withTestDatabase((database) => {
    createLibrarySchema(database);
    const testDb = drizzle(database, { schema });
    const owner = createUser(testDb, "public-reader");
    const book = createBook(testDb, owner.id);
    updateCollectionVisibility(testDb, owner.id, false);

    assert.deepEqual(getPublicSitemapEntries(testDb), [
      { type: "collection", username: "public-reader" },
      { type: "book", id: book.id },
    ]);

    testDb
      .update(schema.books)
      .set({ title: "Updated title" })
      .where(eq(schema.books.id, book.id))
      .run();
    assert.equal(getPublicBookById(testDb, book.id)?.book.title, "Updated title");
    assert.equal(
      getPublicCollectionByUsername(testDb, "public-reader")?.books[0].title,
      "Updated title",
    );

    testDb.delete(schema.books).where(eq(schema.books.id, book.id)).run();
    assert.equal(getPublicBookById(testDb, book.id), undefined);
    assert.deepEqual(
      getPublicSitemapEntries(testDb),
      [{ type: "collection", username: "public-reader" }],
    );

    updateCollectionVisibility(testDb, owner.id, true);
    assert.equal(getPublicCollectionByUsername(testDb, "public-reader"), undefined);
    assert.deepEqual(getPublicSitemapEntries(testDb), []);
  });
});
