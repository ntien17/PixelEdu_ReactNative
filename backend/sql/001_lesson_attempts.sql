-- ============================================================================
-- Migration: 001_lesson_attempts.sql
-- Mục đích:
--   1. Thêm cột stars (0..3) vào public.user_progress để lưu số sao cao nhất.
--   2. Tạo bảng public.lesson_attempts để lưu lịch sử mọi lần làm bài.
--   3. Backfill dữ liệu cũ từ user_progress sang lesson_attempts (an toàn khi chạy lại).
--
-- QUAN TRỌNG: Hãy BACKUP bảng public.user_progress trên Supabase trước khi chạy!
--
-- Câu lệnh kiểm tra TRƯỚC khi chạy:
--   SELECT COUNT(*) AS user_progress_count, COALESCE(SUM(xp_earned), 0) AS total_xp
--   FROM public.user_progress;
--
-- Câu lệnh kiểm tra SAU khi chạy:
--   SELECT COUNT(*) AS user_progress_count, COALESCE(SUM(xp_earned), 0) AS total_xp
--   FROM public.user_progress;
--   SELECT COUNT(*) AS lesson_attempts_count, COALESCE(SUM(xp_earned), 0) AS attempts_total_xp
--   FROM public.lesson_attempts;
--   SELECT stars, COUNT(*) FROM public.user_progress GROUP BY stars ORDER BY stars;
--
-- Lưu ý kiểu lesson_id: Mặc định lessons.id là uuid. Nếu bảng lessons của bạn
-- dùng kiểu text cho id, hãy đổi lesson_id từ uuid sang text trước khi chạy.
-- ============================================================================

BEGIN;

-- 1. Thêm cột stars vào user_progress (giữ nguyên xp_earned cũ)
ALTER TABLE public.user_progress
  ADD COLUMN IF NOT EXISTS stars integer NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'user_progress_stars_check'
      AND conrelid = 'public.user_progress'::regclass
  ) THEN
    ALTER TABLE public.user_progress
      ADD CONSTRAINT user_progress_stars_check
      CHECK (stars >= 0 AND stars <= 3);
  END IF;
END $$;

-- 2. Tính lại stars cho các dòng user_progress đã hoàn thành trước đây
-- Ngưỡng sao thống nhất với GamePlayModal: >=85% -> 3, >=50% -> 2, còn lại -> 1
UPDATE public.user_progress
SET stars = CASE
  WHEN COALESCE(completed, false) = false THEN 0
  WHEN COALESCE(total_questions, 0) > 0
    AND (COALESCE(correct_answers, 0)::numeric / total_questions) >= 0.85 THEN 3
  WHEN COALESCE(total_questions, 0) > 0
    AND (COALESCE(correct_answers, 0)::numeric / total_questions) >= 0.50 THEN 2
  ELSE 1
END
WHERE COALESCE(completed, false) = true
  AND stars = 0;

-- 3. Tạo bảng lesson_attempts lưu mọi lần làm bài
CREATE TABLE IF NOT EXISTS public.lesson_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0),
  total integer NOT NULL DEFAULT 0 CHECK (total >= 0),
  xp_earned integer NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
  stars integer NOT NULL DEFAULT 0 CHECK (stars >= 0 AND stars <= 3),
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Index phục vụ truy vấn lịch sử & gamification summary
CREATE INDEX IF NOT EXISTS idx_lesson_attempts_user_created
  ON public.lesson_attempts (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_lesson_attempts_user_lesson_created
  ON public.lesson_attempts (user_id, lesson_id, created_at DESC);

-- 5. Bật RLS & policy
ALTER TABLE public.lesson_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own lesson attempts" ON public.lesson_attempts;
CREATE POLICY "Users can view own lesson attempts"
  ON public.lesson_attempts
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own lesson attempts" ON public.lesson_attempts;
CREATE POLICY "Users can insert own lesson attempts"
  ON public.lesson_attempts
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 6. Backfill an toàn (chạy lại 2 lần không nhân đôi dữ liệu)
-- Mỗi dòng user_progress chưa có bản ghi nào trong lesson_attempts sẽ tạo 1 attempt
INSERT INTO public.lesson_attempts (
  user_id,
  lesson_id,
  score,
  total,
  xp_earned,
  stars,
  answers,
  created_at
)
SELECT
  up.user_id,
  up.lesson_id,
  GREATEST(0, COALESCE(up.score, 0)),
  GREATEST(0, COALESCE(up.total_questions, 0)),
  GREATEST(0, COALESCE(up.xp_earned, 0)),
  CASE
    WHEN COALESCE(up.completed, false) = false THEN 0
    WHEN COALESCE(up.total_questions, 0) > 0
      AND (COALESCE(up.correct_answers, 0)::numeric / up.total_questions) >= 0.85 THEN 3
    WHEN COALESCE(up.total_questions, 0) > 0
      AND (COALESCE(up.correct_answers, 0)::numeric / up.total_questions) >= 0.50 THEN 2
    ELSE 1
  END,
  '[]'::jsonb,
  COALESCE(up.completed_at, up.updated_at, up.created_at, now())
FROM public.user_progress up
WHERE NOT EXISTS (
  SELECT 1
  FROM public.lesson_attempts la
  WHERE la.user_id = up.user_id
    AND la.lesson_id = up.lesson_id
);

COMMIT;
