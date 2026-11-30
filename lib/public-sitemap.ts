import type { MetadataRoute } from "next";

type PublicSitemapEntry =
  | { type: "collection"; username: string }
  | { type: "book"; id: number };

export function buildPublicSitemap(
  siteUrl: string,
  entries: readonly PublicSitemapEntry[],
): MetadataRoute.Sitemap {
  return [
    { url: new URL("/", siteUrl).toString() },
    { url: new URL("/discover", siteUrl).toString() },
    ...entries.map((entry) => ({
      url:
        entry.type === "collection"
          ? new URL(
              `/users/${encodeURIComponent(entry.username)}`,
              siteUrl,
            ).toString()
          : new URL(`/books/${entry.id}`, siteUrl).toString(),
    })),
  ];
}
