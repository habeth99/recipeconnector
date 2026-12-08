import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteRecipeButton } from "@/components/delete-recipe-button";
import { getRecipe } from "@/lib/recipes";
import { requireUser } from "@/lib/session";

export default function RecipePage({ params }: PageProps<"/recipes/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-8">
      <Link href="/recipes" className="text-sm text-muted hover:underline">
        ← All recipes
      </Link>
      <Suspense fallback={<p className="text-muted">Loading recipe…</p>}>
        <RecipeDetail params={params} />
      </Suspense>
    </main>
  );
}

async function RecipeDetail({
  params,
}: Pick<PageProps<"/recipes/[id]">, "params">) {
  const user = await requireUser();
  const { id } = await params;
  const recipe = await getRecipe(user.id, id);
  if (!recipe) notFound();

  const facts = [
    recipe.servings && `Serves ${recipe.servings}`,
    recipe.prep_minutes != null && `Prep ${recipe.prep_minutes} min`,
    recipe.cook_minutes != null && `Cook ${recipe.cook_minutes} min`,
  ].filter(Boolean);

  return (
    <article className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-4xl font-semibold">{recipe.title}</h1>
        {recipe.description && (
          <p className="text-muted">
            {recipe.description}
          </p>
        )}
        {facts.length > 0 && (
          <p className="text-sm text-muted">{facts.join(" · ")}</p>
        )}
        {recipe.tags.length > 0 && (
          <p className="text-sm text-muted">{recipe.tags.join(" · ")}</p>
        )}
      </header>

      {recipe.ingredients.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">Ingredients</h2>
          <ul className="list-disc pl-6">
            {recipe.ingredients.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {recipe.steps.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">Steps</h2>
          <ol className="flex list-decimal flex-col gap-2 pl-6">
            {recipe.steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>
      )}

      {recipe.notes && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">Notes</h2>
          <p className="whitespace-pre-wrap">{recipe.notes}</p>
        </section>
      )}

      {recipe.source_url && (
        <a
          href={recipe.source_url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-sm underline"
        >
          Original source
        </a>
      )}

      <div className="flex gap-3">
        <Link
          href={`/recipes/${recipe.id}/edit`}
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 font-medium text-on-primary hover:bg-primary-hover"
        >
          Edit
        </Link>
        <DeleteRecipeButton id={recipe.id} />
      </div>
    </article>
  );
}
