import React, {
  useCallback,
  useState,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import {
  router,
  useFocusEffect,
} from 'expo-router';

import { getLessons } from '../../services/lessonService';
import {
  getMyAttempts,
  getMyProgress,
  type LessonAttempt,
  type UserProgress,
} from '../../services/progressService';

import PixelBadgeBoard from '../../components/badges/PixelBadgeBoard';
import { COLORS } from '../../constants/theme';
import { styles } from './ProgressScreen.styles';

export default function ProgressScreen() {
  const [progress, setProgress] =
    useState<UserProgress[]>([]);
  const [attempts, setAttempts] =
    useState<LessonAttempt[]>([]);
  const [totalLessonsCount, setTotalLessonsCount] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState('');

  const loadProgress = async () => {
    try {
      setError('');

      const [data, attemptsData, lessonsData] = await Promise.all([
        getMyProgress(),
        getMyAttempts().catch(() => [] as LessonAttempt[]),
        getLessons().catch(() => []),
      ]);

      setProgress(data);
      setAttempts(attemptsData);
      setTotalLessonsCount(lessonsData.length);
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

  const totalScore = progress.reduce(
    (total, item) =>
      total + (item.score ?? item.correctAnswers ?? 0),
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
          (totalScore /
            totalQuestions) *
            100
        )
      : 0;

  const overviewDenominator =
    totalLessonsCount > 0 ? totalLessonsCount : progress.length;

  const progressPercent =
    overviewDenominator > 0
      ? Math.min(
          100,
          Math.round(
            (completedLessons /
              overviewDenominator) *
              100
          )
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
                {overviewDenominator > 0
                  ? `${completedLessons}/${overviewDenominator} bài đã hoàn thành • Đạt ≥ 85% để lấy 3 ⭐`
                  : `${completedLessons} bài đã hoàn thành`}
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
                  const effectiveScore =
                    item.score ?? item.correctAnswers ?? 0;

                  const percentage =
                    item.totalQuestions > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (effectiveScore /
                              item.totalQuestions) *
                              100
                          )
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

            {/* ATTEMPT HISTORY */}
            <View style={styles.lessonSection}>
              <Text style={styles.sectionTitle}>
                🕒 Lịch sử làm bài gần đây ({attempts.length})
              </Text>

              {attempts.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyText}>
                    Chưa có lượt làm bài nào được ghi nhận.
                  </Text>
                </View>
              ) : (
                attempts.slice(0, 15).map((att) => {
                  const pct =
                    att.total > 0
                      ? Math.round((att.score / att.total) * 100)
                      : 0;
                  const starsText =
                    att.stars > 0
                      ? '⭐'.repeat(att.stars) + '☆'.repeat(3 - att.stars)
                      : '';
                  return (
                    <View key={att.id} style={styles.attemptCard}>
                      <View style={styles.attemptTop}>
                        <Text style={styles.attemptTitle} numberOfLines={1}>
                          {att.lesson?.title || 'Bài học'}
                        </Text>
                        <Text style={styles.attemptStars}>{starsText}</Text>
                      </View>
                      <View style={styles.attemptMetaRow}>
                        <Text style={styles.attemptMeta}>
                          Điểm: {Number(att.score.toFixed(2))}/{att.total} ({pct}%)
                        </Text>
                        <Text style={styles.xpText}>+{att.xpEarned} XP</Text>
                      </View>
                      <Text style={styles.completedAtText}>
                        {new Date(att.createdAt).toLocaleString('vi-VN')}
                      </Text>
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
