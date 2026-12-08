import { auth } from "@/lib/auth";

// The mcp() plugin answers this path itself; Next.js only routes /api/auth to Better Auth.
export const GET = (request: Request) => auth.handler(request);
