"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    await authClient.signOut();
    router.refresh();
  }

  return (
    <button
      onClick={signOut}
      className="inline-flex h-11 items-center justify-center rounded-full border border-border px-5 font-medium hover:border-primary"
    >
      Sign out
    </button>
  );
}
