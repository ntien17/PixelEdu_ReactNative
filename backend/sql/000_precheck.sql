-- ============================================================================
-- Precheck: 000_precheck.sql (CHỈ SELECT, KHÔNG SỬA DỮ LIỆU)
-- Chạy trước 004_attempt_idempotency_and_rpc.sql để kiểm tra schema hiện tại.
-- ============================================================================

-- 1. Kiểu dữ liệu của lessons.id và user_progress.lesson_id (gồm udt_name)
SELECT
  table_name,
  column_name,
  data_type,
  udt_name
FROM information_schema.columns
WHERE table_schema = 'public'
  AND (
    (table_name = 'lessons' AND column_name = 'id')
    OR (table_name = 'user_progress' AND column_name = 'lesson_id')
  )
ORDER BY table_name, column_name;

-- 2. Danh sách view phụ thuộc cột score của user_progress hoặc lesson_attempts
--    (Nếu có view phụ thuộc, ALTER COLUMN TYPE có thể báo lỗi cần recreate view)
SELECT
  view_schema,
  view_name,
  table_name,
  column_name
FROM information_schema.view_column_usage
WHERE table_schema = 'public'
  AND table_name IN ('user_progress', 'lesson_attempts')
  AND column_name = 'score';

-- 3. Xác nhận có ràng buộc UNIQUE (user_id, lesson_id) trên public.user_progress
SELECT
  con.conname AS constraint_name,
  con.contype AS constraint_type,
  pg_get_constraintdef(con.oid) AS definition
FROM pg_constraint con
JOIN pg_class rel ON rel.oid = con.conrelid
JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
WHERE nsp.nspname = 'public'
  AND rel.relname = 'user_progress'
  AND con.contype IN ('u', 'p');

-- 4. Xác nhận bảng public.lesson_attempts đã tồn tại (migration 001)
SELECT
  to_regclass('public.lesson_attempts') AS lesson_attempts_table,
  to_regclass('public.user_progress') AS user_progress_table;
