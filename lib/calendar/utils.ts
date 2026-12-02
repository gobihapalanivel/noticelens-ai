import type {
  CalendarNotice,
  CalendarActivity,
  CalendarDay,
  CalendarStats,
} from "@/lib/types/calendar";


// Calendar configuration
export const CALENDAR_TIMEZONE = "Asia/Colombo";

export const WEEKDAYS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;


// Convert a UTC date into YYYY-MM-DD
function toDateString(date: Date): string {

  const year = date.getUTCFullYear();

  const month = String(
    date.getUTCMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getUTCDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


// Get today's date in Sri Lanka
export function getTodayDate(): string {

  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: CALENDAR_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

}


// Get the first and last dates of a month
// Month uses JavaScript indexing: 0-11
export function getMonthRange(
  year: number,
  month: number
): {
  startDate: string;
  endDate: string;
} {

  const firstDay = new Date(
    Date.UTC(year, month, 1)
  );

  const lastDay = new Date(
    Date.UTC(year, month + 1, 0)
  );

  return {
    startDate: toDateString(firstDay),
    endDate: toDateString(lastDay),
  };

}


// Generate month and year heading
export function getMonthLabel(
  year: number,
  month: number
): string {

  const date = new Date(
    Date.UTC(year, month, 1)
  );

  return date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

}


// Navigate between months
export function moveMonth(
  year: number,
  month: number,
  offset: number
): {
  year: number;
  month: number;
} {

  const date = new Date(
    Date.UTC(year, month + offset, 1)
  );

  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth(),
  };

}


// Format calendar date
export function formatCalendarDate(
  value: string
): string {

  return new Date(
    `${value}T00:00:00Z`
  ).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

}


// Format event time
export function formatCalendarTime(
  value: string | null
): string {

  if (!value) return "Time not specified";

  const [hours, minutes] = value
    .split(":")
    .map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return "Time not specified";
  }

  const period = hours >= 12 ? "PM" : "AM";

  const formattedHours = hours % 12 || 12;

  return `${formattedHours}:${String(minutes).padStart(
    2,
    "0"
  )} ${period}`;

}


// Sort calendar activities
export function sortCalendarActivities(
  activities: CalendarActivity[]
): CalendarActivity[] {

  return [...activities].sort((a, b) => {

    // Sort by date
    const dateComparison =
      a.date.localeCompare(b.date);

    if (dateComparison !== 0) {
      return dateComparison;
    }

    // Show deadlines first on the same day
    if (a.type !== b.type) {
      return a.type === "Deadline" ? -1 : 1;
    }

    // Show timed events before untimed events
    const timeComparison =
      (a.time ?? "24:00").localeCompare(
        b.time ?? "24:00"
      );

    if (timeComparison !== 0) {
      return timeComparison;
    }

    // Use title as a secondary sorting condition
    const titleComparison =
      a.title.localeCompare(b.title);

    if (titleComparison !== 0) {
      return titleComparison;
    }

    return a.id.localeCompare(b.id);

  });

}


// Convert saved notices into calendar activities
export function transformNoticesToActivities(
  notices: CalendarNotice[]
): CalendarActivity[] {

  const activities: CalendarActivity[] = [];

  for (const notice of notices) {

    // Create an event activity
    if (notice.event_date) {

      activities.push({
        id: `${notice.id}-event`,

        noticeId: notice.id,

        title: notice.title,

        category: notice.category,

        date: notice.event_date,

        time:
          notice.event_time?.slice(0, 5) || null,

        venue: notice.venue,

        type: "Event",
      });

    }


    // Create a deadline activity
    if (notice.deadline) {

      activities.push({
        id: `${notice.id}-deadline`,

        noticeId: notice.id,

        title: notice.title,

        category: notice.category,

        date: notice.deadline,

        time: null,

        venue: notice.venue,

        type: "Deadline",
      });

    }

  }

  return sortCalendarActivities(activities);

}


// Group activities by date
export function groupActivitiesByDate(
  activities: CalendarActivity[]
): Record<string, CalendarActivity[]> {

  const grouped: Record<
    string,
    CalendarActivity[]
  > = {};

  for (const activity of
    sortCalendarActivities(activities)) {

    if (!grouped[activity.date]) {
      grouped[activity.date] = [];
    }

    grouped[activity.date].push(activity);

  }

  return grouped;

}


// Generate the monthly calendar grid
export function generateCalendarDays(
  year: number,
  month: number,
  activities: CalendarActivity[] = [],
  today: string = getTodayDate()
): CalendarDay[] {

  const firstDay = new Date(
    Date.UTC(year, month, 1)
  );

  const currentMonth =
    firstDay.getUTCMonth();

  const currentYear =
    firstDay.getUTCFullYear();

  // Convert Sunday-first to Monday-first
  const firstDayOffset =
    (firstDay.getUTCDay() + 6) % 7;


  // Calculate the first visible grid date
  const gridStartDate = new Date(firstDay);

  gridStartDate.setUTCDate(
    firstDay.getUTCDate() - firstDayOffset
  );


  // Group activities for efficient lookup
  const groupedActivities =
    groupActivitiesByDate(activities);


  // Generate a fixed grid of 42 days
  const days: CalendarDay[] = [];

  for (let index = 0; index < 42; index++) {

    const date = new Date(gridStartDate);

    date.setUTCDate(
      gridStartDate.getUTCDate() + index
    );

    const dateString = toDateString(date);

    days.push({

      date: dateString,

      dayNumber: date.getUTCDate(),

      isCurrentMonth:
        date.getUTCMonth() === currentMonth &&
        date.getUTCFullYear() === currentYear,

      isToday: dateString === today,

      activities:
        groupedActivities[dateString] ?? [],

    });

  }

  return days;

}


// Calculate calendar monthly statistics
export function getCalendarStats(
  activities: CalendarActivity[],
  year: number,
  month: number
): CalendarStats {

  const {
    startDate,
    endDate,
  } = getMonthRange(year, month);

  const monthlyActivities =
    activities.filter(
      (activity) =>
        activity.date >= startDate &&
        activity.date <= endDate
    );

  const totalEvents =
    monthlyActivities.filter(
      (activity) => activity.type === "Event"
    ).length;

  const totalDeadlines =
    monthlyActivities.filter(
      (activity) => activity.type === "Deadline"
    ).length;

  return {
    totalActivities: monthlyActivities.length,
    totalEvents,
    totalDeadlines,
  };

}