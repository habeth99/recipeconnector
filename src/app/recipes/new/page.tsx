import { RecipeForm } from "@/components/recipe-form";

export default function NewRecipePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-8">
      <h1 className="font-display text-4xl font-semibold">New recipe</h1>
      <RecipeForm />
    </main>
  );
}
