-- ============================================================================
-- Rollback: 002_down.sql
-- Hoàn tác toàn bộ thay đổi của 002_achievements.sql (idempotent, chạy lại không lỗi).
-- CẢNH BÁO: Lệnh này sẽ xóa bảng public.user_achievements và public.achievements.
-- ============================================================================

BEGIN;

DO $$
BEGIN
  IF to_regclass('public.user_achievements') IS NOT NULL THEN
    DROP POLICY IF EXISTS "Users can view own achievements" ON public.user_achievements;
  END IF;

  IF to_regclass('public.achievements') IS NOT NULL THEN
    DROP POLICY IF EXISTS "Authenticated users can view achievements" ON public.achievements;
  END IF;
END $$;

DROP INDEX IF EXISTS public.idx_user_achievements_user;

DROP TABLE IF EXISTS public.user_achievements CASCADE;
DROP TABLE IF EXISTS public.achievements CASCADE;

COMMIT;
