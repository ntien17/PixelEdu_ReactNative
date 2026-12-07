import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  ACCENT_THEMES,
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../../constants/theme';
import type { ProgressSummary } from '../../services/progressService';
import ProgressBar from './ProgressBar';

interface GamificationCardProps {
  summary: ProgressSummary | null;
  compact?: boolean;
}

export default function GamificationCard({
  summary,
  compact = false,
}: GamificationCardProps) {
  if (!summary) return null;

  const { streakDays, studiedToday, dailyGoal, level } = summary;

  return (
    <View style={[styles.card, SHADOWS.sm, compact && styles.cardCompact]}>
      {/* TOP: STREAK & LEVEL */}
      <View style={styles.topRow}>
        <View style={[styles.badgeBox, styles.streakBox]}>
          <Text style={styles.badgeEmoji}>🔥</Text>
          <View style={styles.badgeTextWrap}>
            <Text style={styles.badgeValue}>{streakDays} ngày liên tiếp</Text>
            <Text style={styles.badgeSub}>
              {studiedToday ? 'Hôm nay đã học ✓' : 'Học 1 bài để giữ chuỗi nhé!'}
            </Text>
          </View>
        </View>

        <View style={[styles.badgeBox, styles.levelBox]}>
          <Text style={styles.badgeEmoji}>{level.levelIcon}</Text>
          <View style={styles.badgeTextWrap}>
            <Text style={styles.levelValue} numberOfLines={1}>
              Cấp {level.level} • {level.levelTitle}
            </Text>
            <Text style={styles.badgeSub}>
              {level.xpToNext > 0
                ? `Còn ${level.xpToNext} XP lên cấp`
                : 'Đạt cấp tối đa! 👑'}
            </Text>
          </View>
        </View>
      </View>

      {/* LEVEL XP PROGRESS */}
      <View style={styles.progressBlock}>
        <ProgressBar
          value={level.levelProgressPercent}
          label={`Tiến độ cấp độ (${level.totalXP} XP)`}
          variant="secondary"
        />
      </View>

      {/* DAILY GOAL */}
      <View style={styles.progressBlock}>
        <ProgressBar
          value={dailyGoal.percent}
          label={
            dailyGoal.reached
              ? `🎯 Mục tiêu hôm nay: ${dailyGoal.completed}/${dailyGoal.target} bài (Hoàn thành!)`
              : `🎯 Mục tiêu hôm nay: ${dailyGoal.completed}/${dailyGoal.target} bài`
          }
          variant={dailyGoal.reached ? 'success' : 'primary'}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  cardCompact: {
    marginBottom: 0,
  },
  topRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  badgeBox: {
    flex: 1,
    minWidth: 150,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
  },
  streakBox: {
    backgroundColor: ACCENT_THEMES.orange.cardBg,
    borderColor: ACCENT_THEMES.orange.border,
  },
  levelBox: {
    backgroundColor: ACCENT_THEMES.purple.cardBg,
    borderColor: ACCENT_THEMES.purple.border,
  },
  badgeEmoji: {
    fontSize: 28,
  },
  badgeTextWrap: {
    flex: 1,
  },
  badgeValue: {
    ...TYPOGRAPHY.label,
    color: ACCENT_THEMES.orange.text,
    fontWeight: '800',
  },
  levelValue: {
    ...TYPOGRAPHY.label,
    color: ACCENT_THEMES.purple.text,
    fontWeight: '800',
  },
  badgeSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  progressBlock: {
    paddingTop: SPACING.xxs,
  },
});
