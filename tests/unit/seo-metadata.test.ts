import assert from "node:assert/strict";
import test from "node:test";
import {
  createPrivatePageMetadata,
  createPublicPageMetadata,
} from "../../lib/seo-metadata";

test("public metadata includes canonical and social-sharing fields", () => {
  const metadata = createPublicPageMetadata({
    title: "Shared books",
    description: "A public collection of books.",
    path: "/users/reader",
    image: "https://images.example.test/book.jpg",
  });

  assert.equal(metadata.title, "Shared books");
  assert.equal(metadata.description, "A public collection of books.");
  assert.deepEqual(metadata.alternates, { canonical: "/users/reader" });
  assert.deepEqual(metadata.openGraph, {
    title: "Shared books",
    description: "A public collection of books.",
    url: "/users/reader",
    siteName: "Home Library",
    type: "website",
    images: ["https://images.example.test/book.jpg"],
  });
  assert.deepEqual(metadata.twitter, {
    card: "summary",
    title: "Shared books",
    description: "A public collection of books.",
    images: ["https://images.example.test/book.jpg"],
  });
});

test("private metadata prevents indexing and following links", () => {
  const metadata = createPrivatePageMetadata(
    "My library",
    "Manage your private library.",
  );

  assert.deepEqual(metadata.robots, { index: false, follow: false });
  assert.equal(metadata.alternates, undefined);
});
