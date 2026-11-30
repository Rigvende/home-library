export const PUBLIC_COLLECTIONS_TAG = "public-collections";
export const PUBLIC_VISIBILITY_TAG = "public-visibility";
export const PUBLIC_SITEMAP_TAG = "public-sitemap";

export function publicCollectionTag(ownerId: number) {
  return `public-collection-${ownerId}`;
}

export function publicBookTag(bookId: number) {
  return `public-book-${bookId}`;
}
