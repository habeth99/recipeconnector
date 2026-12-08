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
      className="rounded-md border border-line px-4 py-2 text-sm"
    >
      Sign out
    </button>
  );
}
