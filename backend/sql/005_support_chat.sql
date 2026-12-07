-- Migration 005: Hỗ trợ chat trực tiếp giữa học sinh và Admin (kèm ảnh chụp màn hình)
-- Chạy file này trên Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_role text NOT NULL CHECK (sender_role IN ('student', 'admin')),
  message text NOT NULL DEFAULT '',
  image_url text,
  is_read_by_admin boolean NOT NULL DEFAULT false,
  is_read_by_student boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_messages_user_created
  ON public.support_messages (user_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_support_messages_unread_admin
  ON public.support_messages (is_read_by_admin)
  WHERE sender_role = 'student' AND is_read_by_admin = false;

ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students can read own support messages" ON public.support_messages;
CREATE POLICY "Students can read own support messages"
  ON public.support_messages
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
