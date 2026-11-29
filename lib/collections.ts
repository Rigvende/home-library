import { and, desc, eq, ne } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "@/db/schema";
import { books, users } from "@/db/schema";
import { normalizeUsername } from "@/lib/username";

type LibraryDatabase = BetterSQLite3Database<typeof schema>;

const publicBookColumns = {
  id: books.id,
  title: books.title,
  author: books.author,
  coverUrl: books.coverUrl,
  annotation: books.annotation,
  pageCount: books.pageCount,
  publishedYear: books.publishedYear,
  status: books.status,
  rating: books.rating,
  comment: books.comment,
};

function publicOwner(owner: {
  id: number;
  username: string;
  name: string;
}) {
  return {
    id: owner.id,
    username: owner.username,
    name: owner.name,
  };
}

export function getVisibleCollections(
  database: LibraryDatabase,
  requesterId: number,
) {
  return database
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
    })
    .from(users)
    .where(and(eq(users.isHidden, false), ne(users.id, requesterId)))
    .orderBy(users.username)
    .all();
}

export function getCollectionVisibility(
  database: LibraryDatabase,
  userId: number,
) {
  return database
    .select({ isHidden: users.isHidden })
    .from(users)
    .where(eq(users.id, userId))
    .get()?.isHidden;
}

export function updateCollectionVisibility(
  database: LibraryDatabase,
  userId: number,
  isHidden: boolean,
) {
  return (
    database
      .update(users)
      .set({ isHidden })
      .where(eq(users.id, userId))
      .returning({ id: users.id })
      .get() !== undefined
  );
}

export function getCollectionByUsername(
  database: LibraryDatabase,
  requesterId: number,
  username: string,
) {
  const owner = database
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
      isHidden: users.isHidden,
    })
    .from(users)
    .where(eq(users.username, normalizeUsername(username)))
    .get();

  if (!owner || (owner.id !== requesterId && owner.isHidden)) {
    return undefined;
  }

  const collectionBooks = database
    .select(publicBookColumns)
    .from(books)
    .where(and(eq(books.userId, owner.id), eq(books.isCatalog, false)))
    .orderBy(desc(books.id))
    .all();

  return {
    owner: publicOwner(owner),
    books: collectionBooks,
  };
}

export function getVisibleBookById(
  database: LibraryDatabase,
  requesterId: number,
  bookId: number,
) {
  const book = database
    .select({ ...publicBookColumns, userId: books.userId })
    .from(books)
    .where(and(eq(books.id, bookId), eq(books.isCatalog, false)))
    .get();

  if (!book || book.userId === null) return undefined;
  const { userId, ...publicBook } = book;

  const owner = database
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
      isHidden: users.isHidden,
    })
    .from(users)
    .where(eq(users.id, userId))
    .get();

  if (!owner || (owner.id !== requesterId && owner.isHidden)) {
    return undefined;
  }

  return {
    owner: publicOwner(owner),
    book: publicBook,
  };
}
