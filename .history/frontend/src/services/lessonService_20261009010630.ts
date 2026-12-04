
import { getAccessToken } from './authService';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  'http://localhost:5000/api';

export interface Lesson {
  id: string;
  title: string;
  subjectId: string;
  grade: string;
  rewardXP: number;
  stars: number;
  unlocked: boolean;
  badge: string | null;
  description: string | null;
  content: LessonContent | null;
  createdAt?: string;
}

/**
 * Tạo headers có Authorization
 */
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

/**
 * GET tất cả bài học
 */
export const getLessons = async (): Promise<Lesson[]> => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(
      `${API_URL}/lessons`,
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
          'Không thể tải bài học'
      );
    }

    return result.data || [];
  } catch (error) {
    console.error(
      'getLessons error:',
      error
    );

    throw error;
  }
};

/**
 * GET bài học theo ID
 */
export const getLessonById = async (
  id: string
): Promise<Lesson> => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(
      `${API_URL}/lessons/${id}`,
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
          'Không thể tải bài học'
      );
    }

    return result.data;
  } catch (error) {
    console.error(
      'getLessonById error:',
      error
    );

    throw error;
  }
};

/**
 * POST tạo bài học
 */
export const createLesson = async (
  newLesson: Omit<Lesson, 'id' | 'createdAt'>
): Promise<Lesson> => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(
      `${API_URL}/lessons`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify(newLesson),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error ||
          result.message ||
          'Không thể tạo bài học'
      );
    }

    return result.data;
  } catch (error) {
    console.error(
      'createLesson error:',
      error
    );

    throw error;
  }
};

/**
 * PATCH cập nhật bài học
 */
export const updateLesson = async (
  id: string,
  updatedData: Partial<Lesson>
): Promise<Lesson> => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(
      `${API_URL}/lessons/${id}`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify(updatedData),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error ||
          result.message ||
          'Không thể cập nhật bài học'
      );
    }

    return result.data;
  } catch (error) {
    console.error(
      'updateLesson error:',
      error
    );

    throw error;
  }
};

/**
 * DELETE bài học
 */
export const deleteLesson = async (
  id: string
): Promise<boolean> => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(
      `${API_URL}/lessons/${id}`,
      {
        method: 'DELETE',
        headers,
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error ||
          result.message ||
          'Không thể xóa bài học'
      );
    }

    return result.success === true;
  } catch (error) {
    console.error(
      'deleteLesson error:',
      error
    );

    throw error;
  }
};

/**
 * Interface cho câu hỏi trong bài học
 */
export interface LessonQuestion {
  id: number;
  question: string;
  options: string[];
  answer: string;
}

/**
 * Interface cho nội dung bài học
 */
export interface LessonContent {
  intro: string;
  questions: LessonQuestion[];
}

