"use server";

import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { db } from "@/db";
import { shelves, users } from "@/db/schema";

export type AuthState = { error: string };

export async function registerUser(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || password.length < 6) {
    return { error: "Name, email, and a password of at least 6 characters are required." };
  }

  const existing = db.select().from(users).where(eq(users.email, email)).get();
  if (existing) {
    return { error: "An account with that email already exists." };
  }

  const passwordHash = await hash(password, 12);
  const inserted = db
    .insert(users)
    .values({ name, email, passwordHash })
    .returning({ id: users.id })
    .get();

  for (const shelfName of ["Fiction", "Nonfiction", "Kids"]) {
    db.insert(shelves)
      .values({ userId: inserted.id, name: shelfName })
      .run();
  }

  try {
    await signIn("credentials", {
      email,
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
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/library",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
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
