import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { GradeName, SubjectConfig } from '../../constants/curriculum';
import {
  ACCENT_THEMES,
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
  TOUCH_TARGETS,
  TYPOGRAPHY,
} from '../../constants/theme';

interface SubjectCardProps {
  subject: SubjectConfig;
  grade: GradeName;
  lessonCount?: number;
  onPress: (subject: SubjectConfig) => void;
  style?: ViewStyle;
}

export default function SubjectCard({
  subject,
  grade,
  lessonCount = 0,
  onPress,
  style,
}: SubjectCardProps) {
  const accent = ACCENT_THEMES[subject.colorKey];

  return (
    <Pressable
      onPress={() => onPress(subject)}
      accessibilityRole="button"
      accessibilityLabel={`${subject.name} ${grade}, ${lessonCount} bài học`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: accent.cardBg,
          borderColor: accent.border,
        },
        SHADOWS.sm,
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: accent.solid }]}>
        <Text style={styles.iconText}>{subject.icon}</Text>
      </View>

      <Text style={styles.title}>{subject.name}</Text>
      <Text style={styles.subtitle}>
        {grade} • {lessonCount} bài học
      </Text>

      <View style={[styles.ctaButton, { backgroundColor: accent.solid }]}>
        <Text style={[styles.ctaText, { color: accent.onSolid }]}>Vào học →</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.control,
    padding: SPACING.lg,
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  iconCircle: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  iconText: {
    fontSize: 22,
  },
  title: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    marginBottom: SPACING.xxs,
  },
  subtitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  ctaButton: {
    minHeight: TOUCH_TARGETS.minimum,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  ctaText: {
    ...TYPOGRAPHY.label,
    fontWeight: '700',
  },
});
