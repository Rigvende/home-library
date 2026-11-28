"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { shelves } from "@/db/schema";
import { requireUserId } from "@/lib/session";

export type ShelfFormState = { error: string };

export async function createShelf(
  _prev: ShelfFormState,
  formData: FormData,
): Promise<ShelfFormState> {
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) {
    return { error: "Shelf name is required." };
  }

  const created = db
    .insert(shelves)
    .values({ userId, name })
    .returning({ id: shelves.id })
    .get();

  updateTag("library");
  revalidatePath("/shelves");
  redirect(`/shelves/${created.id}`);
}

export async function deleteShelf(id: number) {
  const userId = await requireUserId();
  db.delete(shelves)
    .where(and(eq(shelves.id, id), eq(shelves.userId, userId)))
    .run();
  updateTag("library");
  revalidatePath("/shelves");
  redirect("/shelves");
}
