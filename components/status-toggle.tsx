"use client";

import { useOptimistic, useTransition } from "react";
import { updateBookStatus } from "@/app/actions/books";
import type { BookStatus } from "@/db/schema";
import { bookStatuses } from "@/db/schema";
import { cn } from "@/lib/utils";

function nextStatus(current: BookStatus): BookStatus {
  const index = bookStatuses.indexOf(current);
  return bookStatuses[(index + 1) % bookStatuses.length];
}

const labels: Record<BookStatus, string> = {
  unread: "Unread",
  reading: "Reading",
  read: "Read",
};

export function StatusToggle({
  bookId,
  status,
}: {
  bookId: number;
  status: BookStatus;
}) {
  const [optimistic, setOptimistic] = useOptimistic(status);
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        const next = nextStatus(optimistic);
        start(async () => {
          setOptimistic(next);
          await updateBookStatus(bookId, next);
        });
      }}
      className={cn(
        "self-start rounded-full px-2 py-0.5 text-xs",
        optimistic === "read" && "bg-accent text-white",
        optimistic === "reading" && "bg-accent-soft text-accent",
        optimistic === "unread" && "bg-border text-foreground",
      )}
    >
      {labels[optimistic]}
    </button>
  );
}
