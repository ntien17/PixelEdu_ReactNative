import type { ReactNode } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native';
import { COLORS, SPACING, TOUCH_TARGETS, TYPOGRAPHY } from '../../constants/theme';
import AppButton from './AppButton';

export interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backAccessibilityLabel?: string;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function AppHeader({ title, subtitle, onBack, backAccessibilityLabel = 'Quay lại', accessibilityLabel, accessibilityRole = 'header', right, style }: AppHeaderProps) {
  return (
    <View style={[styles.container, style]}>
      {onBack && <AppButton title="" variant="outline" onPress={onBack}
        accessibilityLabel={backAccessibilityLabel} style={styles.back}
        icon={<Ionicons name="chevron-back" size={24} color={COLORS.textBrand} />} />}
      <View style={styles.textContainer}>
        <Text accessibilityRole={accessibilityRole} accessibilityLabel={accessibilityLabel ?? title} style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: TOUCH_TARGETS.large, flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.sm },
  back: { paddingHorizontal: SPACING.sm, paddingVertical: SPACING.sm },
  textContainer: { flex: 1, minWidth: 0 },
  title: { ...TYPOGRAPHY.title, color: COLORS.textHeading },
  subtitle: { ...TYPOGRAPHY.label, color: COLORS.textSecondary, marginTop: SPACING.xs },
  right: { flexShrink: 1, maxWidth: '40%' },
});
