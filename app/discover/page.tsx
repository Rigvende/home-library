import Link from "next/link";
import { auth } from "@/auth";
import { AppNav } from "@/components/app-nav";
import { MarketingNav } from "@/components/marketing-nav";
import { db } from "@/db";
import { getVisibleCollections } from "@/lib/collections";
import { getCachedPublicCollections } from "@/lib/public-content-cache";
import { createPublicPageMetadata } from "@/lib/seo-metadata";

export const instant = false;

export const metadata = createPublicPageMetadata({
  title: "Discover reader collections",
  description:
    "Browse public home-library collections and the books readers are sharing.",
  path: "/discover",
});

export default async function DiscoverPage() {
  const session = await auth();
  const requesterId = session?.user?.id ? Number(session.user.id) : undefined;
  const collections =
    requesterId === undefined
      ? await getCachedPublicCollections()
      : getVisibleCollections(db, requesterId);

  return (
    <>
      {session ? (
        <AppNav name={session.user?.name ?? "Reader"} />
      ) : (
        <MarketingNav />
      )}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <p className="text-sm text-muted">Community</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Discover collections
        </h1>
        <p className="mt-2 text-muted">
          Browse reading lists shared by other readers.
        </p>
        {collections.length === 0 ? (
          <section className="mt-10 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
            <h2 className="text-xl font-semibold">No shared collections yet</h2>
            <p className="mt-2 text-muted">
              When readers reveal their collections, you will find them here.
            </p>
          </section>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((collection) => (
              <li key={collection.id}>
                <Link
                  href={`/users/${encodeURIComponent(collection.username)}`}
                  className="block rounded-xl border border-border bg-card p-5 transition hover:border-foreground"
                >
                  <h2 className="font-semibold">{collection.name}</h2>
                  <p className="mt-1 text-sm text-muted">
                    @{collection.username}
                  </p>
                  <span className="mt-4 inline-block text-sm font-medium underline">
                    View collection
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
