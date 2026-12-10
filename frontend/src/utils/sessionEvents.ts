type SessionExpiredListener = (message: string) => void;

const listeners = new Set<SessionExpiredListener>();
let lastNotifiedAt = 0;

export const DEFAULT_SESSION_EXPIRED_MESSAGE =
  'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.';

export function subscribeSessionExpired(listener: SessionExpiredListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifySessionExpired(message = DEFAULT_SESSION_EXPIRED_MESSAGE) {
  const now = Date.now();
  // Tránh bắn trùng liên tiếp khi nhiều API chạy song song cùng trả 401
  if (now - lastNotifiedAt < 1500) return;
  lastNotifiedAt = now;
  for (const listener of listeners) {
    listener(message);
  }
}

export function throwIfApiError(
  response: Response,
  result: any,
  fallbackMessage: string,
): never {
  if (response.status === 401) {
    notifySessionExpired(DEFAULT_SESSION_EXPIRED_MESSAGE);
    throw new Error(DEFAULT_SESSION_EXPIRED_MESSAGE);
  }
  if (response.status === 403 && result?.code === 'ACCOUNT_LOCKED') {
    const lockMessage =
      result?.message ||
      'Tài khoản đã bị khóa, vui lòng liên hệ admin để mở khóa.';
    notifySessionExpired(lockMessage);
    throw new Error(lockMessage);
  }
  throw new Error(result?.error || result?.message || fallbackMessage);
}
