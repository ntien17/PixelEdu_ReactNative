import { useState } from 'react';
import { Text } from 'react-native';
import ScreenState from '../../components/ScreenState';
import { useAuth } from '../../contexts/AuthContext';
export default function ProfileScreen() {
  const { session, logout } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const handleLogout = async () => {
    if (busy) return;
    setBusy(true); setError('');
    try { await logout(); }
    catch { setError('Chưa thể đăng xuất. Vui lòng thử lại.'); }
    finally { setBusy(false); }
  };
  return <ScreenState title="Cá nhân" loading={busy} actionLabel="Đăng xuất" onAction={busy ? undefined : () => void handleLogout()}>
    <Text>{session?.user?.user_metadata?.full_name || session?.user?.email || 'Tài khoản đang đăng nhập'}</Text>
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
  </ScreenState>;
}
