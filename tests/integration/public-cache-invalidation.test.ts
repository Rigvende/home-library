import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { before, test } from "node:test";

let workAsyncStorage: typeof import("../../node_modules/next/dist/server/app-render/work-async-storage.external.js").workAsyncStorage;
let invalidatePublicBook: typeof import("../../lib/public-cache-invalidation").invalidatePublicBook;
let invalidatePublicCollection: typeof import("../../lib/public-cache-invalidation").invalidatePublicCollection;
let invalidatePublicCollectionIndex: typeof import("../../lib/public-cache-invalidation").invalidatePublicCollectionIndex;
let invalidatePublicVisibility: typeof import("../../lib/public-cache-invalidation").invalidatePublicVisibility;

type RevalidationStore = Parameters<typeof workAsyncStorage.run>[0];

before(async () => {
  Object.assign(globalThis, { AsyncLocalStorage });
  ({ workAsyncStorage } = await import(
    "../../node_modules/next/dist/server/app-render/work-async-storage.external.js"
  ));
  ({
    invalidatePublicBook,
    invalidatePublicCollection,
    invalidatePublicCollectionIndex,
    invalidatePublicVisibility,
  } = await import("../../lib/public-cache-invalidation"));
});

function getRevalidatedTags(invalidate: () => void) {
  const pendingRevalidatedTags: Array<{ tag: string; profile?: unknown }> = [];
  const store = {
    route: "/tests/integration/public-cache-invalidation",
    forceStatic: true,
  } as RevalidationStore;
  Object.assign(store, {
    page: "/tests/integration/public-cache-invalidation",
    incrementalCache: {},
    pendingRevalidatedTags,
  });

  workAsyncStorage.run(store, invalidate);
  return pendingRevalidatedTags.map(({ tag }) => tag);
}

test("visibility changes immediately expire public visibility, collection, and sitemap data", () => {
  const ownerId = 42;
  const tags = getRevalidatedTags(() => invalidatePublicVisibility(ownerId));
  assert.deepEqual(
    tags.filter((tag) => !tag.includes("/sitemap.xml")).sort(),
    [
      "public-collection-42",
      "public-collections",
      "public-sitemap",
      "public-visibility",
    ],
  );
  assert.ok(tags.some((tag) => tag.endsWith("/sitemap.xml")));
});

test("book changes expire owner and book data while list changes expire indexes", () => {
  const ownerId = 42;
  const bookId = 99;

  assert.deepEqual(
    getRevalidatedTags(() => invalidatePublicBook(ownerId, bookId)).sort(),
    ["public-book-99", "public-collection-42"],
  );
  assert.deepEqual(
    getRevalidatedTags(() => {
      invalidatePublicCollection(ownerId);
      invalidatePublicCollectionIndex();
    })
      .filter((tag) => !tag.includes("/sitemap.xml"))
      .sort(),
    ["public-collection-42", "public-collections", "public-sitemap"],
  );
});
