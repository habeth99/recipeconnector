"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveRecipe, type SaveRecipeState } from "@/app/recipes/actions";
import type { Recipe } from "@/lib/recipes";

const inputClass =
  "rounded-input border border-border bg-surface px-4 py-2.5 focus:outline-2 focus:outline-offset-2 focus:outline-primary";

export function RecipeForm({ recipe }: { recipe?: Recipe }) {
  const [state, action, pending] = useActionState<SaveRecipeState, FormData>(
    saveRecipe,
    {},
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      {recipe && <input type="hidden" name="id" value={recipe.id} />}

      <label className="flex flex-col gap-1 text-sm">
        Title
        <input
          name="title"
          required
          maxLength={200}
          defaultValue={recipe?.title}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Description
        <textarea
          name="description"
          rows={2}
          defaultValue={recipe?.description ?? ""}
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-3 gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Servings
          <input
            name="servings"
            type="number"
            min={1}
            defaultValue={recipe?.servings ?? ""}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Prep (min)
          <input
            name="prep_minutes"
            type="number"
            min={0}
            defaultValue={recipe?.prep_minutes ?? ""}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Cook (min)
          <input
            name="cook_minutes"
            type="number"
            min={0}
            defaultValue={recipe?.cook_minutes ?? ""}
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm">
        Ingredients <span className="text-muted">One per line</span>
        <textarea
          name="ingredients"
          rows={8}
          defaultValue={recipe?.ingredients.join("\n")}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Steps <span className="text-muted">One per line</span>
        <textarea
          name="steps"
          rows={8}
          defaultValue={recipe?.steps.join("\n")}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Tags <span className="text-muted">Comma-separated</span>
        <input
          name="tags"
          placeholder="dinner, vegetarian, quick"
          defaultValue={recipe?.tags.join(", ")}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Source URL
        <input
          name="source_url"
          type="url"
          placeholder="https://"
          defaultValue={recipe?.source_url ?? ""}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Notes
        <textarea
          name="notes"
          rows={3}
          defaultValue={recipe?.notes ?? ""}
          className={inputClass}
        />
      </label>

      {state.error && <p className="text-sm text-danger">{state.error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 font-medium text-on-primary hover:bg-primary-hover disabled:opacity-50"
        >
          {pending ? "Saving…" : recipe ? "Save changes" : "Save recipe"}
        </button>
        <Link
          href={recipe ? `/recipes/${recipe.id}` : "/recipes"}
          className="inline-flex h-11 items-center justify-center rounded-full border border-border px-5 font-medium hover:border-primary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
