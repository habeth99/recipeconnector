import { sql } from "kysely";
import { z } from "zod";
import { db } from "./db";

const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) =>
  text(max)
    .transform((value) => value || null)
    .nullish();
const list = (itemMax: number, listMax: number) =>
  z
    .array(text(itemMax))
    .max(listMax)
    .transform((items) => items.filter(Boolean));
const minutes = z.number().int().min(0).max(10_000).nullish();

export const recipeInputSchema = z.object({
  title: text(200).min(1, "Title is required"),
  description: optionalText(2_000),
  ingredients: list(500, 200).optional(),
  steps: list(2_000, 200).optional(),
  tags: list(50, 30)
    .transform((tags) => [...new Set(tags.map((tag) => tag.toLowerCase()))])
    .optional(),
  servings: z.number().int().min(1).max(1_000).nullish(),
  prep_minutes: minutes,
  cook_minutes: minutes,
  source_url: z
    .union([z.url({ protocol: /^https?$/ }), z.literal("")])
    .transform((value) => value || null)
    .nullish(),
  notes: optionalText(10_000),
});

export const recipePatchSchema = recipeInputSchema.partial();

export type RecipeInput = z.input<typeof recipeInputSchema>;
export type RecipePatch = z.input<typeof recipePatchSchema>;

const columns = [
  "id",
  "title",
  "description",
  "ingredients",
  "steps",
  "tags",
  "servings",
  "prep_minutes",
  "cook_minutes",
  "source_url",
  "notes",
  "created_at",
  "updated_at",
] as const;

export type Recipe = NonNullable<Awaited<ReturnType<typeof getRecipe>>>;

const isUuid = (id: string) => z.uuid().safeParse(id).success;

const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

export async function listRecipes(
  userId: string,
  { query, limit = 50 }: { query?: string; limit?: number } = {},
) {
  const q = query?.trim();
  let builder = db
    .selectFrom("recipes")
    .select(columns)
    .where("user_id", "=", userId);

  if (q) {
    const tsQuery = sql`websearch_to_tsquery('english', ${q})`;
    builder = builder
      .where((eb) =>
        eb.or([
          sql<boolean>`search @@ ${tsQuery}`,
          eb("title", "ilike", `%${escapeLike(q)}%`),
        ]),
      )
      .orderBy(sql`ts_rank(search, ${tsQuery})`, "desc");
  }

  return builder.orderBy("updated_at", "desc").limit(limit).execute();
}

export async function getRecipe(userId: string, id: string) {
  if (!isUuid(id)) return undefined;
  return db
    .selectFrom("recipes")
    .select(columns)
    .where("user_id", "=", userId)
    .where("id", "=", id)
    .executeTakeFirst();
}

export async function createRecipe(userId: string, input: RecipeInput) {
  const data = recipeInputSchema.parse(input);
  return db
    .insertInto("recipes")
    .values({
      ...data,
      ingredients: data.ingredients ?? [],
      steps: data.steps ?? [],
      tags: data.tags ?? [],
      user_id: userId,
    })
    .returning(columns)
    .executeTakeFirstOrThrow();
}

export async function updateRecipe(
  userId: string,
  id: string,
  patch: RecipePatch,
) {
  if (!isUuid(id)) return undefined;
  const data = recipePatchSchema.parse(patch);
  return db
    .updateTable("recipes")
    .set({ ...data, updated_at: sql`now()` })
    .where("user_id", "=", userId)
    .where("id", "=", id)
    .returning(columns)
    .executeTakeFirst();
}

export async function deleteRecipe(userId: string, id: string) {
  if (!isUuid(id)) return false;
  const result = await db
    .deleteFrom("recipes")
    .where("user_id", "=", userId)
    .where("id", "=", id)
    .executeTakeFirst();
  return result.numDeletedRows > BigInt(0);
}
