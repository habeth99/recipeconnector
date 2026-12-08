import { Suspense } from "react";
import { RecipeBrowser } from "@/components/recipe-browser";
import { RecipesHeader } from "@/components/recipes-header";
import { listRecipes } from "@/lib/recipes";
import { requireUser } from "@/lib/session";

export default function RecipesPage({ searchParams }: PageProps<"/recipes">) {
  return (
    <main className="min-h-screen bg-bg text-ink">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-7 px-6 pt-14 pb-20">
        <Suspense fallback={<RecipesHeader subtitle="Loading recipes…" />}>
          <RecipeResults searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function RecipeResults({
  searchParams,
}: Pick<PageProps<"/recipes">, "searchParams">) {
  const user = await requireUser();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";

  const [all, results] = await Promise.all([
    listRecipes(user.id),
    query ? listRecipes(user.id, { query }) : null,
  ]);
  const tags = [...new Set(all.flatMap((recipe) => recipe.tags))].sort();

  return (
    <RecipeBrowser
      recipes={results ?? all}
      totalCount={all.length}
      tags={tags}
      serverQuery={query}
    />
  );
}
