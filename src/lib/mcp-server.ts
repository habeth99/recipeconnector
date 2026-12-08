import {
  McpServer,
  type CallToolResult,
  type McpRequestContext,
} from "@modelcontextprotocol/server";
import { z, ZodError } from "zod";
import { appOrigin } from "./auth";
import {
  createRecipe,
  deleteRecipe,
  getRecipe,
  listRecipes,
  updateRecipe,
  type Recipe,
} from "./recipes";

// Plain schemas (no transforms) so they convert cleanly to JSON Schema for ChatGPT;
// recipes.ts still validates and normalizes every write.
const recipeFields = {
  title: z.string().describe("Recipe name, e.g. 'Lemon garlic chicken'"),
  description: z
    .string()
    .nullable()
    .optional()
    .describe("One or two sentence summary"),
  ingredients: z
    .array(z.string())
    .optional()
    .describe("One ingredient per item, with quantity, e.g. '2 tbsp olive oil'"),
  steps: z
    .array(z.string())
    .optional()
    .describe("One instruction per item, in order, without numbering"),
  tags: z
    .array(z.string())
    .optional()
    .describe("Short lowercase labels, e.g. 'dinner', 'vegetarian', 'quick'"),
  servings: z.number().int().positive().nullable().optional(),
  prep_minutes: z.number().int().min(0).nullable().optional(),
  cook_minutes: z.number().int().min(0).nullable().optional(),
  source_url: z
    .string()
    .nullable()
    .optional()
    .describe("Original recipe URL (http or https), if any"),
  notes: z
    .string()
    .nullable()
    .optional()
    .describe("Personal notes, substitutions, or tips"),
};

const recipeId = z.string().describe("The recipe's id, from search_recipes");

const toJson = (recipe: Recipe) => ({
  ...recipe,
  url: `${appOrigin}/recipes/${recipe.id}`,
});

const summary = (recipe: Recipe) => ({
  id: recipe.id,
  title: recipe.title,
  description: recipe.description,
  tags: recipe.tags,
  servings: recipe.servings,
  total_minutes:
    recipe.prep_minutes == null && recipe.cook_minutes == null
      ? null
      : (recipe.prep_minutes ?? 0) + (recipe.cook_minutes ?? 0),
  url: `${appOrigin}/recipes/${recipe.id}`,
});

const result = (data: unknown): CallToolResult => ({
  content: [{ type: "text", text: JSON.stringify(data) }],
});

const failure = (message: string): CallToolResult => ({
  content: [{ type: "text", text: message }],
  isError: true,
});

const notFound = (id: string) =>
  failure(`No recipe with id ${id} was found for this user.`);

async function run(action: () => Promise<CallToolResult>) {
  try {
    return await action();
  } catch (error) {
    if (error instanceof ZodError) {
      return failure(
        `Invalid recipe: ${error.issues
          .map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`)
          .join("; ")}`,
      );
    }
    throw error;
  }
}

export function createRecipeServer({ authInfo }: McpRequestContext) {
  const userId = authInfo?.extra?.userId;
  if (typeof userId !== "string") throw new Error("Missing authenticated user");

  const server = new McpServer({
    name: "recipe-connector",
    title: "Recipe Connector",
    version: "1.0.0",
  });

  server.registerTool(
    "search_recipes",
    {
      title: "Search recipes",
      description:
        "Search the user's saved recipes by name, ingredient, tag, or notes. Omit the query to list the most recently updated recipes. Returns summaries; call get_recipe for ingredients and steps.",
      inputSchema: z.object({
        query: z
          .string()
          .optional()
          .describe("Words to search for, e.g. 'chicken' or 'quick vegetarian'"),
        limit: z.number().int().min(1).max(50).optional().describe("Default 20"),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ query, limit }) =>
      run(async () => {
        const recipes = await listRecipes(userId, { query, limit: limit ?? 20 });
        return result({ count: recipes.length, recipes: recipes.map(summary) });
      }),
  );

  server.registerTool(
    "get_recipe",
    {
      title: "Get recipe",
      description:
        "Get one saved recipe with its full ingredients, steps, and notes.",
      inputSchema: z.object({ id: recipeId }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ id }) =>
      run(async () => {
        const recipe = await getRecipe(userId, id);
        return recipe ? result(toJson(recipe)) : notFound(id);
      }),
  );

  server.registerTool(
    "save_recipe",
    {
      title: "Save recipe",
      description:
        "Save a new recipe to the user's collection. Use this when the user asks to save, add, or keep a recipe, including one from the conversation.",
      inputSchema: z.object(recipeFields),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    (input) =>
      run(async () => result(toJson(await createRecipe(userId, input)))),
  );

  server.registerTool(
    "update_recipe",
    {
      title: "Update recipe",
      description:
        "Change fields on an existing recipe. Only send the fields that change; lists like ingredients, steps, and tags replace the whole list. Set a text field to null to clear it.",
      inputSchema: z.object({
        id: recipeId,
        ...recipeFields,
        title: recipeFields.title.optional(),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    ({ id, ...patch }) =>
      run(async () => {
        const recipe = await updateRecipe(userId, id, patch);
        return recipe ? result(toJson(recipe)) : notFound(id);
      }),
  );

  server.registerTool(
    "delete_recipe",
    {
      title: "Delete recipe",
      description:
        "Permanently delete one of the user's recipes. Confirm with the user before calling this.",
      inputSchema: z.object({ id: recipeId }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    ({ id }) =>
      run(async () =>
        (await deleteRecipe(userId, id))
          ? result({ deleted: true, id })
          : notFound(id),
      ),
  );

  return server;
}
