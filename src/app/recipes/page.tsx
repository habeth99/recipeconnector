import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { listRecipes } from "@/lib/recipes";
import { requireUser } from "@/lib/session";

export default function RecipesPage({ searchParams }: PageProps<"/recipes">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">My recipes</h1>
        <Link
          href="/recipes/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          New recipe
        </Link>
      </div>
      <Suspense fallback={<p className="text-muted">Loading recipes…</p>}>
        <RecipeResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function RecipeResults({
  searchParams,
}: Pick<PageProps<"/recipes">, "searchParams">) {
  const user = await requireUser();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const recipes = await listRecipes(user.id, { query });

  return (
    <>
      <Form action="/recipes" className="flex gap-2">
        <input
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search by name, ingredient, or tag"
          className="flex-1 rounded-md border border-line bg-surface px-3 py-2"
        />
        <button className="rounded-md border border-line px-4 py-2 text-sm">
          Search
        </button>
      </Form>

      {recipes.length === 0 ? (
        <p className="text-muted">
          {query ? (
            <>
              No recipes match “{query}”.{" "}
              <Link href="/recipes" className="underline">
                Clear search
              </Link>
            </>
          ) : (
            "No recipes yet. Add your first one!"
          )}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {recipes.map((recipe) => (
            <li key={recipe.id}>
              <Link
                href={`/recipes/${recipe.id}`}
                className="flex flex-col gap-1 py-4 hover:opacity-80"
              >
                <span className="text-lg font-medium">{recipe.title}</span>
                {recipe.description && (
                  <span className="line-clamp-2 text-sm text-muted">
                    {recipe.description}
                  </span>
                )}
                {recipe.tags.length > 0 && (
                  <span className="text-xs text-muted">
                    {recipe.tags.join(" · ")}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
