import { getAccessToken } from "./authService";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000/api";

export type QuestionType =
  | "multiple_choice"
  | "true_false"
  | "fill_blank"
  | "multi_select"
  | "order"
  | "matching";

export interface LessonQuestion {
  id: number;
  type?: QuestionType;
  question: string;
  options: string[];
  answer: string;
  acceptableAnswers?: string[];
  explanation?: string;
}

export interface LessonContent {
  intro: string;
  section?: string;
  questions: LessonQuestion[];
}

export interface Lesson {
  id: string;
  title: string;
  subjectId: string;
  grade: string;
  section?: string;
  rewardXP: number;
  stars: number;
  unlocked: boolean;
  isUnlocked?: boolean;
  lockReason?: string | null;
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
    throw new Error("Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${accessToken}`,
  };
};

export interface LessonFilters {
  grade?: string;
  subjectId?: string;
  section?: string;
}

/**
 * GET tất cả bài học (có thể lọc theo grade / subjectId / section)
 */
export const getLessons = async (filters?: LessonFilters): Promise<Lesson[]> => {
  try {
    const headers = await getAuthHeaders();
    const params = new URLSearchParams();
    if (filters?.grade) params.set("grade", filters.grade);
    if (filters?.subjectId) params.set("subjectId", filters.subjectId);
    if (filters?.section) params.set("section", filters.section);
    const queryString = params.toString();
    const url = queryString ? `${API_URL}/lessons?${queryString}` : `${API_URL}/lessons`;

    const response = await fetch(url, {
      method: "GET",
      headers,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || result.message || "Không thể tải bài học",
      );
    }

    return result.data || [];
  } catch (error) {
    console.error("getLessons error:", error);

    throw error;
  }
};

/**
 * GET bài học theo ID
 */
export const getLessonById = async (id: string): Promise<Lesson> => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/lessons/${id}`, {
      method: "GET",
      headers,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || result.message || "Không thể tải bài học",
      );
    }

    return result.data;
  } catch (error) {
    console.error("getLessonById error:", error);

    throw error;
  }
};

/**
 * POST tạo bài học
 */
export const createLesson = async (
  newLesson: Omit<Lesson, "id" | "createdAt">,
): Promise<Lesson> => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/lessons`, {
      method: "POST",
      headers,
      body: JSON.stringify(newLesson),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || result.message || "Không thể tạo bài học",
      );
    }

    return result.data;
  } catch (error) {
    console.error("createLesson error:", error);

    throw error;
  }
};

/**
 * PATCH cập nhật bài học
 */
export const updateLesson = async (
  id: string,
  updatedData: Partial<Lesson>,
): Promise<Lesson> => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/lessons/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(updatedData),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || result.message || "Không thể cập nhật bài học",
      );
    }

    return result.data;
  } catch (error) {
    console.error("updateLesson error:", error);

    throw error;
  }
};

/**
 * DELETE bài học
 */
export const deleteLesson = async (id: string): Promise<boolean> => {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_URL}/lessons/${id}`, {
      method: "DELETE",
      headers,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || result.message || "Không thể xóa bài học",
      );
    }

    return result.success === true;
  } catch (error) {
    console.error("deleteLesson error:", error);

    throw error;
  }
};
