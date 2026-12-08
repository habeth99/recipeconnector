import { requireMcpAuth } from "@better-auth/mcp";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { auth, mcpResource } from "@/lib/auth";
import { createRecipeServer } from "@/lib/mcp-server";

const mcpHandler = createMcpHandler(createRecipeServer);

export const POST = requireMcpAuth(
  auth,
  (request, claims) =>
    mcpHandler.fetch(request, {
      authInfo: {
        token:
          request.headers.get("authorization")?.replace(/^\S+\s+/, "") ?? "",
        clientId: String(claims.azp ?? claims.client_id ?? ""),
        scopes: typeof claims.scope === "string" ? claims.scope.split(" ") : [],
        expiresAt: claims.exp,
        extra: { userId: claims.sub },
      },
    }),
  { resource: mcpResource },
);
