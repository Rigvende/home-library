import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { MarketingNav } from "@/components/marketing-nav";
import { createPrivatePageMetadata } from "@/lib/seo-metadata";

export const metadata = createPrivatePageMetadata(
  "Log in",
  "Log in to open your private Home Library.",
);

export default function LoginPage() {
  return (
    <>
      <MarketingNav />
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-2 text-muted">Log in to open your reading library.</p>
        <div className="mt-8">
          <AuthForm mode="login" />
        </div>
        <p className="mt-6 text-sm text-muted">
          New here?{" "}
          <Link
            href="/register"
            className="font-medium text-foreground underline"
          >
            Create an account
          </Link>
        </p>
      </main>
    </>
  );
}
