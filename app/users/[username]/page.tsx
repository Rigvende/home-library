import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { AppNav } from "@/components/app-nav";
import { BookCover } from "@/components/book-cover";
import { MarketingNav } from "@/components/marketing-nav";
import { db } from "@/db";
import { getCollectionByUsername } from "@/lib/collections";
import { getCachedPublicCollection } from "@/lib/public-content-cache";
import {
  createPrivatePageMetadata,
  createPublicPageMetadata,
} from "@/lib/seo-metadata";

export const instant = false;

type UserCollectionPageProps = {
  params: Promise<{ username: string }>;
};

async function getCollectionForRequest(username: string) {
  const session = await auth();
  const requesterId = session?.user?.id ? Number(session.user.id) : undefined;
  const collection =
    requesterId === undefined
      ? await getCachedPublicCollection(username)
      : getCollectionByUsername(db, requesterId, username);

  return { collection, requesterId, session };
}

export async function generateMetadata({
  params,
}: UserCollectionPageProps) {
  const { username } = await params;
  const { collection, requesterId } = await getCollectionForRequest(username);
  if (!collection) {
    return createPrivatePageMetadata(
      "Collection not found",
      "This collection is not available.",
    );
  }

  const isOwner = requesterId === collection.owner.id;
  if (isOwner) {
    return createPrivatePageMetadata(
      "My collection",
      "Manage your Home Library collection.",
    );
  }

  return createPublicPageMetadata({
    title: `${collection.owner.name}'s collection`,
    description: `Explore books shared in ${collection.owner.name}'s public Home Library collection.`,
    path: `/users/${encodeURIComponent(collection.owner.username)}`,
  });
}

export default async function UserCollectionPage({
  params,
}: UserCollectionPageProps) {
  const { username } = await params;
  const { collection, requesterId, session } =
    await getCollectionForRequest(username);
  if (!collection) notFound();

  const isOwner = requesterId !== undefined && collection.owner.id === requesterId;
  return (
    <>
      {session ? (
        <AppNav name={session.user?.name ?? "Reader"} />
      ) : (
        <MarketingNav />
      )}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <Link
          href={isOwner ? "/library" : "/discover"}
          className="text-sm text-muted underline"
        >
          {isOwner ? "Back to my library" : "Back to discover"}
        </Link>
        <p className="mt-6 text-sm text-muted">@{collection.owner.username}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          {isOwner ? "My collection" : `${collection.owner.name}'s collection`}
        </h1>

        {collection.books.length === 0 ? (
          <section className="mt-10 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
            <h2 className="text-xl font-semibold">No books in this collection</h2>
            {isOwner ? (
              <Link
                href="/library/new"
                className="mt-5 inline-flex rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
              >
                Add a book
              </Link>
            ) : null}
          </section>
        ) : (
          <section
            aria-label={`${collection.owner.name}'s books`}
            className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          >
            {collection.books.map((book) => (
              <article key={book.id} className="flex flex-col gap-2">
                <Link href={`/books/${book.id}`} className="group">
                  <BookCover
                    id={book.id}
                    title={book.title}
                    coverUrl={book.coverUrl}
                    className="aspect-[2/3] w-full transition group-hover:opacity-90"
                  />
                  <h2 className="mt-2 text-base leading-tight">{book.title}</h2>
                  <p className="text-sm text-muted">{book.author}</p>
                </Link>
              </article>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
