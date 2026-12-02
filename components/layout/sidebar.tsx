"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Upload,
  Files,
  CalendarDays,
  ScanText,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { LogoutButton } from "@/components/logout-button";

const navigation = [
  {
    name: "Dashboard",
    href: "/protected",
    icon: LayoutDashboard,
  },
  {
    name: "Upload Notice",
    href: "/protected/upload",
    icon: Upload,
  },
  {
    name: "My Notices",
    href: "/protected/notices",
    icon: Files,
  },
  {
    name: "Calendar",
    href: "/protected/calendar",
    icon: CalendarDays,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-[#0C1425]">

      {/* Application branding */}
      <Link
        href="/protected"
        className="flex items-center gap-3 border-b border-border p-6"
      >
        <div className="rounded-xl bg-primary p-2.5 text-primary-foreground">
          <ScanText size={24} />
        </div>

        <div>
          <h1 className="font-bold text-white">
            NoticeLens AI
          </h1>

          <p className="text-xs text-blue-300">
            Student Workspace
          </p>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 p-4">

        <p className="mb-4 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Workspace
        </p>

        {navigation.map((item) => {
          const isActive =
            item.href === "/protected"
              ? pathname === item.href
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-slate-400 hover:bg-accent hover:text-white"
              )}
            >
              <item.icon size={20} />
              {item.name}
            </Link>
          );
        })}

      </nav>

      {/* Logout */}
      <div className="border-t border-border p-4">
        <LogoutButton />
      </div>

    </aside>
  );
}