-- ============================================================================
-- Rollback: 002_down.sql
-- Hoàn tác toàn bộ thay đổi của 002_achievements.sql
-- CẢNH BÁO: Lệnh này sẽ xóa bảng public.user_achievements và public.achievements.
-- ============================================================================

BEGIN;

DROP POLICY IF EXISTS "Users can view own achievements" ON public.user_achievements;
DROP POLICY IF EXISTS "Authenticated users can view achievements" ON public.achievements;

DROP INDEX IF EXISTS public.idx_user_achievements_user;

DROP TABLE IF EXISTS public.user_achievements;
DROP TABLE IF EXISTS public.achievements;

COMMIT;
