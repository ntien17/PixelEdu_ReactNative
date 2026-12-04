import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { BORDER_RADIUS, BORDERS, COLORS, CONTROL_STYLES, SPACING, TYPOGRAPHY } from '../../constants/theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'outline';
export interface AppButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  title: string;
  variant?: AppButtonVariant;
  loading?: boolean;
  loadingLabel?: string;
  icon?: ReactNode;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function AppButton({
  title, variant = 'primary', loading = false, loadingLabel = 'Đang xử lý',
  icon, fullWidth = false, disabled = false, style,
  accessibilityLabel, accessibilityRole = 'button', accessibilityState,
  onPress, onFocus, onBlur, ...props
}: AppButtonProps) {
  const [focused, setFocused] = useState(false);
  const blocked = disabled || loading;
  const foreground = blocked ? COLORS.disabledText : foregrounds[variant];

  return (
    <Pressable
      {...props}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel ?? (loading ? `${title}. ${loadingLabel}` : title)}
      accessibilityState={{ ...accessibilityState, disabled: blocked, busy: loading }}
      aria-busy={loading}
      disabled={blocked}
      onPress={blocked ? undefined : onPress}
      onFocus={event => { setFocused(true); onFocus?.(event); }}
      onBlur={event => { setFocused(false); onBlur?.(event); }}
      style={({ pressed }) => [
        styles.base, variants[variant], fullWidth && styles.fullWidth, style,
        pressed && !blocked && styles.pressed,
        blocked && CONTROL_STYLES.disabled,
        focused && !blocked && styles.focused,
      ]}
    >
      {(loading || icon) ? (
        <View accessible={false} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {loading ? <ActivityIndicator color={foreground} accessible={false} /> : icon}
        </View>
      ) : null}
      {(title || loading) ? <Text style={[styles.label, { color: foreground }]}>{loading ? loadingLabel : title}</Text> : null}
    </Pressable>
  );
}

const foregrounds = { primary: COLORS.onPrimary, secondary: COLORS.onSecondary, outline: COLORS.textBrand } as const;
const variants = StyleSheet.create({
  primary: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  secondary: { backgroundColor: COLORS.secondary, borderColor: COLORS.secondary },
  outline: { backgroundColor: COLORS.surface, borderColor: COLORS.textBrand },
});
const styles = StyleSheet.create({
  base: {
    ...CONTROL_STYLES.button, flexDirection: 'row', gap: SPACING.sm,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md, borderWidth: BORDERS.focus,
  },
  fullWidth: { width: '100%' },
  label: { ...TYPOGRAPHY.button, flexShrink: 1, textAlign: 'center' },
  pressed: { transform: [{ scale: 0.98 }] },
  focused: { borderColor: COLORS.borderFocus },
});
