-- ============================================================================
-- Rollback: 004_down.sql
-- Hoàn tác các thay đổi của 004_attempt_idempotency_and_rpc.sql
-- ============================================================================

BEGIN;

DROP FUNCTION IF EXISTS public.save_lesson_progress_atomic(
  uuid, uuid, text, numeric, integer, integer, integer, boolean, integer, jsonb, numeric, numeric
);

ALTER TABLE public.lesson_attempts
  DROP CONSTRAINT IF EXISTS lesson_attempts_user_client_attempt_unique;

ALTER TABLE public.lesson_attempts
  DROP COLUMN IF EXISTS client_attempt_id;

ALTER TABLE public.lesson_attempts
  ALTER COLUMN score TYPE integer USING ROUND(score)::integer;

ALTER TABLE public.user_progress
  ALTER COLUMN score TYPE integer USING ROUND(score)::integer;

COMMIT;
