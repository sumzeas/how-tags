import Link from "next/link";
import { Suspense } from "react";
import { AuthNav, SignedOutLinks } from "./AuthNav";

/** The top bar on every page, rendered by the root layout. */
export function SiteHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-foreground/15 p-4 text-sm">
      <Link href="/" className="font-semibold">HowTags</Link>
      <nav className="flex flex-wrap gap-x-4 gap-y-2">
        <Link href="/search" className="underline">Search</Link>
        {/* Reads the session cookie, so it has to stream in behind a boundary. */}
        <Suspense fallback={<SignedOutLinks />}>
          <AuthNav />
        </Suspense>
      </nav>
    </header>
  );
}
