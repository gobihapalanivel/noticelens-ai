import { z } from "zod";

export const NOTICE_CATEGORIES = [
  "Assignment",
  "Examination",
  "Workshop",
  "Event",
  "Academic",
  "Announcement",
  "Other",
] as const;

export const noticeSchema = z.object({
  title: z.string().trim().min(1).max(200),

  description: z.string().trim().max(3000).nullable(),

  category: z.enum(NOTICE_CATEGORIES),

  event_date: z.iso.date().nullable(),

  event_time: z.iso.time({
    precision: -1,
  }).nullable(),

  deadline: z.iso.date().nullable(),

  venue: z.string().trim().max(300).nullable(),
});

export type NoticeData = z.infer<typeof noticeSchema>;