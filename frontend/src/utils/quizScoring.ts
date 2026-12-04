/**
 * Tính điểm đạt được cho một câu hỏi dựa trên số lần trả lời sai.
 * - 0 lần sai: 100% điểm
 * - 1 lần sai: 75% điểm
 * - 2 lần sai: 50% điểm
 * - > 2 lần sai (đã hiện gợi ý): 25% điểm
 */
export function calcQuestionPoints(wrongCount: number, maxPoints = 1): number {
  if (wrongCount <= 0) return maxPoints;
  if (wrongCount === 1) return maxPoints * 0.75;
  if (wrongCount === 2) return maxPoints * 0.5;
  return maxPoints * 0.25;
}
