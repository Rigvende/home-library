import { and, desc, eq, like, or } from "drizzle-orm";
import { db } from "@/db";
import { books, type BookStatus } from "@/db/schema";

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
