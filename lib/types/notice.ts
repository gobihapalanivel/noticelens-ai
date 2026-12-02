import type { NoticeData } from "@/lib/validations/notice";

export type Notice = NoticeData & {
  id: string;
  user_id: string;
  image_path: string | null;
  created_at: string;
  updated_at: string;
};

export type CreateNoticeInput = NoticeData & {
  image_path: string;
};