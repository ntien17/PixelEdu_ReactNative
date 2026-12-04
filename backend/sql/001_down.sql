-- ============================================================================
-- Rollback: 001_down.sql
-- Hoàn tác toàn bộ thay đổi của 001_lesson_attempts.sql (idempotent, chạy lại không lỗi).
--
-- CẢNH BÁO QUAN TRỌNG:
--   Lệnh DROP TABLE public.lesson_attempts sẽ XÓA VĨNH VIỄN toàn bộ bảng
--   lesson_attempts, bao gồm cả TẤT CẢ lịch sử làm bài phát sinh sau khi migrate.
-- ============================================================================

BEGIN;

DO $$
BEGIN
  IF to_regclass('public.lesson_attempts') IS NOT NULL THEN
    DROP POLICY IF EXISTS "Users can view own lesson attempts" ON public.lesson_attempts;
  END IF;
END $$;

DROP INDEX IF EXISTS public.idx_lesson_attempts_user_lesson_created;
DROP INDEX IF EXISTS public.idx_lesson_attempts_user_created;

DROP TABLE IF EXISTS public.lesson_attempts CASCADE;

DO $$
BEGIN
  IF to_regclass('public.user_progress') IS NOT NULL THEN
    ALTER TABLE public.user_progress
      DROP CONSTRAINT IF EXISTS user_progress_stars_check;
    ALTER TABLE public.user_progress
      DROP COLUMN IF EXISTS stars;
  END IF;
END $$;

COMMIT;
