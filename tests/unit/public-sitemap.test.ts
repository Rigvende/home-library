import assert from "node:assert/strict";
import test from "node:test";
import robots from "../../app/robots";
import { buildPublicSitemap } from "../../lib/public-sitemap";

test("sitemap contains only the supplied public collections and books", () => {
  const sitemap = buildPublicSitemap("https://library.example.test", [
    { type: "collection", username: "reader one" },
    { type: "book", id: 17 },
  ]);

  assert.deepEqual(
    sitemap.map(({ url }) => url),
    [
      "https://library.example.test/",
      "https://library.example.test/discover",
      "https://library.example.test/users/reader%20one",
      "https://library.example.test/books/17",
    ],
  );
});

test("robots advertises the sitemap and keeps private account routes out of crawling", () => {
  const config = robots();
  assert.deepEqual(config.rules, {
    userAgent: "*",
    allow: "/",
    disallow: ["/library", "/shelves"],
  });
  const sitemapUrl = Array.isArray(config.sitemap)
    ? config.sitemap[0]
    : config.sitemap;
  assert.ok(sitemapUrl);
  assert.equal(new URL(sitemapUrl).pathname, "/sitemap.xml");
});
