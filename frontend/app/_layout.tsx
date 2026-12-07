import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { COLORS } from '../src/constants/theme';
import LoadingState from '../src/components/ui/LoadingState';
import SupportChatBubble from '../src/components/support/SupportChatBubble';

function RootNavigator() {
  const { session, loading } = useAuth();
  if (loading) return <LoadingState title="Đang kiểm tra phiên đăng nhập..." style={{ flex: 1, backgroundColor: COLORS.background }} />;
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={!session}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="lesson" />
        </Stack.Protected>
      </Stack>
      {session ? <SupportChatBubble /> : null}
    </>
  );
}
export default function RootLayout() {
  return <AuthProvider><RootNavigator /></AuthProvider>;
}
