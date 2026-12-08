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
      className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-700 disabled:opacity-50"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
