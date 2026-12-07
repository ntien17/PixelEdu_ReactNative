-- ============================================================================
-- Migration: 003_game_scores.sql
-- Mục đích:
--   Lưu kỷ lục điểm Trò chơi của từng học sinh tách biệt với user_progress (Bài học),
--   phục vụ Bảng xếp hạng Trò chơi riêng.
--
-- Ghi chú RLS:
--   - Backend dùng SUPABASE_SERVICE_ROLE_KEY (service_role) nên bypass RLS khi ghi.
--   - Không cấp quyền ghi cho anon; chỉ authenticated được SELECT điểm của mình.
--
-- Câu lệnh kiểm tra SAU khi chạy:
--   SELECT to_regclass('public.game_scores') AS game_scores_table;
-- ============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS public.game_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  grade text NOT NULL,
  subject_id text NOT NULL,
  game_id text NOT NULL,
  best_score integer NOT NULL DEFAULT 0 CHECK (best_score >= 0),
  plays_count integer NOT NULL DEFAULT 1 CHECK (plays_count >= 1),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, grade, subject_id, game_id)
);

CREATE INDEX IF NOT EXISTS idx_game_scores_user
  ON public.game_scores (user_id);

CREATE INDEX IF NOT EXISTS idx_game_scores_best
  ON public.game_scores (best_score DESC);

ALTER TABLE public.game_scores ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own game scores" ON public.game_scores;
CREATE POLICY "Users can view own game scores"
  ON public.game_scores
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

COMMIT;
