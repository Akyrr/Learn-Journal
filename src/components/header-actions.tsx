"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ThemeMenu } from "@/components/theme-menu";

export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={logout}
      className="m3-label-large h-10 rounded-full px-4 text-primary transition-colors hover:bg-primary/8 active:bg-primary/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
    >
      Log out
    </button>
  );
}

export function HeaderActions({ authed }: { authed: boolean }) {
  return (
    <div className="flex items-center gap-1">
      {authed ? <LogoutButton /> : null}
      <Link
        href="/about"
        aria-label="About"
        title="About"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-on-surface/8 active:bg-on-surface/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
          <path d="M11 7h2v2h-2V7Zm0 4h2v6h-2v-6Zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8Z" />
        </svg>
      </Link>
      <ThemeMenu />
    </div>
  );
}
