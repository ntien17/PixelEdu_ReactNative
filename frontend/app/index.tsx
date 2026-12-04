import { Redirect } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';
export default function Index() {
  const { session } = useAuth();
  return <Redirect href={session ? '/(tabs)/home' : '/(auth)/login'} />;
}
