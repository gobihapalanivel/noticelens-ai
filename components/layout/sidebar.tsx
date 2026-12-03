
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  LayoutDashboard,
  Upload,
  Files,
  CalendarDays,
  ScanText,
  Menu,
  X,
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
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Header */}
      <div className="flex w-full items-center justify-between border-b border-border bg-[#0C1425] px-4 py-3 lg:hidden">

        <Link
          href="/protected"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-3"
        >
          <div className="rounded-xl bg-primary p-2.5 text-primary-foreground">
            <ScanText size={22} />
          </div>

          <span className="text-base font-bold text-white">
            NoticeLens AI
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          aria-controls="workspace-sidebar"
          className="rounded-lg p-3 text-white transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

      </div>

      {/* Responsive Sidebar */}
      <aside
        id="workspace-sidebar"
        className={cn(
          "w-full shrink-0 flex-col border-border bg-[#0C1425] lg:flex lg:w-64 lg:border-r",
          isOpen ? "flex border-b" : "hidden"
        )}
      >

        {/* Desktop Branding */}
        <Link
          href="/protected"
          className="hidden items-center gap-3 border-b border-border p-6 lg:flex"
        >
          <div className="rounded-xl bg-primary p-2.5 text-primary-foreground">
            <ScanText size={24} />
          </div>

          <div>
            <p className="font-bold text-white">
              NoticeLens AI
            </p>

            <p className="text-xs text-blue-300">
              Student Workspace
            </p>
          </div>
        </Link>

        {/* Navigation */}
        <nav
          aria-label="Workspace navigation"
          className="flex-1 space-y-2 p-4"
        >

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
                onClick={() => setIsOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
    </>
  );
}
