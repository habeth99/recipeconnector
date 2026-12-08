"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const isSignUp = mode === "sign-up";
  // Present when an app like ChatGPT sent the user here to sign in; must survive switching forms.
  const oauthQuery = searchParams.has("sig") ? `?${searchParams}` : "";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    setPending(true);
    setError(null);
    const { data, error } = isSignUp
      ? await authClient.signUp.email({
          email,
          password,
          name: String(form.get("name")),
        })
      : await authClient.signIn.email({ email, password });

    if (error) {
      setPending(false);
      setError(error.message ?? "Something went wrong. Please try again.");
      return;
    }
    // The auth client is already navigating to the consent page or back to the app.
    if ((data as { redirect?: boolean } | null)?.redirect) return;
    setPending(false);
    router.push("/recipes");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-sm flex-col gap-4">
      <h1 className="font-display text-3xl font-semibold">
        {isSignUp ? "Create your account" : "Sign in"}
      </h1>

      {isSignUp && (
        <label className="flex flex-col gap-1 text-sm">
          Name
          <input
            name="name"
            required
            autoComplete="name"
            className="rounded-input border border-border bg-surface px-4 py-2.5 focus:outline-2 focus:outline-offset-2 focus:outline-primary"
          />
        </label>
      )}

      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-input border border-border bg-surface px-4 py-2.5 focus:outline-2 focus:outline-offset-2 focus:outline-primary"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={isSignUp ? "new-password" : "current-password"}
          className="rounded-input border border-border bg-surface px-4 py-2.5 focus:outline-2 focus:outline-offset-2 focus:outline-primary"
        />
      </label>

      {error && <p className="text-sm text-danger">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 font-medium text-on-primary hover:bg-primary-hover disabled:opacity-50"
      >
        {pending ? "Please wait…" : isSignUp ? "Sign up" : "Sign in"}
      </button>

      <p className="text-sm text-muted">
        {isSignUp ? "Already have an account? " : "New here? "}
        <Link
          href={`${isSignUp ? "/sign-in" : "/sign-up"}${oauthQuery}`}
          className="underline"
        >
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
