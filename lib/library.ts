import { and, desc, eq, like, or } from "drizzle-orm";
import { db } from "@/db";
import {
  bookShelves,
  books,
  shelves,
  type BookStatus,
} from "@/db/schema";

export async function getUserBooks(
  userId: number,
  filters?: { q?: string; status?: BookStatus },
) {
  const conditions = [
    eq(books.userId, userId),
    eq(books.isCatalog, false),
  ];

  if (filters?.status) {
    conditions.push(eq(books.status, filters.status));
  }

  if (filters?.q) {
    const term = `%${filters.q}%`;
    conditions.push(
      or(like(books.title, term), like(books.author, term))!,
    );
  }

  return db
    .select()
    .from(books)
    .where(and(...conditions))
    .orderBy(desc(books.id))
    .all();
}

export async function getUserBook(userId: number, bookId: number) {
  return db
    .select()
    .from(books)
    .where(
      and(
        eq(books.id, bookId),
        eq(books.userId, userId),
        eq(books.isCatalog, false),
      ),
    )
    .get();
}

export async function getLibraryStats(userId: number) {
  const rows = db
    .select({ status: books.status })
    .from(books)
    .where(and(eq(books.userId, userId), eq(books.isCatalog, false)))
    .all();

  return {
    total: rows.length,
    unread: rows.filter((r) => r.status === "unread").length,
    reading: rows.filter((r) => r.status === "reading").length,
    read: rows.filter((r) => r.status === "read").length,
  };
}

export async function getUserShelves(userId: number) {
  return db
    .select()
    .from(shelves)
    .where(eq(shelves.userId, userId))
    .all();
}

export async function getShelf(userId: number, shelfId: number) {
  return db
    .select()
    .from(shelves)
    .where(and(eq(shelves.id, shelfId), eq(shelves.userId, userId)))
    .get();
}

export async function getShelfBooks(userId: number, shelfId: number) {
  return db
    .select({ book: books })
    .from(bookShelves)
    .innerJoin(books, eq(bookShelves.bookId, books.id))
    .where(and(eq(bookShelves.shelfId, shelfId), eq(books.userId, userId)))
    .all()
    .map((row) => row.book);
}

export async function getBookShelfIds(bookId: number) {
  return db
    .select({ shelfId: bookShelves.shelfId })
    .from(bookShelves)
    .where(eq(bookShelves.bookId, bookId))
    .all()
    .map((row) => row.shelfId);
}

export async function getShelfCounts(userId: number) {
  const userShelves = await getUserShelves(userId);
  return userShelves.map((shelf) => {
    const count = db
      .select()
      .from(bookShelves)
      .where(eq(bookShelves.shelfId, shelf.id))
      .all().length;
    return { ...shelf, count };
  });
}
