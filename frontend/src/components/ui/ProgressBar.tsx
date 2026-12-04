import { StyleSheet, Text, View, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native';
import { BORDER_RADIUS, COLORS, SPACING, TYPOGRAPHY } from '../../constants/theme';

export interface ProgressBarProps {
  value: number;
  label?: string;
  showPercentage?: boolean;
  variant?: 'primary' | 'secondary' | 'success';
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  style?: StyleProp<ViewStyle>;
}

/** NaN -> 0; finite values and +/-Infinity are clamped to [0, 100]. */
export function clampProgress(value: number): number {
  return Number.isNaN(value) ? 0 : Math.min(100, Math.max(0, value));
}

export default function ProgressBar({ value, label, showPercentage = true, variant = 'primary', accessibilityLabel, accessibilityRole = 'progressbar', style }: ProgressBarProps) {
  const percentage = clampProgress(value);
  const text = `${Math.round(percentage)}%`;
  return (
    <View style={[styles.container, style]} accessible accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel ?? label ?? 'Tiến độ học tập'}
      accessibilityValue={{ min: 0, max: 100, now: percentage, text }}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage} aria-valuetext={text}>
      {(label || showPercentage) && <View style={styles.labels}>
        {!!label && <Text style={styles.label}>{label}</Text>}
        {showPercentage && <Text style={styles.percentage}>{text}</Text>}
      </View>}
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percentage}%`, backgroundColor: COLORS[variant] }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.sm },
  labels: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.sm, flexWrap: 'wrap' },
  label: { ...TYPOGRAPHY.label, color: COLORS.text, flexShrink: 1 },
  percentage: { ...TYPOGRAPHY.label, color: COLORS.textBrand },
  track: { height: SPACING.md, borderRadius: BORDER_RADIUS.pill, backgroundColor: COLORS.progressTrack, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: BORDER_RADIUS.pill },
});
