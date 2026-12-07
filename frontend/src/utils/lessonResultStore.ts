import type { Achievement } from '../services/progressService';

export interface StoredReviewItem {
  id: number;
  index: number;
  question: string;
  selectedAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface StoredLessonResult {
  lessonId: string;
  progressId?: string;
  lessonTitle: string;
  subjectId: string;
  grade: string;
  correctAnswers: number;
  totalQuestions: number;
  xpEarned: number;
  stars: number;
  percentage: number;
  isFirstCompletion: boolean;
  newAchievements: Achievement[];
  reviewItems: StoredReviewItem[];
}

const store = new Map<string, StoredLessonResult>();

export function setLastLessonResult(result: StoredLessonResult) {
  store.set(result.lessonId, result);
}

export function getLastLessonResult(lessonId: string): StoredLessonResult | null {
  return store.get(lessonId) || null;
}
