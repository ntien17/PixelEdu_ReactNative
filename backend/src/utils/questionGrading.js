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
 * Mỗi phần tử answer lưu questionId, type, selectedAnswer, correctAnswer, isCorrect, wrongCount.
 */
function gradeLessonAnswers(lessonQuestions, submittedAnswers) {
  const questions = Array.isArray(lessonQuestions) ? lessonQuestions : [];
  const questionById = new Map();
  questions.forEach((q, idx) => {
    const qId = q?.id !== undefined && q?.id !== null ? String(q.id) : String(idx + 1);
    questionById.set(qId, q);
  });

  const gradedAnswers = [];
  let correctAnswers = 0;
  let pointsSum = 0;

  for (let i = 0; i < submittedAnswers.length; i++) {
    const sub = submittedAnswers[i] || {};
    const qId = sub.questionId !== undefined && sub.questionId !== null
      ? String(sub.questionId)
      : String(i + 1);
    const question = questionById.get(qId) || questions[i] || null;
    const type = question?.type || sub.type || "multiple_choice";
    const selectedAnswer = sub.selectedAnswer ?? null;
    const wrongCount = Math.max(0, Number(sub.wrongCount) || 0);

    const isCorrect = question
      ? isAnswerMatch(question, selectedAnswer)
      : Boolean(sub.isCorrect);

    if (isCorrect) {
      correctAnswers += 1;
      pointsSum += calcPenaltyPoints(wrongCount);
    }

    gradedAnswers.push({
      questionId: question?.id ?? sub.questionId ?? i + 1,
      type,
      selectedAnswer,
      correctAnswer: question?.answer ?? null,
      isCorrect,
      wrongCount,
    });
  }

  const totalQuestions = questions.length > 0 ? questions.length : gradedAnswers.length;
  const score = Math.round(pointsSum);

  return {
    gradedAnswers,
    totalQuestions,
    correctAnswers,
    pointsScore: pointsSum,
    score,
  };
}

module.exports = {
  gradeLessonAnswers,
  isAnswerMatch,
  calcPenaltyPoints,
};
