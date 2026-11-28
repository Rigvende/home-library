"use client";

import { useRouter } from "next/navigation";
import type { BookStatus } from "@/db/schema";

export function LibraryFilters({
  q,
  status,
}: {
  q: string;
  status: string;
}) {
  const router = useRouter();

  function update(next: { q?: string; status?: string }) {
    const params = new URLSearchParams();
    const query = next.q ?? q;
    const selected = next.status ?? status;
    if (query) params.set("q", query);
    if (selected) params.set("status", selected);
    const qs = params.toString();
    router.push(qs ? `/library?${qs}` : "/library");
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <input
        type="search"
        defaultValue={q}
        placeholder="Search title or author"
        onChange={(event) => update({ q: event.target.value })}
        className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm sm:max-w-xs"
      />
      <select
        value={status}
        onChange={(event) => update({ status: event.target.value })}
        className="rounded-md border border-border bg-card px-3 py-2 text-sm"
      >
        <option value="">All statuses</option>
        <option value="unread">Unread</option>
        <option value="reading">Reading</option>
        <option value="read">Read</option>
      </select>
    </div>
  );
}

export function isBookStatus(value: string): value is BookStatus {
  return value === "unread" || value === "reading" || value === "read";
}
