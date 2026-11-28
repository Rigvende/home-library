"use client";

import { useTransition } from "react";
import { logoutUser } from "@/app/actions/auth";

export function SignOutButton() {
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      onClick={() => start(() => logoutUser())}
      className="text-muted hover:text-foreground"
      disabled={pending}
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
