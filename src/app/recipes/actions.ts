"use server";

import { redirect } from "next/navigation";
import {
  createRecipe,
  deleteRecipe,
  recipeInputSchema,
  updateRecipe,
} from "@/lib/recipes";
import { requireUser } from "@/lib/session";

export type SaveRecipeState = { error?: string };

const field = (form: FormData, name: string) =>
  String(form.get(name) ?? "").trim();

const lines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.replace(/^\s*(\d+[.)]|[-*•])\s+/, "").trim())
    .filter(Boolean);

const optionalInt = (value: string) => (value === "" ? null : Number(value));

export async function saveRecipe(
  _prev: SaveRecipeState,
  form: FormData,
): Promise<SaveRecipeState> {
  const user = await requireUser();
  const id = field(form, "id");

  const parsed = recipeInputSchema.safeParse({
    title: field(form, "title"),
    description: field(form, "description"),
    ingredients: lines(field(form, "ingredients")),
    steps: lines(field(form, "steps")),
    tags: field(form, "tags").split(","),
    servings: optionalInt(field(form, "servings")),
    prep_minutes: optionalInt(field(form, "prep_minutes")),
    cook_minutes: optionalInt(field(form, "cook_minutes")),
    source_url: field(form, "source_url"),
    notes: field(form, "notes"),
  });

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue.path.join(".").replaceAll("_", " ");
    return { error: path ? `${path}: ${issue.message}` : issue.message };
  }

  const recipe = id
    ? await updateRecipe(user.id, id, parsed.data)
    : await createRecipe(user.id, parsed.data);

  if (!recipe) return { error: "Recipe not found." };
  redirect(`/recipes/${recipe.id}`);
}

export async function deleteRecipeAction(id: string) {
  const user = await requireUser();
  await deleteRecipe(user.id, id);
  redirect("/recipes");
}
