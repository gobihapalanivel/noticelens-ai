import type { Notice } from "@/lib/types/notice";


// Supported calendar activity types
export type CalendarActivityType =
  | "Event"
  | "Deadline";


// Database information required by the calendar
export type CalendarNotice = Pick<
  Notice,
  | "id"
  | "title"
  | "category"
  | "event_date"
  | "event_time"
  | "deadline"
  | "venue"
>;


// Individual calendar activity
export type CalendarActivity = {
  id: string;

  noticeId: string;

  title: string;

  category: Notice["category"];

  date: string;

  time: string | null;

  venue: string | null;

  type: CalendarActivityType;
};


// Individual calendar day
export type CalendarDay = {
  date: string;

  dayNumber: number;

  isCurrentMonth: boolean;

  isToday: boolean;

  activities: CalendarActivity[];
};


// Calendar month statistics
export type CalendarStats = {
  totalActivities: number;

  totalEvents: number;

  totalDeadlines: number;
};