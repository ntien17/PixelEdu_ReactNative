-- ============================================================================
-- Migration: 004_attempt_idempotency_and_rpc.sql
-- Mục đích:
--   1. Chuyển cột score ở user_progress và lesson_attempts sang numeric(8,2)
--      để lưu chính xác pointsScore (vd: 9.25) thay vì làm tròn mất phần lẻ.
--   2. Thêm cột client_attempt_id vào lesson_attempts + UNIQUE (user_id, client_attempt_id)
--      để chống gửi trùng ở tầng DB.
--   3. Tạo Postgres RPC save_lesson_progress_atomic(...) thực hiện ghi
--      lesson_attempts + cộng XP vào user_progress trong 1 transaction nguyên tử,
--      có pg_advisory_xact_lock theo (user_id, lesson_id) để chống race condition.
--
-- Lý do bỏ SECURITY DEFINER & giới hạn quyền EXECUTE:
--   - Backend gọi RPC này bằng SUPABASE_SERVICE_ROLE_KEY (role service_role),
--     nên không cần SECURITY DEFINER.
--   - Thu hồi quyền EXECUTE khỏi PUBLIC, anon, authenticated và chỉ GRANT cho
--     service_role để client không thể gọi trực tiếp hàm này qua PostgREST.
--
-- Chạy lại nhiều lần vẫn an toàn.
-- ============================================================================

BEGIN;

-- 1. Mở rộng cột score sang numeric(8,2) để lưu pointsScore chính xác
ALTER TABLE public.user_progress
  ALTER COLUMN score TYPE numeric(8,2) USING score::numeric(8,2);

ALTER TABLE public.lesson_attempts
  ALTER COLUMN score TYPE numeric(8,2) USING score::numeric(8,2);

-- 2. Thêm cột client_attempt_id + ràng buộc UNIQUE (user_id, client_attempt_id)
ALTER TABLE public.lesson_attempts
  ADD COLUMN IF NOT EXISTS client_attempt_id text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'lesson_attempts_user_client_attempt_unique'
      AND conrelid = 'public.lesson_attempts'::regclass
  ) THEN
    ALTER TABLE public.lesson_attempts
      ADD CONSTRAINT lesson_attempts_user_client_attempt_unique
      UNIQUE (user_id, client_attempt_id);
  END IF;
END $$;

-- 3. Hàm Postgres nguyên tử lưu attempt + cập nhật user_progress (SECURITY INVOKER mặc định)
CREATE OR REPLACE FUNCTION public.save_lesson_progress_atomic(
  p_user_id uuid,
  p_lesson_id uuid,
  p_client_attempt_id text,
  p_points_score numeric,
  p_total_questions integer,
  p_correct_answers integer,
  p_reward_xp integer,
  p_completed boolean,
  p_stars integer,
  p_answers jsonb,
  p_first_rate numeric DEFAULT 1.0,
  p_repeat_rate numeric DEFAULT 0.25
)
RETURNS TABLE (
  progress_id uuid,
  attempt_id uuid,
  score numeric,
  total_questions integer,
  correct_answers integer,
  xp_earned integer,
  stars integer,
  completed boolean,
  completed_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz,
  attempt_xp_earned integer,
  attempt_stars integer,
  is_first_completion boolean,
  is_duplicate boolean
)
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := now();
  v_existing_attempt public.lesson_attempts%ROWTYPE;
  v_existing_prog public.user_progress%ROWTYPE;
  v_has_prog boolean := false;
  v_already_completed boolean := false;
  v_is_first boolean := false;
  v_base_xp integer := 0;
  v_attempt_xp integer := 0;
  v_new_attempt_id uuid;
  v_ratio numeric := 0;
  v_prog_row public.user_progress%ROWTYPE;
BEGIN
  -- 0. Khóa giao dịch theo (user_id, lesson_id) trước khi kiểm tra trùng & đọc user_progress
  --    để 2 request đồng thời xếp hàng tuần tự, không cùng tính "lần đầu" và không lỗi 500 khi trùng client_attempt_id
  PERFORM pg_advisory_xact_lock(hashtext(p_user_id::text), hashtext(p_lesson_id::text));

  -- 1. Kiểm tra gửi trùng theo (user_id, client_attempt_id)
  IF p_client_attempt_id IS NOT NULL AND length(trim(p_client_attempt_id)) > 0 THEN
    SELECT * INTO v_existing_attempt
    FROM public.lesson_attempts
    WHERE user_id = p_user_id
      AND client_attempt_id = p_client_attempt_id
    LIMIT 1;

    IF FOUND THEN
      SELECT * INTO v_prog_row
      FROM public.user_progress
      WHERE user_id = p_user_id
        AND lesson_id = p_lesson_id
      LIMIT 1;

      RETURN QUERY SELECT
        v_prog_row.id,
        v_existing_attempt.id,
        COALESCE(v_prog_row.score, v_existing_attempt.score),
        COALESCE(v_prog_row.total_questions, v_existing_attempt.total),
        COALESCE(v_prog_row.correct_answers, 0),
        COALESCE(v_prog_row.xp_earned, v_existing_attempt.xp_earned),
        COALESCE(v_prog_row.stars, v_existing_attempt.stars),
        COALESCE(v_prog_row.completed, false),
        v_prog_row.completed_at,
        v_prog_row.created_at,
        v_prog_row.updated_at,
        COALESCE(v_existing_attempt.xp_earned, 0),
        COALESCE(v_existing_attempt.stars, 0),
        false,
        true;
      RETURN;
    END IF;
  END IF;

  -- 2. Khóa dòng user_progress hiện có (nếu có)
  SELECT * INTO v_existing_prog
  FROM public.user_progress
  WHERE user_id = p_user_id
    AND lesson_id = p_lesson_id
  FOR UPDATE;

  v_has_prog := FOUND;
  v_already_completed := v_has_prog AND COALESCE(v_existing_prog.completed, false) = true;
  v_is_first := COALESCE(p_completed, false) AND NOT v_already_completed;

  -- 3. Tính XP ở server trong transaction
  IF COALESCE(p_completed, false) AND COALESCE(p_reward_xp, 0) > 0 AND COALESCE(p_total_questions, 0) > 0 THEN
    v_ratio := LEAST(1.0, GREATEST(0.0, COALESCE(p_points_score, 0) / p_total_questions));
    v_base_xp := ROUND(v_ratio * p_reward_xp)::integer;
    IF v_base_xp > 0 THEN
      IF v_is_first THEN
        v_attempt_xp := ROUND(v_base_xp * p_first_rate)::integer;
      ELSE
        v_attempt_xp := GREATEST(1, ROUND(v_base_xp * p_repeat_rate)::integer);
      END IF;
    END IF;
  END IF;

  -- 4. Ghi lesson_attempts
  INSERT INTO public.lesson_attempts (
    user_id,
    lesson_id,
    client_attempt_id,
    score,
    total,
    xp_earned,
    stars,
    answers,
    created_at
  )
  VALUES (
    p_user_id,
    p_lesson_id,
    NULLIF(trim(COALESCE(p_client_attempt_id, '')), ''),
    GREATEST(0, COALESCE(p_points_score, 0)),
    GREATEST(0, COALESCE(p_total_questions, 0)),
    v_attempt_xp,
    LEAST(3, GREATEST(0, COALESCE(p_stars, 0))),
    COALESCE(p_answers, '[]'::jsonb),
    v_now
  )
  RETURNING id INTO v_new_attempt_id;

  -- 5. Upsert user_progress nguyên tử
  INSERT INTO public.user_progress (
    user_id,
    lesson_id,
    score,
    total_questions,
    correct_answers,
    xp_earned,
    stars,
    completed,
    completed_at,
    created_at,
    updated_at
  )
  VALUES (
    p_user_id,
    p_lesson_id,
    GREATEST(0, COALESCE(p_points_score, 0)),
    GREATEST(0, COALESCE(p_total_questions, 0)),
    GREATEST(0, COALESCE(p_correct_answers, 0)),
    v_attempt_xp,
    LEAST(3, GREATEST(0, COALESCE(p_stars, 0))),
    COALESCE(p_completed, false),
    CASE WHEN COALESCE(p_completed, false) THEN v_now ELSE NULL END,
    v_now,
    v_now
  )
  ON CONFLICT (user_id, lesson_id) DO UPDATE SET
    score = GREATEST(public.user_progress.score, EXCLUDED.score),
    total_questions = CASE
      WHEN EXCLUDED.total_questions > 0 THEN EXCLUDED.total_questions
      ELSE public.user_progress.total_questions
    END,
    correct_answers = GREATEST(public.user_progress.correct_answers, EXCLUDED.correct_answers),
    xp_earned = COALESCE(public.user_progress.xp_earned, 0) + v_attempt_xp,
    stars = GREATEST(COALESCE(public.user_progress.stars, 0), EXCLUDED.stars),
    completed = COALESCE(public.user_progress.completed, false) OR EXCLUDED.completed,
    completed_at = COALESCE(public.user_progress.completed_at, EXCLUDED.completed_at),
    updated_at = v_now
  RETURNING * INTO v_prog_row;

  RETURN QUERY SELECT
    v_prog_row.id,
    v_new_attempt_id,
    v_prog_row.score,
    v_prog_row.total_questions,
    v_prog_row.correct_answers,
    v_prog_row.xp_earned,
    v_prog_row.stars,
    v_prog_row.completed,
    v_prog_row.completed_at,
    v_prog_row.created_at,
    v_prog_row.updated_at,
    v_attempt_xp,
    LEAST(3, GREATEST(0, COALESCE(p_stars, 0))),
    v_is_first,
    false;
END;
$$;

-- 4. Chỉ cho phép backend (service_role) thực thi hàm RPC này
REVOKE EXECUTE ON FUNCTION public.save_lesson_progress_atomic(
  uuid, uuid, text, numeric, integer, integer, integer, boolean, integer, jsonb, numeric, numeric
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.save_lesson_progress_atomic(
  uuid, uuid, text, numeric, integer, integer, integer, boolean, integer, jsonb, numeric, numeric
) TO service_role;

COMMIT;
