import Link from "next/link";
import type { Book } from "@/db/schema";
import { BookCover } from "./book-cover";
import { StatusToggle } from "./status-toggle";

export function BookCard({
  book,
  href,
  showStatus = false,
}: {
  book: Book;
  href: string;
  showStatus?: boolean;
}) {
  return (
    <article className="flex flex-col gap-2">
      <Link href={href} className="group">
        <BookCover
          id={book.id}
          title={book.title}
          coverUrl={book.coverUrl}
          className="aspect-[2/3] w-full transition group-hover:opacity-90"
        />
        <h3 className="mt-2 text-base leading-tight">{book.title}</h3>
        <p className="text-sm text-muted">{book.author}</p>
      </Link>
      {showStatus ? (
        <StatusToggle bookId={book.id} status={book.status} />
      ) : null}
    </article>
  );
}
