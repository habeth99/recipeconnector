"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function ConsentActions() {
  const [pending, setPending] = useState<"allow" | "deny" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function respond(accept: boolean) {
    setPending(accept ? "allow" : "deny");
    setError(null);
    // On success the client follows the returned redirect back to the app.
    const { error } = await authClient.oauth2.consent({ accept });
    if (error) {
      setPending(null);
      setError(
        error.message ??
          "This request has expired. Go back to ChatGPT and try connecting again.",
      );
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => respond(true)}
          disabled={pending !== null}
          className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-primary px-5 font-medium text-on-primary hover:bg-primary-hover disabled:opacity-50"
        >
          {pending === "allow" ? "Connecting…" : "Allow"}
        </button>
        <button
          type="button"
          onClick={() => respond(false)}
          disabled={pending !== null}
          className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-border px-5 font-medium hover:border-primary disabled:opacity-50"
        >
          {pending === "deny" ? "Cancelling…" : "Deny"}
        </button>
      </div>
    </div>
  );
}
