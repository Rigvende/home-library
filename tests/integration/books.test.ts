import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { eq } from "drizzle-orm";
import test from "node:test";
import * as schema from "../../db/schema";
import {
  createOwnedBook,
  deleteOwnedBook,
  updateOwnedBook,
  type BookWriteInput,
} from "../../lib/books";
import { parseBookForm } from "../../lib/book-validation";
import { createLibrarySchema, withTestDatabase } from "../helpers/sqlite";

const currentYear = new Date().getFullYear();

function formData(values: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) {
    form.set(key, value);
  }
  return form;
}

function bookInput(overrides: Partial<BookWriteInput> = {}): BookWriteInput {
  return {
    title: "Test title",
    author: "Test author",
    coverUrl: null,
    status: "read",
    rating: null,
    annotation: null,
    pageCount: null,
    publishedYear: null,
    comment: null,
    ...overrides,
  };
}

test("book validation requires trimmed title and author", () => {
  const missingTitle = parseBookForm(formData({ author: "Author" }), currentYear);
  assert.deepEqual(missingTitle, {
    success: false,
    field: "title",
    error: "Title is required.",
  });

  const missingAuthor = parseBookForm(
    formData({ title: "Title", author: "   " }),
    currentYear,
  );
  assert.deepEqual(missingAuthor, {
    success: false,
    field: "author",
    error: "Author is required.",
  });

  const valid = parseBookForm(
    formData({ title: "  Title  ", author: "  Author  " }),
    currentYear,
  );
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.title, "Title");
    assert.equal(valid.data.author, "Author");
  }
});

test("optional details may be blank and numeric fields enforce their bounds", () => {
  const optional = parseBookForm(
    formData({
      title: "Title",
      author: "Author",
      annotation: " ",
      pageCount: "",
      publishedYear: "",
      comment: "",
    }),
    currentYear,
  );
  assert.equal(optional.success, true);
  if (optional.success) {
    assert.equal(optional.data.annotation, null);
    assert.equal(optional.data.pageCount, null);
    assert.equal(optional.data.publishedYear, null);
    assert.equal(optional.data.comment, null);
  }

  for (const pageCount of ["0", "-1", "1.5", "invalid"]) {
    const result = parseBookForm(
      formData({ title: "Title", author: "Author", pageCount }),
      currentYear,
    );
    assert.equal(result.success, false, `accepted page count ${pageCount}`);
    if (!result.success) assert.equal(result.field, "pageCount");
  }

  for (const publishedYear of [
    "0",
    `${currentYear}.5`,
    String(currentYear + 1),
    "invalid",
  ]) {
    const result = parseBookForm(
      formData({ title: "Title", author: "Author", publishedYear }),
      currentYear,
    );
    assert.equal(result.success, false, `accepted year ${publishedYear}`);
    if (!result.success) assert.equal(result.field, "publishedYear");
  }

  const valid = parseBookForm(
    formData({
      title: "Title",
      author: "Author",
      annotation: "An annotation",
      pageCount: "300",
      publishedYear: "2020",
      comment: "An owner note",
    }),
    currentYear,
  );
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.deepEqual(valid.data, {
      title: "Title",
      author: "Author",
      annotation: "An annotation",
      pageCount: 300,
      publishedYear: 2020,
      comment: "An owner note",
    });
  }
});

test("duplicate title-author pairs are allowed and CRUD is owner-scoped", async () => {
  await withTestDatabase((database) => {
    createLibrarySchema(database);
    const testDb = drizzle(database, { schema });
    const owner = testDb
      .insert(schema.users)
      .values({
        username: "owner",
        email: "owner@example.test",
        passwordHash: "owner-hash",
        name: "Owner",
      })
      .returning({ id: schema.users.id })
      .get();
    const other = testDb
      .insert(schema.users)
      .values({
        username: "other",
        email: "other@example.test",
        passwordHash: "other-hash",
        name: "Other",
      })
      .returning({ id: schema.users.id })
      .get();

    const first = createOwnedBook(testDb, owner.id, bookInput());
    const second = createOwnedBook(testDb, owner.id, bookInput());
    assert.notEqual(first.id, second.id);

    assert.equal(updateOwnedBook(testDb, other.id, first.id, bookInput()), undefined);
    assert.equal(deleteOwnedBook(testDb, other.id, first.id), false);

    assert.deepEqual(
      updateOwnedBook(testDb, owner.id, first.id, bookInput({ comment: "Updated" })),
      { id: first.id },
    );
    assert.equal(deleteOwnedBook(testDb, owner.id, first.id), true);

    const remaining = testDb
      .select()
      .from(schema.books)
      .where(eq(schema.books.userId, owner.id))
      .all();
    assert.equal(remaining.length, 1);
    assert.equal(remaining[0].id, second.id);
  });
});
