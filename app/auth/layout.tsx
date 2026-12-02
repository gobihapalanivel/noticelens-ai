import Link from "next/link";
import { ArrowLeft, ScanText } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-svh flex-col bg-background">

      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      {/* Back to home */}
      <header className="relative z-10 p-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </header>

      {/* Authentication content */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-10">

        {/* Branding */}
        <div className="mb-8 flex flex-col items-center text-center">

          <div className="mb-4 rounded-2xl bg-primary p-4 text-primary-foreground shadow-lg shadow-blue-600/20">
            <ScanText size={32} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            NoticeLens AI
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Capture. Understand. Stay Updated.
          </p>

        </div>

        {/* Login or Registration Form */}
        <div className="w-full max-w-md">
          {children}
        </div>

      </div>

      {/* Footer */}
      <footer className="relative z-10 p-6 text-center text-xs text-muted-foreground">
        Your university life. Perfectly organized.
      </footer>

    </main>
  );
}