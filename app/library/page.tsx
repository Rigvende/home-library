import Link from "next/link";
import { auth } from "@/auth";
import { AppNav } from "@/components/app-nav";
import { BookCard } from "@/components/book-card";
import { CollectionVisibilityForm } from "@/components/collection-visibility-form";
import { LibraryFilters } from "@/components/library-filters";
import { db } from "@/db";
import { isBookStatus } from "@/lib/book-status";
import { getCollectionVisibility } from "@/lib/collections";
import { getLibraryStats, getUserBooks } from "@/lib/library";
import { createPrivatePageMetadata } from "@/lib/seo-metadata";
import { requireUserId } from "@/lib/session";

export const instant = false;
export const metadata = createPrivatePageMetadata(
  "My library",
  "Manage the books and shelves in your private library.",
);

type LibraryPageProps = {
  searchParams: Promise<{ q?: string; status?: string }>;
};

export default async function LibraryPage({
  searchParams,
}: LibraryPageProps) {
  const userId = await requireUserId();
  const session = await auth();
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const selectedStatus = params.status ?? "";
  const status = isBookStatus(selectedStatus) ? selectedStatus : undefined;
  const [books, stats] = await Promise.all([
    getUserBooks(userId, { q: query, status }),
    getLibraryStats(userId),
  ]);
  const isHidden = getCollectionVisibility(db, userId);
  if (isHidden === undefined) {
    throw new Error("The authenticated user's collection settings were not found.");
  }

  return (
    <>
      <AppNav name={session?.user?.name ?? "Reader"} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted">Your collection</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              My library
            </h1>
          </div>
          <Link
            href="/library/new"
            className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-white"
          >
            Add a book
          </Link>
        </div>

        <section
          aria-label="Collection statistics"
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {[
            ["Total", stats.total],
            ["Read", stats.read],
            ["Reading", stats.reading],
            ["Unread", stats.unread],
          ].map(([label, count]) => (
            <div
              key={label}
              className="rounded-xl border border-border bg-card p-4"
            >
              <p className="text-sm text-muted">{label}</p>
              <p className="mt-1 text-2xl font-semibold">{count}</p>
            </div>
          ))}
        </section>

        <div className="mt-6">
          <CollectionVisibilityForm isHidden={isHidden} />
        </div>

        <div className="mt-8">
          <LibraryFilters q={query} status={status ?? ""} />
        </div>

        {books.length === 0 ? (
          <section className="mt-12 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
            <h2 className="text-xl font-semibold">
              {query || status ? "No books match these filters" : "Your library is empty"}
            </h2>
            <p className="mt-2 text-muted">
              {query || status
                ? "Try a different search or status."
                : "Add your first book to start your collection."}
            </p>
            {!query && !status ? (
              <Link
                href="/library/new"
                className="mt-5 inline-flex rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
              >
                Add your first book
              </Link>
            ) : null}
          </section>
        ) : (
          <section
            aria-label="Books in your collection"
            className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          >
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                href={`/books/${book.id}`}
                showStatus
              />
            ))}
          </section>
        )}
      </main>
    </>
  );
}
