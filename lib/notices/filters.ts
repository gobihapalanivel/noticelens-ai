import type { Notice } from "@/lib/types/notice";

import type {
  NoticeFilters,
  NoticeCategoryFilter,
  NoticeDateFilter,
  NoticeSortOption,
  NoticePagination,
} from "@/lib/types/notice-filter";

import {
  NOTICE_PAGE_SIZE,
} from "@/lib/types/notice-filter";

import {
  getTodayDate,
} from "@/lib/calendar/utils";


// 1. Normalize search text
export function normalizeSearch(
  value: string
): string {

  return value
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

}


// 2. Check whether a notice matches the search
export function matchesSearch(
  notice: Notice,
  search: string
): boolean {

  const normalizedSearch =
    normalizeSearch(search);

  if (!normalizedSearch) {
    return true;
  }

  const searchableText = normalizeSearch(
    [
      notice.title,
      notice.description ?? "",
    ].join(" ")
  );

  const searchWords =
    normalizedSearch.split(" ");

  return searchWords.every(
    (word) => searchableText.includes(word)
  );

}


// 3. Check whether a notice matches the category
export function matchesCategory(
  notice: Notice,
  category: NoticeCategoryFilter
): boolean {

  if (category === "All") {
    return true;
  }

  return notice.category === category;

}


// 4. Check whether a notice matches the date status
export function matchesDateStatus(
  notice: Notice,
  dateStatus: NoticeDateFilter,
  today: string = getTodayDate()
): boolean {

  if (dateStatus === "All") {
    return true;
  }

  // Collect available scheduled dates
  const dates = [
    notice.event_date,
    notice.deadline,
  ].filter(
    (date): date is string => Boolean(date)
  );


  // Notice has no scheduled dates
  if (dateStatus === "None") {

    return dates.length === 0;

  }


  // Notices without dates are neither upcoming nor past
  if (dates.length === 0) {
    return false;
  }


  // At least one scheduled date is today or later
  if (dateStatus === "Upcoming") {

    return dates.some(
      (date) => date >= today
    );

  }


  // Every available scheduled date is before today
  if (dateStatus === "Past") {

    return dates.every(
      (date) => date < today
    );

  }

  return false;

}


// Compare creation timestamps
function compareNewest(
  a: Notice,
  b: Notice
): number {

  const difference =
    Date.parse(b.created_at) -
    Date.parse(a.created_at);

  return difference || a.id.localeCompare(b.id);

}


// 5. Sort notices
export function sortNotices(
  notices: Notice[],
  sortBy: NoticeSortOption,
  today: string = getTodayDate()
): Notice[] {

  // Create a copy to avoid modifying the original array
  const sorted = [...notices];

  return sorted.sort((a, b) => {

    switch (sortBy) {

      // Most recently created first
      case "Newest":

        return compareNewest(a, b);


      // Oldest created first
      case "Oldest":

        return (
          Date.parse(a.created_at) -
          Date.parse(b.created_at) ||
          a.id.localeCompare(b.id)
        );


      // Alphabetical order
      case "TitleAZ":

        return (
          a.title.localeCompare(
            b.title,
            undefined,
            { sensitivity: "base" }
          ) ||
          compareNewest(a, b)
        );


      // Reverse alphabetical order
      case "TitleZA":

        return (
          b.title.localeCompare(
            a.title,
            undefined,
            { sensitivity: "base" }
          ) ||
          compareNewest(a, b)
        );


      // Closest upcoming deadline first
      case "UpcomingDeadline": {

        const deadlineA =
          a.deadline && a.deadline >= today
            ? a.deadline
            : null;

        const deadlineB =
          b.deadline && b.deadline >= today
            ? b.deadline
            : null;


        // Both notices have upcoming deadlines
        if (deadlineA && deadlineB) {

          return (
            deadlineA.localeCompare(deadlineB) ||
            compareNewest(a, b)
          );

        }


        // Only notice A has an upcoming deadline
        if (deadlineA) {
          return -1;
        }


        // Only notice B has an upcoming deadline
        if (deadlineB) {
          return 1;
        }


        // Neither has an upcoming deadline
        return compareNewest(a, b);

      }


      default:

        return compareNewest(a, b);

    }

  });

}


// 6. Apply search, filters and sorting
export function filterNotices(
  notices: Notice[],
  filters: NoticeFilters,
  today: string = getTodayDate()
): Notice[] {

  const filtered = notices.filter(
    (notice) => {

      return (
        matchesSearch(
          notice,
          filters.search
        ) &&

        matchesCategory(
          notice,
          filters.category
        ) &&

        matchesDateStatus(
          notice,
          filters.dateStatus,
          today
        )
      );

    }
  );

  return sortNotices(
    filtered,
    filters.sortBy,
    today
  );

}


// 7. Calculate pagination information
export function getNoticePagination(
  totalItems: number,
  requestedPage: number = 1,
  pageSize: number = NOTICE_PAGE_SIZE
): NoticePagination {

  // Validate total item count
  const safeTotalItems =
    Number.isSafeInteger(totalItems) &&
    totalItems >= 0
      ? totalItems
      : 0;


  // Validate page size
  const safePageSize =
    Number.isSafeInteger(pageSize) &&
    pageSize > 0
      ? pageSize
      : NOTICE_PAGE_SIZE;


  // Calculate total available pages
  const totalPages = Math.ceil(
    safeTotalItems / safePageSize
  );


  // Validate requested page
  const safeRequestedPage =
    Number.isSafeInteger(requestedPage) &&
    requestedPage > 0
      ? requestedPage
      : 1;


  // Keep current page within the available range
  const currentPage = Math.min(
    safeRequestedPage,
    Math.max(1, totalPages)
  );


  // Calculate array indexes
  const startIndex =
    safeTotalItems === 0
      ? 0
      : (currentPage - 1) * safePageSize;


  const endIndex = Math.min(
    startIndex + safePageSize,
    safeTotalItems
  );


  return {
    currentPage,
    pageSize: safePageSize,
    totalItems: safeTotalItems,
    totalPages,
    startIndex,
    endIndex,
  };

}


// 8. Retrieve notices for the selected page
export function paginateNotices(
  notices: Notice[],
  requestedPage: number = 1,
  pageSize: number = NOTICE_PAGE_SIZE
): {
  items: Notice[];
  pagination: NoticePagination;
} {

  const pagination = getNoticePagination(
    notices.length,
    requestedPage,
    pageSize
  );


  const items = notices.slice(
    pagination.startIndex,
    pagination.endIndex
  );


  return {
    items,
    pagination,
  };

}


// 9. Check whether filters are active
export function hasActiveFilters(
  filters: NoticeFilters
): boolean {

  return (
    normalizeSearch(filters.search) !== "" ||
    filters.category !== "All" ||
    filters.dateStatus !== "All" ||
    filters.sortBy !== "Newest"
  );

}