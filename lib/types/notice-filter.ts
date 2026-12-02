import type { Notice } from "@/lib/types/notice";


// Filter notices by category
export type NoticeCategoryFilter =
  | "All"
  | Notice["category"];


// Filter notices by date status
export type NoticeDateFilter =
  | "All"
  | "Upcoming"
  | "Past"
  | "None";


// Supported sorting options
export type NoticeSortOption =
  | "Newest"
  | "Oldest"
  | "TitleAZ"
  | "TitleZA"
  | "UpcomingDeadline";


// Search and filter configuration
export type NoticeFilters = {
  search: string;

  category: NoticeCategoryFilter;

  dateStatus: NoticeDateFilter;

  sortBy: NoticeSortOption;
};


// Pagination information
export type NoticePagination = {
  currentPage: number;

  pageSize: number;

  totalItems: number;

  totalPages: number;

  startIndex: number;

  endIndex: number;
};


// Default filters
export const DEFAULT_NOTICE_FILTERS: NoticeFilters = {
  search: "",

  category: "All",

  dateStatus: "All",

  sortBy: "Newest",
};


// Number of notices per page
export const NOTICE_PAGE_SIZE = 9;