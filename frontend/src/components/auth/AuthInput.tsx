import { forwardRef, useState, type ComponentRef } from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { BORDER_RADIUS, BORDERS, COLORS, CONTROL_STYLES, SPACING, TOUCH_TARGETS, TYPOGRAPHY } from '../../constants/theme';

export interface AuthInputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
}

const AuthInput = forwardRef<ComponentRef<typeof TextInput>, AuthInputProps>(function AuthInput({
  label, error, secureTextEntry = false, editable = true, autoCapitalize = 'none',
  accessibilityLabel, onFocus, onBlur, ...props
}, ref) {
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, focused && styles.focused, !!error && styles.invalid, !editable && styles.disabled]}>
        <TextInput {...props} ref={ref}
          style={styles.input}
          placeholderTextColor={COLORS.textPlaceholder}
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityHint={error ?? props.accessibilityHint}
          autoCapitalize={autoCapitalize}
          editable={editable}
          secureTextEntry={secureTextEntry && !passwordVisible}
          onFocus={event => { setFocused(true); onFocus?.(event); }}
          onBlur={event => { setFocused(false); onBlur?.(event); }}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            accessibilityHint={label}
            accessibilityState={{ disabled: !editable }}
            disabled={!editable}
            onPress={() => setPasswordVisible(value => !value)}
            style={({ pressed }) => [styles.toggle, pressed && styles.togglePressed]}
          >
            <Feather name={passwordVisible ? 'eye-off' : 'eye'} size={22} color={editable ? COLORS.textBrand : COLORS.disabledText} />
          </Pressable>
        )}
      </View>
      {!!error && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
    </View>
  );
});
export default AuthInput;

const styles = StyleSheet.create({
  container: { gap: SPACING.xs },
  label: { ...TYPOGRAPHY.label, color: COLORS.text },
  field: {
    ...CONTROL_STYLES.input, minHeight: TOUCH_TARGETS.large, borderWidth: BORDERS.focus,
    flexDirection: 'row', alignItems: 'center', borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.inputBackground, overflow: 'hidden',
  },
  input: {
    ...TYPOGRAPHY.body, flex: 1, minWidth: 0, minHeight: TOUCH_TARGETS.large,
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, color: COLORS.text,
  },
  focused: { borderColor: COLORS.borderFocus },
  invalid: { borderColor: COLORS.borderDanger },
  disabled: { backgroundColor: COLORS.surfaceDisabled },
  toggle: { ...CONTROL_STYLES.iconButton, marginRight: SPACING.xs, borderRadius: BORDER_RADIUS.sm },
  togglePressed: { backgroundColor: COLORS.primaryLight },
  error: { ...TYPOGRAPHY.label, color: COLORS.dangerText },
});

