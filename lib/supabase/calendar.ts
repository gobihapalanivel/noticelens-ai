import { createClient } from "@/lib/supabase/client";

import { z } from "zod";

import type {
  CalendarNotice,
  CalendarActivity,
} from "@/lib/types/calendar";

import {
  generateCalendarDays,
  transformNoticesToActivities,
} from "@/lib/calendar/utils";


// Number of records retrieved per request
const PAGE_SIZE = 100;


// Retrieve notices within a selected date range
export async function getCalendarNotices(
  startDate: string,
  endDate: string
): Promise<CalendarNotice[]> {

  // 1. Validate the date range
  const dateSchema = z.iso.date();

  if (
    !dateSchema.safeParse(startDate).success ||
    !dateSchema.safeParse(endDate).success ||
    startDate > endDate
  ) {
    throw new Error("Invalid calendar date range.");
  }


  // 2. Initialize Supabase
  const supabase = createClient();


  // 3. Authenticate the current user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error(
      "Please log in to view your calendar."
    );
  }


  // 4. Prepare date range filters
  const eventFilter =
    `and(event_date.gte.${startDate},event_date.lte.${endDate})`;

  const deadlineFilter =
    `and(deadline.gte.${startDate},deadline.lte.${endDate})`;


  // 5. Prepare pagination
  const notices: CalendarNotice[] = [];

  let offset = 0;


  // 6. Retrieve matching notices
  while (true) {

    const { data, error } = await supabase
      .from("notices")
      .select(`
        id,
        title,
        category,
        event_date,
        event_time,
        deadline,
        venue
      `)
      .eq("user_id", user.id)
      .or(`${eventFilter},${deadlineFilter}`)
      .order("id", {
        ascending: true,
      })
      .range(
        offset,
        offset + PAGE_SIZE - 1
      );


    // Handle database errors
    if (error) {

      console.error(
        "Calendar retrieval failed:",
        error.code
      );

      throw new Error(
        "Unable to retrieve calendar activities."
      );
    }


    const page = (data ?? []) as CalendarNotice[];

    notices.push(...page);


    // Stop when there are no more records
    if (page.length < PAGE_SIZE) {
      break;
    }


    // Move to the next page
    offset += PAGE_SIZE;

  }


  // 7. Return matching notices
  return notices;

}


// Retrieve activities for a visible calendar month
export async function getCalendarActivities(
  year: number,
  month: number
): Promise<CalendarActivity[]> {

  // 1. Validate calendar month and year
  if (
    !Number.isInteger(year) ||
    year < 1900 ||
    year > 9998 ||
    !Number.isInteger(month) ||
    month < 0 ||
    month > 11
  ) {
    throw new Error("Invalid calendar month.");
  }


  // 2. Generate the visible 42-day grid
  const days = generateCalendarDays(
    year,
    month
  );


  // 3. Calculate visible date range
  const startDate = days[0].date;

  const endDate =
    days[days.length - 1].date;


  // 4. Retrieve matching database notices
  const notices = await getCalendarNotices(
    startDate,
    endDate
  );


  // 5. Convert notices into calendar activities
  const activities =
    transformNoticesToActivities(notices);


  // 6. Keep only activities inside the visible range
  const visibleActivities =
    activities.filter(
      (activity) =>
        activity.date >= startDate &&
        activity.date <= endDate
    );


  // 7. Return calendar activities
  return visibleActivities;

}