"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  Files,
  CalendarClock,
  ListFilter,
  Search,
  SearchX,
  Plus,
  RefreshCw,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  FileText,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { NoticeCard } from "@/components/notices/notice-card";
import { getNotices } from "@/lib/supabase/notices";
import { getTodayDate } from "@/lib/calendar/utils";

import {
  filterNotices,
  paginateNotices,
  hasActiveFilters,
} from "@/lib/notices/filters";

import {
  DEFAULT_NOTICE_FILTERS,
  NOTICE_PAGE_SIZE,
} from "@/lib/types/notice-filter";

import {
  NOTICE_CATEGORIES,
} from "@/lib/validations/notice";

import type { Notice } from "@/lib/types/notice";

import type {
  NoticeFilters,
  NoticeCategoryFilter,
  NoticeDateFilter,
  NoticeSortOption,
} from "@/lib/types/notice-filter";


type NoticeResult = {
  requestId: number;
  notices: Notice[];
  error: string | null;
};


export default function MyNoticesPage() {

  const [filters, setFilters] =
    useState<NoticeFilters>(DEFAULT_NOTICE_FILTERS);

  const [currentPage, setCurrentPage] = useState(1);

  const [refreshKey, setRefreshKey] = useState(0);

  const [today, setToday] = useState(getTodayDate);

  const [result, setResult] =
    useState<NoticeResult | null>(null);


  // Retrieve saved notices
  useEffect(() => {

    let active = true;

    async function loadNotices() {

      try {

        const data = await getNotices();

        if (!active) return;

        setResult({
          requestId: refreshKey,
          notices: data,
          error: null,
        });

      } catch (error: unknown) {

        if (!active) return;

        setResult({
          requestId: refreshKey,
          notices: [],
          error:
            error instanceof Error
              ? error.message
              : "Unable to load notices.",
        });

      }

    }

    void loadNotices();

    return () => {
      active = false;
    };

  }, [refreshKey]);


  // Loading and error states
  const isLoading = result?.requestId !== refreshKey;

  const error = isLoading
    ? null
    : result?.error ?? null;


  // Current database records
  const notices = useMemo(() => {

    if (result?.requestId !== refreshKey) {
      return [];
    }

    return result.notices;

  }, [result, refreshKey]);


  // Search, filtering and sorting
  const filteredNotices = useMemo(() => {

    return filterNotices(
      notices,
      filters,
      today
    );

  }, [notices, filters, today]);


  // Pagination
  const {
    items: visibleNotices,
    pagination,
  } = useMemo(() => {

    return paginateNotices(
      filteredNotices,
      currentPage,
      NOTICE_PAGE_SIZE
    );

  }, [filteredNotices, currentPage]);


  // Upcoming deadlines
  const upcomingDeadlines = useMemo(() => {

    return notices.filter(
      (notice) =>
        notice.deadline !== null &&
        notice.deadline >= today
    ).length;

  }, [notices, today]);


  const filtersActive = hasActiveFilters(filters);


  // Update individual filter
  function updateFilter<K extends keyof NoticeFilters>(
    key: K,
    value: NoticeFilters[K]
  ) {

    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setCurrentPage(1);

  }


  // Reset filters
  function handleResetFilters() {

    setFilters({
      ...DEFAULT_NOTICE_FILTERS,
    });

    setCurrentPage(1);

  }


  // Refresh notices
  function handleRefresh() {

    setToday(getTodayDate());

    setRefreshKey(
      (previous) => previous + 1
    );

    setCurrentPage(1);

  }


  // Statistics cards
  const stats = [
    {
      title: "Total Notices",
      value: notices.length,
      icon: Files,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Upcoming Deadlines",
      value: upcomingDeadlines,
      icon: CalendarClock,
      color: "text-amber-400",
      background: "bg-amber-500/10",
    },
    {
      title: "Matching Results",
      value: filteredNotices.length,
      icon: ListFilter,
      color: "text-purple-400",
      background: "bg-purple-500/10",
    },
  ];


  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            My Notices
          </h1>

          <p className="mt-2 text-muted-foreground">
            Search, organize and manage your saved
            university notices.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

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

          <Button asChild>
            <Link href="/protected/upload">
              <Plus className="mr-2 h-4 w-4" />
              Add Notice
            </Link>
          </Button>

        </div>

      </div>


      {/* Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {stats.map((stat) => {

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
                {isLoading || error ? "—" : stat.value}
              </p>

            </div>
          );

        })}

      </div>


      {/* Search and Filters */}
      <section className="space-y-5 rounded-xl border border-border bg-card p-5">

        <div className="flex items-center gap-3">
          <ListFilter className="h-5 w-5 text-blue-400" />

          <h2 className="font-semibold">
            Search and Filter Notices
          </h2>
        </div>


        {/* Search Input */}
        <div>

          <label
            htmlFor="notice-search"
            className="mb-2 block text-sm font-medium"
          >
            Search Notices
          </label>

          <div className="relative">

            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <input
              id="notice-search"
              type="search"
              value={filters.search}
              onChange={(event) =>
                updateFilter(
                  "search",
                  event.target.value
                )
              }
              placeholder="Search by title or description..."
              className="w-full rounded-lg border border-border bg-background py-3 pl-10 pr-10 text-sm outline-none focus:border-primary"
            />

            {filters.search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() =>
                  updateFilter("search", "")
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}

          </div>

        </div>


        {/* Filter Controls */}
        <div className="grid gap-4 md:grid-cols-3">

          {/* Category */}
          <div>

            <label
              htmlFor="notice-category"
              className="mb-2 block text-sm font-medium"
            >
              Category
            </label>

            <select
              id="notice-category"
              value={filters.category}
              onChange={(event) =>
                updateFilter(
                  "category",
                  event.target.value as NoticeCategoryFilter
                )
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
            >

              <option value="All">
                All Categories
              </option>

              {NOTICE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}

            </select>

          </div>


          {/* Date Status */}
          <div>

            <label
              htmlFor="notice-date-status"
              className="mb-2 block text-sm font-medium"
            >
              Date Status
            </label>

            <select
              id="notice-date-status"
              value={filters.dateStatus}
              onChange={(event) =>
                updateFilter(
                  "dateStatus",
                  event.target.value as NoticeDateFilter
                )
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
            >
              <option value="All">All Dates</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Past">Past</option>
              <option value="None">No Scheduled Dates</option>
            </select>

          </div>


          {/* Sorting */}
          <div>

            <label
              htmlFor="notice-sort"
              className="mb-2 block text-sm font-medium"
            >
              Sort By
            </label>

            <select
              id="notice-sort"
              value={filters.sortBy}
              onChange={(event) =>
                updateFilter(
                  "sortBy",
                  event.target.value as NoticeSortOption
                )
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
            >
              <option value="Newest">Newest First</option>
              <option value="Oldest">Oldest First</option>
              <option value="TitleAZ">Title A-Z</option>
              <option value="TitleZA">Title Z-A</option>
              <option value="UpcomingDeadline">
                Upcoming Deadline
              </option>
            </select>

          </div>

        </div>


        {/* Reset Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">

          <p className="text-xs text-muted-foreground">
            {filtersActive
              ? "Custom search, filters or sorting applied."
              : "Showing all saved notices."}
          </p>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetFilters}
            disabled={!filtersActive && !filters.search}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset Filters
          </Button>

        </div>

      </section>


      {/* Loading State */}
      {isLoading ? (

        <div
          role="status"
          className="flex min-h-[250px] flex-col items-center justify-center rounded-xl border border-border bg-card"
        >

          <Loader2 className="h-9 w-9 animate-spin text-blue-400" />

          <h2 className="mt-4 font-semibold">
            Loading notices
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Retrieving your saved notices.
          </p>

        </div>

      ) : error ? (

        /* Error State */
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/5 p-6"
        >

          <AlertCircle className="h-7 w-7 text-red-400" />

          <h2 className="mt-3 font-semibold">
            Unable to load notices
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            {error}
          </p>

          <Button
            type="button"
            variant="outline"
            className="mt-5"
            onClick={handleRefresh}
          >
            Try Again
          </Button>

        </div>

      ) : notices.length === 0 ? (

        /* No Saved Notices */
        <div className="flex flex-col items-center rounded-xl border border-border bg-card px-6 py-16 text-center">

          <div className="rounded-full bg-primary/10 p-4 text-blue-400">
            <FileText className="h-9 w-9" />
          </div>

          <h2 className="mt-5 text-xl font-semibold">
            No notices yet
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Upload your first university notice
            to get started.
          </p>

          <Button asChild className="mt-6">
            <Link href="/protected/upload">
              <Plus className="mr-2 h-4 w-4" />
              Upload Notice
            </Link>
          </Button>

        </div>

      ) : filteredNotices.length === 0 ? (

        /* No Matching Results */
        <div className="flex flex-col items-center rounded-xl border border-border bg-card px-6 py-16 text-center">

          <div className="rounded-full bg-primary/10 p-4 text-blue-400">
            <SearchX className="h-9 w-9" />
          </div>

          <h2 className="mt-5 text-xl font-semibold">
            No matching notices
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Try another search or change your filters.
          </p>

          <Button
            type="button"
            variant="outline"
            className="mt-6"
            onClick={handleResetFilters}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Clear Filters
          </Button>

        </div>

      ) : (

        /* Notice Results */
        <section className="space-y-5">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <p
              aria-live="polite"
              className="text-sm text-muted-foreground"
            >
              Showing{" "}
              <span className="font-medium text-foreground">
                {pagination.startIndex + 1}
                -
                {pagination.endIndex}
              </span>
              {" "}of{" "}
              <span className="font-medium text-foreground">
                {pagination.totalItems}
              </span>
              {" "}matching notices
            </p>

            <p className="text-xs text-muted-foreground">
              {NOTICE_PAGE_SIZE} notices per page
            </p>

          </div>


          {/* Existing Notice Cards */}
          <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">

            {visibleNotices.map((notice) => (
              <NoticeCard
                key={notice.id}
                notice={notice}
              />
            ))}

          </div>


          {/* Pagination */}
          {pagination.totalPages > 1 && (

            <nav
              aria-label="Notice pagination"
              className="flex flex-wrap items-center justify-center gap-3 border-t border-border pt-6"
            >

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pagination.currentPage <= 1}
                onClick={() =>
                  setCurrentPage(
                    pagination.currentPage - 1
                  )
                }
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>

              <span className="px-3 text-sm text-muted-foreground">
                Page{" "}
                <span className="font-medium text-foreground">
                  {pagination.currentPage}
                </span>
                {" "}of{" "}
                {pagination.totalPages}
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={
                  pagination.currentPage >=
                  pagination.totalPages
                }
                onClick={() =>
                  setCurrentPage(
                    pagination.currentPage + 1
                  )
                }
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>

            </nav>

          )}

        </section>

      )}

    </div>
  );

}