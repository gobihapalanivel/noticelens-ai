"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import Link from "next/link";

import {
  CalendarDays,
  CalendarClock,
  CalendarCheck,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Clock3,
  MapPin,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  WEEKDAYS,
  getTodayDate,
  getMonthLabel,
  getMonthRange,
  moveMonth,
  generateCalendarDays,
  getCalendarStats,
  formatCalendarDate,
  formatCalendarTime,
} from "@/lib/calendar/utils";

import {
  getCalendarActivities,
} from "@/lib/supabase/calendar";

import {
  NOTICE_CATEGORIES,
} from "@/lib/validations/notice";

import type {
  CalendarActivity,
} from "@/lib/types/calendar";


// Supported activity filters
type ActivityFilter =
  | "All"
  | "Event"
  | "Deadline";

type CategoryFilter =
  | "All"
  | CalendarActivity["category"];


// Calendar request result
type CalendarResult = {
  key: string;
  activities: CalendarActivity[];
  error: string | null;
};


// Calendar page
export default function CalendarPage() {

  const [today, setToday] =
    useState(getTodayDate);

  const [currentMonth, setCurrentMonth] =
    useState(() => ({
      year: Number(today.slice(0, 4)),
      month: Number(today.slice(5, 7)) - 1,
    }));

  const [selectedDate, setSelectedDate] =
    useState(today);

  const [activityFilter, setActivityFilter] =
    useState<ActivityFilter>("All");

  const [categoryFilter, setCategoryFilter] =
    useState<CategoryFilter>("All");

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [result, setResult] =
    useState<CalendarResult | null>(null);


  const { year, month } = currentMonth;

  const requestKey =
    `${year}-${month}-${refreshKey}`;


  // Retrieve calendar activities
  useEffect(() => {

    let active = true;

    async function loadCalendar() {

      try {

        const data =
          await getCalendarActivities(
            year,
            month
          );

        if (!active) return;

        setResult({
          key: requestKey,
          activities: data,
          error: null,
        });

      } catch (error: unknown) {

        if (!active) return;

        setResult({
          key: requestKey,
          activities: [],
          error:
            error instanceof Error
              ? error.message
              : "Unable to load calendar.",
        });

      }

    }

    void loadCalendar();

    return () => {
      active = false;
    };

  }, [year, month, requestKey]);


  // Loading and error states
  const isLoading =
    result?.key !== requestKey;

  const error =
    isLoading
      ? null
      : result?.error ?? null;


  // Apply activity and category filters
  const filteredActivities = useMemo(() => {

    const activities =
      result?.key === requestKey
        ? result.activities
        : [];

    return activities.filter(
      (activity) => {

        const matchesActivity =
          activityFilter === "All" ||
          activity.type === activityFilter;

        const matchesCategory =
          categoryFilter === "All" ||
          activity.category === categoryFilter;

        return (
          matchesActivity &&
          matchesCategory
        );

      }
    );

  }, [
    result,
    requestKey,
    activityFilter,
    categoryFilter,
  ]);


  // Generate calendar grid
  const calendarDays = useMemo(() => {

    return generateCalendarDays(
      year,
      month,
      filteredActivities,
      today
    );

  }, [
    year,
    month,
    filteredActivities,
    today,
  ]);


  // Calculate monthly statistics
  const stats = useMemo(() => {

    return getCalendarStats(
      filteredActivities,
      year,
      month
    );

  }, [
    filteredActivities,
    year,
    month,
  ]);


  // Activities on the selected date
  const selectedActivities =
    filteredActivities.filter(
      (activity) =>
        activity.date === selectedDate
    );


  // Navigate between months
  function handleMoveMonth(
    offset: number
  ) {

    const nextMonth = moveMonth(
      year,
      month,
      offset
    );

    if (
      nextMonth.year < 1900 ||
      nextMonth.year > 9998
    ) {
      return;
    }

    setCurrentMonth(nextMonth);

    const { startDate } = getMonthRange(
      nextMonth.year,
      nextMonth.month
    );

    setSelectedDate(startDate);

  }


  // Return to the current month
  function handleToday() {

    const currentDate = getTodayDate();

    setToday(currentDate);

    setCurrentMonth({
      year: Number(currentDate.slice(0, 4)),
      month:
        Number(currentDate.slice(5, 7)) - 1,
    });

    setSelectedDate(currentDate);

    setRefreshKey(
      (previous) => previous + 1
    );

  }


  // Select a calendar date
  function handleSelectDate(
    date: string
  ) {

    const selectedYear =
      Number(date.slice(0, 4));

    const selectedMonth =
      Number(date.slice(5, 7)) - 1;

    if (
      selectedYear < 1900 ||
      selectedYear > 9998
    ) {
      return;
    }

    setSelectedDate(date);

    if (
      selectedYear !== year ||
      selectedMonth !== month
    ) {

      setCurrentMonth({
        year: selectedYear,
        month: selectedMonth,
      });

    }

  }


  // Refresh database information
  function handleRefresh() {

    setToday(getTodayDate());

    setRefreshKey(
      (previous) => previous + 1
    );

  }


  // Monthly statistics cards
  const statCards = [
    {
      title: "Total Activities",
      value: stats.totalActivities,
      icon: Calendar,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Events This Month",
      value: stats.totalEvents,
      icon: CalendarDays,
      color: "text-green-400",
      background: "bg-green-500/10",
    },
    {
      title: "Deadlines This Month",
      value: stats.totalDeadlines,
      icon: CalendarClock,
      color: "text-amber-400",
      background: "bg-amber-500/10",
    },
  ];


  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold tracking-tight">
            Academic Calendar
          </h1>

          <p className="mt-2 text-muted-foreground">
            Manage your university events and deadlines
            in one place.
          </p>

        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${
              isLoading ? "animate-spin" : ""
            }`}
          />

          Refresh

        </Button>

      </div>


      {/* Monthly Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {statCards.map((stat) => {

          const StatIcon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-border bg-card p-5"
            >

              <div
                className={`inline-flex rounded-lg p-3 ${stat.background}`}
              >
                <StatIcon
                  className={`h-6 w-6 ${stat.color}`}
                />
              </div>

              <p className="mt-4 text-sm text-muted-foreground">
                {stat.title}
              </p>

              <p className="mt-2 text-3xl font-bold">
                {isLoading || error
                  ? "—"
                  : stat.value}
              </p>

            </div>
          );

        })}

      </div>


      {/* Calendar Filters */}
      <section className="flex flex-wrap items-end gap-4 rounded-xl border border-border bg-card p-4">

        <div className="min-w-[150px] flex-1">

          <label
            htmlFor="activity-filter"
            className="mb-2 block text-sm font-medium"
          >
            Activity Type
          </label>

          <select
            id="activity-filter"
            value={activityFilter}
            onChange={(event) =>
              setActivityFilter(
                event.target.value as ActivityFilter
              )
            }
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
          >

            <option value="All">
              All Activities
            </option>

            <option value="Event">
              Events
            </option>

            <option value="Deadline">
              Deadlines
            </option>

          </select>

        </div>


        <div className="min-w-[150px] flex-1">

          <label
            htmlFor="category-filter"
            className="mb-2 block text-sm font-medium"
          >
            Category
          </label>

          <select
            id="category-filter"
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(
                event.target.value as CategoryFilter
              )
            }
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
          >

            <option value="All">
              All Categories
            </option>

            {NOTICE_CATEGORIES.map((category) => (

              <option
                key={category}
                value={category}
              >
                {category}
              </option>

            ))}

          </select>

        </div>


        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setActivityFilter("All");
            setCategoryFilter("All");
          }}
        >
          Reset Filters
        </Button>

      </section>


      {/* Loading State */}
      {isLoading && (

        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-border bg-card p-4"
        >

          <Loader2 className="h-5 w-5 animate-spin text-blue-400" />

          <p className="text-sm text-muted-foreground">
            Loading calendar activities...
          </p>

        </div>

      )}


      {/* Error State */}
      {error && (

        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/5 p-5"
        >

          <div className="flex items-center gap-3">

            <AlertCircle className="h-5 w-5 text-red-400" />

            <p className="text-sm text-red-400">
              {error}
            </p>

          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleRefresh}
            className="mt-4"
          >
            Try Again
          </Button>

        </div>

      )}


      {/* Main Calendar Layout */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">


        {/* Calendar Grid */}
        <section className="min-w-0 space-y-5 rounded-2xl border border-border bg-card p-3 sm:p-5">

          {/* Month Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3">

            <h2 className="text-xl font-semibold">
              {getMonthLabel(year, month)}
            </h2>

            <div className="flex items-center gap-2">

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleToday}
              >
                Today
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Previous month"
                onClick={() =>
                  handleMoveMonth(-1)
                }
                disabled={
                  year === 1900 &&
                  month === 0
                }
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Next month"
                onClick={() =>
                  handleMoveMonth(1)
                }
                disabled={
                  year === 9998 &&
                  month === 11
                }
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

            </div>

          </div>


          {/* Weekday Headings */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">

            {WEEKDAYS.map((day) => (

              <div
                key={day}
                className="py-2 text-center text-xs font-medium text-muted-foreground sm:text-sm"
              >
                {day}
              </div>

            ))}

          </div>


          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">

            {calendarDays.map((day) => {

              const isSelected =
                day.date === selectedDate;

              const events =
                day.activities.filter(
                  (activity) =>
                    activity.type === "Event"
                ).length;

              const deadlines =
                day.activities.filter(
                  (activity) =>
                    activity.type === "Deadline"
                ).length;

              return (
                <button
                  key={day.date}
                  type="button"
                  aria-pressed={isSelected}
                  aria-current={
                    day.isToday
                      ? "date"
                      : undefined
                  }
                  aria-label={
                    `${formatCalendarDate(day.date)}, ` +
                    `${events} events, ` +
                    `${deadlines} deadlines`
                  }
                  onClick={() =>
                    handleSelectDate(day.date)
                  }
                  className={`flex min-h-[65px] min-w-0 flex-col items-center justify-start gap-2 rounded-lg border p-1 transition-colors sm:min-h-[95px] sm:p-2 ${
                    isSelected
                      ? "border-primary bg-primary/20"
                      : day.isToday
                        ? "border-blue-500 bg-background"
                        : "border-border bg-background hover:border-primary/60"
                  } ${
                    !day.isCurrentMonth
                      ? "opacity-45"
                      : ""
                  }`}
                >

                  <span
                    className={`text-sm font-medium ${
                      day.isToday
                        ? "text-blue-400"
                        : ""
                    }`}
                  >
                    {day.dayNumber}
                  </span>


                  {/* Activity Indicators */}
                  <div className="flex flex-wrap items-center justify-center gap-1">

                    {events > 0 && (

                      <span
                        title={`${events} events`}
                        className="flex items-center gap-1 text-xs text-green-400"
                      >

                        <span className="h-2 w-2 rounded-full bg-green-400" />

                        <span className="hidden sm:inline">
                          {events}
                        </span>

                      </span>

                    )}

                    {deadlines > 0 && (

                      <span
                        title={`${deadlines} deadlines`}
                        className="flex items-center gap-1 text-xs text-amber-400"
                      >

                        <span className="h-2 w-2 rounded-full bg-amber-400" />

                        <span className="hidden sm:inline">
                          {deadlines}
                        </span>

                      </span>

                    )}

                  </div>


                  {/* Number of Activities */}
                  {day.activities.length > 0 && (

                    <span className="hidden text-[10px] text-muted-foreground sm:block">

                      {day.activities.length}

                      {" "}

                      {day.activities.length === 1
                        ? "item"
                        : "items"}

                    </span>

                  )}

                </button>
              );

            })}

          </div>


          {/* Calendar Legend */}
          <div className="flex flex-wrap justify-center gap-5 border-t border-border pt-4">

            <div className="flex items-center gap-2">

              <span className="h-2.5 w-2.5 rounded-full bg-green-400" />

              <span className="text-xs text-muted-foreground">
                Event
              </span>

            </div>

            <div className="flex items-center gap-2">

              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />

              <span className="text-xs text-muted-foreground">
                Deadline
              </span>

            </div>

            <div className="flex items-center gap-2">

              <span className="h-3 w-3 rounded border border-blue-500" />

              <span className="text-xs text-muted-foreground">
                Today
              </span>

            </div>

          </div>

        </section>


        {/* Selected Date Activities */}
        <section className="min-w-0 space-y-5 rounded-2xl border border-border bg-card p-5">

          <div>

            <h2 className="text-lg font-semibold">

              {formatCalendarDate(
                selectedDate
              )}

            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              {isLoading || error
                ? "Scheduled activities"
                : `${selectedActivities.length} scheduled activities`}
            </p>

          </div>


          {/* Selected Date Loading */}
          {isLoading ? (

            <div
              role="status"
              className="py-10 text-center"
            >

              <Loader2 className="mx-auto h-7 w-7 animate-spin text-blue-400" />

              <p className="mt-3 text-sm text-muted-foreground">
                Loading activities...
              </p>

            </div>

          ) : error ? (

            <p className="py-8 text-center text-sm text-muted-foreground">
              Activities could not be loaded.
            </p>

          ) : selectedActivities.length === 0 ? (

            /* Empty State */
            <div className="rounded-lg border border-dashed border-border bg-background p-8 text-center">

              <CalendarCheck className="mx-auto h-9 w-9 text-blue-400" />

              <h3 className="mt-4 font-medium">
                No scheduled activities
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                There are no matching events or deadlines
                on this date.
              </p>

            </div>

          ) : (

            /* Activity List */
            <div className="space-y-3">

              {selectedActivities.map((activity) => (

                <article
                  key={activity.id}
                  className="space-y-4 rounded-xl border border-border bg-background p-4"
                >

                  <div className="flex flex-wrap items-center gap-2">

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                        activity.type === "Event"
                          ? "bg-green-500/10 text-green-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}
                    >

                      {activity.type === "Event" ? (

                        <CalendarDays className="h-3 w-3" />

                      ) : (

                        <CalendarClock className="h-3 w-3" />

                      )}

                      {activity.type}

                    </span>

                    <span className="text-xs text-muted-foreground">
                      {activity.category}
                    </span>

                  </div>


                  {/* Activity Title */}
                  <h3 className="break-words text-sm font-semibold leading-relaxed">
                    {activity.title}
                  </h3>


                  {/* Event Time */}
                  {activity.type === "Event" && (

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">

                      <Clock3 className="h-4 w-4 shrink-0 text-blue-400" />

                      {formatCalendarTime(
                        activity.time
                      )}

                    </div>

                  )}


                  {/* Venue */}
                  {activity.venue && (

                    <div className="flex items-start gap-2 text-xs text-muted-foreground">

                      <MapPin className="h-4 w-4 shrink-0 text-blue-400" />

                      <span className="break-words">
                        {activity.venue}
                      </span>

                    </div>

                  )}


                  {/* Notice Navigation */}
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >

                    <Link
                      href={`/protected/notices/${activity.noticeId}`}
                    >

                      View Details

                      <ArrowRight className="ml-2 h-4 w-4" />

                    </Link>

                  </Button>

                </article>

              ))}

            </div>

          )}

        </section>

      </div>

    </div>
  );

}