import { headers } from "next/headers";
import { Suspense } from "react";
import { ConsentActions } from "@/components/consent-actions";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";

const SCOPE_DESCRIPTIONS: Record<string, string> = {
  openid: "Confirm who you are",
  profile: "See your name",
  email: "See your email address",
  offline_access: "Stay connected without asking you to sign in again",
};

export default function ConsentPage({ searchParams }: PageProps<"/consent">) {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-14">
      <div className="flex w-full max-w-md flex-col gap-6 rounded-card border border-border-card bg-surface p-8">
        <Suspense fallback={<p className="text-muted">Loading request…</p>}>
          <ConsentRequest searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function ConsentRequest({
  searchParams,
}: Pick<PageProps<"/consent">, "searchParams">) {
  const user = await requireUser();
  const params = await searchParams;
  const clientId = typeof params.client_id === "string" ? params.client_id : "";
  const scopes =
    typeof params.scope === "string" ? params.scope.split(" ").filter(Boolean) : [];

  const client = clientId
    ? await auth.api
        .getOAuthClientPublic({
          query: { client_id: clientId },
          headers: await headers(),
        })
        .catch(() => null)
    : null;

  if (!client) {
    return (
      <>
        <h1 className="font-display text-3xl font-semibold">
          This link has expired
        </h1>
        <p className="text-muted">
          Go back to ChatGPT and start connecting Recipe Connector again.
        </p>
      </>
    );
  }

  // client_name is self-declared by the client; the client_id host is what proves who it is.
  const clientHost = URL.canParse(clientId) ? new URL(clientId).host : null;
  const name = client.client_name ?? clientHost ?? "An app";

  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl leading-tight font-semibold">
          {name} wants to use your recipes
        </h1>
        {clientHost && (
          <p className="text-sm text-meta">
            Request from <span className="font-medium">{clientHost}</span>
          </p>
        )}
      </header>

      <div className="flex flex-col gap-3">
        <p className="font-medium">If you allow it, {name} can:</p>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-muted">
          <li>Search and read your saved recipes</li>
          <li>Save new recipes and edit or delete existing ones</li>
          {scopes
            .filter((scope) => SCOPE_DESCRIPTIONS[scope])
            .map((scope) => (
              <li key={scope}>{SCOPE_DESCRIPTIONS[scope]}</li>
            ))}
        </ul>
      </div>

      <p className="text-sm text-meta">
        Signed in as <span className="font-medium">{user.email}</span>
      </p>

      <ConsentActions />
    </>
  );
}
