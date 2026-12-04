import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';

export interface AuthNoticeProps {
  message: string;
  variant?: 'error' | 'info' | 'success';
}
export default function AuthNotice({ message, variant = 'error' }: AuthNoticeProps) {
  const color = variant === 'error' ? COLORS.dangerText : variant === 'success' ? COLORS.successText : COLORS.infoText;
  return (
    <View style={[styles.container, backgrounds[variant]]}>
      <View accessible={false} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Feather name={variant === 'error' ? 'alert-circle' : variant === 'success' ? 'check-circle' : 'info'} size={20} color={color} />
      </View>
      <Text accessibilityRole={variant === 'error' ? 'alert' : 'text'} accessibilityLiveRegion="polite" style={[styles.message, { color }]}>{message}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'flex-start', padding: SPACING.md, gap: SPACING.sm, borderRadius: BORDER_RADIUS.md },
  message: { ...TYPOGRAPHY.label, flex: 1 },
});
const backgrounds = StyleSheet.create({
  error: { backgroundColor: COLORS.dangerLight },
  info: { backgroundColor: COLORS.infoLight },
  success: { backgroundColor: COLORS.successLight },
});
