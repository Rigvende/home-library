import Link from "next/link";
import { SignOutButton } from "./sign-out-button";

export function AppNav({ name }: { name: string }) {
  return (
    <header className="border-b border-border bg-card/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/library" className="font-display text-xl tracking-tight">
          Home Library
        </Link>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <Link href="/library" className="hover:text-accent">
            Library
          </Link>
          <Link href="/shelves" className="hover:text-accent">
            Shelves
          </Link>
          <Link href="/discover" className="hover:text-accent">
            Discover
          </Link>
          <Link href="/library/new" className="hover:text-accent">
            Add book
          </Link>
          <span className="hidden text-muted sm:inline">{name}</span>
          <SignOutButton />
        </nav>
      </div>
    </header>
  );
}
