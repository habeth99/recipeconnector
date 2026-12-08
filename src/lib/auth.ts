import { cimd } from "@better-auth/cimd";
import { fetchClientMetadataResource } from "@better-auth/cimd/node";
import { mcp } from "@better-auth/mcp";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { db } from "./db";

const appUrl =
  process.env.BETTER_AUTH_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const appOrigin = new URL(appUrl).origin;

// Access tokens are audience-bound to this exact URL, so it must match what ChatGPT connects to.
export const mcpResource = new URL("/mcp", appOrigin).href;

export const auth = betterAuth({
  baseURL: appOrigin,
  database: {
    db,
    type: "postgres",
    schemaName: "better_auth",
  },
  emailAndPassword: {
    enabled: true,
  },
  // Session JWTs share the access-token signing key, so the JWT plugin's /token route must stay off.
  disabledPaths: ["/token"],
  plugins: [
    jwt({ disableSettingJwtHeader: true }),
    mcp({
      loginPage: "/sign-in",
      consentPage: "/consent",
      resource: mcpResource,
    }),
    cimd({
      fetchClientMetadataResource,
      metadataProfile: "mcp-2026-07-28",
    }),
    // nextCookies must stay last so it can set cookies from server actions.
    nextCookies(),
  ],
});
