"use client";

import { useActionState } from "react";
import { loginUser, registerUser, type AuthState } from "@/app/actions/auth";
import { SubmitButton } from "./submit-button";

const initial: AuthState = { error: "" };

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const action = mode === "login" ? loginUser : registerUser;
  const [state, formAction] = useActionState(action, initial);

  return (
    <form action={formAction} className="grid gap-4">
      {state.error ? (
        <p
          role="alert"
          aria-live="polite"
          className="rounded-md border border-border bg-accent-soft px-3 py-2 text-sm text-foreground"
        >
          {state.error}
        </p>
      ) : null}
      {mode === "register" ? (
        <label className="grid gap-1 text-sm">
          Name
          <input
            name="name"
            required
            className="rounded-md border border-border bg-card px-3 py-2"
          />
        </label>
      ) : null}
      <label className="grid gap-1 text-sm">
        Username
        <input
          name="username"
          autoComplete="username"
          required
          className="rounded-md border border-border bg-card px-3 py-2"
        />
      </label>
      {mode === "register" ? (
        <label className="grid gap-1 text-sm">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className="rounded-md border border-border bg-card px-3 py-2"
          />
        </label>
      ) : null}
      <label className="grid gap-1 text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={mode === "register" ? 6 : undefined}
          className="rounded-md border border-border bg-card px-3 py-2"
        />
      </label>
      {mode === "login" ? (
        <label className="flex items-center gap-2 text-sm">
          <input name="rememberMe" type="checkbox" className="accent-primary" />
          Remember me
        </label>
      ) : null}
      <SubmitButton pendingLabel={mode === "login" ? "Signing in…" : "Creating…"}>
        {mode === "login" ? "Log in" : "Create account"}
      </SubmitButton>
    </form>
  );
}
