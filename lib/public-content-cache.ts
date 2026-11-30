import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import {
  getPublicBookById,
  getPublicCollectionByUsername,
  getPublicCollections,
  getPublicSitemapEntries,
} from "@/lib/collections";
import {
  PUBLIC_COLLECTIONS_TAG,
  PUBLIC_SITEMAP_TAG,
  PUBLIC_VISIBILITY_TAG,
  publicBookTag,
  publicCollectionTag,
} from "@/lib/public-cache-tags";

export async function getCachedPublicCollections() {
  "use cache";
  cacheTag(PUBLIC_COLLECTIONS_TAG, PUBLIC_VISIBILITY_TAG);
  cacheLife("minutes");
  return getPublicCollections(db);
}

export async function getCachedPublicSitemapEntries() {
  "use cache";
  cacheTag(
    PUBLIC_COLLECTIONS_TAG,
    PUBLIC_SITEMAP_TAG,
    PUBLIC_VISIBILITY_TAG,
  );
  cacheLife("minutes");
  return getPublicSitemapEntries(db);
}

export async function getCachedPublicCollection(username: string) {
  "use cache";
  cacheTag(PUBLIC_VISIBILITY_TAG);
  cacheLife("minutes");
  const collection = getPublicCollectionByUsername(db, username);
  if (collection) {
    cacheTag(publicCollectionTag(collection.owner.id));
  }
  return collection;
}

export async function getCachedPublicBook(bookId: number) {
  "use cache";
  cacheTag(PUBLIC_COLLECTIONS_TAG, PUBLIC_VISIBILITY_TAG);
  cacheLife("minutes");
  const book = getPublicBookById(db, bookId);
  if (book) {
    cacheTag(
      publicCollectionTag(book.owner.id),
      publicBookTag(book.book.id),
    );
  }
  return book;
}
