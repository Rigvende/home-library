"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  bookShelves,
  books,
  bookStatuses,
  shelves,
  type BookStatus,
} from "@/db/schema";
import { createOwnedBook, deleteOwnedBook, updateOwnedBook } from "@/lib/books";
import { parseBookForm } from "@/lib/book-validation";
import {
  invalidatePublicBook,
  invalidatePublicCollection,
  invalidatePublicCollectionIndex,
} from "@/lib/public-cache-invalidation";
import { requireUserId } from "@/lib/session";

export type BookFormState = { error: string };

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function parseStatus(
  value: FormDataEntryValue | null,
  fallback: BookStatus = "unread",
): BookStatus | undefined {
  if (value === null) return fallback;
  return bookStatuses.find((status) => status === value);
}

function parseRating(value: FormDataEntryValue | null) {
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  const raw = value.trim();
  if (!raw) return null;
  const rating = Number(raw);
  return Number.isInteger(rating) && rating >= 1 && rating <= 5
    ? rating
    : undefined;
}

function isValidBookId(id: number) {
  return Number.isSafeInteger(id) && id > 0;
}

function parseShelfIds(formData: FormData) {
  return [
    ...new Set(
      formData
        .getAll("shelfIds")
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0),
    ),
  ];
}

function syncShelves(bookId: number, userId: number, shelfIds: number[]) {
  db.delete(bookShelves).where(eq(bookShelves.bookId, bookId)).run();
  const ownedShelves =
    shelfIds.length > 0
      ? db
          .select({ id: shelves.id })
          .from(shelves)
          .where(and(eq(shelves.userId, userId), inArray(shelves.id, shelfIds)))
          .all()
      : [];
  for (const { id: shelfId } of ownedShelves) {
    db.insert(bookShelves).values({ bookId, shelfId }).run();
  }
}

export async function createBook(
  _prev: BookFormState,
  formData: FormData,
): Promise<BookFormState> {
  const userId = await requireUserId();
  const validated = parseBookForm(formData);
  if (!validated.success) return { error: validated.error };
  const coverUrl = getStringField(formData, "coverUrl").trim() || null;
  const status = parseStatus(formData.get("status"), "read");
  const rating = parseRating(formData.get("rating"));
  if (!status || rating === undefined) {
    return { error: "Select a valid status and rating." };
  }

  const created = createOwnedBook(db, userId, {
    ...validated.data,
    coverUrl,
    status,
    rating,
  });

  if (!created) throw new Error("Book creation did not return the created record.");
  syncShelves(created.id, userId, parseShelfIds(formData));
  updateTag("library");
  invalidatePublicCollection(userId);
  invalidatePublicCollectionIndex();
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
  if (!isValidBookId(id)) return { error: "Book not found." };
  const validated = parseBookForm(formData);
  if (!validated.success) return { error: validated.error };
  const coverUrl = getStringField(formData, "coverUrl").trim() || null;
  const status = parseStatus(formData.get("status"));
  const rating = parseRating(formData.get("rating"));
  if (!status || rating === undefined) {
    return { error: "Select a valid status and rating." };
  }

  const updated = updateOwnedBook(db, userId, id, {
    ...validated.data,
    coverUrl,
    status,
    rating,
  });

  if (!updated) {
    return { error: "Book not found." };
  }

  syncShelves(id, userId, parseShelfIds(formData));
  updateTag("library");
  invalidatePublicBook(userId, id);
  revalidatePath("/library");
  revalidatePath(`/books/${id}`);
  revalidatePath("/shelves");
  redirect(`/books/${id}`);
}

export async function deleteBook(id: number) {
  const userId = await requireUserId();
  if (!isValidBookId(id)) {
    redirect("/library");
  }
  deleteOwnedBook(db, userId, id);
  updateTag("library");
  invalidatePublicBook(userId, id);
  invalidatePublicCollectionIndex();
  revalidatePath("/library");
  revalidatePath("/shelves");
  redirect("/library");
}

export async function updateBookStatus(id: number, status: BookStatus) {
  const userId = await requireUserId();
  if (!isValidBookId(id)) return { error: "Book not found." };
  const validStatus =
    typeof status === "string"
      ? bookStatuses.find((candidate) => candidate === status)
      : undefined;
  if (!validStatus) return { error: "Select a valid reading status." };
  db.update(books)
    .set({ status: validStatus })
    .where(and(eq(books.id, id), eq(books.userId, userId)))
    .run();
  updateTag("library");
  invalidatePublicBook(userId, id);
  revalidatePath("/library");
  revalidatePath(`/books/${id}`);
}

export async function addCatalogBookToLibrary(catalogId: number) {
  const userId = await requireUserId();
  if (!isValidBookId(catalogId)) {
    return { error: "Catalog title not found." };
  }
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
  invalidatePublicCollection(userId);
  invalidatePublicCollectionIndex();
  revalidatePath("/library");
  redirect(`/books/${created.id}`);
}
