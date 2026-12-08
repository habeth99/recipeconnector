import { Kysely, PostgresDialect, type Generated } from "kysely";
import { Pool } from "pg";

const globalForDb = globalThis as unknown as { pool?: Pool };

// Reuse one pool across hot reloads in dev so we don't exhaust Supabase's connection limit.
export const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  });

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

export const db = new Kysely<Database>({
  dialect: new PostgresDialect({ pool }),
});

export interface RecipeTable {
  id: Generated<string>;
  user_id: string;
  title: string;
  description: string | null;
  ingredients: string[];
  steps: string[];
  tags: string[];
  servings: number | null;
  prep_minutes: number | null;
  cook_minutes: number | null;
  source_url: string | null;
  notes: string | null;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface Database {
  recipes: RecipeTable;
}
