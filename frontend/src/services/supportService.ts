import { getAccessToken } from './authService';
import { throwIfApiError } from '../utils/sessionEvents';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface SupportMessage {
  id: string;
  userId: string;
  senderRole: 'student' | 'admin';
  message: string;
  imageUrl: string | null;
  isReadByAdmin: boolean;
  isReadByStudent: boolean;
  createdAt: string;
}

export interface SupportMessagesResponse {
  messages: SupportMessage[];
  unreadCount: number;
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

export const getSupportMessages = async (
  markRead = true,
): Promise<SupportMessagesResponse> => {
  const headers = await getAuthHeaders();
  const response = await fetch(
    `${API_URL}/support/messages?markRead=${markRead ? '1' : '0'}`,
    {
      method: 'GET',
      headers,
    },
  );
  const result = await response.json();
  if (!response.ok) {
    throwIfApiError(response, result, 'Không thể tải tin nhắn hỗ trợ');
  }
  return result.data || { messages: [], unreadCount: 0 };
};

export const sendSupportMessage = async (payload: {
  message: string;
  imageData?: string | null;
}): Promise<SupportMessage> => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_URL}/support/messages`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok) {
    throwIfApiError(response, result, 'Không thể gửi tin nhắn');
  }
  return result.data;
};
