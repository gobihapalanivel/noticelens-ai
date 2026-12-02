import Link from "next/link";

import {
  CalendarDays,
  Clock3,
  MapPin,
  CalendarClock,
  FileText,
  GraduationCap,
  Megaphone,
  Presentation,
  ClipboardList,
  BookOpen,
  Calendar,
  ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import type { Notice } from "@/lib/types/notice";

type NoticeCardProps = {
  notice: Notice;
};

const categoryStyles = {
  Assignment: {
    icon: ClipboardList,
    color: "text-orange-400",
    background: "bg-orange-500/10",
  },

  Examination: {
    icon: BookOpen,
    color: "text-red-400",
    background: "bg-red-500/10",
  },

  Workshop: {
    icon: Presentation,
    color: "text-purple-400",
    background: "bg-purple-500/10",
  },

  Event: {
    icon: Calendar,
    color: "text-green-400",
    background: "bg-green-500/10",
  },

  Academic: {
    icon: GraduationCap,
    color: "text-blue-400",
    background: "bg-blue-500/10",
  },

  Announcement: {
    icon: Megaphone,
    color: "text-cyan-400",
    background: "bg-cyan-500/10",
  },

  Other: {
    icon: FileText,
    color: "text-slate-400",
    background: "bg-slate-500/10",
  },
};

function formatDate(value: string | null) {
  if (!value) return "Not specified";

  const date = new Date(`${value}T00:00:00Z`);

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatTime(value: string | null) {
  if (!value) return "Not specified";

  return value.slice(0, 5);
}

function formatCreatedDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Colombo",
  });
}

export function NoticeCard({
  notice,
}: NoticeCardProps) {
  const style =
    categoryStyles[notice.category] ??
    categoryStyles.Other;

  const CategoryIcon = style.icon;

  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50">

      {/* Notice Header */}
      <div className="flex items-start gap-4">

        <div
          className={`shrink-0 rounded-xl p-3 ${style.background}`}
        >
          <CategoryIcon
            className={`h-6 w-6 ${style.color}`}
          />
        </div>

        <div className="min-w-0 flex-1">

          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${style.background} ${style.color}`}
          >
            {notice.category}
          </span>

          <h2 className="mt-2 break-words text-lg font-semibold leading-snug">
            {notice.title}
          </h2>

        </div>

      </div>

      {/* Description */}
      <p className="mt-4 line-clamp-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
        {notice.description ||
          "No description available."}
      </p>

      {/* Notice Information */}
      <div className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-border bg-background p-4 sm:grid-cols-2">

        {/* Event Date */}
        <div className="flex items-start gap-2">

          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />

          <div>

            <p className="text-xs text-muted-foreground">
              Event Date
            </p>

            <p className="mt-1 text-sm">
              {formatDate(notice.event_date)}
            </p>

          </div>

        </div>

        {/* Event Time */}
        <div className="flex items-start gap-2">

          <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />

          <div>

            <p className="text-xs text-muted-foreground">
              Event Time
            </p>

            <p className="mt-1 text-sm">
              {formatTime(notice.event_time)}
            </p>

          </div>

        </div>

        {/* Deadline */}
        <div className="flex items-start gap-2">

          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />

          <div>

            <p className="text-xs text-muted-foreground">
              Deadline
            </p>

            <p className="mt-1 text-sm">
              {formatDate(notice.deadline)}
            </p>

          </div>

        </div>

        {/* Venue */}
        <div className="flex items-start gap-2">

          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />

          <div className="min-w-0">

            <p className="text-xs text-muted-foreground">
              Venue
            </p>

            <p className="mt-1 break-words text-sm">
              {notice.venue || "Not specified"}
            </p>

          </div>

        </div>

      </div>

      {/* Footer */}
      <div className="mt-auto pt-5">

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">

          <p className="text-xs text-muted-foreground">
            Saved {formatCreatedDate(notice.created_at)}
          </p>

          {/* View Details Button */}
          <Button
            asChild
            size="sm"
            variant="outline"
          >
            <Link href={`/protected/notices/${notice.id}`}>
              View Details
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>

        </div>

      </div>

    </article>
  );
}