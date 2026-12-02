import { test } from "node:test";
import assert from "node:assert/strict";

import {
  normalizeSearch,
  matchesSearch,
  matchesCategory,
  matchesDateStatus,
  sortNotices,
  filterNotices,
  getNoticePagination,
  paginateNotices,
  hasActiveFilters,
} from "../lib/notices/filters";

import {
  DEFAULT_NOTICE_FILTERS,
} from "../lib/types/notice-filter";

import type {
  Notice,
} from "../lib/types/notice";


// Fixed date for repeatable testing
const TODAY = "2026-12-02";


// Create a mock notice
function createNotice(
  overrides: Partial<Notice> = {}
): Notice {

  return {
    id: "notice-001",
    user_id: "test-user",
    title: "AI Workshop",
    description: "Introduction to artificial intelligence",
    category: "Workshop",
    event_date: "2026-12-10",
    event_time: "10:00",
    deadline: "2026-12-08",
    venue: "University",
    image_path: null,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-01T10:00:00Z",
    ...overrides,
  };

}


// Sample notices
const workshop = createNotice();

const assignment = createNotice({
  id: "notice-002",
  title: "Database Assignment",
  description: "Submit your database assignment",
  category: "Assignment",
  event_date: null,
  event_time: null,
  deadline: "2026-12-14",
  created_at: "2026-11-30T10:00:00Z",
});

const academic = createNotice({
  id: "notice-003",
  title: "Academic Activities",
  description: "Commencement of academic activities",
  category: "Academic",
  event_date: "2025-10-13",
  event_time: null,
  deadline: "2025-10-13",
  created_at: "2026-11-29T10:00:00Z",
});

const announcement = createNotice({
  id: "notice-004",
  title: "University Announcement",
  description: null,
  category: "Announcement",
  event_date: null,
  event_time: null,
  deadline: null,
  created_at: "2026-11-28T10:00:00Z",
});

const notices = [
  workshop,
  assignment,
  academic,
  announcement,
];


// ======================================
// SEARCH NORMALIZATION
// ======================================


// Test 01
test("Search converts uppercase to lowercase", () => {

  assert.equal(
    normalizeSearch("AI WORKSHOP"),
    "ai workshop"
  );

});


// Test 02
test("Search removes unnecessary spaces", () => {

  assert.equal(
    normalizeSearch("  AI    Workshop  "),
    "ai workshop"
  );

});


// Test 03
test("Search normalizes equivalent Unicode text", () => {

  assert.equal(
    normalizeSearch("Cafe\u0301"),
    normalizeSearch("Café")
  );

});


// ======================================
// SEARCH MATCHING
// ======================================


// Test 04
test("Search matches notice title", () => {

  assert.equal(
    matchesSearch(workshop, "workshop"),
    true
  );

});


// Test 05
test("Search matches notice description", () => {

  assert.equal(
    matchesSearch(workshop, "artificial intelligence"),
    true
  );

});


// Test 06
test("Search is case insensitive", () => {

  assert.equal(
    matchesSearch(workshop, "WORKSHOP"),
    true
  );

});


// Test 07
test("Search supports different word ordering", () => {

  assert.equal(
    matchesSearch(workshop, "workshop ai"),
    true
  );

});


// Test 08
test("Empty search matches all notices", () => {

  assert.equal(
    matchesSearch(workshop, "   "),
    true
  );

});


// Test 09
test("Unrelated search returns false", () => {

  assert.equal(
    matchesSearch(workshop, "examination"),
    false
  );

});


// Test 10
test("Search handles missing descriptions", () => {

  assert.equal(
    matchesSearch(announcement, "university"),
    true
  );

  assert.equal(
    matchesSearch(announcement, "database"),
    false
  );

});


// ======================================
// CATEGORY FILTERING
// ======================================


// Test 11
test("All categories match every notice", () => {

  assert.equal(
    matchesCategory(workshop, "All"),
    true
  );

});


// Test 12
test("Matching category returns true", () => {

  assert.equal(
    matchesCategory(workshop, "Workshop"),
    true
  );

});


// Test 13
test("Different category returns false", () => {

  assert.equal(
    matchesCategory(workshop, "Assignment"),
    false
  );

});


// ======================================
// DATE FILTERING
// ======================================


// Test 14
test("All date status includes every notice", () => {

  assert.equal(
    matchesDateStatus(announcement, "All", TODAY),
    true
  );

});


// Test 15
test("Future event is classified as upcoming", () => {

  assert.equal(
    matchesDateStatus(workshop, "Upcoming", TODAY),
    true
  );

});


// Test 16
test("Future deadline without event is upcoming", () => {

  assert.equal(
    matchesDateStatus(assignment, "Upcoming", TODAY),
    true
  );

});


// Test 17
test("Past scheduled dates are classified as past", () => {

  assert.equal(
    matchesDateStatus(academic, "Past", TODAY),
    true
  );

});


// Test 18
test("Notice without dates matches None", () => {

  assert.equal(
    matchesDateStatus(announcement, "None", TODAY),
    true
  );

});


// Test 19
test("Undated notices are neither past nor upcoming", () => {

  assert.equal(
    matchesDateStatus(announcement, "Past", TODAY),
    false
  );

  assert.equal(
    matchesDateStatus(announcement, "Upcoming", TODAY),
    false
  );

});


// Test 20
test("Past deadline and future event remain upcoming", () => {

  const mixedNotice = createNotice({
    deadline: "2026-12-01",
    event_date: "2026-12-10",
  });

  assert.equal(
    matchesDateStatus(mixedNotice, "Upcoming", TODAY),
    true
  );

  assert.equal(
    matchesDateStatus(mixedNotice, "Past", TODAY),
    false
  );

});


// Test 21
test("Activities scheduled today are upcoming", () => {

  const todayNotice = createNotice({
    event_date: TODAY,
    deadline: null,
  });

  assert.equal(
    matchesDateStatus(todayNotice, "Upcoming", TODAY),
    true
  );

});


// ======================================
// SORTING
// ======================================


// Test 22
test("Newest sorting displays latest notice first", () => {

  const result = sortNotices(notices, "Newest", TODAY);

  assert.equal(result[0].id, workshop.id);

});


// Test 23
test("Oldest sorting displays earliest notice first", () => {

  const result = sortNotices(notices, "Oldest", TODAY);

  assert.equal(result[0].id, announcement.id);

});


// Test 24
test("Alphabetical sorting works from A to Z", () => {

  const result = sortNotices(notices, "TitleAZ", TODAY);

  assert.equal(result[0].title, "Academic Activities");

});


// Test 25
test("Reverse alphabetical sorting works from Z to A", () => {

  const result = sortNotices(notices, "TitleZA", TODAY);

  assert.equal(result[0].title, "University Announcement");

});


// Test 26
test("Closest upcoming deadline appears first", () => {

  const result = sortNotices(
    notices,
    "UpcomingDeadline",
    TODAY
  );

  assert.equal(result[0].id, workshop.id);

  assert.equal(result[1].id, assignment.id);

});


// Test 27
test("Past and missing deadlines appear after upcoming deadlines", () => {

  const result = sortNotices(
    notices,
    "UpcomingDeadline",
    TODAY
  );

  assert.equal(result[2].id, academic.id);

  assert.equal(result[3].id, announcement.id);

});


// Test 28
test("Sorting does not modify the original array", () => {

  const original = [...notices];

  sortNotices(notices, "TitleAZ", TODAY);

  assert.deepEqual(notices, original);

});


// ======================================
// COMBINED FILTERING
// ======================================


// Test 29
test("Default filters return all notices", () => {

  const result = filterNotices(
    notices,
    DEFAULT_NOTICE_FILTERS,
    TODAY
  );

  assert.equal(result.length, 4);

});


// Test 30
test("Search category and date filters work together", () => {

  const result = filterNotices(
    notices,
    {
      search: "AI",
      category: "Workshop",
      dateStatus: "Upcoming",
      sortBy: "Newest",
    },
    TODAY
  );

  assert.equal(result.length, 1);

  assert.equal(result[0].id, workshop.id);

});


// Test 31
test("Unmatched filters return an empty array", () => {

  const result = filterNotices(
    notices,
    {
      ...DEFAULT_NOTICE_FILTERS,
      search: "Unknown notice",
    },
    TODAY
  );

  assert.deepEqual(result, []);

});


// ======================================
// PAGINATION
// ======================================


// Test 32
test("Pagination calculates total pages correctly", () => {

  const result = getNoticePagination(23, 1, 9);

  assert.equal(result.totalPages, 3);

  assert.equal(result.startIndex, 0);

  assert.equal(result.endIndex, 9);

});


// Test 33
test("Pagination calculates second page indexes", () => {

  const result = getNoticePagination(23, 2, 9);

  assert.equal(result.startIndex, 9);

  assert.equal(result.endIndex, 18);

});


// Test 34
test("Last page contains remaining notices", () => {

  const result = getNoticePagination(23, 3, 9);

  assert.equal(result.startIndex, 18);

  assert.equal(result.endIndex, 23);

});


// Test 35
test("Page beyond available pages is corrected", () => {

  const result = getNoticePagination(23, 99, 9);

  assert.equal(result.currentPage, 3);

});


// Test 36
test("Pagination handles empty results", () => {

  const result = getNoticePagination(0, 1, 9);

  assert.equal(result.totalPages, 0);

  assert.equal(result.startIndex, 0);

  assert.equal(result.endIndex, 0);

});


// Test 37
test("Pagination handles invalid page parameters", () => {

  const result = getNoticePagination(23, -1, 0);

  assert.equal(result.currentPage, 1);

  assert.equal(result.pageSize, 9);

});


// Test 38
test("Pagination returns the correct notice records", () => {

  const mockNotices = Array.from(
    { length: 23 },
    (_, index) =>
      createNotice({
        id: `notice-${index + 1}`,
      })
  );

  const result = paginateNotices(
    mockNotices,
    2,
    9
  );

  assert.equal(result.items.length, 9);

  assert.equal(result.items[0].id, "notice-10");

  assert.equal(result.items[8].id, "notice-18");

});


// ======================================
// ACTIVE FILTER DETECTION
// ======================================


// Test 39
test("Default filters are not active", () => {

  assert.equal(
    hasActiveFilters(DEFAULT_NOTICE_FILTERS),
    false
  );

});


// Test 40
test("Search input activates filtering", () => {

  assert.equal(
    hasActiveFilters({
      ...DEFAULT_NOTICE_FILTERS,
      search: "Workshop",
    }),
    true
  );

});


// Test 41
test("Changing category date or sorting activates filters", () => {

  assert.equal(
    hasActiveFilters({
      ...DEFAULT_NOTICE_FILTERS,
      category: "Workshop",
    }),
    true
  );

  assert.equal(
    hasActiveFilters({
      ...DEFAULT_NOTICE_FILTERS,
      dateStatus: "Upcoming",
    }),
    true
  );

  assert.equal(
    hasActiveFilters({
      ...DEFAULT_NOTICE_FILTERS,
      sortBy: "Oldest",
    }),
    true
  );

});