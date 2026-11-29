"use server";

import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { db } from "@/db";
import { shelves, users } from "@/db/schema";
import {
  createUserWithUsername,
  normalizeUsername,
} from "@/lib/username";

export type AuthState = { error: string };

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function registerUser(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = getStringField(formData, "name").trim();
  const username = normalizeUsername(getStringField(formData, "username"));
  const email = getStringField(formData, "email").trim().toLowerCase();
  const password = getStringField(formData, "password");

  if (!name || !username || !email || password.length < 6) {
    return {
      error:
        "Name, username, email, and a password of at least 6 characters are required.",
    };
  }

  const existingUsername = db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .get();
  if (existingUsername) {
    return { error: "An account with that username already exists." };
  }

  const existingEmail = db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .get();
  if (existingEmail) {
    return { error: "An account with that email already exists." };
  }

  const passwordHash = await hash(password, 12);
  let inserted: { id: number } | undefined;
  try {
    inserted = createUserWithUsername(db, {
      name,
      username,
      email,
      passwordHash,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      return { error: "An account with that username or email already exists." };
    }
    throw error;
  }
  if (!inserted) {
    throw new Error("User registration did not return the created account.");
  }

  for (const shelfName of ["Fiction", "Nonfiction", "Kids"]) {
    db.insert(shelves)
      .values({ userId: inserted.id, name: shelfName })
      .run();
  }

  try {
    await signIn("credentials", {
      username,
      password,
      redirectTo: "/library",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Account created, but sign-in failed. Try logging in." };
    }
    throw error;
  }

  return { error: "" };
}

export async function loginUser(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const username = normalizeUsername(getStringField(formData, "username"));
  const password = getStringField(formData, "password");

  if (!username || !password) {
    return { error: "Username and password are required." };
  }

  try {
    await signIn("credentials", {
      username,
      password,
      redirectTo: "/library",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid username or password." };
    }
    throw error;
  }

  return { error: "" };
}

export async function logoutUser() {
  const { signOut } = await import("@/auth");
  await signOut({ redirectTo: "/" });
  redirect("/");
}
