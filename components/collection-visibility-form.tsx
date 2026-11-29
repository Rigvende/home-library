"use client";

import { useActionState } from "react";
import {
  saveCollectionVisibility,
  type VisibilityFormState,
} from "@/app/actions/collections";
import { SubmitButton } from "./submit-button";

const initialState: VisibilityFormState = { error: "", message: "" };

export function CollectionVisibilityForm({
  isHidden,
}: {
  isHidden: boolean;
}) {
  const [state, formAction] = useActionState(
    saveCollectionVisibility,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4"
    >
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          name="isHidden"
          defaultChecked={isHidden}
          className="mt-0.5 size-4 accent-foreground"
        />
        <span>
          <span className="block font-medium">Hide my collection</span>
          <span className="mt-1 block text-muted">
            When hidden, only you can see your books.
          </span>
        </span>
      </label>
      <div className="flex items-center gap-3">
        {state.error || state.message ? (
          <p
            aria-live="polite"
            className="text-sm text-muted"
            role={state.error ? "alert" : "status"}
          >
            {state.error || state.message}
          </p>
        ) : null}
        <SubmitButton pendingLabel="Saving…">Save visibility</SubmitButton>
      </div>
    </form>
  );
}
