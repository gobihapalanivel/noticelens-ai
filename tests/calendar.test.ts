import { test } from "node:test";
import assert from "node:assert/strict";

import {
  getTodayDate,
  getMonthRange,
  getMonthLabel,
  moveMonth,
  formatCalendarDate,
  formatCalendarTime,
  sortCalendarActivities,
  transformNoticesToActivities,
  groupActivitiesByDate,
  generateCalendarDays,
  getCalendarStats,
} from "../lib/calendar/utils";

import type {
  CalendarNotice,
} from "../lib/types/calendar";


// Sample notice for testing
const sampleNotice: CalendarNotice = {
  id: "test-notice-001",
  title: "AI Workshop",
  category: "Workshop",
  event_date: "2026-12-10",
  event_time: "10:00:00",
  deadline: "2026-12-08",
  venue: "Uva Wellassa University",
};


// Test 01 - Normal month range
test("December contains 31 days", () => {

  assert.deepEqual(
    getMonthRange(2026, 11),
    {
      startDate: "2026-12-01",
      endDate: "2026-12-31",
    }
  );

});


// Test 02 - Non-leap year
test("February 2026 contains 28 days", () => {

  assert.equal(
    getMonthRange(2026, 1).endDate,
    "2026-02-28"
  );

});


// Test 03 - Leap year
test("February 2028 contains 29 days", () => {

  assert.equal(
    getMonthRange(2028, 1).endDate,
    "2028-02-29"
  );

});


// Test 04 - Thirty-day month
test("April contains 30 days", () => {

  assert.equal(
    getMonthRange(2026, 3).endDate,
    "2026-04-30"
  );

});


// Test 05 - Forward year navigation
test("December navigates to January of next year", () => {

  assert.deepEqual(
    moveMonth(2026, 11, 1),
    {
      year: 2027,
      month: 0,
    }
  );

});


// Test 06 - Backward year navigation
test("January navigates to December of previous year", () => {

  assert.deepEqual(
    moveMonth(2026, 0, -1),
    {
      year: 2025,
      month: 11,
    }
  );

});


// Test 07 - Month heading
test("Calendar generates the correct month label", () => {

  assert.equal(
    getMonthLabel(2026, 11),
    "December 2026"
  );

});


// Test 08 - Today's date format
test("Today's date uses YYYY-MM-DD format", () => {

  assert.match(
    getTodayDate(),
    /^\d{4}-\d{2}-\d{2}$/
  );

});


// Test 09 - Full date formatting
test("Calendar formats dates correctly", () => {

  assert.equal(
    formatCalendarDate("2026-12-10"),
    "Thursday, 10 December 2026"
  );

});


// Test 10 - Morning time
test("Morning time is formatted correctly", () => {

  assert.equal(
    formatCalendarTime("10:30:00"),
    "10:30 AM"
  );

});


// Test 11 - Afternoon time
test("Afternoon time is formatted correctly", () => {

  assert.equal(
    formatCalendarTime("15:45:00"),
    "3:45 PM"
  );

});


// Test 12 - Midnight
test("Midnight is formatted as 12:00 AM", () => {

  assert.equal(
    formatCalendarTime("00:00"),
    "12:00 AM"
  );

});


// Test 13 - Noon
test("Noon is formatted as 12:00 PM", () => {

  assert.equal(
    formatCalendarTime("12:00"),
    "12:00 PM"
  );

});


// Test 14 - Missing time
test("Missing time is handled correctly", () => {

  assert.equal(
    formatCalendarTime(null),
    "Time not specified"
  );

});


// Test 15 - Invalid time
test("Invalid time is handled correctly", () => {

  assert.equal(
    formatCalendarTime("25:99"),
    "Time not specified"
  );

});


// Test 16 - Notice transformation
test("A notice with an event and deadline creates two activities", () => {

  const activities =
    transformNoticesToActivities([sampleNotice]);

  assert.equal(activities.length, 2);

  assert.equal(activities[0].type, "Deadline");

  assert.equal(activities[1].type, "Event");

});


// Test 17 - Event-only notice
test("A notice containing only an event creates one activity", () => {

  const activities =
    transformNoticesToActivities([
      {
        ...sampleNotice,
        deadline: null,
      },
    ]);

  assert.equal(activities.length, 1);

  assert.equal(activities[0].type, "Event");

});


// Test 18 - Deadline-only notice
test("A notice containing only a deadline creates one activity", () => {

  const activities =
    transformNoticesToActivities([
      {
        ...sampleNotice,
        event_date: null,
        event_time: null,
      },
    ]);

  assert.equal(activities.length, 1);

  assert.equal(activities[0].type, "Deadline");

});


// Test 19 - Notice without dates
test("A notice without dates creates no activities", () => {

  const activities =
    transformNoticesToActivities([
      {
        ...sampleNotice,
        event_date: null,
        event_time: null,
        deadline: null,
      },
    ]);

  assert.equal(activities.length, 0);

});


// Test 20 - Empty notice list
test("An empty notice list creates no activities", () => {

  assert.deepEqual(
    transformNoticesToActivities([]),
    []
  );

});


// Test 21 - Event time normalization
test("PostgreSQL time is normalized to HH:MM", () => {

  const activities =
    transformNoticesToActivities([sampleNotice]);

  const event = activities.find(
    (activity) => activity.type === "Event"
  );

  assert.equal(event?.time, "10:00");

});


// Test 22 - Activity sorting
test("Activities are sorted chronologically", () => {

  const activities =
    transformNoticesToActivities([sampleNotice]);

  const sorted = sortCalendarActivities(
    [...activities].reverse()
  );

  assert.equal(sorted[0].date, "2026-12-08");

  assert.equal(sorted[1].date, "2026-12-10");

});


// Test 23 - Same-date priority
test("Deadlines appear before events on the same date", () => {

  const activities =
    transformNoticesToActivities([
      {
        ...sampleNotice,
        deadline: "2026-12-10",
      },
    ]);

  assert.equal(activities[0].type, "Deadline");

  assert.equal(activities[1].type, "Event");

});


// Test 24 - Grouping activities
test("Activities are grouped by the correct date", () => {

  const activities =
    transformNoticesToActivities([sampleNotice]);

  const grouped =
    groupActivitiesByDate(activities);

  assert.equal(
    grouped["2026-12-08"].length,
    1
  );

  assert.equal(
    grouped["2026-12-10"].length,
    1
  );

});


// Test 25 - Fixed calendar grid
test("Calendar always contains 42 cells", () => {

  const days =
    generateCalendarDays(2026, 11);

  assert.equal(days.length, 42);

});


// Test 26 - Monday-first grid
test("December 2026 calendar begins on Monday November 30", () => {

  const days =
    generateCalendarDays(2026, 11);

  assert.equal(
    days[0].date,
    "2026-11-30"
  );

  assert.equal(
    days[1].date,
    "2026-12-01"
  );

});


// Test 27 - Current month dates
test("December calendar contains 31 current-month dates", () => {

  const days =
    generateCalendarDays(2026, 11);

  const currentMonthDays = days.filter(
    (day) => day.isCurrentMonth
  );

  assert.equal(
    currentMonthDays.length,
    31
  );

});


// Test 28 - Today identification
test("Calendar correctly identifies today's date", () => {

  const days = generateCalendarDays(
    2026,
    11,
    [],
    "2026-12-02"
  );

  const today = days.filter(
    (day) => day.isToday
  );

  assert.equal(today.length, 1);

  assert.equal(
    today[0].date,
    "2026-12-02"
  );

});


// Test 29 - Activity mapping
test("Calendar places activities in their correct day cells", () => {

  const activities =
    transformNoticesToActivities([sampleNotice]);

  const days = generateCalendarDays(
    2026,
    11,
    activities,
    "2026-12-02"
  );

  const deadlineDay = days.find(
    (day) => day.date === "2026-12-08"
  );

  const eventDay = days.find(
    (day) => day.date === "2026-12-10"
  );

  assert.equal(
    deadlineDay?.activities[0].type,
    "Deadline"
  );

  assert.equal(
    eventDay?.activities[0].type,
    "Event"
  );

});


// Test 30 - Monthly statistics
test("Calendar calculates monthly statistics correctly", () => {

  const activities =
    transformNoticesToActivities([sampleNotice]);

  assert.deepEqual(
    getCalendarStats(activities, 2026, 11),
    {
      totalActivities: 2,
      totalEvents: 1,
      totalDeadlines: 1,
    }
  );

});


// Test 31 - Different month filtering
test("Monthly statistics exclude activities from other months", () => {

  const activities =
    transformNoticesToActivities([sampleNotice]);

  assert.deepEqual(
    getCalendarStats(activities, 2027, 0),
    {
      totalActivities: 0,
      totalEvents: 0,
      totalDeadlines: 0,
    }
  );

});


// Test 32 - Empty calendar statistics
test("Empty calendar returns zero statistics", () => {

  assert.deepEqual(
    getCalendarStats([], 2026, 11),
    {
      totalActivities: 0,
      totalEvents: 0,
      totalDeadlines: 0,
    }
  );

});