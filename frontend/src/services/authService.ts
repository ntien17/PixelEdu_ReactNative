import AsyncStorage from "@react-native-async-storage/async-storage";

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

/**
 * Lấy access token hiện tại
 */
export const getAccessToken = async () => {
  const session = await getStoredSession();

  return session?.access_token || null;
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
    console.log("AUTH 1: Bắt đầu đăng nhập");

    console.log("AUTH 2: Email:", email);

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
     * DEBUG RESPONSE
     */
    console.log("HTTP status:", response.status);

    console.log("Response OK:", response.ok);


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

    console.log("AUTH 6: Session nhận được");

    /**
     * Lưu session vào AsyncStorage
     */
    await saveSession(result.data.session);

    console.log("AUTH 7: Session đã được lưu");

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
    throw new Error(result.message || result.error || "Không thể tải hồ sơ");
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
    throw new Error(result.message || result.error || "Không thể cập nhật hồ sơ");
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
