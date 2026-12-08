import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RecipeForm } from "@/components/recipe-form";
import { getRecipe } from "@/lib/recipes";
import { requireUser } from "@/lib/session";

export default function EditRecipePage({
  params,
}: PageProps<"/recipes/[id]/edit">) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-8">
      <h1 className="font-display text-4xl font-semibold">Edit recipe</h1>
      <Suspense fallback={<p className="text-muted">Loading recipe…</p>}>
        <EditForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditForm({
  params,
}: Pick<PageProps<"/recipes/[id]/edit">, "params">) {
  const user = await requireUser();
  const { id } = await params;
  const recipe = await getRecipe(user.id, id);
  if (!recipe) notFound();

  return <RecipeForm recipe={recipe} />;
}
