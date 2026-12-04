-- ============================================================================
-- Migration: 002_achievements.sql
-- Mục đích:
--   1. Tạo bảng public.achievements và public.user_achievements (UNIQUE user_id, achievement_id).
--   2. Seed 3 huy hiệu hành vi mới (không seed first_lesson vì đã có "Tân Binh Pixel" ở client).
--
-- Ghi chú RLS:
--   - Backend dùng SUPABASE_SERVICE_ROLE_KEY (service_role) để kiểm tra & trao huy hiệu.
--   - Không có policy nào cho phép role anon đọc/ghi các bảng này.
--
-- Câu lệnh kiểm tra TRƯỚC khi chạy:
--   SELECT to_regclass('public.achievements') AS achievements_table,
--          to_regclass('public.user_achievements') AS user_achievements_table;
--
-- Câu lệnh kiểm tra SAU khi chạy:
--   SELECT code, title, condition_type, condition_value FROM public.achievements ORDER BY code;
--   SELECT COUNT(*) AS user_achievements_count FROM public.user_achievements;
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Bảng danh mục huy hiệu (achievements)
CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL DEFAULT '🏅',
  condition_type text NOT NULL,
  condition_value integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Bảng huy hiệu học sinh đã đạt (user_achievements)
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id uuid NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_user_achievements_user
  ON public.user_achievements (user_id, unlocked_at DESC);

-- 3. Bật RLS (không cấp quyền cho anon; backend dùng service_role key để ghi)
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view achievements" ON public.achievements;
CREATE POLICY "Authenticated users can view achievements"
  ON public.achievements
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Users can view own achievements" ON public.user_achievements;
CREATE POLICY "Users can view own achievements"
  ON public.user_achievements
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. Seed 3 huy hiệu hành vi (chạy lại nhiều lần vẫn an toàn nhờ ON CONFLICT DO NOTHING)
INSERT INTO public.achievements (code, title, description, icon, condition_type, condition_value)
VALUES
  (
    'three_stars_streak',
    'Siêu sao 3 lần liền',
    'Đạt 3 sao trong 3 lần làm bài liên tiếp',
    '🏆',
    'consecutive_3_stars',
    3
  ),
  (
    'streak_7_days',
    'Chăm chỉ 7 ngày',
    'Học tập liên tiếp 7 ngày không nghỉ',
    '🔥',
    'streak_days',
    7
  ),
  (
    'complete_subject',
    'Chinh phục cả môn',
    'Hoàn thành tất cả bài học của một môn học',
    '🎓',
    'subject_completed',
    1
  )
ON CONFLICT (code) DO NOTHING;

COMMIT;
