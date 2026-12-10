import AsyncStorage from "@react-native-async-storage/async-storage";
import { throwIfApiError } from "../utils/sessionEvents";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000/api";

const SESSION_KEY = "pixeledu_session";

/**
 * Lưu session Supabase trả về từ Backend
 */
const saveSession = async (session: any) => {
  if (!session) {
    return;
  }

  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

/**
 * Lấy session hiện tại
 */
export const getStoredSession = async () => {
  try {
    const session = await AsyncStorage.getItem(SESSION_KEY);

    if (!session) {
      return null;
    }

    return JSON.parse(session);
  } catch (error) {
    console.error("getStoredSession error:", error);

    return null;
  }
};

const TOKEN_REFRESH_BUFFER_MS = 60 * 1000;
let refreshPromise: Promise<any> | null = null;

/**
 * Làm mới access_token bằng refresh_token (chống gọi trùng khi nhiều request chạy song song)
 */
export const refreshAuthSession = async () => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const current = await getStoredSession();
      const refreshToken = current?.refresh_token;
      if (typeof refreshToken !== "string" || !refreshToken.trim()) {
        return null;
      }

      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      const result = await response.json();
      if (!response.ok || !result?.data?.session?.access_token) {
        await clearSession();
        return null;
      }

      await saveSession(result.data.session);
      return result.data.session;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

/**
 * Lấy access token hiện tại (tự động làm mới nếu sắp hết hạn)
 */
export const getAccessToken = async () => {
  const session = await getStoredSession();
  if (!session?.access_token) {
    return null;
  }

  const expiresAtMs =
    typeof session.expires_at === "number" ? session.expires_at * 1000 : null;
  if (
    expiresAtMs !== null &&
    expiresAtMs - TOKEN_REFRESH_BUFFER_MS <= Date.now() &&
    session.refresh_token
  ) {
    const refreshed = await refreshAuthSession();
    return refreshed?.access_token || null;
  }

  return session.access_token;
};

/**
 * Xóa session khi đăng xuất
 */
export const clearSession = async () => {
  await AsyncStorage.removeItem(SESSION_KEY);
};

/**
 * ĐĂNG KÝ
 *
 * Frontend
 *    ↓
 * POST /api/auth/register
 *    ↓
 * Backend
 *    ↓
 * Supabase Auth
 */
export const signUpWithEmail = async (
  email: string,
  password: string,
  fullName: string,
) => {
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        fullName,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || result.message || "Đăng ký thất bại");
    }

    /**
     * Supabase có thể trả session = null
     * nếu đang bật Email Confirmation.
     */
    if (result.data?.session) {
      await saveSession(result.data.session);
    }

    return result;
  } catch (error) {
    console.error("signUpWithEmail error:", error);

    throw error;
  }
};

/**
 * ĐĂNG NHẬP
 *
 * Frontend
 *    ↓
 * POST /api/auth/login
 *    ↓
 * Backend
 *    ↓
 * Supabase Auth
 */
export const signInWithEmail = async (email: string, password: string) => {
  try {
    /**
     * Gọi Backend
     */
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        email,
        password,
      }),
    });

    /**
     * Đọc JSON từ Backend
     */
    const result = await response.json();

    /**
     * Backend trả lỗi
     */
    if (!response.ok) {
      throw new Error(result.error || result.message || "Đăng nhập thất bại");
    }

    /**
     * Kiểm tra Backend có trả data không
     */
    if (!result.data) {
      throw new Error("Backend không trả về dữ liệu đăng nhập");
    }

    /**
     * Kiểm tra session
     */
    if (!result.data.session) {
      throw new Error("Đăng nhập thành công nhưng không nhận được session");
    }

    /**
     * Kiểm tra access token
     */
    if (!result.data.session.access_token) {
      throw new Error(
        "Đăng nhập thành công nhưng không nhận được access token",
      );
    }

    /**
     * Lưu session vào AsyncStorage
     */
    await saveSession(result.data.session);

    /**
     * Trả kết quả về LoginScreen
     */
    return result;
  } catch (error) {
    console.error("AUTH ERROR: signInWithEmail:", error);

    throw error;
  }
};

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  nickname: string;
  grade: string;
  avatar: string;
  createdAt: string | null;
}

export interface UpdateProfilePayload {
  fullName?: string;
  nickname?: string;
  grade?: string;
  avatar?: string;
}

/**
 * LẤY HỒ SƠ HỌC SINH
 */
export const getProfile = async (): Promise<UserProfile> => {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error("Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn.");
  }

  const response = await fetch(`${API_URL}/auth/profile`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const result = await response.json();
  if (!response.ok || !result.data) {
    throwIfApiError(response, result, "Không thể tải hồ sơ");
  }

  return result.data;
};

/**
 * CẬP NHẬT HỒ SƠ HỌC SINH
 */
export const updateProfile = async (
  payload: UpdateProfilePayload,
): Promise<UserProfile> => {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error("Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn.");
  }

  const response = await fetch(`${API_URL}/auth/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json();
  if (!response.ok || !result.data) {
    throwIfApiError(response, result, "Không thể cập nhật hồ sơ");
  }

  // Đồng bộ user_metadata trong session đã lưu
  const storedSession = await getStoredSession();
  if (storedSession) {
    const nextSession = {
      ...storedSession,
      user: {
        ...(storedSession.user || {}),
        user_metadata: {
          ...(storedSession.user?.user_metadata || {}),
          full_name: result.data.fullName,
          nickname: result.data.nickname,
          grade: result.data.grade,
          avatar: result.data.avatar,
        },
      },
    };
    await saveSession(nextSession);
  }

  return result.data;
};

/**
 * ĐĂNG XUẤT
 */
export const signOut = async () => {
  await clearSession();
};
