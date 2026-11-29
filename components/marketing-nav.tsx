import { Suspense } from "react";
import Link from "next/link";
import { getOptionalUser } from "@/lib/session";

export function MarketingNav() {
  return (
    <header className="border-b border-border bg-card/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="font-display text-xl tracking-tight">
          Home Library
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm">
          <Link href="/discover" className="hover:text-accent">
            Discover
          </Link>
          <Suspense fallback={<GuestLinks />}>
            <AuthenticatedLinks />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}

async function AuthenticatedLinks() {
  const user = await getOptionalUser();

  return user ? (
    <Link
      href="/library"
      className="rounded-full bg-accent px-3 py-1.5 text-white"
    >
      My library
    </Link>
  ) : (
    <GuestLinks />
  );
}

function GuestLinks() {
  return (
    <>
      <Link href="/login" className="hover:text-accent">
        Log in
      </Link>
      <Link
        href="/register"
        className="rounded-full bg-accent px-3 py-1.5 text-white"
      >
        Sign up
      </Link>
    </>
  );
}
