import Link from "next/link";
import type { CSSProperties } from "react";
import { ClockIcon, PotIcon, UsersIcon } from "@/components/icons";
import type { Recipe } from "@/lib/recipes";
import { RECIPE_TINT_DARK, tintFor } from "@/lib/recipe-tints";

function formatMinutes(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (!hours) return `${minutes} min`;
  return minutes ? `${hours} hr ${minutes} min` : `${hours} hr`;
}

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const hasTime = recipe.prep_minutes != null || recipe.cook_minutes != null;
  const totalMinutes = (recipe.prep_minutes ?? 0) + (recipe.cook_minutes ?? 0);
  const tint = {
    "--tint": tintFor(recipe.id),
    "--tint-dark": RECIPE_TINT_DARK,
  } as CSSProperties;

  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className="flex flex-col overflow-hidden rounded-card border border-border-card bg-surface text-ink transition duration-150 hover:-translate-y-[3px] hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div
        style={tint}
        className="relative flex h-[190px] items-center justify-center bg-[var(--tint)] text-pot dark:bg-[var(--tint-dark)]"
      >
        <PotIcon size={44} />
      </div>

      <div className="flex flex-col gap-2 px-5 pt-[18px] pb-5">
        <h2 className="font-display text-[22px] leading-tight font-semibold">
          {recipe.title}
        </h2>

        {recipe.description && (
          <p className="line-clamp-2 text-[15px] leading-[1.45] text-muted">
            {capitalize(recipe.description)}
          </p>
        )}

        {(hasTime || recipe.servings != null) && (
          <div className="flex items-center gap-3.5 text-sm text-meta">
            {hasTime && (
              <span className="flex items-center gap-1.5">
                <ClockIcon size={16} />
                {formatMinutes(totalMinutes)}
              </span>
            )}
            {recipe.servings != null && (
              <span className="flex items-center gap-1.5">
                <UsersIcon size={16} />
                Serves {recipe.servings}
              </span>
            )}
          </div>
        )}

        {recipe.tags.length > 0 && (
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {recipe.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-tag px-2.5 py-1 text-[13px] font-medium lowercase text-tag-ink"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}
