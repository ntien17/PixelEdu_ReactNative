-- ============================================================================
-- Rollback: 001_down.sql
-- Hoàn tác toàn bộ thay đổi của 001_lesson_attempts.sql
--
-- CẢNH BÁO QUAN TRỌNG:
--   Lệnh DROP TABLE public.lesson_attempts sẽ XÓA VĨNH VIỄN toàn bộ bảng
--   lesson_attempts, bao gồm cả TẤT CẢ lịch sử làm bài phát sinh sau khi migrate
--   (không chỉ riêng dữ liệu backfill ban đầu). Hãy backup trước nếu cần giữ!
-- ============================================================================

BEGIN;

DROP POLICY IF EXISTS "Users can insert own lesson attempts" ON public.lesson_attempts;
DROP POLICY IF EXISTS "Users can view own lesson attempts" ON public.lesson_attempts;

DROP INDEX IF EXISTS public.idx_lesson_attempts_user_lesson_created;
DROP INDEX IF EXISTS public.idx_lesson_attempts_user_created;

DROP TABLE IF EXISTS public.lesson_attempts;

ALTER TABLE public.user_progress
  DROP CONSTRAINT IF EXISTS user_progress_stars_check;

ALTER TABLE public.user_progress
  DROP COLUMN IF EXISTS stars;

COMMIT;
