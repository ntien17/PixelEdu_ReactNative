import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';

import { COLORS, TOUCH_TARGETS } from '../../constants/theme';
import {
  getLessonById,
  Lesson,
} from '../../services/lessonService';

export default function LessonDetailScreen() {
  const { id } = useLocalSearchParams<{
    id?: string;
  }>();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLesson = useCallback(async () => {
    if (!id) {
      setError('Không tìm thấy mã bài học.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const data = await getLessonById(id);

      setLesson(data);
    } catch (error: any) {
      console.error(
        'LessonDetailScreen error:',
        error
      );

      setError(
        error?.message ||
          'Không thể tải thông tin bài học.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      void loadLesson();
    }, [loadLesson]),
  );

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/lessons');
  };

  const unlocked = lesson ? (lesson.isUnlocked ?? lesson.unlocked) : false;

  const handleStartLesson = () => {
    if (!lesson || !unlocked) return;

    router.push({ pathname: '/lesson/learn/[id]', params: { id: lesson.id } });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />

          <Text style={styles.loadingText}>
            Đang tải bài học...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !lesson) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <View style={styles.errorIcon}>
            <Text style={styles.errorIconText}>
              !
            </Text>
          </View>

          <Text style={styles.errorTitle}>
            Không thể tải bài học
          </Text>

          <Text style={styles.errorText}>
            {error || 'Bài học không tồn tại.'}
          </Text>

          <Pressable
            style={styles.backButton}
            onPress={handleBack}
          >
            <Text style={styles.backButtonText}>
              Quay lại
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [
              styles.backIconButton,
              pressed && styles.pressed,
            ]}
            onPress={handleBack}
          >
            <Text style={styles.backIcon}>
              ‹
            </Text>
          </Pressable>

          <Text style={styles.headerTitle}>
            Chi tiết bài học
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        {/* LESSON HERO */}
        <View style={styles.heroCard}>
          <View style={styles.lessonIcon}>
            <Text style={styles.lessonIconText}>
              📚
            </Text>
          </View>

          <Text style={styles.lessonTitle}>
            {lesson.title}
          </Text>

          <Text style={styles.lessonSubject}>
            {lesson.subjectId}
          </Text>

          <View style={styles.badgeRow}>
            <View style={styles.infoBadge}>
              <Text style={styles.infoBadgeText}>
                {lesson.grade}
              </Text>
            </View>

            <View style={styles.infoBadge}>
              <Text style={styles.infoBadgeText}>
                ⭐ {lesson.stars}
              </Text>
            </View>

            <View style={styles.xpBadge}>
              <Text style={styles.xpBadgeText}>
                +{lesson.rewardXP} XP
              </Text>
            </View>
          </View>
        </View>

        {/* DESCRIPTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            📖 Giới thiệu
          </Text>

          <View style={styles.descriptionCard}>
            <Text style={styles.description}>
              {lesson.description ||
                'Chưa có mô tả cho bài học này.'}
            </Text>
          </View>
        </View>

        {/* INFORMATION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            🎯 Thông tin bài học
          </Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                Môn học
              </Text>

              <Text style={styles.infoValue}>
                {lesson.subjectId}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                Khối lớp
              </Text>

              <Text style={styles.infoValue}>
                {lesson.grade}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                Phần thưởng
              </Text>

              <Text style={styles.infoValue}>
                +{lesson.rewardXP} XP
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>
                Trạng thái
              </Text>

              <Text
                style={[
                  styles.infoValue,
                  unlocked
                    ? styles.unlocked
                    : styles.locked,
                ]}
              >
                {unlocked
                  ? 'Đã mở khóa'
                  : 'Chưa mở khóa'}
              </Text>
            </View>
          </View>
        </View>

        {!unlocked && lesson.lockReason ? (
          <View style={styles.lockReasonBanner}>
            <Text style={styles.lockReasonTitle}>🔒 Chưa mở khóa</Text>
            <Text style={styles.lockReasonText}>{lesson.lockReason}</Text>
          </View>
        ) : null}

        {/* START BUTTON */}
        <Pressable
          style={({ pressed }) => [
            styles.startButton,
            !unlocked &&
              styles.startButtonDisabled,
            pressed && styles.pressed,
          ]}
          onPress={handleStartLesson}
          disabled={!unlocked}
        >
          <Text style={styles.startButtonText}>
            {unlocked
              ? '🚀 Bắt đầu học'
              : '🔒 Bài học chưa mở khóa'}
          </Text>
        </Pressable>

        <Text style={styles.footerText}>
          Học thật vui và nhận thật nhiều XP nhé! 💗
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  container: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  backIconButton: {
    width: TOUCH_TARGETS.minimum,
    height: TOUCH_TARGETS.minimum,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  backIcon: {
    fontSize: 34,
    lineHeight: 36,
    color: COLORS.text,
    marginTop: -3,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },

  headerSpacer: {
    width: 44,
  },

  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 5,
  },

  lessonIcon: {
    width: 82,
    height: 82,
    borderRadius: 28,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },

  lessonIconText: {
    fontSize: 42,
  },

  lessonTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 31,
  },

  lessonSubject: {
    marginTop: 6,
    fontSize: 15,
    color: COLORS.textLight,
    fontWeight: '600',
  },

  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
  },

  infoBadge: {
    backgroundColor: COLORS.surfaceSelected,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },

  infoBadgeText: {
    color: COLORS.textHeading,
    fontSize: 13,
    fontWeight: '700',
  },

  xpBadge: {
    backgroundColor: COLORS.warning,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },

  xpBadgeText: {
    color: COLORS.warningText,
    fontSize: 13,
    fontWeight: '800',
  },

  section: {
    marginTop: 24,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 10,
  },

  descriptionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  description: {
    color: COLORS.textLight,
    fontSize: 15,
    lineHeight: 23,
  },

  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  infoRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  infoLabel: {
    color: COLORS.textLight,
    fontSize: 14,
  },

  infoValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    maxWidth: '55%',
    textAlign: 'right',
  },

  unlocked: {
    color: COLORS.successText,
  },

  locked: {
    color: COLORS.dangerText,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  startButton: {
    height: 56,
    marginTop: 28,
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },

  startButtonDisabled: {
    backgroundColor: COLORS.disabledBackground,
    shadowOpacity: 0,
    elevation: 0,
  },

  startButtonText: {
    color: COLORS.onPrimary,
    fontSize: 17,
    fontWeight: '800',
  },

  footerText: {
    textAlign: 'center',
    color: COLORS.textLight,
    fontSize: 13,
    marginTop: 16,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },

  loadingText: {
    marginTop: 12,
    color: COLORS.textLight,
    fontSize: 14,
  },

  errorIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.dangerLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },

  errorIconText: {
    color: COLORS.dangerText,
    fontSize: 30,
    fontWeight: '800',
  },

  errorTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },

  errorText: {
    color: COLORS.textLight,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },

  backButton: {
    minWidth: TOUCH_TARGETS.comfortable,
    minHeight: TOUCH_TARGETS.comfortable,
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
  },

  backButtonText: {
    color: COLORS.onPrimary,
    fontSize: 15,
    fontWeight: '700',
  },

  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  lockReasonBanner: {
    backgroundColor: COLORS.warningLight,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.warning,
    padding: 14,
    marginBottom: 14,
  },

  lockReasonTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.warningText,
    marginBottom: 4,
  },

  lockReasonText: {
    fontSize: 13,
    color: COLORS.warningText,
    lineHeight: 19,
  },
});
