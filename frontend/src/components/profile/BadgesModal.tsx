import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { PixelBadgeSummary } from '../../constants/badges';
import {
  ACCENT_THEMES,
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../../constants/theme';
import type { Achievement } from '../../services/progressService';
import { modalStyles } from './profileModalStyles';

export interface ProfileBadgeItem {
  id: string;
  title: string;
  badge: string;
  grade: string;
}

export interface BadgesModalProps {
  visible: boolean;
  dbAchievements: Achievement[];
  pixelBadges: PixelBadgeSummary;
  lessonBadges: ProfileBadgeItem[];
  onClose: () => void;
}

export default function BadgesModal({
  visible,
  dbAchievements,
  pixelBadges,
  lessonBadges,
  onClose,
}: BadgesModalProps) {
  const unlockedDbCount = dbAchievements.filter((a) => a.unlocked).length;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={modalStyles.modalOverlay}>
        <View style={[modalStyles.modalCard, SHADOWS.lg]}>
          <Text style={modalStyles.modalTitle}>🏅 Bộ sưu tập huy hiệu</Text>
          <ScrollView style={styles.badgesScroll}>
            {dbAchievements.length > 0 ? (
              <>
                <Text style={styles.sectionLabel}>
                  🏆 Huy hiệu Thành tích ({unlockedDbCount}/{dbAchievements.length})
                </Text>
                {dbAchievements.map((ach) => (
                  <View
                    key={ach.id}
                    style={[
                      styles.badgeItemRow,
                      ach.unlocked ? styles.unlockedRow : styles.lockedRow,
                    ]}
                  >
                    <Text style={styles.badgeItemIcon}>
                      {ach.unlocked ? ach.icon : '🔒'}
                    </Text>
                    <View style={styles.badgeItemInfo}>
                      <Text style={styles.badgeItemTitle}>{ach.title}</Text>
                      <Text style={styles.badgeItemSub}>
                        {ach.unlocked && ach.unlockedAt
                          ? `✓ Đạt ngày ${new Date(ach.unlockedAt).toLocaleDateString('vi-VN')}`
                          : ach.description}
                      </Text>
                    </View>
                  </View>
                ))}
              </>
            ) : null}

            <Text style={[styles.sectionLabel, { marginTop: SPACING.md }]}>
              🏅 Huy hiệu Pixel ({pixelBadges.earnedBadges.length}/{pixelBadges.allBadges.length})
            </Text>
            {pixelBadges.allBadges.map((item) => (
              <View key={item.id} style={styles.badgeItemRow}>
                <Text style={styles.badgeItemIcon}>{item.unlocked ? item.icon : '🔒'}</Text>
                <View style={styles.badgeItemInfo}>
                  <Text style={styles.badgeItemTitle}>{item.title}</Text>
                  <Text style={styles.badgeItemSub}>
                    {item.unlocked ? '✓ Đã vinh danh' : item.requirementLabel}
                  </Text>
                </View>
              </View>
            ))}

            {lessonBadges.length > 0 ? (
              <>
                <Text style={[styles.sectionLabel, { marginTop: SPACING.md }]}>
                  📚 Huy hiệu bài học ({lessonBadges.length})
                </Text>
                {lessonBadges.map((item) => (
                  <View key={item.id} style={styles.badgeItemRow}>
                    <Text style={styles.badgeItemIcon}>{item.badge}</Text>
                    <View style={styles.badgeItemInfo}>
                      <Text style={styles.badgeItemTitle}>{item.title}</Text>
                      <Text style={styles.badgeItemSub}>{item.grade}</Text>
                    </View>
                  </View>
                ))}
              </>
            ) : null}
          </ScrollView>
          <Pressable style={modalStyles.modalCancelBtn} onPress={onClose}>
            <Text style={modalStyles.modalCancelText}>Đóng</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  badgesScroll: {
    maxHeight: 320,
    marginBottom: SPACING.md,
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '800',
    marginBottom: SPACING.xs,
  },
  badgeItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderBottomWidth: BORDERS.thin,
    borderBottomColor: COLORS.progressTrack,
  },
  unlockedRow: {
    backgroundColor: ACCENT_THEMES.orange.cardBg,
    marginBottom: SPACING.xxs,
  },
  lockedRow: {
    opacity: 0.65,
  },
  badgeItemIcon: {
    fontSize: 24,
  },
  badgeItemInfo: {
    flex: 1,
  },
  badgeItemTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  badgeItemSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
});
