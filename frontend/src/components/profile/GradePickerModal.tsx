import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { GRADES, type GradeName } from '../../constants/curriculum';
import {
  ACCENT_THEMES,
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../../constants/theme';
import { modalStyles } from './profileModalStyles';

export interface GradePickerModalProps {
  visible: boolean;
  currentGrade: GradeName;
  saving: boolean;
  onSelect: (grade: GradeName) => void;
  onClose: () => void;
}

export default function GradePickerModal({
  visible,
  currentGrade,
  saving,
  onSelect,
  onClose,
}: GradePickerModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={modalStyles.modalOverlay}>
        <View style={[modalStyles.modalCard, SHADOWS.lg]}>
          <Text style={modalStyles.modalTitle}>Chọn lớp học của bé</Text>
          <View style={styles.gradeList}>
            {GRADES.map((g) => {
              const selected = g.grade === currentGrade;
              const accent = ACCENT_THEMES[g.colorKey];
              return (
                <Pressable
                  key={g.id}
                  disabled={saving}
                  onPress={() => onSelect(g.grade)}
                  style={[
                    styles.gradeOption,
                    {
                      backgroundColor: selected ? accent.cardBg : COLORS.surface,
                      borderColor: selected ? accent.solid : COLORS.border,
                    },
                  ]}
                >
                  <Text style={styles.gradeOptionIcon}>{g.icon}</Text>
                  <View style={styles.gradeOptionTextWrap}>
                    <Text style={styles.gradeOptionTitle}>{g.grade}</Text>
                    <Text style={styles.gradeOptionSub}>{g.subjectIds.length} môn học</Text>
                  </View>
                  {selected ? (
                    <Text style={[styles.gradeSelectedMark, { color: accent.text }]}>
                      ✓ Đang chọn
                    </Text>
                  ) : null}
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
  gradeList: {
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  gradeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: BORDERS.control,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  gradeOptionIcon: {
    fontSize: 24,
  },
  gradeOptionTextWrap: {
    flex: 1,
  },
  gradeOptionTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  gradeOptionSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  gradeSelectedMark: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
});

