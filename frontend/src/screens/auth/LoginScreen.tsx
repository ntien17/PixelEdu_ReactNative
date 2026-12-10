import { useRef, useState, type ComponentRef } from 'react';
import { TextInput, View, StyleSheet } from 'react-native';
import AuthInput from '../../components/auth/AuthInput';
import AuthNotice from '../../components/auth/AuthNotice';
import AuthScaffold from '../../components/auth/AuthScaffold';
import { AppButton } from '../../components/ui';
import { SPACING } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useAuthSubmission } from '../../hooks/useAuthSubmission';
import { signInWithEmail } from '../../services/authService';
import { normalizeAccount } from '../../utils/authForm';

export default function LoginScreen() {
  const { refreshSession, sessionExpiredMessage, clearSessionExpiredMessage } = useAuth();
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [help, setHelp] = useState(false);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const { loading, error, setError, submit } = useAuthSubmission('login');

  const handleLogin = () => {
    if (loading) return;
    setHelp(false);
    clearSessionExpiredMessage();
    if (!account.trim() || !password) {
      setError('Bé điền tên đăng nhập và mật khẩu trước nhé!');
      return;
    }
    return submit(async () => {
      const result = await signInWithEmail(normalizeAccount(account), password);
      const token = result.data?.session?.access_token;
      if (typeof token !== 'string' || !token.trim()) throw new Error('session unavailable');
      // authService persists the session; the root guard owns navigation.
      const session = await refreshSession();
      if (!session) throw new Error('session unavailable');
    });
  };

  return (
    <AuthScaffold mode="login" title="Chào bé trở lại!" description="Đăng nhập để tiếp tục khám phá cùng PixelEdu." loading={loading}>
      <View style={styles.form}>
        {!!sessionExpiredMessage && !error && (
          <AuthNotice message={sessionExpiredMessage} />
        )}
        <AuthInput label="Tên đăng nhập, email hoặc số điện thoại"
          placeholder="Ba mẹ giúp bé nhập tại đây"
          value={account} onChangeText={setAccount} editable={!loading}
          autoComplete="username" autoCorrect={false} returnKeyType="next"
          onSubmitEditing={() => passwordInput.current?.focus()} />
        <AuthInput ref={passwordInput} label="Mật khẩu" placeholder="Nhập mật khẩu của bé"
          value={password} onChangeText={setPassword} editable={!loading}
          secureTextEntry autoComplete="current-password" autoCorrect={false}
          returnKeyType="go" onSubmitEditing={() => { void handleLogin(); }} />
        {!!error && <AuthNotice message={error} />}
        {help && <AuthNotice variant="info" message="Ba mẹ giúp bé kiểm tra lại thông tin tài khoản nhé. Nếu vẫn chưa đăng nhập được, hãy nhờ người đã tạo tài khoản hỗ trợ." />}
        <AppButton title="Vào học thôi!" onPress={() => { void handleLogin(); }}
          loading={loading} loadingLabel="Đang đăng nhập..." fullWidth testID="login-submit" />
        <AppButton title="Quên mật khẩu?" variant="outline"
          disabled={loading} onPress={() => setHelp(value => !value)} fullWidth />
      </View>
    </AuthScaffold>
  );
}
const styles = StyleSheet.create({ form: { gap: SPACING.lg } });

