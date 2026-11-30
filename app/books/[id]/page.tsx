import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { deleteBook } from "@/app/actions/books";
import { AppNav } from "@/components/app-nav";
import { BookCover } from "@/components/book-cover";
import { BookForm } from "@/components/book-form";
import { MarketingNav } from "@/components/marketing-nav";
import { db } from "@/db";
import { getVisibleBookById } from "@/lib/collections";
import { getBookShelfIds, getUserBook, getUserShelves } from "@/lib/library";
import { getCachedPublicBook } from "@/lib/public-content-cache";
import {
  createPrivatePageMetadata,
  createPublicPageMetadata,
} from "@/lib/seo-metadata";

export const instant = false;

type BookPageProps = {
  params: Promise<{ id: string }>;
};

async function getBookForRequest(bookId: number) {
  const session = await auth();
  const requesterId = session?.user?.id ? Number(session.user.id) : undefined;
  const book =
    requesterId === undefined
      ? await getCachedPublicBook(bookId)
      : getVisibleBookById(db, requesterId, bookId);

  return { book, requesterId };
}

export async function generateMetadata({ params }: BookPageProps) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) {
    return createPrivatePageMetadata(
      "Book not found",
      "This book is not available.",
    );
  }

  const { book, requesterId } = await getBookForRequest(id);
  if (!book) {
    return createPrivatePageMetadata(
      "Book not found",
      "This book is not available.",
    );
  }

  if (requesterId === book.owner.id) {
    return createPrivatePageMetadata(
      "Your book",
      "Manage a book in your private Home Library.",
    );
  }

  return createPublicPageMetadata({
    title: `${book.book.title} by ${book.book.author}`,
    description: `Discover ${book.book.title} by ${book.book.author} in ${book.owner.name}'s public Home Library collection.`,
    path: `/books/${book.book.id}`,
    image: book.book.coverUrl,
  });
}

export default async function BookPage({ params }: BookPageProps) {
  const session = await auth();
  const userId = session?.user?.id ? Number(session.user.id) : undefined;
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  const visibleBook =
    userId === undefined
      ? await getCachedPublicBook(id)
      : getVisibleBookById(db, userId, id);
  if (!visibleBook) notFound();
  const isOwner = userId !== undefined && visibleBook.owner.id === userId;
  const [editableBook, shelves, selectedShelfIds] = isOwner
    ? await Promise.all([
        getUserBook(visibleBook.owner.id, id),
        getUserShelves(visibleBook.owner.id),
        getBookShelfIds(id),
      ])
    : [undefined, [], []];
  if (isOwner && !editableBook) notFound();

  return (
    <>
      {session ? (
        <AppNav name={session.user?.name ?? "Reader"} />
      ) : (
        <MarketingNav />
      )}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <Link
          href={
            isOwner
              ? "/library"
              : `/users/${encodeURIComponent(visibleBook.owner.username)}`
          }
          className="text-sm text-muted underline"
        >
          {isOwner ? "Back to my library" : "Back to collection"}
        </Link>
        <article className="mt-6 grid gap-8 md:grid-cols-[minmax(12rem,18rem)_1fr]">
          <BookCover
            id={visibleBook.book.id}
            title={visibleBook.book.title}
            coverUrl={visibleBook.book.coverUrl}
            className="aspect-[2/3] w-full max-w-xs"
          />
          <div>
            <p className="text-sm text-muted">{visibleBook.book.status}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              {visibleBook.book.title}
            </h1>
            <p className="mt-2 text-lg text-muted">{visibleBook.book.author}</p>
            <dl className="mt-8 grid gap-5">
              {visibleBook.book.annotation ? (
                <div>
                  <dt className="text-sm font-medium">Annotation</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-muted">
                    {visibleBook.book.annotation}
                  </dd>
                </div>
              ) : null}
              {visibleBook.book.pageCount !== null ? (
                <div>
                  <dt className="text-sm font-medium">Pages</dt>
                  <dd className="mt-1 text-muted">
                    {visibleBook.book.pageCount}
                  </dd>
                </div>
              ) : null}
              {visibleBook.book.publishedYear !== null ? (
                <div>
                  <dt className="text-sm font-medium">Published</dt>
                  <dd className="mt-1 text-muted">
                    {visibleBook.book.publishedYear}
                  </dd>
                </div>
              ) : null}
              {visibleBook.book.comment ? (
                <div>
                  <dt className="text-sm font-medium">Comment</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-muted">
                    {visibleBook.book.comment}
                  </dd>
                </div>
              ) : null}
              {visibleBook.book.rating !== null ? (
                <div>
                  <dt className="text-sm font-medium">Rating</dt>
                  <dd className="mt-1 text-muted">
                    {visibleBook.book.rating} / 5
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </article>

        {isOwner && editableBook ? (
          <section className="mt-12 border-t border-border pt-8">
            <h2 className="text-xl font-semibold">Edit book</h2>
            <div className="mt-5">
              <BookForm
                book={editableBook}
                shelves={shelves}
                selectedShelfIds={selectedShelfIds}
              />
            </div>
            <form action={deleteBook.bind(null, editableBook.id)} className="mt-5">
              <button
                type="submit"
                className="rounded-full border border-border px-4 py-2 text-sm font-medium"
              >
                Remove book
              </button>
            </form>
          </section>
        ) : null}
      </main>
    </>
  );
}
