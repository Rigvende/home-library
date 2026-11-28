import { redirect } from "next/navigation";
import { auth } from "@/auth";

export async function requireUserId() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) {
    redirect("/login");
  }
  return Number(id);
}

export async function getOptionalUser() {
  const session = await auth();
  return session?.user ?? null;
}
