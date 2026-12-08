import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { db } from "./db";

export const auth = betterAuth({
  database: {
    db,
    type: "postgres",
    schemaName: "better_auth",
  },
  emailAndPassword: {
    enabled: true,
  },
  // nextCookies must stay last so it can set cookies from server actions.
  plugins: [nextCookies()],
});
