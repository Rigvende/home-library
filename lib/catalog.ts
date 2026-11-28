import { cacheLife, cacheTag } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { books } from "@/db/schema";

export async function getCatalogBooks() {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  return db.select().from(books).where(eq(books.isCatalog, true)).all();
}

export async function getCatalogBook(id: number) {
  "use cache";
  cacheTag("catalog", `catalog-${id}`);
  cacheLife("hours");
  return db
    .select()
    .from(books)
    .where(and(eq(books.isCatalog, true), eq(books.id, id)))
    .get();
}

export async function getCatalogIds() {
  "use cache";
  cacheTag("catalog");
  cacheLife("days");
  return db
    .select({ id: books.id })
    .from(books)
    .where(eq(books.isCatalog, true))
    .all();
}
