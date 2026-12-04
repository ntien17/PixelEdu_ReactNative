import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import {
  evaluatePixelBadges,
  type EvaluatedPixelBadge,
} from '../../constants/badges';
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

interface PixelBadgeBoardProps {
  totalXP: number;
  completedCount: number;
  accuracy: number;
}

export default function PixelBadgeBoard({
  totalXP,
  completedCount,
  accuracy,
}: PixelBadgeBoardProps) {
  const { width } = useWindowDimensions();
  const summary = evaluatePixelBadges({ totalXP, completedCount, accuracy });
  const rankAccent = ACCENT_THEMES[summary.currentRank.colorKey];

  const cardWidth = width >= 900 ? '23.5%' : '48%';

  return (
    <View style={[styles.container, SHADOWS.sm]}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>🏅 Huy hiệu Pixel vinh danh</Text>
        <View style={styles.counterPill}>
          <Text style={styles.counterText}>
            {summary.earnedBadges.length}/{summary.allBadges.length} đã đạt
          </Text>
        </View>
      </View>

      {/* HONOR RANK BANNER */}
      <View
        style={[
          styles.rankBanner,
          {
            backgroundColor: rankAccent.cardBg,
            borderColor: rankAccent.border,
          },
        ]}
      >
        <View style={styles.rankTop}>
          <View style={[styles.rankIconCircle, { backgroundColor: rankAccent.solid }]}>
            <Text style={styles.rankIconText}>{summary.currentRank.icon}</Text>
          </View>

          <View style={styles.rankInfo}>
            <Text style={styles.rankLabel}>Danh hiệu hiện tại</Text>
            <Text style={[styles.rankTitle, { color: rankAccent.text }]}>
              {summary.currentRank.title}
            </Text>
            <Text style={styles.rankMeta}>
              Tổng điểm: {totalXP} XP • Độ chính xác: {accuracy}%
            </Text>
          </View>
        </View>

        {summary.nextBadge ? (
          <View style={styles.nextProgressWrap}>
            <View style={styles.nextHeader}>
              <Text style={styles.nextText}>
                Mục tiêu tiếp theo: {summary.nextBadge.icon} {summary.nextBadge.title}
              </Text>
              {summary.xpToNext > 0 ? (
                <Text style={[styles.nextXpText, { color: rankAccent.text }]}>
                  Còn {summary.xpToNext} XP
                </Text>
              ) : (
                <Text style={[styles.nextXpText, { color: rankAccent.text }]}>
                  {summary.nextBadge.requirementLabel}
                </Text>
              )}
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${summary.progressToNextPercent}%`,
                    backgroundColor: rankAccent.solid,
                  },
                ]}
              />
            </View>
          </View>
        ) : (
          <Text style={[styles.maxRankText, { color: rankAccent.text }]}>
            🎉 Xuất sắc! Bé đã chinh phục toàn bộ Huy hiệu Pixel!
          </Text>
        )}
      </View>

      {/* BADGES GRID */}
      <View style={styles.grid}>
        {summary.allBadges.map((badge) => (
          <BadgeTile key={badge.id} badge={badge} width={cardWidth} />
        ))}
      </View>
    </View>
  );
}

function BadgeTile({
  badge,
  width,
}: {
  badge: EvaluatedPixelBadge;
  width: `${number}%`;
}) {
  const accent = ACCENT_THEMES[badge.colorKey];

  return (
    <View
      style={[
        styles.tile,
        { width },
        badge.unlocked
          ? {
              backgroundColor: accent.cardBg,
              borderColor: accent.border,
            }
          : styles.tileLocked,
      ]}
    >
      <View style={styles.tileTop}>
        <View
          style={[
            styles.tileIconCircle,
            {
              backgroundColor: badge.unlocked
                ? accent.solid
                : COLORS.disabledBackground,
            },
          ]}
        >
          <Text style={styles.tileIcon}>{badge.unlocked ? badge.icon : '🔒'}</Text>
        </View>

        <View
          style={[
            styles.rarityPill,
            {
              backgroundColor: badge.unlocked
                ? COLORS.surface
                : COLORS.surfaceDisabled,
            },
          ]}
        >
          <Text
            style={[
              styles.rarityText,
              {
                color: badge.unlocked ? accent.text : COLORS.disabledText,
              },
            ]}
          >
            {badge.rarity}
          </Text>
        </View>
      </View>

      <Text
        style={[
          styles.tileTitle,
          !badge.unlocked && { color: COLORS.disabledText },
        ]}
        numberOfLines={1}
      >
        {badge.title}
      </Text>
      <Text style={styles.tileDesc} numberOfLines={2}>
        {badge.description}
      </Text>

      <View
        style={[
          styles.statusPill,
          {
            backgroundColor: badge.unlocked
              ? COLORS.successLight
              : COLORS.surfaceDisabled,
          },
        ]}
      >
        <Text
          style={[
            styles.statusText,
            {
              color: badge.unlocked
                ? COLORS.successText
                : COLORS.disabledText,
            },
          ]}
          numberOfLines={1}
        >
          {badge.unlocked ? '✓ Đã vinh danh' : badge.requirementLabel}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  counterPill: {
    backgroundColor: COLORS.secondaryLight,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  counterText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    fontWeight: '700',
  },
  rankBanner: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  rankTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  rankIconCircle: {
    width: TOUCH_TARGETS.large,
    height: TOUCH_TARGETS.large,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankIconText: {
    fontSize: 26,
  },
  rankInfo: {
    flex: 1,
  },
  rankLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  rankTitle: {
    ...TYPOGRAPHY.title,
  },
  rankMeta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: SPACING.xxs,
  },
  nextProgressWrap: {
    gap: SPACING.xs,
  },
  nextHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  nextText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textHeading,
    fontWeight: '600',
    flex: 1,
  },
  nextXpText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  progressTrack: {
    height: 10,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BORDER_RADIUS.pill,
  },
  maxRankText: {
    ...TYPOGRAPHY.label,
    fontWeight: '700',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  tile: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    padding: SPACING.md,
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  tileLocked: {
    backgroundColor: COLORS.surfaceMuted,
    borderColor: COLORS.disabledBorder,
  },
  tileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xxs,
  },
  tileIconCircle: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileIcon: {
    fontSize: 20,
  },
  rarityPill: {
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
  },
  rarityText: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    fontWeight: '700',
  },
  tileTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  tileDesc: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    minHeight: 34,
  },
  statusPill: {
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    alignItems: 'center',
    marginTop: SPACING.xxs,
  },
  statusText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
});
