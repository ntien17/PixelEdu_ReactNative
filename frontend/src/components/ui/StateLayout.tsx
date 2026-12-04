import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native';
import { COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';

/** Shared presentation only; retry/action controls remain separately accessible. */
export interface StateLayoutProps {
  title: string;
  description?: string;
  visual?: ReactNode;
  action?: ReactNode;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function StateLayout({ title, description, visual, action, accessibilityLabel, accessibilityRole = 'text', busy = false, style }: StateLayoutProps) {
  return (
    <View style={[styles.container, style]}>
      <View accessible={false} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{visual}</View>
      <View accessible accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel ?? [title, description].filter(Boolean).join('. ')}
        accessibilityState={{ busy }} aria-busy={busy} accessibilityLiveRegion="polite" style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {!!description && <Text style={styles.description}>{description}</Text>}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, width: '100%', alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.lg },
  copy: { width: '100%', maxWidth: 560, gap: SPACING.sm },
  title: { ...TYPOGRAPHY.title, color: COLORS.textHeading, textAlign: 'center' },
  description: { ...TYPOGRAPHY.body, color: COLORS.textSecondary, textAlign: 'center' },
});
