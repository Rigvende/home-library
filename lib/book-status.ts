import type { BookStatus } from "@/db/schema";

export function isBookStatus(value: string): value is BookStatus {
  return value === "unread" || value === "reading" || value === "read";
}
