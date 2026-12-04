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

import {
  getMyProgress,
  UserProgress,
} from '../../services/progressService';

import PixelBadgeBoard from '../../components/badges/PixelBadgeBoard';
import { COLORS } from '../../constants/theme';
import { styles } from './ProgressScreen.styles';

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
          'KhÃ´ng thá»ƒ táº£i tiáº¿n Ä‘á»™ há»c táº­p'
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
          Äang táº£i tiáº¿n Ä‘á»™...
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
            â€¹
          </Text>
        </Pressable>

        <Text style={styles.headerTitle}>
          Tiáº¿n Ä‘á»™ há»c táº­p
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
              ðŸ˜¿
            </Text>

            <Text style={styles.errorTitle}>
              KhÃ´ng thá»ƒ táº£i dá»¯ liá»‡u
            </Text>

            <Text style={styles.errorText}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={loadProgress}
            >
              <Text style={styles.retryText}>
                Thá»­ láº¡i
              </Text>
            </Pressable>

          </View>
        ) : (
          <>

            {/* HERO */}
            <View style={styles.heroCard}>

              <Text style={styles.heroEmoji}>
                ðŸ“š
              </Text>

              <View style={styles.heroInfo}>

                <Text style={styles.heroTitle}>
                  HÃ nh trÃ¬nh há»c táº­p
                </Text>

                <Text style={styles.heroSubtitle}>
                  Cá»‘ gáº¯ng thÃªm má»™t chÃºt má»—i ngÃ y nhÃ©!
                </Text>

              </View>

            </View>

            {/* STATS */}
            <View style={styles.statsGrid}>

              {/* XP */}
              <View style={styles.statCard}>

                <Text style={styles.statEmoji}>
                  â­
                </Text>

                <Text style={styles.statValue}>
                  {totalXP}
                </Text>

                <Text style={styles.statLabel}>
                  XP Ä‘áº¡t Ä‘Æ°á»£c
                </Text>

              </View>

              {/* COMPLETED */}
              <View style={styles.statCard}>

                <Text style={styles.statEmoji}>
                  ðŸ“–
                </Text>

                <Text style={styles.statValue}>
                  {completedLessons}
                </Text>

                <Text style={styles.statLabel}>
                  BÃ i hoÃ n thÃ nh
                </Text>

              </View>

              {/* ACCURACY */}
              <View style={styles.statCard}>

                <Text style={styles.statEmoji}>
                  ðŸŽ¯
                </Text>

                <Text style={styles.statValue}>
                  {accuracy}%
                </Text>

                <Text style={styles.statLabel}>
                  Äá»™ chÃ­nh xÃ¡c
                </Text>

              </View>

              {/* QUESTIONS */}
              <View style={styles.statCard}>

                <Text style={styles.statEmoji}>
                  ðŸ“
                </Text>

                <Text style={styles.statValue}>
                  {totalQuestions}
                </Text>

                <Text style={styles.statLabel}>
                  CÃ¢u Ä‘Ã£ lÃ m
                </Text>

              </View>

            </View>

            {/* OVERVIEW */}
            <View style={styles.progressCard}>

              <View style={styles.sectionHeader}>

                <Text style={styles.sectionTitle}>
                  Tá»•ng quan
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
                {completedLessons} bÃ i Ä‘Ã£ hoÃ n thÃ nh
              </Text>

            </View>

            {/* HUY HIá»†U PIXEL VINH DANH */}
            <PixelBadgeBoard
              totalXP={totalXP}
              completedCount={completedLessons}
              accuracy={accuracy}
            />

            {/* LESSON SECTION */}
            <View style={styles.lessonSection}>

              <Text style={styles.sectionTitle}>
                BÃ i há»c Ä‘Ã£ thá»±c hiá»‡n
              </Text>

              {/* EMPTY */}
              {progress.length === 0 ? (

                <View style={styles.emptyCard}>

                  <Text style={styles.emptyEmoji}>
                    ðŸŒ±
                  </Text>

                  <Text style={styles.emptyTitle}>
                    ChÆ°a cÃ³ tiáº¿n Ä‘á»™
                  </Text>

                  <Text style={styles.emptyText}>
                    HÃ£y báº¯t Ä‘áº§u má»™t bÃ i há»c Ä‘á»ƒ
                    theo dÃµi káº¿t quáº£ cá»§a báº¡n.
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
                      Báº¯t Ä‘áº§u há»c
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
                              ? 'âœ“'
                              : 'ðŸ“˜'}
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
                              'BÃ i há»c khÃ´ng xÃ¡c Ä‘á»‹nh'}
                          </Text>

                          {/* SUBJECT + GRADE */}
                          <Text
                            style={
                              styles.lessonScore
                            }
                          >
                            {item.lesson?.subjectId ||
                              'MÃ´n há»c'}{' '}
                            â€¢{' '}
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
                            {item.totalQuestions} cÃ¢u Ä‘Ãºng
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
                            ? 'ÄÃ£ hoÃ n thÃ nh'
                            : 'Äang há»c'}
                        </Text>

                      </View>

                      {/* COMPLETED DATE */}
                      {item.completedAt ? (
                        <Text
                          style={
                            styles.completedAtText
                          }
                        >
                          HoÃ n thÃ nh:{' '}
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
