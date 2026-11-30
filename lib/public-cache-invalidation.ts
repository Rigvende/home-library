import { revalidatePath, updateTag } from "next/cache";
import {
  PUBLIC_COLLECTIONS_TAG,
  PUBLIC_SITEMAP_TAG,
  PUBLIC_VISIBILITY_TAG,
  publicBookTag,
  publicCollectionTag,
} from "@/lib/public-cache-tags";

export function invalidatePublicCollection(ownerId: number) {
  updateTag(publicCollectionTag(ownerId));
}

export function invalidatePublicBook(ownerId: number, bookId: number) {
  updateTag(publicCollectionTag(ownerId));
  updateTag(publicBookTag(bookId));
}

export function invalidatePublicCollectionIndex() {
  updateTag(PUBLIC_COLLECTIONS_TAG);
  updateTag(PUBLIC_SITEMAP_TAG);
  revalidatePath("/sitemap.xml");
}

export function invalidatePublicVisibility(ownerId: number) {
  updateTag(PUBLIC_VISIBILITY_TAG);
  invalidatePublicCollection(ownerId);
  invalidatePublicCollectionIndex();
}
