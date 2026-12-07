-- ============================================================================
-- Rollback: 003_down.sql
-- Hoàn tác toàn bộ thay đổi của 003_game_scores.sql
-- CẢNH BÁO: Xóa vĩnh viễn bảng public.game_scores và điểm kỷ lục trò chơi.
-- ============================================================================

BEGIN;

DROP POLICY IF EXISTS "Users can view own game scores" ON public.game_scores;

DROP INDEX IF EXISTS public.idx_game_scores_best;
DROP INDEX IF EXISTS public.idx_game_scores_user;

DROP TABLE IF EXISTS public.game_scores;

COMMIT;
