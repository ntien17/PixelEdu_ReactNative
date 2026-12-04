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

export interface UserProgress {
  id: string;

  lessonId: string;

  score: number;

  totalQuestions: number;

  correctAnswers: number;

  xpEarned: number;

  completed: boolean;

  completedAt: string | null;

  createdAt: string;

  updatedAt: string;

  lesson: ProgressLesson | null;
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
  completed: boolean
): Promise<UserProgress> => {
  const headers = await getAuthHeaders();

  console.log('PROGRESS API URL:', `${API_URL}/progress`);
  console.log('PROGRESS HEADERS:', {
    ...headers,
    Authorization: 'Bearer ***',
  });

  const body = {
    lessonId,
    score,
    totalQuestions,
    correctAnswers,
    xpEarned,
    completed,
  };

  console.log(
    'PROGRESS BODY:',
    body
  );

  const response = await fetch(
    `${API_URL}/progress`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    }
  );

  console.log(
    'PROGRESS STATUS:',
    response.status
  );

  const result = await response.json();

  console.log(
    'PROGRESS RESPONSE:',
    result
  );

  if (!response.ok) {
    throw new Error(
      result.error ||
      result.message ||
      'Không thể lưu tiến độ'
    );
  }

  return result.data;
};

export const getMyProgress =
  async (): Promise<UserProgress[]> => {
    const headers =
      await getAuthHeaders();

    const response = await fetch(
      `${API_URL}/progress`,
      {
        method: 'GET',
        headers,
      }
    );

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

