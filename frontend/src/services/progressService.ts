import { getAccessToken } from './authService';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  'http://localhost:5000/api';

export interface ProgressLesson {
  id: string;
  title: string;
  subjectId: string;
  grade: string;
  rewardXP: number;
  badge: string | null;
  description: string | null;
}

export interface AnswerSubmission {
  questionId: number | string;
  type?: string;
  selectedAnswer: string | null;
  wrongSelections?: string[];
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  conditionType?: string;
  conditionValue?: number;
  unlocked?: boolean;
  unlockedAt: string | null;
}

export interface UserProgress {
  id: string;
  lessonId: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  xpEarned: number;
  stars?: number;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  lesson: ProgressLesson | null;
  attemptId?: string | null;
  attemptStars?: number;
  attemptXpEarned?: number;
  isFirstCompletion?: boolean;
  newAchievements?: Achievement[];
}

export interface LessonAttempt {
  id: string;
  lessonId: string;
  score: number;
  total: number;
  xpEarned: number;
  stars: number;
  answers: Array<{
    questionId: number | string;
    type?: string;
    selectedAnswer: string | null;
    correctAnswer?: string | null;
    isCorrect: boolean;
    wrongCount?: number;
  }>;
  createdAt: string;
  lesson: Omit<ProgressLesson, 'description'> | null;
}

export interface ProgressSummary {
  totalXP: number;
  completedLessons: number;
  totalCorrect: number;
  streakDays: number;
  studiedToday: boolean;
  todayDateVN: string;
  dailyGoal: {
    target: number;
    completed: number;
    percent: number;
    reached: boolean;
  };
  level: {
    level: number;
    levelTitle: string;
    levelIcon: string;
    totalXP: number;
    currentLevelXP: number;
    nextLevelXP: number;
    xpToNext: number;
    levelProgressPercent: number;
  };
}

const getAuthHeaders = async () => {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error(
      'Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn.'
    );
  }

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken}`,
  };
};

export const saveProgress = async (
  lessonId: string,
  score: number,
  totalQuestions: number,
  correctAnswers: number,
  xpEarned: number,
  completed: boolean,
  answers?: AnswerSubmission[],
  clientAttemptId?: string
): Promise<UserProgress> => {
  const headers = await getAuthHeaders();

  const body: Record<string, unknown> = {
    lessonId,
    score,
    totalQuestions,
    correctAnswers,
    xpEarned,
    completed,
  };

  if (Array.isArray(answers) && answers.length > 0) {
    body.answers = answers;
  }

  if (clientAttemptId) {
    body.clientAttemptId = clientAttemptId;
  }

  const response = await fetch(`${API_URL}/progress`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error ||
        result.message ||
        'Không thể lưu tiến độ'
    );
  }

  return result.data;
};

export const getMyProgress = async (): Promise<UserProgress[]> => {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/progress`, {
    method: 'GET',
    headers,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error ||
        result.message ||
        'Không thể tải tiến độ'
    );
  }

  return result.data || [];
};

export const getMyAttempts = async (lessonId?: string): Promise<LessonAttempt[]> => {
  const headers = await getAuthHeaders();
  const url = lessonId
    ? `${API_URL}/progress/attempts?lessonId=${encodeURIComponent(lessonId)}`
    : `${API_URL}/progress/attempts`;

  const response = await fetch(url, {
    method: 'GET',
    headers,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error ||
        result.message ||
        'Không thể tải lịch sử làm bài'
    );
  }

  return result.data || [];
};

export const getProgressSummary = async (): Promise<ProgressSummary> => {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/progress/summary`, {
    method: 'GET',
    headers,
  });

  const result = await response.json();

  if (!response.ok || !result.data) {
    throw new Error(
      result.error ||
        result.message ||
        'Không thể tải tóm tắt học tập'
    );
  }

  return result.data;
};

export const getMyAchievements = async (): Promise<Achievement[]> => {
  const headers = await getAuthHeaders();

  const response = await fetch(`${API_URL}/progress/achievements`, {
    method: 'GET',
    headers,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error ||
        result.message ||
        'Không thể tải danh sách huy hiệu'
    );
  }

  return result.data || [];
};
