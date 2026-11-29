import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  withTestDatabase,
  type TestDatabase,
} from "../helpers/sqlite";

type UserRow = {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  username: string;
  is_hidden: number;
};

type BookRow = {
  id: number;
  user_id: number | null;
  title: string;
  author: string;
  cover_url: string | null;
  status: string;
  rating: number | null;
  notes: string | null;
  is_catalog: number;
  annotation: string | null;
  page_count: number | null;
  published_year: number | null;
};

function createLegacySchema(database: TestDatabase) {
  database.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL
    );
    CREATE TABLE books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      cover_url TEXT,
      status TEXT NOT NULL DEFAULT 'unread',
      rating INTEGER,
      notes TEXT,
      is_catalog INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE shelves (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL
    );
    CREATE TABLE book_shelves (
      book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      shelf_id INTEGER NOT NULL REFERENCES shelves(id) ON DELETE CASCADE,
      UNIQUE(book_id, shelf_id)
    );
  `);
}

function runMigrations(database: TestDatabase) {
  const migrationDirectory = path.join(process.cwd(), "drizzle");
  const migrationFiles = readdirSync(migrationDirectory)
    .filter((file) => file.endsWith(".sql"))
    .sort();
  assert.ok(migrationFiles.length > 0, "No Drizzle migrations were found");

  for (const migrationFile of migrationFiles) {
    database.exec(
      readFileSync(path.join(migrationDirectory, migrationFile), "utf8"),
    );
  }
}

function insertLegacyData(database: TestDatabase, emails: string[]) {
  const insertUser = database.prepare(
    "INSERT INTO users (id, email, password_hash, name) VALUES (?, ?, ?, ?)",
  );
  for (const [index, email] of emails.entries()) {
    insertUser.run(index + 41, email, `bcrypt-hash-${index}`, `Reader ${index}`);
  }

  if (emails.length !== 1) return;

  database.exec(`
    INSERT INTO books
      (id, user_id, title, author, cover_url, status, rating, notes, is_catalog)
    VALUES
      (70, 41, 'Existing title', 'Existing author', 'https://example.test/cover.jpg',
       'reading', 4, 'Existing owner note', 0),
      (71, NULL, 'Catalog title', 'Catalog author', NULL, 'unread', NULL, NULL, 1);
    INSERT INTO shelves (id, user_id, name) VALUES (9, 41, 'Favorites');
    INSERT INTO book_shelves (book_id, shelf_id) VALUES (70, 9);
  `);
}

test("migration preserves existing records and backfills hidden collections", async () => {
  await withTestDatabase((database) => {
    createLegacySchema(database);
    insertLegacyData(database, [" Reader@Example.com "]);

    runMigrations(database);

    const user = database
      .prepare(
        `SELECT id, email, password_hash, name, username, is_hidden
         FROM users WHERE id = 41`,
      )
      .get() as UserRow | undefined;
    assert.deepEqual(user, {
      id: 41,
      email: " Reader@Example.com ",
      password_hash: "bcrypt-hash-0",
      name: "Reader 0",
      username: "reader@example.com",
      is_hidden: 1,
    });

    const ownedBook = database
      .prepare(
        `SELECT id, user_id, title, author, cover_url, status, rating, notes,
                is_catalog, annotation, page_count, published_year
         FROM books WHERE id = 70`,
      )
      .get() as BookRow | undefined;
    assert.deepEqual(ownedBook, {
      id: 70,
      user_id: 41,
      title: "Existing title",
      author: "Existing author",
      cover_url: "https://example.test/cover.jpg",
      status: "reading",
      rating: 4,
      notes: "Existing owner note",
      is_catalog: 0,
      annotation: null,
      page_count: null,
      published_year: null,
    });

    const shelfCount = database
      .prepare("SELECT COUNT(*) AS count FROM shelves WHERE id = 9")
      .get() as { count: number };
    assert.equal(shelfCount.count, 1);

    const relationshipCount = database
      .prepare(
        "SELECT COUNT(*) AS count FROM book_shelves WHERE book_id = 70 AND shelf_id = 9",
      )
      .get() as { count: number };
    assert.equal(relationshipCount.count, 1);

    const catalogCount = database
      .prepare("SELECT COUNT(*) AS count FROM books WHERE is_catalog = 1")
      .get() as { count: number };
    assert.equal(catalogCount.count, 1);
    assert.deepEqual(database.pragma("foreign_key_check"), []);
  });
});

test("migration fails when existing emails collide after username normalization", async () => {
  await withTestDatabase((database) => {
    createLegacySchema(database);
    insertLegacyData(database, ["Reader@example.com", " reader@example.com "]);

    assert.throws(() => runMigrations(database));
  });
});

