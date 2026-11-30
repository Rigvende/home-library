import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { MarketingNav } from "@/components/marketing-nav";
import { createPrivatePageMetadata } from "@/lib/seo-metadata";

export const metadata = createPrivatePageMetadata(
  "Create an account",
  "Create a private Home Library account to save your books.",
);

export default function RegisterPage() {
  return (
    <>
      <MarketingNav />
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">
          Create your library
        </h1>
        <p className="mt-2 text-muted">
          Set up an account to start saving your books.
        </p>
        <div className="mt-8">
          <AuthForm mode="register" />
        </div>
        <p className="mt-6 text-sm text-muted">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-foreground underline"
          >
            Log in
          </Link>
        </p>
      </main>
    </>
  );
}
