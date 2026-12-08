import Link from "next/link";
import { headers } from "next/headers";
import { Suspense } from "react";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/lib/auth";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 p-8">
      <h1 className="font-display text-4xl font-semibold">Recipe Connector</h1>
      <p className="text-muted">
        Save, search, and edit your recipes — here and from ChatGPT.
      </p>
      <Suspense fallback={<div className="h-10" />}>
        <SessionPanel />
      </Suspense>
    </main>
  );
}

async function SessionPanel() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return (
      <div className="flex gap-3">
        <Link
          href="/sign-in"
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 font-medium text-on-primary hover:bg-primary-hover"
        >
          Sign in
        </Link>
        <Link
          href="/sign-up"
          className="inline-flex h-11 items-center justify-center rounded-full border border-border px-5 font-medium hover:border-primary"
        >
          Create an account
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4">
      <p>
        Signed in as <span className="font-medium">{session.user.email}</span>
      </p>
      <div className="flex gap-3">
        <Link
          href="/recipes"
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 font-medium text-on-primary hover:bg-primary-hover"
        >
          My recipes
        </Link>
        <SignOutButton />
      </div>
    </div>
  );
}
