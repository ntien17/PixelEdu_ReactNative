/** Preserve the existing username/phone-to-email convention used by Backend Auth. */
export function normalizeAccount(account: string): string {
  return account.includes('@') ? account.trim() : `${account.trim().replace(/\s+/g, '')}@pixeledu.vn`;
}

/** Never display raw backend payloads or log credential-related errors. */
export function authErrorMessage(error: unknown, mode: 'login' | 'register'): string {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  if (message === 'session unavailable') {
    return 'Chưa mở được phiên đăng nhập. Ba mẹ thử đăng nhập lại nhé!';
  }
  if (/bị khóa|banned|account_locked|locked/.test(message)) {
    return 'Tài khoản đã bị khóa, vui lòng liên hệ admin để mở khóa.';
  }
  if (/network|failed to fetch|fetch failed|load failed|timeout|timed out|mạng|kết nối/.test(message)) {
    return 'Chưa kết nối được. Ba mẹ kiểm tra mạng rồi thử lại nhé!';
  }
  // Backend intentionally combines bad credentials and unverified accounts in one error.
  if (mode === 'login' && /mật khẩu/.test(message) && /hoặc.*chưa.*xác/.test(message)) {
    return 'Thông tin đăng nhập chưa đúng hoặc tài khoản cần xác nhận email. Ba mẹ kiểm tra lại nhé!';
  }
  if (/email.*(not confirmed|not verified)|chưa.*(xác nhận|xác thực)/.test(message)) {
    return 'Email chưa được xác nhận. Ba mẹ hãy kiểm tra hộp thư và làm theo hướng dẫn nhé.';
  }
  if (/too many|rate limit|quá nhiều/.test(message)) {
    return 'Mình thử hơi nhiều lần rồi. Bé chờ một chút rồi thử lại nhé!';
  }
  if (mode === 'register' && /already|exists|đã.*(dùng|tồn tại|đăng ký)/.test(message)) {
    return 'Thông tin này đã được dùng. Ba mẹ thử đăng nhập hoặc chọn tài khoản khác nhé.';
  }
  if (mode === 'login' && /invalid.*credentials|invalid.*login|password|mật khẩu|sai tài khoản|đăng nhập thất bại/.test(message)) {
    return 'Tên đăng nhập hoặc mật khẩu chưa đúng. Bé nhờ ba mẹ kiểm tra lại nhé!';
  }
  return mode === 'login'
    ? 'Chưa đăng nhập được. Bé và ba mẹ thử lại sau một chút nhé!'
    : 'Chưa tạo được tài khoản. Bé và ba mẹ thử lại sau một chút nhé!';
}
