import Link from "next/link";
import { MarketingNav } from "@/components/marketing-nav";
import { createPublicPageMetadata } from "@/lib/seo-metadata";

export const metadata = createPublicPageMetadata({
  title: "Keep your reading life close",
  description:
    "Save the books you have read and discover collections shared by other readers.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <MarketingNav />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-20">
        <section className="max-w-2xl">
          <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-muted">
            Your books, in one place
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            Keep your reading life close.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
            Save the books you have read, keep the details that matter, and
            discover collections shared by other readers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background"
            >
              Create your library
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-border px-5 py-3 text-sm font-medium"
            >
              Log in
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
