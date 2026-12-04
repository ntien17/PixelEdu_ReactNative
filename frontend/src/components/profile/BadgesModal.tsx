import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { PixelBadgeSummary } from '../../constants/badges';
import { BORDERS, COLORS, SHADOWS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { modalStyles } from './profileModalStyles';

export interface ProfileBadgeItem {
  id: string;
  title: string;
  badge: string;
  grade: string;
}

export interface BadgesModalProps {
  visible: boolean;
  pixelBadges: PixelBadgeSummary;
  lessonBadges: ProfileBadgeItem[];
  onClose: () => void;
}

export default function BadgesModal({
  visible,
  pixelBadges,
  lessonBadges,
  onClose,
}: BadgesModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={modalStyles.modalOverlay}>
        <View style={[modalStyles.modalCard, SHADOWS.lg]}>
          <Text style={modalStyles.modalTitle}>
            🏅 Huy hiệu Pixel ({pixelBadges.earnedBadges.length}/{pixelBadges.allBadges.length})
          </Text>
          <ScrollView style={styles.badgesScroll}>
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
                  Huy hiệu bài học ({lessonBadges.length})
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
    maxHeight: 260,
    marginBottom: SPACING.md,
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    marginBottom: SPACING.xs,
  },
  badgeItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: BORDERS.thin,
    borderBottomColor: COLORS.progressTrack,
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
  },
  badgeItemSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
});
