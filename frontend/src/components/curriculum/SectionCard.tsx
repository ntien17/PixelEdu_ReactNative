import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { LearningSectionConfig } from '../../constants/curriculum';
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

interface SectionCardProps {
  section: LearningSectionConfig;
  lessonCount?: number;
  onPress: (section: LearningSectionConfig) => void;
  style?: ViewStyle;
}

export default function SectionCard({
  section,
  lessonCount = 0,
  onPress,
  style,
}: SectionCardProps) {
  const accent = ACCENT_THEMES[section.colorKey];

  return (
    <Pressable
      onPress={() => onPress(section)}
      accessibilityRole="button"
      accessibilityLabel={`${section.title}, ${lessonCount} bài học`}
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
      <View style={styles.topRow}>
        <View style={[styles.iconCircle, { backgroundColor: accent.solid }]}>
          <Text style={styles.iconText}>{section.icon}</Text>
        </View>

        <View style={styles.titleBlock}>
          <Text style={styles.title}>{section.title}</Text>
          <View
            style={[
              styles.badgePill,
              {
                backgroundColor:
                  section.id === 'new_lesson'
                    ? COLORS.successLight
                    : section.id === 'summer_review'
                      ? ACCENT_THEMES.green.badgeBg
                      : COLORS.warningLight,
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                {
                  color:
                    section.id === 'new_lesson' || section.id === 'summer_review'
                      ? COLORS.successText
                      : COLORS.warningText,
                },
              ]}
            >
              {section.badgeText}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.description} numberOfLines={2}>
        {section.description}
      </Text>
      <Text style={styles.countText}>{lessonCount} bài học</Text>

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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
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
  titleBlock: {
    flex: 1,
    gap: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  badgePill: {
    alignSelf: 'flex-start',
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
  },
  badgeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  description: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  countText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontWeight: '600',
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
