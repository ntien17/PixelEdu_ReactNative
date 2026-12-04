import React, {
  useCallback,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import {
  router,
  useFocusEffect,
} from 'expo-router';

import {
  getMyProgress,
  UserProgress,
} from '../../services/progressService';

import PixelBadgeBoard from '../../components/badges/PixelBadgeBoard';
import { COLORS, TOUCH_TARGETS } from '../../constants/theme';

export default function ProgressScreen() {
  const [progress, setProgress] =
    useState<UserProgress[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState('');

  const loadProgress = async () => {
    try {
      setError('');

      const data =
        await getMyProgress();

      setProgress(data);
    } catch (error: any) {
      console.error(
        'Load progress error:',
        error
      );

      setError(
        error?.message ||
          'Không thể tải tiến độ học tập'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadProgress();
  };

  /*
   * =========================
   * CALCULATE STATISTICS
   * =========================
   */

  const completedLessons =
    progress.filter(
      item => item.completed
    ).length;

  const totalXP = progress.reduce(
    (total, item) =>
      total + (item.xpEarned || 0),
    0
  );

  const totalCorrect = progress.reduce(
    (total, item) =>
      total + (item.correctAnswers || 0),
    0
  );

  const totalQuestions = progress.reduce(
    (total, item) =>
      total + (item.totalQuestions || 0),
    0
  );

  const accuracy =
    totalQuestions > 0
      ? Math.round(
          (totalCorrect /
            totalQuestions) *
            100
        )
      : 0;

  const progressPercent =
    progress.length > 0
      ? Math.round(
          (completedLessons /
            progress.length) *
            100
        )
      : 0;

  /*
   * =========================
   * LOADING
   * =========================
   */

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />

        <Text style={styles.loadingText}>
          Đang tải tiến độ...
        </Text>
      </View>
    );
  }

  /*
   * =========================
   * MAIN SCREEN
   * =========================
   */

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.replace('/(tabs)/home')}
          style={styles.backButton}
        >
          <Text style={styles.backText}>
            ‹
          </Text>
        </Pressable>

        <Text style={styles.headerTitle}>
          Tiến độ học tập
        </Text>

        <View style={styles.headerSpace} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.content
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      >

        {/* ERROR */}
        {error ? (
          <View style={styles.errorCard}>

            <Text style={styles.errorIcon}>
              😿
            </Text>

            <Text style={styles.errorTitle}>
              Không thể tải dữ liệu
            </Text>

            <Text style={styles.errorText}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={loadProgress}
            >
              <Text style={styles.retryText}>
                Thử lại
              </Text>
            </Pressable>

          </View>
        ) : (
          <>

            {/* HERO */}
            <View style={styles.heroCard}>

              <Text style={styles.heroEmoji}>
                📚
              </Text>

              <View style={styles.heroInfo}>

                <Text style={styles.heroTitle}>
                  Hành trình học tập
                </Text>

                <Text style={styles.heroSubtitle}>
                  Cố gắng thêm một chút mỗi ngày nhé!
                </Text>

              </View>

            </View>

            {/* STATS */}
            <View style={styles.statsGrid}>

              {/* XP */}
              <View style={styles.statCard}>

                <Text style={styles.statEmoji}>
                  ⭐
                </Text>

                <Text style={styles.statValue}>
                  {totalXP}
                </Text>

                <Text style={styles.statLabel}>
                  XP đạt được
                </Text>

              </View>

              {/* COMPLETED */}
              <View style={styles.statCard}>

                <Text style={styles.statEmoji}>
                  📖
                </Text>

                <Text style={styles.statValue}>
                  {completedLessons}
                </Text>

                <Text style={styles.statLabel}>
                  Bài hoàn thành
                </Text>

              </View>

              {/* ACCURACY */}
              <View style={styles.statCard}>

                <Text style={styles.statEmoji}>
                  🎯
                </Text>

                <Text style={styles.statValue}>
                  {accuracy}%
                </Text>

                <Text style={styles.statLabel}>
                  Độ chính xác
                </Text>

              </View>

              {/* QUESTIONS */}
              <View style={styles.statCard}>

                <Text style={styles.statEmoji}>
                  📝
                </Text>

                <Text style={styles.statValue}>
                  {totalQuestions}
                </Text>

                <Text style={styles.statLabel}>
                  Câu đã làm
                </Text>

              </View>

            </View>

            {/* OVERVIEW */}
            <View style={styles.progressCard}>

              <View style={styles.sectionHeader}>

                <Text style={styles.sectionTitle}>
                  Tổng quan
                </Text>

                <Text style={styles.percent}>
                  {progressPercent}%
                </Text>

              </View>

              <View style={styles.progressTrack}>

                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${progressPercent}%`,
                    },
                  ]}
                />

              </View>

              <Text style={styles.progressDescription}>
                {completedLessons} bài đã hoàn thành
              </Text>

            </View>

            {/* HUY HIỆU PIXEL VINH DANH */}
            <PixelBadgeBoard
              totalXP={totalXP}
              completedCount={completedLessons}
              accuracy={accuracy}
            />

            {/* LESSON SECTION */}
            <View style={styles.lessonSection}>

              <Text style={styles.sectionTitle}>
                Bài học đã thực hiện
              </Text>

              {/* EMPTY */}
              {progress.length === 0 ? (

                <View style={styles.emptyCard}>

                  <Text style={styles.emptyEmoji}>
                    🌱
                  </Text>

                  <Text style={styles.emptyTitle}>
                    Chưa có tiến độ
                  </Text>

                  <Text style={styles.emptyText}>
                    Hãy bắt đầu một bài học để
                    theo dõi kết quả của bạn.
                  </Text>

                  <Pressable
                    style={styles.startButton}
                    onPress={() =>
                      router.replace('/(tabs)/home')
                    }
                  >
                    <Text
                      style={
                        styles.startButtonText
                      }
                    >
                      Bắt đầu học
                    </Text>
                  </Pressable>

                </View>

              ) : (

                /*
                 * =========================
                 * LESSON LIST
                 * =========================
                 */

                progress.map(item => {

                  const percentage =
                    item.totalQuestions > 0
                      ? Math.round(
                          (item.correctAnswers /
                            item.totalQuestions) *
                            100
                        )
                      : 0;

                  return (
                    <View
                      key={item.id}
                      style={styles.lessonCard}
                    >

                      {/* TOP */}
                      <View
                        style={
                          styles.lessonTop
                        }
                      >

                        {/* ICON */}
                        <View
                          style={
                            styles.lessonIcon
                          }
                        >
                          <Text
                            style={
                              styles.lessonIconText
                            }
                          >
                            {item.completed
                              ? '✓'
                              : '📘'}
                          </Text>
                        </View>

                        {/* LESSON INFO */}
                        <View
                          style={
                            styles.lessonInfo
                          }
                        >

                          {/* LESSON TITLE */}
                          <Text
                            style={
                              styles.lessonTitle
                            }
                            numberOfLines={1}
                          >
                            {item.lesson?.title ||
                              'Bài học không xác định'}
                          </Text>

                          {/* SUBJECT + GRADE */}
                          <Text
                            style={
                              styles.lessonScore
                            }
                          >
                            {item.lesson?.subjectId ||
                              'Môn học'}{' '}
                            •{' '}
                            {item.lesson?.grade ||
                              ''}
                          </Text>

                          {/* QUESTIONS */}
                          <Text
                            style={
                              styles.lessonScore
                            }
                          >
                            {item.correctAnswers}/
                            {item.totalQuestions} câu đúng
                          </Text>

                        </View>

                        {/* PERCENT */}
                        <View
                          style={
                            styles.resultBadge
                          }
                        >
                          <Text
                            style={
                              styles.resultText
                            }
                          >
                            {percentage}%
                          </Text>
                        </View>

                      </View>

                      {/* PROGRESS BAR */}
                      <View
                        style={
                          styles.lessonProgressTrack
                        }
                      >

                        <View
                          style={[
                            styles.lessonProgressFill,
                            {
                              width: `${percentage}%`,
                            },
                          ]}
                        />

                      </View>

                      {/* BOTTOM */}
                      <View
                        style={
                          styles.lessonBottom
                        }
                      >

                        {/* XP */}
                        <Text
                          style={
                            styles.xpText
                          }
                        >
                          +{item.xpEarned || 0} XP
                        </Text>

                        {/* STATUS */}
                        <Text
                          style={
                            styles.statusText
                          }
                        >
                          {item.completed
                            ? 'Đã hoàn thành'
                            : 'Đang học'}
                        </Text>

                      </View>

                      {/* COMPLETED DATE */}
                      {item.completedAt ? (
                        <Text
                          style={
                            styles.completedAtText
                          }
                        >
                          Hoàn thành:{' '}
                          {new Date(
                            item.completedAt
                          ).toLocaleDateString(
                            'vi-VN'
                          )}
                        </Text>
                      ) : null}

                    </View>
                  );
                })

              )}

            </View>

          </>
        )}

      </ScrollView>
    </View>
  );
}

/*
 * =========================
 * STYLES
 * =========================
 */

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: COLORS.textSecondary,
  },

  /* =========================
     HEADER
  ========================= */

  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backText: {
    fontSize: 36,
    color: COLORS.textBrand,
    lineHeight: 40,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },

  headerSpace: {
    width: 40,
  },

  /* =========================
     CONTENT
  ========================= */

  content: {
    padding: 16,
    paddingBottom: 40,
  },

  /* =========================
     HERO
  ========================= */

  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    marginBottom: 16,
  },

  heroEmoji: {
    fontSize: 42,
    marginRight: 14,
  },

  heroInfo: {
    flex: 1,
  },

  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },

  heroSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  /* =========================
     STATS
  ========================= */

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  statCard: {
    width: '48%',
    padding: 16,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  statEmoji: {
    fontSize: 25,
    marginBottom: 5,
  },

  statValue: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.textBrand,
  },

  statLabel: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  /* =========================
     OVERVIEW
  ========================= */

  progressCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },

  percent: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textBrand,
  },

  progressTrack: {
    height: 12,
    borderRadius: 10,
    backgroundColor: COLORS.progressTrack,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },

  progressDescription: {
    marginTop: 9,
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  /* =========================
     LESSON SECTION
  ========================= */

  lessonSection: {
    marginBottom: 20,
  },

  lessonCard: {
    marginTop: 12,
    padding: 15,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  lessonTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  lessonIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  lessonIconText: {
    fontSize: 18,
  },

  lessonInfo: {
    flex: 1,
  },

  lessonTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  lessonScore: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.textMuted,
  },

  resultBadge: {
    minWidth: 48,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  resultText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textBrand,
  },

  /* =========================
     LESSON PROGRESS
  ========================= */

  lessonProgressTrack: {
    height: 7,
    marginTop: 13,
    borderRadius: 10,
    backgroundColor: COLORS.progressTrack,
    overflow: 'hidden',
  },

  lessonProgressFill: {
    height: '100%',
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },

  /* =========================
     LESSON BOTTOM
  ========================= */

  lessonBottom: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  xpText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.warningText,
  },

  statusText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  completedAtText: {
    marginTop: 8,
    fontSize: 11,
    color: COLORS.textMuted,
  },

  /* =========================
     EMPTY
  ========================= */

  emptyCard: {
    marginTop: 12,
    padding: 25,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  emptyEmoji: {
    fontSize: 42,
    marginBottom: 10,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },

  emptyText: {
    marginTop: 6,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },

  startButton: {
    minWidth: TOUCH_TARGETS.comfortable,
    minHeight: TOUCH_TARGETS.comfortable,
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
  },

  startButtonText: {
    color: COLORS.onPrimary,
    fontWeight: '800',
  },

  /* =========================
     ERROR
  ========================= */

  errorCard: {
    padding: 20,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },

  errorIcon: {
    fontSize: 38,
    marginBottom: 8,
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.dangerText,
  },

  errorText: {
    marginTop: 8,
    textAlign: 'center',
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  retryButton: {
    minWidth: TOUCH_TARGETS.comfortable,
    minHeight: TOUCH_TARGETS.comfortable,
    marginTop: 15,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },

  retryText: {
    color: COLORS.onPrimary,
    fontWeight: '700',
  },

});

