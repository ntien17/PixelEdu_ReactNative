import type { PropsWithChildren } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { BORDER_RADIUS, COLORS, CONTROL_STYLES, SPACING, TYPOGRAPHY } from '../constants/theme';
type Props = PropsWithChildren<{ title: string; loading?: boolean; actionLabel?: string; onAction?: () => void }>;
export default function ScreenState({ title, loading, actionLabel, onAction, children }: Props) {
  return <View style={styles.container}>
    {loading && <ActivityIndicator size="large" color={COLORS.primary} />}
    <Text style={styles.title}>{title}</Text>
    {children}
    {onAction && <Pressable accessibilityRole="button" onPress={onAction} style={styles.button}><Text style={styles.label}>{actionLabel || 'Thử lại'}</Text></Pressable>}
  </View>;
}
const styles = StyleSheet.create({
  container: { flex: 1, padding: SPACING.xxl, alignItems: 'center', justifyContent: 'center', gap: SPACING.lg, backgroundColor: COLORS.background },
  title: { ...TYPOGRAPHY.title, color: COLORS.text, textAlign: 'center' },
  button: { ...CONTROL_STYLES.button, padding: SPACING.md, borderRadius: BORDER_RADIUS.md, backgroundColor: COLORS.primary },
  label: { ...TYPOGRAPHY.button, color: COLORS.onPrimary },
});
