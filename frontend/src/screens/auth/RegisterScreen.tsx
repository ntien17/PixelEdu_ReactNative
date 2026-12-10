import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { TextInput, View, StyleSheet } from 'react-native';
import AuthInput from '../../components/auth/AuthInput';
import AuthNotice from '../../components/auth/AuthNotice';
import AuthScaffold from '../../components/auth/AuthScaffold';
import { AppButton } from '../../components/ui';
import { SPACING } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useAuthSubmission } from '../../hooks/useAuthSubmission';
import { signUpWithEmail } from '../../services/authService';
import { normalizeAccount } from '../../utils/authForm';

export default function RegisterScreen() {
  const { refreshSession } = useAuth();
  const [fullName, setFullName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registered, setRegistered] = useState(false);
  const accountInput = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmationInput = useRef<ComponentRef<typeof TextInput>>(null);
  const { loading, error, setError, submit } = useAuthSubmission('register');

  const handleRegister = () => {
    if (loading || registered) return;
    if (!fullName.trim() || !emailOrPhone.trim() || !password || !confirmPassword) {
      setError('Bé và ba mẹ điền đủ các ô trước nhé!');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu cần ít nhất 6 ký tự. Ba mẹ giúp bé chọn nhé!');
      return;
    }
    if (password !== confirmPassword) {
      setError('Hai mật khẩu chưa giống nhau. Bé nhập lại nhé!');
      return;
    }
    return submit(async () => {
      const result = await signUpWithEmail(normalizeAccount(emailOrPhone), password, fullName.trim());
      setPassword('');
      setConfirmPassword('');
      const token = result.data?.session?.access_token;
      if (typeof token === 'string' && token.trim()) {
        // Only a real session from Backend can unlock the protected routes.
        const session = await refreshSession();
        if (!session) throw new Error('session unavailable');
      } else {
        // Successful registration does not imply email confirmation or a login session.
        setRegistered(true);
      }
    });
  };

  return (
    <AuthScaffold mode="register" title={registered ? 'Đã nhận đăng ký của bé!' : 'Tạo tài khoản cho bé'}
      description={registered ? 'Cảm ơn ba mẹ đã đồng hành cùng bé.' : 'Nhờ ba mẹ giúp bé điền thông tin nhé.'} loading={loading}>
      {registered ? (
        <View style={styles.form}>
          <AuthNotice variant="success" message="Yêu cầu đăng ký đã được tiếp nhận." />
          <AuthNotice variant="info" message="Nếu có email xác nhận, ba mẹ hãy làm theo hướng dẫn trong thư. Sau đó thử đăng nhập cùng bé nhé!" />
          <AppButton title="Đến trang đăng nhập" fullWidth onPress={() => router.replace('/(auth)/login')} />
        </View>
      ) : (
        <View style={styles.form}>
          <AuthInput label="Tên của bé" placeholder="Bé tên là gì?"
            value={fullName} onChangeText={setFullName} editable={!loading}
            autoCapitalize="words" autoComplete="name" returnKeyType="next"
            onSubmitEditing={() => accountInput.current?.focus()} />
          <AuthInput ref={accountInput} label="Email hoặc số điện thoại phụ huynh"
            placeholder="Ba mẹ nhập thông tin tại đây"
            value={emailOrPhone} onChangeText={setEmailOrPhone} editable={!loading}
            autoComplete="username-new" autoCorrect={false} returnKeyType="next"
            onSubmitEditing={() => passwordInput.current?.focus()} />
          <AuthInput ref={passwordInput} label="Tạo mật khẩu" placeholder="Ít nhất 6 ký tự"
            value={password} onChangeText={setPassword} editable={!loading}
            secureTextEntry autoComplete="new-password" autoCorrect={false} returnKeyType="next"
            onSubmitEditing={() => confirmationInput.current?.focus()} />
          <AuthInput ref={confirmationInput} label="Nhập lại mật khẩu" placeholder="Nhập lại một lần nữa nhé"
            value={confirmPassword} onChangeText={setConfirmPassword} editable={!loading}
            secureTextEntry autoComplete="new-password" autoCorrect={false} returnKeyType="go"
            onSubmitEditing={() => { void handleRegister(); }} />
          {!!error && <AuthNotice message={error} />}
          <AppButton title="Cùng bé bắt đầu!" onPress={() => { void handleRegister(); }}
            loading={loading} loadingLabel="Đang tạo tài khoản..." fullWidth testID="register-submit" />
        </View>
      )}
    </AuthScaffold>
  );
}
const styles = StyleSheet.create({ form: { gap: SPACING.lg } });

