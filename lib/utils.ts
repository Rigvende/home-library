export const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}
