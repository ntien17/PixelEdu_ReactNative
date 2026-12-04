import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
  TOUCH_TARGETS,
  TYPOGRAPHY,
} from '../../constants/theme';
import { modalStyles } from './profileModalStyles';

export interface EditNameModalProps {
  visible: boolean;
  fullName: string;
  nickname: string;
  saving: boolean;
  onChangeFullName: (value: string) => void;
  onChangeNickname: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export default function EditNameModal({
  visible,
  fullName,
  nickname,
  saving,
  onChangeFullName,
  onChangeNickname,
  onSave,
  onClose,
}: EditNameModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={modalStyles.modalOverlay}>
        <View style={[modalStyles.modalCard, SHADOWS.lg]}>
          <Text style={modalStyles.modalTitle}>Đổi tên & biệt danh</Text>

          <Text style={styles.inputLabel}>Tên hiển thị</Text>
          <TextInput
            value={fullName}
            onChangeText={onChangeFullName}
            placeholder="Nhập tên của bé"
            placeholderTextColor={COLORS.textPlaceholder}
            style={styles.textInput}
          />

          <Text style={styles.inputLabel}>Biệt danh</Text>
          <TextInput
            value={nickname}
            onChangeText={onChangeNickname}
            placeholder="Nhập biệt danh"
            placeholderTextColor={COLORS.textPlaceholder}
            style={styles.textInput}
          />

          <View style={styles.modalActions}>
            <Pressable style={[styles.modalBtn, styles.modalBtnSecondary]} onPress={onClose}>
              <Text style={styles.modalBtnSecondaryText}>Hủy</Text>
            </Pressable>
            <Pressable
              disabled={saving}
              style={[styles.modalBtn, styles.modalBtnPrimary]}
              onPress={onSave}
            >
              <Text style={styles.modalBtnPrimaryText}>{saving ? 'Đang lưu...' : 'Lưu'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  inputLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    marginBottom: SPACING.xs,
  },
  textInput: {
    minHeight: TOUCH_TARGETS.comfortable,
    borderWidth: BORDERS.control,
    borderColor: COLORS.borderStrong,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    backgroundColor: COLORS.inputBackground,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  modalBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnSecondary: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.borderStrong,
  },
  modalBtnSecondaryText: {
    ...TYPOGRAPHY.button,
    color: COLORS.text,
  },
  modalBtnPrimary: {
    backgroundColor: COLORS.primary,
  },
  modalBtnPrimaryText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
});

