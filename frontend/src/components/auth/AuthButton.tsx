
import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
} from 'react-native';
import { BORDER_RADIUS, COLORS, CONTROL_STYLES, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

export default function AuthButton({
  title,
  onPress,
  disabled = false,
}: Props) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        pressed && !disabled && styles.buttonPressed,
        disabled && styles.buttonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <Text style={[styles.text, disabled && styles.disabledText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    ...CONTROL_STYLES.button,
    ...SHADOWS.sm,
    minHeight: 52,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },

  buttonPressed: {
    backgroundColor: COLORS.primaryLight,
    transform: [{ scale: 0.98 }],
  },

  buttonDisabled: {
    ...CONTROL_STYLES.disabled,
    ...SHADOWS.none,
  },

  text: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
  disabledText: { color: COLORS.disabledText },
});

