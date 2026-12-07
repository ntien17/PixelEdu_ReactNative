/**
 * Script kiểm thử end-to-end cho POST /api/progress (chạy sau khi đã chạy SQL 004 trên Supabase).
 * Cách chạy (từ thư mục backend/):
 *   node scripts/test-save-progress.js
 *
 * Biến môi trường tùy chọn:
 *   API_URL=http://127.0.0.1:5000/api
 *   SUPABASE_ANON_KEY=... (dùng cho ca g; nếu không có sẽ thử đọc từ env)
 */
require("dotenv").config();

const crypto = require("crypto");
const supabase = require("../src/config/supabase");

const API_URL = process.env.API_URL || `http://127.0.0.1:${process.env.PORT || 5000}/api`;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  "";

async function requestJson(url, options = {}) {
  const res = await fetch(url, options);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, ok: res.ok, json };
}

function logCase(name, passed, detail = "") {
  const badge = passed ? "PASS" : "FAIL";
  console.log(`[${badge}] ${name}${detail ? ` — ${detail}` : ""}`);
  return passed;
}

async function main() {
  const email = `test_progress_${Date.now()}@example.com`;
  const password = "TestPassword123!";
  let userId = null;
  let allPassed = true;

  try {
    // 1. Tạo tài khoản học sinh thử nghiệm và đăng nhập lấy JWT
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: "Hoc Sinh Test" },
    });
    if (createErr || !created?.user) {
      throw new Error(`Không tạo được user test: ${createErr?.message}`);
    }
    userId = created.user.id;

    const loginRes = await requestJson(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const token = loginRes.json?.data?.session?.access_token;
    if (!token) {
      throw new Error(`Đăng nhập user test thất bại: ${JSON.stringify(loginRes.json)}`);
    }

    // Lấy 3 bài học thật có questions
    const { data: lessons, error: lessonsErr } = await supabase
      .from("lessons")
      .select("id, title, reward_xp, content")
      .eq("grade", "Lớp 1")
      .eq("subject_id", "math")
      .limit(3);

    if (lessonsErr || !lessons || lessons.length < 3) {
      throw new Error("Không tìm thấy đủ 3 bài học Lớp 1 Toán để test");
    }

    const [l1, l2, l3] = lessons;
    const mkAnswers = (lesson) =>
      (lesson.content?.questions || []).map((q, idx) => ({
        questionId: q.id ?? idx + 1,
        type: q.type || "multiple_choice",
        selectedAnswer: q.answer,
        wrongSelections: [],
      }));

    const postProgress = (body) =>
      requestJson(`${API_URL}/progress`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

    // Ca a: Gửi trùng cùng clientAttemptId sau hơn 5 giây -> duplicate = true, XP không tăng
    const cidA = crypto.randomUUID();
    const resA1 = await postProgress({
      lessonId: l1.id,
      completed: true,
      clientAttemptId: cidA,
      answers: mkAnswers(l1),
    });
    await new Promise((r) => setTimeout(r, 5500));
    const resA2 = await postProgress({
      lessonId: l1.id,
      completed: true,
      clientAttemptId: cidA,
      answers: mkAnswers(l1),
    });
    const passA =
      resA1.ok &&
      resA2.ok &&
      resA2.json?.data?.duplicate === true &&
      resA2.json?.data?.xpEarned === resA1.json?.data?.xpEarned;
    allPassed = logCase(
      "Ca a: Gửi trùng cùng clientAttemptId sau >5s",
      passA,
      `xp1=${resA1.json?.data?.xpEarned}, xp2=${resA2.json?.data?.xpEarned}, dup=${resA2.json?.data?.duplicate}`,
    ) && allPassed;

    // Ca b: Hai request song song, cùng clientAttemptId, bài chưa hoàn thành -> 1 attempt, 1 duplicate, không lỗi 500
    const cidB = crypto.randomUUID();
    const [resB1, resB2] = await Promise.all([
      postProgress({ lessonId: l2.id, completed: true, clientAttemptId: cidB, answers: mkAnswers(l2) }),
      postProgress({ lessonId: l2.id, completed: true, clientAttemptId: cidB, answers: mkAnswers(l2) }),
    ]);
    const dupFlagsB = [resB1.json?.data?.duplicate, resB2.json?.data?.duplicate];
    const passB =
      resB1.status === 200 &&
      resB2.status === 200 &&
      dupFlagsB.filter((d) => d === false).length === 1 &&
      dupFlagsB.filter((d) => d === true).length === 1;
    allPassed = logCase(
      "Ca b: Hai request song song cùng clientAttemptId",
      passB,
      `statuses=[${resB1.status},${resB2.status}], duplicates=${JSON.stringify(dupFlagsB)}`,
    ) && allPassed;

    // Ca c: Hai request song song, khác clientAttemptId, bài chưa hoàn thành -> 1 lần đầu (100%), 1 lần sau (25%)
    const [resC1, resC2] = await Promise.all([
      postProgress({ lessonId: l3.id, completed: true, clientAttemptId: crypto.randomUUID(), answers: mkAnswers(l3) }),
      postProgress({ lessonId: l3.id, completed: true, clientAttemptId: crypto.randomUUID(), answers: mkAnswers(l3) }),
    ]);
    const firstFlagsC = [resC1.json?.data?.isFirstAttempt, resC2.json?.data?.isFirstAttempt];
    const xpGainsC = [resC1.json?.data?.xpGained, resC2.json?.data?.xpGained].sort((x, y) => y - x);
    const passC =
      resC1.status === 200 &&
      resC2.status === 200 &&
      firstFlagsC.filter((f) => f === true).length === 1 &&
      firstFlagsC.filter((f) => f === false).length === 1 &&
      xpGainsC[0] > xpGainsC[1];
    allPassed = logCase(
      "Ca c: Hai request song song khác clientAttemptId",
      passC,
      `isFirstAttempt=${JSON.stringify(firstFlagsC)}, xpGained=${JSON.stringify(xpGainsC)}`,
    ) && allPassed;

    // Ca d: wrongSelections không thuộc options hoặc trùng đáp án đúng -> 400
    const badWrong1 = mkAnswers(l1);
    badWrong1[0].wrongSelections = ["LuaChonKhongTonTai"];
    const resD1 = await postProgress({ lessonId: l1.id, completed: true, answers: badWrong1 });

    const badWrong2 = mkAnswers(l1);
    badWrong2[0].wrongSelections = [l1.content.questions[0].answer];
    const resD2 = await postProgress({ lessonId: l1.id, completed: true, answers: badWrong2 });

    const passD = resD1.status === 400 && resD2.status === 400;
    allPassed = logCase(
      "Ca d: wrongSelections không hợp lệ hoặc trùng đáp án đúng -> 400",
      passD,
      `statuses=[${resD1.status},${resD2.status}]`,
    ) && allPassed;

    // Ca e: Thiếu 1 questionId hoặc lặp questionId -> 400
    const missingQ = mkAnswers(l1).slice(0, -1);
    const resE1 = await postProgress({ lessonId: l1.id, completed: true, answers: missingQ });

    const dupQ = mkAnswers(l1);
    if (dupQ.length >= 2) dupQ[1].questionId = dupQ[0].questionId;
    const resE2 = await postProgress({ lessonId: l1.id, completed: true, answers: dupQ });

    const passE = resE1.status === 400 && resE2.status === 400;
    allPassed = logCase(
      "Ca e: Thiếu hoặc lặp questionId -> 400",
      passE,
      `statuses=[${resE1.status},${resE2.status}]`,
    ) && allPassed;

    // Ca f: clientAttemptId dài hơn 64 ký tự -> 400
    const resF = await postProgress({
      lessonId: l1.id,
      completed: true,
      clientAttemptId: "a".repeat(65),
      answers: mkAnswers(l1),
    });
    allPassed = logCase(
      "Ca f: clientAttemptId > 64 ký tự -> 400",
      resF.status === 400,
      `status=${resF.status}`,
    ) && allPassed;

    // Ca g: Gọi RPC save_lesson_progress_atomic trực tiếp qua PostgREST bằng JWT học sinh + anon key -> bị từ chối
    if (!SUPABASE_ANON_KEY) {
      allPassed = logCase(
        "Ca g: Chặn gọi RPC trực tiếp bằng JWT học sinh / anon key",
        false,
        "Thiếu SUPABASE_ANON_KEY trong env để test PostgREST",
      ) && allPassed;
    } else {
      const rpcRes = await requestJson(`${SUPABASE_URL}/rest/v1/rpc/save_lesson_progress_atomic`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          p_user_id: userId,
          p_lesson_id: l1.id,
          p_client_attempt_id: "direct-rpc-test",
          p_points_score: 10,
          p_total_questions: 10,
          p_correct_answers: 10,
          p_reward_xp: 100,
          p_completed: true,
          p_stars: 3,
          p_answers: [],
        }),
      });
      const passG = rpcRes.status === 401 || rpcRes.status === 403 || rpcRes.json?.code === "42501";
      allPassed = logCase(
        "Ca g: Gọi RPC trực tiếp qua PostgREST bằng JWT học sinh bị từ chối",
        passG,
        `status=${rpcRes.status}, msg=${rpcRes.json?.message || ""}`,
      ) && allPassed;
    }

    console.log(allPassed ? "\nTẤT CẢ TEST ĐỀU PASS!" : "\nCÓ TEST FAIL — KIỂM TRA LẠI!");
    process.exitCode = allPassed ? 0 : 1;
  } finally {
    if (userId) {
      await supabase.auth.admin.deleteUser(userId);
    }
  }
}

main().catch((err) => {
  console.error("Test runner error:", err);
  process.exit(1);
});
