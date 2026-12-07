import { getAccessToken } from './authService';
import { throwIfApiError } from '../utils/sessionEvents';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  avatar: string;
  grade: string;
  score: number;
  secondaryCount: number;
  isMe: boolean;
}

export interface LeaderboardData {
  top: LeaderboardEntry[];
  myRank: LeaderboardEntry | null;
  totalUsers: number;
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

export const getLessonsLeaderboard = async (): Promise<LeaderboardData> => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_URL}/leaderboard/lessons`, {
    method: 'GET',
    headers,
  });
  const result = await response.json();
  if (!response.ok) {
    throwIfApiError(response, result, 'Không thể tải bảng xếp hạng bài học');
  }
  return result.data || { top: [], myRank: null, totalUsers: 0 };
};

export const getGamesLeaderboard = async (gameId?: string): Promise<LeaderboardData> => {
  const headers = await getAuthHeaders();
  const query =
    gameId && gameId !== 'all' ? `?gameId=${encodeURIComponent(gameId)}` : '';
  const response = await fetch(`${API_URL}/leaderboard/games${query}`, {
    method: 'GET',
    headers,
  });
  const result = await response.json();
  if (!response.ok) {
    throwIfApiError(response, result, 'Không thể tải bảng xếp hạng trò chơi');
  }
  return result.data || { top: [], myRank: null, totalUsers: 0 };
};
