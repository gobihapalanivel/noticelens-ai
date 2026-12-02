import { Suspense } from "react";
import { redirect } from "next/navigation";

import { Sidebar } from "@/components/layout/sidebar";
import { createClient } from "@/lib/supabase/server";

async function AuthenticatedWorkspace({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  return (
    <div className="flex min-h-screen bg-background">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Top Header */}
        <header className="flex min-h-16 items-center justify-between gap-4 border-b border-border px-6 py-4">

          <div>
            <h2 className="text-sm font-semibold">
              Student Workspace
            </h2>

            <p className="text-xs text-muted-foreground">
              Capture. Understand. Stay Updated.
            </p>
          </div>

          <span className="max-w-[200px] truncate text-sm text-muted-foreground">
            {data.claims.email}
          </span>

        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-6 md:p-8">
          {children}
        </main>

      </div>

    </div>
  );
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-muted-foreground">
            Loading workspace...
          </p>
        </div>
      }
    >
      <AuthenticatedWorkspace>
        {children}
      </AuthenticatedWorkspace>
    </Suspense>
  );
}