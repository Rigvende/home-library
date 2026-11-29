import { eq } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import * as schema from "@/db/schema";
import { users } from "@/db/schema";

type LibraryDatabase = BetterSQLite3Database<typeof schema>;

export type NewUser = {
  username: string;
  email: string;
  passwordHash: string;
  name: string;
};

export function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

export function createUserWithUsername(
  database: LibraryDatabase,
  user: NewUser,
) {
  return database
    .insert(users)
    .values({ ...user, username: normalizeUsername(user.username) })
    .returning({ id: users.id })
    .get();
}

export function findUserByUsername(database: LibraryDatabase, username: string) {
  const normalizedUsername = normalizeUsername(username);
  if (!normalizedUsername) return undefined;

  return database
    .select({
      id: users.id,
      username: users.username,
      email: users.email,
      passwordHash: users.passwordHash,
      name: users.name,
    })
    .from(users)
    .where(eq(users.username, normalizedUsername))
    .get();
}
