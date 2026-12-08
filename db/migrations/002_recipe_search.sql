-- Declared immutable so it can back a generated column; array_to_string on text[] is stable in practice.
create or replace function public.recipe_search_document(
  title text,
  description text,
  ingredients text[],
  tags text[],
  notes text
) returns tsvector
language sql
immutable
set search_path = ''
as $$
  select
    setweight(to_tsvector('english'::regconfig, coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english'::regconfig, array_to_string(tags, ' ')), 'A') ||
    setweight(to_tsvector('english'::regconfig, array_to_string(ingredients, ' ')), 'B') ||
    setweight(to_tsvector('english'::regconfig, coalesce(description, '') || ' ' || coalesce(notes, '')), 'C')
$$;

alter table public.recipes
  add column if not exists search tsvector
  generated always as (
    public.recipe_search_document(title, description, ingredients, tags, notes)
  ) stored;

create index if not exists recipes_search_idx on public.recipes using gin (search);
