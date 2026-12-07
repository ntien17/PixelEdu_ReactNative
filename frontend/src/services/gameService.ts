import { getAccessToken } from './authService';
import { throwIfApiError } from '../utils/sessionEvents';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface GameScoreRecord {
  id: string;
  grade: string;
  subjectId: string;
  gameId: string;
  bestScore: number;
  playsCount: number;
  updatedAt: string;
}

export interface MyGameScoresResponse {
  scores: GameScoreRecord[];
  totalBestScore: number;
}

const getAuthHeaders = async () => {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error('Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn.');
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken}`,
  };
};

export const getMyGameScores = async (): Promise<MyGameScoresResponse> => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_URL}/games/my-scores`, {
    method: 'GET',
    headers,
  });
  const result = await response.json();
  if (!response.ok) {
    throwIfApiError(response, result, 'Không thể tải điểm trò chơi');
  }
  return result.data || { scores: [], totalBestScore: 0 };
};

export interface GameQuestionItem {
  id: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  subjectId?: string;
  grade?: string;
}

export interface GameQuestionsResponse {
  totalAvailable: number;
  questions: GameQuestionItem[];
}

export const getGameQuestions = async (
  grade: string,
  subjectId: string,
  limit = 50,
): Promise<GameQuestionsResponse> => {
  const headers = await getAuthHeaders();
  const params = new URLSearchParams({
    grade,
    subjectId,
    limit: String(limit),
  });
  const response = await fetch(`${API_URL}/games/questions?${params.toString()}`, {
    method: 'GET',
    headers,
  });
  const result = await response.json();
  if (!response.ok) {
    throwIfApiError(response, result, 'Không thể tải ngân hàng câu hỏi trò chơi');
  }
  return result.data || { totalAvailable: 0, questions: [] };
};

export const saveGameScore = async (payload: {
  grade: string;
  subjectId: string;
  gameId: string;
  score: number;
}): Promise<GameScoreRecord> => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_URL}/games/scores`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok) {
    throwIfApiError(response, result, 'Không thể lưu điểm trò chơi');
  }
  return result.data;
};
