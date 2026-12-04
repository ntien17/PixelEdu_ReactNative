import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ACCENT_THEMES,
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
} from '../../constants/theme';
import { modalStyles } from './profileModalStyles';

const AVATAR_OPTIONS = [
  '🐷',
  '🦊',
  '🐼',
  '🐱',
  '🐰',
  '🦁',
  '🐸',
  '🐨',
  '🦄',
  '🐥',
  '🐯',
  '🐙',
];

export interface AvatarPickerModalProps {
  visible: boolean;
  currentAvatar: string;
  saving: boolean;
  onSelect: (avatar: string) => void;
  onClose: () => void;
}

export default function AvatarPickerModal({
  visible,
  currentAvatar,
  saving,
  onSelect,
  onClose,
}: AvatarPickerModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={modalStyles.modalOverlay}>
        <View style={[modalStyles.modalCard, SHADOWS.lg]}>
          <Text style={modalStyles.modalTitle}>Chọn avatar yêu thích</Text>
          <View style={styles.avatarGrid}>
            {AVATAR_OPTIONS.map((item) => {
              const selected = item === currentAvatar;
              return (
                <Pressable
                  key={item}
                  disabled={saving}
                  onPress={() => onSelect(item)}
                  style={[
                    styles.avatarOption,
                    selected && {
                      borderColor: ACCENT_THEMES.blue.solid,
                      backgroundColor: ACCENT_THEMES.blue.badgeBg,
                    },
                  ]}
                >
                  <Text style={styles.avatarOptionText}>{item}</Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable style={modalStyles.modalCancelBtn} onPress={onClose}>
            <Text style={modalStyles.modalCancelText}>Đóng</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  avatarOption: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceMuted,
  },
  avatarOptionText: {
    fontSize: 28,
  },
});

