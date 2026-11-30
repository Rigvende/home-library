"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { updateCollectionVisibility } from "@/lib/collections";
import { invalidatePublicVisibility } from "@/lib/public-cache-invalidation";
import { requireUserId } from "@/lib/session";

export type VisibilityFormState = {
  error: string;
  message: string;
};

export async function saveCollectionVisibility(
  _previousState: VisibilityFormState,
  formData: FormData,
): Promise<VisibilityFormState> {
  const userId = await requireUserId();
  const isHidden = formData.get("isHidden") === "on";

  if (!updateCollectionVisibility(db, userId, isHidden)) {
    return { error: "Your collection settings could not be saved.", message: "" };
  }

  invalidatePublicVisibility(userId);
  revalidatePath("/library");
  revalidatePath("/discover");
  return {
    error: "",
    message: isHidden
      ? "Your collection is now hidden."
      : "Your collection is now visible.",
  };
}
