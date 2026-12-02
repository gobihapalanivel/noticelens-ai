import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import {
  Files,
  CalendarDays,
  CalendarClock,
  Clock,
  Plus,
  Sparkles,
  ArrowRight,
  FileText,
  UploadCloud,
  ChevronRight,
  CalendarCheck,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";


type ScheduleItem = {
  id: string;
  noticeId: string;
  title: string;
  category: string;
  date: string;
  time: string | null;
  type: "Event" | "Deadline";
};


// Format date for display
function formatDate(value: string | null) {
  if (!value) return "Not specified";

  return new Date(
    `${value}T00:00:00Z`
  ).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}


// Extract date number
function getDay(value: string) {
  return new Date(
    `${value}T00:00:00Z`
  ).toLocaleDateString("en-GB", {
    day: "2-digit",
    timeZone: "UTC",
  });
}


// Extract month name
function getMonth(value: string) {
  return new Date(
    `${value}T00:00:00Z`
  ).toLocaleDateString("en-GB", {
    month: "short",
    timeZone: "UTC",
  }).toUpperCase();
}


// Format event time
function formatTime(value: string | null) {
  if (!value) return null;

  return value.slice(0, 5);
}


// Main dashboard
async function DashboardContent() {

  const supabase = await createClient();


  // Verify authentication
  const { data, error } =
    await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    redirect("/auth/login");
  }

  const userId = data.claims.sub;


  // Get today's date in Sri Lanka
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());


  // Fetch dashboard information in parallel
  const [
    totalResult,
    eventsResult,
    deadlinesResult,
    recentResult,
    upcomingEventsResult,
    upcomingDeadlinesResult,
  ] = await Promise.all([

    // Total saved notices
    supabase
      .from("notices")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("user_id", userId),

    // Count upcoming events
    supabase
      .from("notices")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("user_id", userId)
      .gte("event_date", today),

    // Count upcoming deadlines
    supabase
      .from("notices")
      .select("id", {
        count: "exact",
        head: true,
      })
      .eq("user_id", userId)
      .gte("deadline", today),

    // Five most recently saved notices
    supabase
      .from("notices")
      .select(
        "id, title, category, event_date, deadline"
      )
      .eq("user_id", userId)
      .order("created_at", {
        ascending: false,
      })
      .limit(5),

    // Upcoming event information
    supabase
      .from("notices")
      .select(
        "id, title, category, event_date, event_time"
      )
      .eq("user_id", userId)
      .gte("event_date", today)
      .order("event_date", {
        ascending: true,
      })
      .order("event_time", {
        ascending: true,
        nullsFirst: false,
      })
      .order("id", {
        ascending: true,
      })
      .limit(5),

    // Upcoming deadline information
    supabase
      .from("notices")
      .select(
        "id, title, category, deadline"
      )
      .eq("user_id", userId)
      .gte("deadline", today)
      .order("deadline", {
        ascending: true,
      })
      .order("id", {
        ascending: true,
      })
      .limit(5),

  ]);


  // Handle database errors
  if (
    totalResult.error ||
    eventsResult.error ||
    deadlinesResult.error ||
    recentResult.error ||
    upcomingEventsResult.error ||
    upcomingDeadlinesResult.error
  ) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-destructive/50 bg-card p-6"
      >

        <AlertCircle className="mb-3 h-7 w-7 text-red-400" />

        <h2 className="font-semibold">
          Unable to load dashboard
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Please refresh the page and try again.
        </p>

      </div>
    );
  }


  // Statistics cards
  const stats = [
    {
      title: "Total Notices",
      value: totalResult.count ?? 0,
      icon: Files,
      color: "text-blue-400",
      background: "bg-blue-500/10",
      description: "All saved notices",
    },
    {
      title: "Upcoming Events",
      value: eventsResult.count ?? 0,
      icon: CalendarDays,
      color: "text-green-400",
      background: "bg-green-500/10",
      description: "Today and future events",
    },
    {
      title: "Upcoming Deadlines",
      value: deadlinesResult.count ?? 0,
      icon: Clock,
      color: "text-amber-400",
      background: "bg-amber-500/10",
      description: "Today and future deadlines",
    },
  ];


  // Recent notices
  const recentNotices =
    recentResult.data ?? [];


  // Convert upcoming events
  const upcomingEvents: ScheduleItem[] =
    (upcomingEventsResult.data ?? [])
      .filter((notice) => notice.event_date)
      .map((notice) => ({
        id: `${notice.id}-event`,
        noticeId: notice.id,
        title: notice.title,
        category: notice.category,
        date: notice.event_date,
        time: notice.event_time,
        type: "Event",
      }));


  // Convert upcoming deadlines
  const upcomingDeadlines: ScheduleItem[] =
    (upcomingDeadlinesResult.data ?? [])
      .filter((notice) => notice.deadline)
      .map((notice) => ({
        id: `${notice.id}-deadline`,
        noticeId: notice.id,
        title: notice.title,
        category: notice.category,
        date: notice.deadline,
        time: null,
        type: "Deadline",
      }));


  // Combine events and deadlines
  const upcomingSchedule = [
    ...upcomingEvents,
    ...upcomingDeadlines,
  ]
    .sort((a, b) => {

      // Sort by date first
      const dateComparison =
        a.date.localeCompare(b.date);

      if (dateComparison !== 0) {
        return dateComparison;
      }

      // Show deadlines first on the same date
      if (a.type !== b.type) {
        return a.type === "Deadline" ? -1 : 1;
      }

      // Sort timed events before untimed events
      const timeComparison =
        (a.time ?? "24:00").localeCompare(
          b.time ?? "24:00"
        );

      if (timeComparison !== 0) {
        return timeComparison;
      }

      return a.id.localeCompare(b.id);

    })
    .slice(0, 5);


  // Quick navigation actions
  const quickActions = [
    {
      title: "Upload Notice",
      description: "Extract information using AI",
      href: "/protected/upload",
      icon: UploadCloud,
    },
    {
      title: "My Notices",
      description: "View and manage saved notices",
      href: "/protected/notices",
      icon: Files,
    },
    {
      title: "Calendar",
      description: "Explore events and deadlines",
      href: "/protected/calendar",
      icon: CalendarDays,
    },
  ];


  return (
    <div className="space-y-8">


      {/* Dashboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold tracking-tight">
            Your university, organized.
          </h1>

          <p className="mt-2 text-muted-foreground">
            Manage your notices, events and deadlines in one place.
          </p>

          <p className="mt-3 text-xs text-muted-foreground">
            Today: {formatDate(today)}
          </p>

        </div>

        <Button asChild>
          <Link href="/protected/upload">
            <Plus className="mr-2 h-4 w-4" />
            Upload Notice
          </Link>
        </Button>

      </div>


      {/* Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {stats.map((stat) => {

          const StatIcon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-border bg-card p-6"
            >

              <div className="flex items-center justify-between gap-3">

                <div
                  className={`rounded-xl p-3 ${stat.background}`}
                >
                  <StatIcon
                    className={`h-6 w-6 ${stat.color}`}
                  />
                </div>

                <p className="text-right text-xs text-muted-foreground">
                  {stat.description}
                </p>

              </div>

              <p className="mt-5 text-sm font-medium text-muted-foreground">
                {stat.title}
              </p>

              <p className="mt-2 text-4xl font-bold">
                {stat.value}
              </p>

            </div>
          );
        })}

      </div>


      {/* AI Extraction Banner */}
      <section className="rounded-2xl border border-primary/30 bg-gradient-to-r from-blue-950/80 to-card p-6 md:p-8">

        <div className="mb-4 inline-flex rounded-xl bg-primary/20 p-3 text-blue-300">
          <Sparkles size={26} />
        </div>

        <h2 className="text-2xl font-bold">
          Let AI read your notices.
        </h2>

        <p className="mt-2 max-w-xl leading-relaxed text-slate-400">
          Upload a university poster or screenshot and automatically
          extract important dates, deadlines and event details.
        </p>

        <Button asChild className="mt-6">
          <Link href="/protected/upload">
            Start Extracting
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>

      </section>


      {/* Quick Actions */}
      <section>

        <h2 className="mb-4 text-xl font-semibold">
          Quick Actions
        </h2>

        <div className="grid gap-4 md:grid-cols-3">

          {quickActions.map((action) => {

            const ActionIcon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/60"
              >

                <div className="flex items-center justify-between">

                  <div className="rounded-lg bg-primary/10 p-3 text-blue-400">

                    <ActionIcon className="h-6 w-6" />

                  </div>

                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-blue-400" />

                </div>

                <h3 className="mt-4 font-semibold">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  {action.description}
                </p>

              </Link>
            );
          })}

        </div>

      </section>


      {/* Recent Notices and Upcoming Schedule */}
      <div className="grid items-start gap-6 xl:grid-cols-2">


        {/* Recent Notices */}
        <section>

          <div className="mb-4 flex items-center justify-between gap-3">

            <h2 className="text-xl font-semibold">
              Recent Notices
            </h2>

            <Link
              href="/protected/notices"
              className="text-sm text-blue-400 hover:underline"
            >
              View all
            </Link>

          </div>

          {recentNotices.length === 0 ? (

            <div className="flex flex-col items-center rounded-xl border border-border bg-card px-6 py-12 text-center">

              <div className="mb-4 rounded-full bg-primary/10 p-4 text-blue-400">

                <FileText size={32} />

              </div>

              <h3 className="text-lg font-semibold">
                No notices yet
              </h3>

              <p className="mt-2 text-sm text-muted-foreground">
                Upload your first university notice to get started.
              </p>

              <Button asChild className="mt-6">

                <Link href="/protected/upload">

                  <Plus className="mr-2 h-4 w-4" />

                  Upload Notice

                </Link>

              </Button>

            </div>

          ) : (

            <div className="divide-y divide-border rounded-xl border border-border bg-card">

              {recentNotices.map((notice) => (

                <Link
                  key={notice.id}
                  href={`/protected/notices/${notice.id}`}
                  className="group flex items-start gap-4 p-4 transition-colors hover:bg-primary/5"
                >

                  <div className="shrink-0 rounded-lg bg-primary/10 p-3 text-blue-400">

                    <FileText size={20} />

                  </div>

                  <div className="min-w-0 flex-1">

                    <h3 className="line-clamp-2 break-words font-medium">

                      {notice.title}

                    </h3>

                    <p className="mt-1 text-sm text-muted-foreground">

                      {notice.category}

                    </p>

                    {(notice.event_date || notice.deadline) && (

                      <p className="mt-2 text-xs text-muted-foreground">

                        {notice.event_date
                          ? `Event: ${formatDate(notice.event_date)}`
                          : `Deadline: ${formatDate(notice.deadline)}`}

                      </p>

                    )}

                  </div>

                  <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-blue-400" />

                </Link>

              ))}

            </div>

          )}

        </section>


        {/* Upcoming Schedule */}
        <section>

          <div className="mb-4 flex items-center justify-between gap-3">

            <h2 className="text-xl font-semibold">
              Upcoming Schedule
            </h2>

            <Link
              href="/protected/calendar"
              className="text-sm text-blue-400 hover:underline"
            >
              View calendar
            </Link>

          </div>

          {upcomingSchedule.length === 0 ? (

            <div className="flex flex-col items-center rounded-xl border border-border bg-card px-6 py-12 text-center">

              <div className="mb-4 rounded-full bg-primary/10 p-4 text-blue-400">

                <CalendarCheck size={32} />

              </div>

              <h3 className="text-lg font-semibold">
                No upcoming activities
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">

                Your upcoming university events and deadlines
                will appear here.

              </p>

              <Button
                asChild
                variant="outline"
                className="mt-6"
              >

                <Link href="/protected/calendar">

                  <CalendarDays className="mr-2 h-4 w-4" />

                  View Calendar

                </Link>

              </Button>

            </div>

          ) : (

            <div className="divide-y divide-border rounded-xl border border-border bg-card">

              {upcomingSchedule.map((item) => (

                <Link
                  key={item.id}
                  href={`/protected/notices/${item.noticeId}`}
                  className="group flex items-start gap-4 p-4 transition-colors hover:bg-primary/5"
                >

                  {/* Date Badge */}
                  <div className="flex min-w-[54px] shrink-0 flex-col items-center rounded-lg bg-primary/10 px-2 py-3">

                    <span className="text-xl font-bold text-blue-400">

                      {getDay(item.date)}

                    </span>

                    <span className="text-xs font-medium text-blue-300">

                      {getMonth(item.date)}

                    </span>

                  </div>


                  {/* Schedule Information */}
                  <div className="min-w-0 flex-1">

                    <div className="mb-2 flex flex-wrap items-center gap-2">

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                          item.type === "Deadline"
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-green-500/10 text-green-400"
                        }`}
                      >

                        {item.type === "Deadline" ? (

                          <CalendarClock className="h-3 w-3" />

                        ) : (

                          <CalendarDays className="h-3 w-3" />

                        )}

                        {item.type}

                      </span>

                      {item.date === today && (

                        <span className="text-xs font-medium text-blue-400">
                          Today
                        </span>

                      )}

                    </div>

                    <h3 className="line-clamp-2 break-words text-sm font-medium">

                      {item.title}

                    </h3>

                    <p className="mt-2 text-xs text-muted-foreground">

                      {formatDate(item.date)}

                      {item.time &&
                        ` · ${formatTime(item.time)}`}

                    </p>

                  </div>

                  <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-blue-400" />

                </Link>

              ))}

            </div>

          )}

        </section>

      </div>

    </div>
  );
}


// Loading state
function DashboardLoading() {
  return (
    <div
      role="status"
      className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-border bg-card"
    >

      <Loader2 className="h-10 w-10 animate-spin text-blue-400" />

      <h2 className="mt-4 font-semibold">
        Loading dashboard
      </h2>

      <p className="mt-2 text-sm text-muted-foreground">
        Retrieving your university notices.
      </p>

    </div>
  );
}


// Protected dashboard page
export default function ProtectedPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>

      <DashboardContent />

    </Suspense>
  );
}