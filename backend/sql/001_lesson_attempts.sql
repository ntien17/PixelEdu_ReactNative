-- ============================================================================
-- Migration: 001_lesson_attempts.sql
-- Mục đích:
--   1. Thêm cột stars (0..3) vào public.user_progress để lưu số sao cao nhất.
--   2. Tạo bảng public.lesson_attempts để lưu lịch sử mọi lần làm bài.
--   3. Backfill dữ liệu cũ (chỉ các dòng completed = true) sang lesson_attempts.
--
-- QUAN TRỌNG:
--   - Hãy BACKUP bảng public.user_progress trên Supabase trước khi chạy và bật RLS cho bảng backup:
--     CREATE TABLE public.user_progress_backup AS SELECT * FROM public.user_progress;
--     ALTER TABLE public.user_progress_backup ENABLE ROW LEVEL SECURITY;
--   - Backend dùng SUPABASE_SERVICE_ROLE_KEY (service_role) nên bypass RLS khi ghi.
--     Mọi lệnh ghi vào lesson_attempts chỉ thực hiện qua backend (service_role);
--     client chỉ được phép SELECT dữ liệu của chính mình, không cấp quyền cho anon.
--
-- Câu lệnh kiểm tra KIỂU DỮ LIỆU lessons.id và user_progress.lesson_id trước khi chạy:
--   SELECT table_name, column_name, data_type, udt_name
--   FROM information_schema.columns
--   WHERE table_schema = 'public'
--     AND ((table_name = 'lessons' AND column_name = 'id')
--       OR (table_name = 'user_progress' AND column_name = 'lesson_id'));
--   (Mặc định file này dùng uuid; nếu lessons.id là text thì đổi lesson_id sang text.)
--
-- Câu lệnh kiểm tra dòng mồ côi (lesson_id không còn tồn tại trong lessons) trước khi chạy:
--   SELECT COUNT(*) AS orphan_completed_rows
--   FROM public.user_progress up
--   LEFT JOIN public.lessons l ON l.id = up.lesson_id
--   WHERE up.completed = true AND l.id IS NULL;
--
-- Câu lệnh kiểm tra TRƯỚC khi chạy:
--   SELECT
--     COUNT(*) AS user_progress_total,
--     COUNT(*) FILTER (WHERE completed = true) AS user_progress_completed,
--     COALESCE(SUM(xp_earned), 0) AS total_xp
--   FROM public.user_progress;
--
-- Câu lệnh kiểm tra SAU khi chạy:
--   SELECT
--     COUNT(*) AS user_progress_total,
--     COUNT(*) FILTER (WHERE completed = true) AS user_progress_completed,
--     COALESCE(SUM(xp_earned), 0) AS total_xp
--   FROM public.user_progress;
--   SELECT
--     COUNT(*) AS lesson_attempts_count,
--     COALESCE(SUM(xp_earned), 0) AS attempts_total_xp
--   FROM public.lesson_attempts;
--   SELECT stars, COUNT(*) FROM public.user_progress GROUP BY stars ORDER BY stars;
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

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

-- 2. Tính lại stars cho các dòng đã hoàn thành (chỉ cập nhật khi stars IS NULL hoặc 0)
-- Ngưỡng sao thống nhất với GamePlayModal: >=85% -> 3, >=50% -> 2, còn lại -> 1
UPDATE public.user_progress
SET stars = CASE
  WHEN (COALESCE(correct_answers, 0)::numeric / NULLIF(total_questions, 0)) >= 0.85 THEN 3
  WHEN (COALESCE(correct_answers, 0)::numeric / NULLIF(total_questions, 0)) >= 0.50 THEN 2
  ELSE 1
END
WHERE completed = true
  AND (stars IS NULL OR stars = 0);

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

-- 5. Bật RLS (chỉ giữ policy SELECT cho authenticated; mọi lệnh ghi chỉ qua backend service_role)
ALTER TABLE public.lesson_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own lesson attempts" ON public.lesson_attempts;
CREATE POLICY "Users can view own lesson attempts"
  ON public.lesson_attempts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 6. Backfill an toàn (chỉ lấy user_progress.completed = true và lesson còn tồn tại; chạy lại không nhân đôi)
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
    WHEN (COALESCE(up.correct_answers, 0)::numeric / NULLIF(up.total_questions, 0)) >= 0.85 THEN 3
    WHEN (COALESCE(up.correct_answers, 0)::numeric / NULLIF(up.total_questions, 0)) >= 0.50 THEN 2
    ELSE 1
  END,
  '[]'::jsonb,
  COALESCE(up.completed_at, up.updated_at, up.created_at, now())
FROM public.user_progress up
JOIN public.lessons l ON l.id = up.lesson_id
WHERE up.completed = true
  AND NOT EXISTS (
    SELECT 1
    FROM public.lesson_attempts la
    WHERE la.user_id = up.user_id
      AND la.lesson_id = up.lesson_id
  );

COMMIT;
