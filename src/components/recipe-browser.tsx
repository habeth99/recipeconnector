"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { SearchIcon } from "@/components/icons";
import { RecipeCard } from "@/components/recipe-card";
import { NewRecipeLink, RecipesHeader } from "@/components/recipes-header";
import type { Recipe } from "@/lib/recipes";

const SEARCH_DEBOUNCE_MS = 150;

const plural = (count: number) => (count === 1 ? "recipe" : "recipes");

export function RecipeBrowser({
  recipes,
  totalCount,
  tags,
  serverQuery,
}: {
  /** Results for `serverQuery`, already searched on the server. */
  recipes: Recipe[];
  totalCount: number;
  tags: string[];
  serverQuery: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState(serverQuery);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [isSearching, startTransition] = useTransition();

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === serverQuery) return;
    const timer = setTimeout(() => {
      const href = trimmed
        ? `${pathname}?q=${encodeURIComponent(trimmed)}`
        : pathname;
      startTransition(() => router.replace(href, { scroll: false }));
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, serverQuery, pathname, router]);

  const visible = useMemo(
    () =>
      activeTag
        ? recipes.filter((recipe) => recipe.tags.includes(activeTag))
        : recipes,
    [recipes, activeTag],
  );

  const isFiltering = query.trim() !== "" || activeTag !== null;
  const subtitle = isFiltering
    ? `${visible.length} of ${totalCount} ${plural(totalCount)}`
    : `${totalCount} ${plural(totalCount)} saved`;

  function clearFilters() {
    setQuery("");
    setActiveTag(null);
  }

  if (totalCount === 0) {
    return (
      <>
        <RecipesHeader subtitle="0 recipes saved" />
        <EmptyState
          title="No recipes yet"
          action={<NewRecipeLink>Add your first recipe</NewRecipeLink>}
        />
      </>
    );
  }

  return (
    <>
      <RecipesHeader subtitle={subtitle} />

      <div className="flex flex-col gap-4">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-muted" />
          <label htmlFor="recipe-search" className="sr-only">
            Search recipes
          </label>
          <input
            id="recipe-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, ingredient, or tag"
            autoComplete="off"
            className="h-14 w-full rounded-input border border-border bg-surface pr-5 pl-[52px] text-[17px] placeholder:text-muted focus:outline-2 focus:outline-offset-2 focus:outline-primary"
          />
        </div>

        {tags.length > 0 && (
          <div
            role="group"
            aria-label="Filter by tag"
            className="flex flex-wrap gap-2"
          >
            <TagChip
              label="All"
              pressed={activeTag === null}
              onClick={() => setActiveTag(null)}
            />
            {tags.map((tag) => (
              <TagChip
                key={tag}
                label={tag}
                pressed={activeTag === tag}
                onClick={() => setActiveTag(tag)}
              />
            ))}
          </div>
        )}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No recipes match that"
          body="Try another ingredient, or clear the filters."
          action={
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-11 items-center rounded-full border border-primary px-5 font-medium text-tag-ink hover:bg-tag"
            >
              Clear search
            </button>
          }
        />
      ) : (
        <ul
          aria-busy={isSearching}
          className={`grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6 transition-opacity ${isSearching ? "opacity-60" : ""}`}
        >
          {visible.map((recipe) => (
            <li key={recipe.id} className="flex flex-col [&>a]:flex-1">
              <RecipeCard recipe={recipe} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function TagChip({
  label,
  pressed,
  onClick,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`h-11 rounded-full border px-[18px] text-[15px] font-medium ${
        pressed
          ? "border-primary bg-primary text-on-primary"
          : "border-border text-ink hover:border-primary"
      }`}
    >
      {label}
    </button>
  );
}

function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2.5 rounded-card border border-dashed border-border px-6 py-16 text-center">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      {body && <p className="text-muted">{body}</p>}
      <div className="mt-2">{action}</div>
    </div>
  );
}