import { and, eq } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "@/db/schema";
import { books, type BookStatus } from "@/db/schema";
import type { BookDetailsInput } from "@/lib/book-validation";

type LibraryDatabase = BetterSQLite3Database<typeof schema>;

export type BookWriteInput = BookDetailsInput & {
  coverUrl: string | null;
  status: BookStatus;
  rating: number | null;
};

export function createOwnedBook(
  database: LibraryDatabase,
  userId: number,
  input: BookWriteInput,
) {
  return database
    .insert(books)
    .values({ ...input, userId, isCatalog: false })
    .returning({ id: books.id })
    .get();
}

export function updateOwnedBook(
  database: LibraryDatabase,
  userId: number,
  bookId: number,
  input: BookWriteInput,
) {
  return database
    .update(books)
    .set(input)
    .where(
      and(
        eq(books.id, bookId),
        eq(books.userId, userId),
        eq(books.isCatalog, false),
      ),
    )
    .returning({ id: books.id })
    .get();
}

export function deleteOwnedBook(
  database: LibraryDatabase,
  userId: number,
  bookId: number,
) {
  const deleted = database
    .delete(books)
    .where(
      and(
        eq(books.id, bookId),
        eq(books.userId, userId),
        eq(books.isCatalog, false),
      ),
    )
    .returning({ id: books.id })
    .get();

  return deleted !== undefined;
}
