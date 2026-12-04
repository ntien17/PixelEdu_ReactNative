import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';
import { getSubjectConfig } from '../../constants/curriculum';
import { Lesson } from '../../services/lessonService';

interface Props {
  lesson: Lesson;
  onPress: (lesson: Lesson) => void;
}

export default function LessonCard({ lesson, onPress }: Props) {
  const subject = getSubjectConfig(lesson.subjectId);
  const subjectLabel = subject ? `${subject.icon} ${subject.name}` : lesson.subjectId;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        !lesson.unlocked && styles.lockedCard,
        pressed && styles.cardPressed,
      ]}
      onPress={() => lesson.unlocked && onPress(lesson)}
    >
      <View style={styles.topRow}>
        <View style={styles.badgeWrap}>
          <Text style={styles.badgeText}>{subjectLabel} • {lesson.grade}</Text>
        </View>
        <Text style={styles.xpText}>+{lesson.rewardXP} XP ⭐</Text>
      </View>

      <Text style={[styles.title, !lesson.unlocked && styles.lockedText]}>
        {lesson.unlocked ? lesson.title : `🔒 ${lesson.title}`}
      </Text>

      <Text style={styles.desc} numberOfLines={2}>
        {lesson.description}
      </Text>

      <View style={styles.bottomRow}>
        <Text style={styles.stars}>
          {'★'.repeat(lesson.stars) + '☆'.repeat(3 - lesson.stars)}
        </Text>
        <View style={[styles.playBtn, !lesson.unlocked && styles.lockedBtn]}>
          <Text style={styles.playText}>{lesson.unlocked ? 'Chơi Ngay 🎮' : 'Chưa Mở'}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
  },
  lockedCard: {
    backgroundColor: COLORS.surfaceDisabled,
    opacity: 0.7,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeWrap: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: COLORS.textBrand,
    fontSize: 12,
    fontWeight: 'bold',
  },
  xpText: {
    color: COLORS.warningText,
    fontWeight: 'bold',
    fontSize: 13,
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.text,
    marginVertical: 6,
  },
  lockedText: {
    color: COLORS.textLight,
  },
  desc: {
    fontSize: 13,
    color: COLORS.textLight,
    lineHeight: 18,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.inputBackground,
  },
  stars: {
    fontSize: 18,
    color: COLORS.warningText,
    letterSpacing: 2,
  },
  playBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  lockedBtn: {
    backgroundColor: COLORS.disabledBackground,
  },
  playText: {
    color: COLORS.onPrimary,
    fontWeight: 'bold',
    fontSize: 12,
  },
});