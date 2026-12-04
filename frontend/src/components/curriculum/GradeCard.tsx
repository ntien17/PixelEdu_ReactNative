import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { GradeConfig } from '../../constants/curriculum';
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

interface GradeCardProps {
  grade: GradeConfig;
  lessonCount?: number;
  isCurrentGrade?: boolean;
  ctaLabel?: string;
  onPress: (grade: GradeConfig) => void;
  style?: ViewStyle;
}

export default function GradeCard({
  grade,
  lessonCount = 0,
  isCurrentGrade = false,
  ctaLabel = 'Vào học →',
  onPress,
  style,
}: GradeCardProps) {
  const accent = ACCENT_THEMES[grade.colorKey];

  return (
    <Pressable
      onPress={() => onPress(grade)}
      accessibilityRole="button"
      accessibilityLabel={`${grade.grade}, ${grade.subjectIds.length} môn học`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: accent.cardBg,
          borderColor: isCurrentGrade ? accent.solid : accent.border,
          borderWidth: isCurrentGrade ? BORDERS.focus : BORDERS.control,
        },
        SHADOWS.sm,
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconCircle, { backgroundColor: accent.solid }]}>
          <Text style={styles.iconText}>{grade.icon}</Text>
        </View>

        {isCurrentGrade ? (
          <View style={[styles.currentBadge, { borderColor: accent.border }]}>
            <Text style={[styles.currentBadgeText, { color: accent.text }]}>
              ★ Lớp của bạn
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.title}>{grade.grade}</Text>
      <Text style={styles.subtitle}>
        {grade.subjectIds.length} môn học
        {lessonCount > 0 ? ` • ${lessonCount} bài` : ''}
      </Text>

      <View style={[styles.ctaButton, { backgroundColor: accent.solid }]}>
        <Text style={[styles.ctaText, { color: accent.onSolid }]}>{ctaLabel}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  iconCircle: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 22,
  },
  currentBadge: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.thin,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  currentBadgeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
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
