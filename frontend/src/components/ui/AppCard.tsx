import { useState, type PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { BORDER_RADIUS, BORDERS, COLORS, SHADOWS, SPACING, TOUCH_TARGETS } from '../../constants/theme';

export type AppCardVariant = 'elevated' | 'outlined' | 'soft';
export interface AppCardProps extends PropsWithChildren<Pick<ViewProps, 'accessibilityLabel' | 'accessibilityRole' | 'accessible' | 'testID'>> {
  variant?: AppCardVariant;
  onPress?: PressableProps['onPress'];
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function AppCard({ children, variant = 'elevated', onPress, disabled = false, style, accessibilityRole, ...props }: AppCardProps) {
  const [focused, setFocused] = useState(false);
  const cardStyle = [styles.base, variants[variant], style];
  if (!onPress) return <View {...props} accessibilityRole={accessibilityRole} style={cardStyle}>{children}</View>;
  return (
    <Pressable
      {...props}
      accessibilityRole={accessibilityRole ?? 'button'}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={disabled ? undefined : onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [cardStyle, styles.interactive, pressed && !disabled && styles.pressed,
        disabled && styles.disabled, focused && !disabled && styles.focused]}
    >{children}</Pressable>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: COLORS.surface, borderRadius: BORDER_RADIUS.lg, padding: SPACING.lg, borderWidth: BORDERS.focus, borderColor: COLORS.transparent },
  interactive: { minHeight: TOUCH_TARGETS.comfortable, minWidth: TOUCH_TARGETS.comfortable },
  pressed: { transform: [{ scale: 0.99 }] },
  focused: { borderColor: COLORS.borderFocus },
  disabled: { backgroundColor: COLORS.surfaceDisabled, borderColor: COLORS.disabledBorder, ...SHADOWS.none },
});
const variants = StyleSheet.create({
  elevated: { ...SHADOWS.sm },
  outlined: { borderColor: COLORS.border },
  soft: { backgroundColor: COLORS.primaryLight },
});
