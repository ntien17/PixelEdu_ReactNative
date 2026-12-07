import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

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
import type { Achievement } from '../../services/progressService';

interface AchievementUnlockedModalProps {
  visible: boolean;
  achievements: Achievement[];
  onClose: () => void;
}

export default function AchievementUnlockedModal({
  visible,
  achievements,
  onClose,
}: AchievementUnlockedModalProps) {
  if (!visible || achievements.length === 0) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.card, SHADOWS.lg]}>
          <Text style={styles.topEmoji}>🎉</Text>
          <Text style={styles.title}>Chúc mừng bé mở khóa huy hiệu mới!</Text>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {achievements.map((item) => (
              <View key={item.id || item.code} style={styles.itemCard}>
                <View style={styles.iconBox}>
                  <Text style={styles.iconText}>{item.icon || '🏅'}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemDesc}>{item.description}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.88 }]}
          >
            <Text style={styles.closeBtnText}>Tuyệt vời! 🌟</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  topEmoji: {
    fontSize: 48,
    marginBottom: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  list: {
    width: '100%',
    maxHeight: 240,
    marginBottom: SPACING.lg,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: ACCENT_THEMES.orange.cardBg,
    borderWidth: BORDERS.thin,
    borderColor: ACCENT_THEMES.orange.border,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 26,
  },
  info: {
    flex: 1,
  },
  itemTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '800',
  },
  itemDesc: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: '100%',
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
    fontWeight: '800',
  },
});
