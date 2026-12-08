"use client";

import { useTransition } from "react";
import { deleteRecipeAction } from "@/app/recipes/actions";

export function DeleteRecipeButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (!confirm("Delete this recipe? This can't be undone.")) return;
    startTransition(() => deleteRecipeAction(id));
  }

  return (
    <button
      onClick={onClick}
      disabled={pending}
      className="inline-flex h-11 items-center justify-center rounded-full border border-danger/40 px-5 font-medium text-danger hover:border-danger disabled:opacity-50"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
