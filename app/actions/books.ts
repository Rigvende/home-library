"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  bookShelves,
  books,
  bookStatuses,
  type BookStatus,
} from "@/db/schema";
import { requireUserId } from "@/lib/session";

export type BookFormState = { error: string };

function parseStatus(value: FormDataEntryValue | null): BookStatus {
  const status = String(value ?? "unread");
  return (bookStatuses as readonly string[]).includes(status)
    ? (status as BookStatus)
    : "unread";
}

function parseRating(value: FormDataEntryValue | null) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 1 || n > 5) return null;
  return Math.round(n);
}

function parseShelfIds(formData: FormData) {
  return formData
    .getAll("shelfIds")
    .map((id) => Number(id))
    .filter((id) => Number.isInteger(id) && id > 0);
}

function syncShelves(bookId: number, shelfIds: number[]) {
  db.delete(bookShelves).where(eq(bookShelves.bookId, bookId)).run();
  for (const shelfId of shelfIds) {
    db.insert(bookShelves).values({ bookId, shelfId }).run();
  }
}

export async function createBook(
  _prev: BookFormState,
  formData: FormData,
): Promise<BookFormState> {
  const userId = await requireUserId();
  const title = String(formData.get("title") ?? "").trim();
  const author = String(formData.get("author") ?? "").trim();
  const coverUrl = String(formData.get("coverUrl") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const status = parseStatus(formData.get("status"));
  const rating = parseRating(formData.get("rating"));

  if (!title || !author) {
    return { error: "Title and author are required." };
  }

  const created = db
    .insert(books)
    .values({
      userId,
      title,
      author,
      coverUrl,
      notes,
      status,
      rating,
      isCatalog: false,
    })
    .returning({ id: books.id })
    .get();

  syncShelves(created.id, parseShelfIds(formData));
  updateTag("library");
  revalidatePath("/library");
  revalidatePath("/shelves");
  redirect(`/books/${created.id}`);
}

export async function updateBook(
  id: number,
  _prev: BookFormState,
  formData: FormData,
): Promise<BookFormState> {
  const userId = await requireUserId();
  const title = String(formData.get("title") ?? "").trim();
  const author = String(formData.get("author") ?? "").trim();
  const coverUrl = String(formData.get("coverUrl") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const status = parseStatus(formData.get("status"));
  const rating = parseRating(formData.get("rating"));

  if (!title || !author) {
    return { error: "Title and author are required." };
  }

  const updated = db
    .update(books)
    .set({ title, author, coverUrl, notes, status, rating })
    .where(and(eq(books.id, id), eq(books.userId, userId)))
    .returning({ id: books.id })
    .get();

  if (!updated) {
    return { error: "Book not found." };
  }

  syncShelves(id, parseShelfIds(formData));
  updateTag("library");
  revalidatePath("/library");
  revalidatePath(`/books/${id}`);
  revalidatePath("/shelves");
  redirect(`/books/${id}`);
}

export async function deleteBook(id: number) {
  const userId = await requireUserId();
  db.delete(books)
    .where(and(eq(books.id, id), eq(books.userId, userId)))
    .run();
  updateTag("library");
  revalidatePath("/library");
  revalidatePath("/shelves");
  redirect("/library");
}

export async function updateBookStatus(id: number, status: BookStatus) {
  const userId = await requireUserId();
  db.update(books)
    .set({ status })
    .where(and(eq(books.id, id), eq(books.userId, userId)))
    .run();
  updateTag("library");
  revalidatePath("/library");
  revalidatePath(`/books/${id}`);
}

export async function addCatalogBookToLibrary(catalogId: number) {
  const userId = await requireUserId();
  const source = db
    .select()
    .from(books)
    .where(and(eq(books.id, catalogId), eq(books.isCatalog, true)))
    .get();

  if (!source) {
    return { error: "Catalog title not found." };
  }

  const created = db
    .insert(books)
    .values({
      userId,
      title: source.title,
      author: source.author,
      coverUrl: source.coverUrl,
      status: "unread",
      isCatalog: false,
    })
    .returning({ id: books.id })
    .get();

  updateTag("library");
  revalidatePath("/library");
  redirect(`/books/${created.id}`);
}
