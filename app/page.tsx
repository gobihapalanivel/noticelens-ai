import Link from "next/link";
import { Suspense } from "react";
import { ScanText, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

async function AuthActions() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  const isAuthenticated = !error && Boolean(data?.claims?.sub);

  if (isAuthenticated) {
    return (
      <Link
        href="/protected"
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring"
      >
        Go to Dashboard
        <ArrowRight className="h-4 w-4" />
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Link
        href="/auth/login"
        className="rounded-xl border border-border px-6 py-3 text-sm font-medium transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        Login
      </Link>

      <Link
        href="/auth/sign-up"
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring"
      >
        Get Started
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">

      {/* Header */}
      <header className="border-b border-border">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-6xl items-center px-6 py-5"
        >
          <Link href="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-primary p-2.5 text-primary-foreground">
              <ScanText className="h-6 w-6" />
            </div>

            <span className="text-xl font-bold tracking-tight">
              NoticeLens <span className="text-primary">AI</span>
            </span>
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-6 py-16 text-center">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]"
        />

        <div className="relative mx-auto max-w-3xl">

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            From Notice
            <span className="block text-primary">
              to Knowledge.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Extract information from university notices using AI
            and manage your academic events and deadlines in one place.
          </p>

          <div className="mt-8 flex justify-center">
            <Suspense
              fallback={
                <div
                  role="status"
                  aria-label="Loading"
                  className="h-12 w-40 animate-pulse rounded-xl bg-muted motion-reduce:animate-none"
                />
              }
            >
              <AuthActions />
            </Suspense>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-5 text-center">
        <p className="text-sm text-muted-foreground">
          &copy; 2026 NoticeLens AI.
        </p>
      </footer>

    </div>
  );
}
