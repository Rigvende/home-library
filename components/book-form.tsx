"use client";

import { useActionState } from "react";
import type { Book, BookStatus, Shelf } from "@/db/schema";
import { createBook, updateBook, type BookFormState } from "@/app/actions/books";
import { SubmitButton } from "./submit-button";

const initial: BookFormState = { error: "" };

export function BookForm({
  book,
  shelves,
  selectedShelfIds = [],
}: {
  book?: Book;
  shelves: Shelf[];
  selectedShelfIds?: number[];
}) {
  const action = book
    ? updateBook.bind(null, book.id)
    : createBook;
  const [state, formAction] = useActionState(action, initial);

  return (
    <form action={formAction} className="grid max-w-xl gap-4">
      {state.error ? (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-md border border-border bg-accent-soft px-3 py-2 text-sm text-foreground"
        >
          {state.error}
        </p>
      ) : null}
      <label className="grid gap-1 text-sm">
        Title <span className="text-muted">(required)</span>
        <input
          name="title"
          required
          defaultValue={book?.title}
          className="rounded-md border border-border bg-card px-3 py-2"
        />
      </label>
      <label className="grid gap-1 text-sm">
        Author <span className="text-muted">(required)</span>
        <input
          name="author"
          required
          defaultValue={book?.author}
          className="rounded-md border border-border bg-card px-3 py-2"
        />
      </label>
      <label className="grid gap-1 text-sm">
        Cover URL
        <input
          name="coverUrl"
          type="url"
          defaultValue={book?.coverUrl ?? ""}
          placeholder="https://…"
          className="rounded-md border border-border bg-card px-3 py-2"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Status
          <select
            name="status"
            defaultValue={(book?.status ?? "read") as BookStatus}
            className="rounded-md border border-border bg-card px-3 py-2"
          >
            <option value="unread">Unread</option>
            <option value="reading">Reading</option>
            <option value="read">Read</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Rating (1–5)
          <input
            name="rating"
            type="number"
            min={1}
            max={5}
            defaultValue={book?.rating ?? ""}
            className="rounded-md border border-border bg-card px-3 py-2"
          />
        </label>
      </div>
      <fieldset className="grid gap-2 text-sm">
        <legend>Shelves</legend>
        {shelves.length === 0 ? (
          <p className="text-muted">Create a shelf first.</p>
        ) : (
          shelves.map((shelf) => (
            <label key={shelf.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                name="shelfIds"
                value={shelf.id}
                defaultChecked={selectedShelfIds.includes(shelf.id)}
              />
              {shelf.name}
            </label>
          ))
        )}
      </fieldset>
      <label className="grid gap-1 text-sm">
        Annotation <span className="text-muted">(optional)</span>
        <textarea
          name="annotation"
          rows={4}
          defaultValue={book?.annotation ?? ""}
          className="rounded-md border border-border bg-card px-3 py-2"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Page count <span className="text-muted">(optional)</span>
          <input
            name="pageCount"
            type="number"
            min={1}
            step={1}
            defaultValue={book?.pageCount ?? ""}
            className="rounded-md border border-border bg-card px-3 py-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          Published year <span className="text-muted">(optional)</span>
          <input
            name="publishedYear"
            type="number"
            min={1}
            max={new Date().getFullYear()}
            step={1}
            defaultValue={book?.publishedYear ?? ""}
            className="rounded-md border border-border bg-card px-3 py-2"
          />
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        Comment <span className="text-muted">(optional)</span>
        <textarea
          name="comment"
          rows={4}
          defaultValue={book?.comment ?? ""}
          className="rounded-md border border-border bg-card px-3 py-2"
        />
      </label>
      <SubmitButton>{book ? "Save changes" : "Add book"}</SubmitButton>
    </form>
  );
}
