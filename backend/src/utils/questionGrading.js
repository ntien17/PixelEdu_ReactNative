/**
 * Chấm điểm tập trung theo question.type (mặc định: "multiple_choice").
 * Dễ mở rộng thêm "fill_blank", "true_false", "multi_select", "order", "matching" ở Bước 6.
 */

function normalizeText(value) {
  return String(value ?? "").trim().toLowerCase();
}

function calcPenaltyPoints(wrongCount) {
  const count = Number(wrongCount) || 0;
  if (count <= 0) return 1;
  if (count === 1) return 0.75;
  if (count === 2) return 0.5;
  return 0.25;
}

function isAnswerMatch(question, selectedAnswer) {
  const type = question?.type || "multiple_choice";

  if (type === "fill_blank") {
    const userVal = normalizeText(selectedAnswer);
    if (!userVal) return false;
    const validSet = [question.answer, ...(question.acceptableAnswers || [])]
      .filter((v) => v !== undefined && v !== null)
      .map(normalizeText);
    return validSet.includes(userVal);
  }

  // multiple_choice, true_false và mặc định
  return normalizeText(selectedAnswer) === normalizeText(question?.answer);
}

/**
 * Chấm danh sách câu trả lời client gửi lên đối chiếu với content.questions của bài học.
 * - Yêu cầu mỗi questionId trong bài học xuất hiện ĐÚNG 1 lần trong submittedAnswers.
 * - Client gửi wrongSelections (danh sách lựa chọn sai đã bấm); server kiểm tra từng lựa chọn
 *   thuộc options và khác đáp án đúng rồi tự tính wrongCount.
 * - Lưu kèm question và options vào answers để lịch sử không lệch khi nội dung bài đổi.
 */
function gradeLessonAnswers(lessonQuestions, submittedAnswers) {
  const questions = Array.isArray(lessonQuestions) ? lessonQuestions : [];
  const questionById = new Map();

  questions.forEach((q, idx) => {
    const qId = q?.id !== undefined && q?.id !== null ? String(q.id) : String(idx + 1);
    questionById.set(qId, q);
  });

  if (questions.length > 0 && submittedAnswers.length !== questions.length) {
    return {
      error: `Số lượng câu trả lời (${submittedAnswers.length}) không khớp số câu hỏi của bài học (${questions.length})`,
    };
  }

  const seenQuestionIds = new Set();
  const gradedAnswers = [];
  let correctAnswers = 0;
  let pointsSum = 0;

  for (let i = 0; i < submittedAnswers.length; i++) {
    const sub = submittedAnswers[i] || {};
    if (sub.questionId === undefined || sub.questionId === null || String(sub.questionId).trim() === "") {
      return { error: `Thiếu questionId ở câu trả lời thứ ${i + 1}` };
    }

    const qId = String(sub.questionId);
    if (seenQuestionIds.has(qId)) {
      return { error: `questionId '${qId}' bị trùng lặp trong answers` };
    }

    const question = questionById.get(qId);
    if (!question) {
      return { error: `questionId '${qId}' không tồn tại trong bài học` };
    }

    seenQuestionIds.add(qId);

    const type = question.type || sub.type || "multiple_choice";
    const selectedAnswer = sub.selectedAnswer ?? null;
    const options = Array.isArray(question.options) ? question.options : [];

    // Kiểm tra wrongSelections từ client và tự tính wrongCount trên server
    const rawWrongSelections = Array.isArray(sub.wrongSelections) ? sub.wrongSelections : [];
    const uniqueWrong = [];
    const seenWrong = new Set();

    for (const choice of rawWrongSelections) {
      if (typeof choice !== "string") {
        return { error: `wrongSelections ở câu '${qId}' chứa giá trị không hợp lệ` };
      }
      if (options.length > 0 && !options.includes(choice)) {
        return { error: `Lựa chọn sai '${choice}' ở câu '${qId}' không thuộc danh sách options` };
      }
      if (isAnswerMatch(question, choice)) {
        return { error: `wrongSelections ở câu '${qId}' không được chứa đáp án đúng` };
      }
      if (!seenWrong.has(choice)) {
        seenWrong.add(choice);
        uniqueWrong.push(choice);
      }
    }

    const wrongCount = uniqueWrong.length;
    const isCorrect = isAnswerMatch(question, selectedAnswer);

    if (isCorrect) {
      correctAnswers += 1;
      pointsSum += calcPenaltyPoints(wrongCount);
    }

    gradedAnswers.push({
      questionId: question.id ?? qId,
      type,
      question: question.question || "",
      options,
      selectedAnswer,
      correctAnswer: question.answer ?? null,
      wrongSelections: uniqueWrong,
      wrongCount,
      isCorrect,
    });
  }

  if (questions.length > 0 && seenQuestionIds.size !== questions.length) {
    return { error: "Danh sách answers chưa đủ tất cả câu hỏi của bài học" };
  }

  const totalQuestions = questions.length > 0 ? questions.length : gradedAnswers.length;
  const pointsScore = Number(pointsSum.toFixed(2));

  return {
    gradedAnswers,
    totalQuestions,
    correctAnswers,
    pointsScore,
    score: pointsScore,
  };
}

module.exports = {
  gradeLessonAnswers,
  isAnswerMatch,
  calcPenaltyPoints,
};
