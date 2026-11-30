import { auth } from "@/auth";
import { AppNav } from "@/components/app-nav";
import { BookForm } from "@/components/book-form";
import { getUserShelves } from "@/lib/library";
import { createPrivatePageMetadata } from "@/lib/seo-metadata";
import { requireUserId } from "@/lib/session";

export const instant = false;
export const metadata = createPrivatePageMetadata(
  "Add a book",
  "Add a book to your private Home Library.",
);

export default async function NewBookPage() {
  const userId = await requireUserId();
  const [shelves, session] = await Promise.all([
    getUserShelves(userId),
    auth(),
  ]);

  return (
    <>
      <AppNav name={session?.user?.name ?? "Reader"} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <p className="text-sm text-muted">Your collection</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Add a book
        </h1>
        <p className="mt-2 max-w-xl text-muted">
          Title and author are required. Add any details you know.
        </p>
        <div className="mt-8">
          <BookForm shelves={shelves} />
        </div>
      </main>
    </>
  );
}
