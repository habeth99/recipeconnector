import Link from "next/link";
import { PlusIcon } from "@/components/icons";

export const primaryPill =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary font-medium text-on-primary hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function NewRecipeLink({ children = "New recipe" }) {
  return (
    <Link href="/recipes/new" className={`${primaryPill} h-12 px-[22px]`}>
      <PlusIcon size={18} />
      {children}
    </Link>
  );
}

export function RecipesHeader({ subtitle }: { subtitle: string }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[56px] leading-[1.05] font-semibold tracking-[-0.5px]">
          My recipes
        </h1>
        <p className="text-base text-muted" aria-live="polite">
          {subtitle}
        </p>
      </div>
      <NewRecipeLink />
    </header>
  );
}
