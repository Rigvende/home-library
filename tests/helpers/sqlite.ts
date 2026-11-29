import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import Database from "better-sqlite3";

export type TestDatabase = InstanceType<typeof Database>;

export function createLibrarySchema(database: TestDatabase) {
  database.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      is_hidden INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      cover_url TEXT,
      annotation TEXT,
      page_count INTEGER,
      published_year INTEGER,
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

export async function withTestDatabase<T>(
  run: (database: TestDatabase) => Promise<T> | T,
): Promise<T> {
  const directory = await mkdtemp(path.join(tmpdir(), "home-library-test-"));
  let database: TestDatabase | undefined;

  try {
    database = new Database(path.join(directory, "library.db"));
    database.pragma("foreign_keys = ON");
    return await run(database);
  } finally {
    database?.close();
    await rm(directory, { recursive: true, force: true });
  }
}
