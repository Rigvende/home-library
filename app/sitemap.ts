import type { MetadataRoute } from "next";
import { getCachedPublicSitemapEntries } from "@/lib/public-content-cache";
import { buildPublicSitemap } from "@/lib/public-sitemap";
import { SITE_URL } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await getCachedPublicSitemapEntries();
  return buildPublicSitemap(SITE_URL, entries);
}
