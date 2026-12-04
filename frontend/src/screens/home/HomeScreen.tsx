import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { COLORS, TOUCH_TARGETS } from '../../constants/theme';
import {
  getLessons,
  Lesson,
} from '../../services/lessonService';
import { useAuth } from '../../contexts/AuthContext';

export default function HomeScreen() {
  const { logout } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadLessons = async () => {
    try {
      setError('');

      const data = await getLessons();

      setLessons(data);
    } catch (error: any) {
      console.error(
        'HomeScreen loadLessons error:',
        error,
      );

      setError(
        error?.message ||
          'Không thể tải danh sách bài học.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadLessons();
    }, []),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadLessons();
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error(
        'Logout error:',
        error,
      );
    }
  };

  const renderLesson = (lesson: Lesson) => {
    return (
      <Pressable
        key={lesson.id}
        style={({ pressed }) => [
          styles.lessonCard,
          pressed && styles.lessonPressed,
        ]}
        onPress={() => {
          router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } });
        }}
      >
        <View style={styles.lessonIcon}>
          <Text style={styles.lessonIconText}>
            {lesson.badge || '📚'}
          </Text>
        </View>

        <View style={styles.lessonContent}>
          <Text
            style={styles.lessonTitle}
            numberOfLines={2}
          >
            {lesson.title}
          </Text>

          <Text style={styles.lessonInfo}>
            {lesson.subjectId} • {lesson.grade}
          </Text>

          {lesson.description ? (
            <Text
              style={styles.lessonDescription}
              numberOfLines={2}
            >
              {lesson.description}
            </Text>
          ) : null}

          <View style={styles.lessonBottom}>
            <Text style={styles.xp}>
              ⭐ {lesson.rewardXP} XP
            </Text>

            <Text style={styles.stars}>
              🌟 {lesson.stars}
            </Text>
          </View>
        </View>

        <View style={styles.lessonStatus}>
          <Text style={styles.statusText}>
            {lesson.unlocked
              ? '▶'
              : '🔒'}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image
              source={require('../../../assets/images/logo.jpg')}
              style={styles.logo}
            />

            <View>
              <Text style={styles.welcome}>
                Xin chào bé! 👋
              </Text>

              <Text style={styles.appName}>
                PixelEdu 🎮
              </Text>
            </View>
          </View>

          <Pressable
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutText}>
              ↪
            </Text>
          </Pressable>
        </View>

        {/* WELCOME CARD */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeText}>
            <Text style={styles.welcomeTitle}>
              Hôm nay bé học gì? 🌸
            </Text>

            <Text style={styles.welcomeDescription}>
              Cùng học, chơi và tích lũy thật
              nhiều XP nhé!
            </Text>
          </View>

          <Text style={styles.mascot}>
            🎮
          </Text>
        </View>

        {/* STATS */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>
              ⭐
            </Text>

            <Text style={styles.statValue}>
              0
            </Text>

            <Text style={styles.statLabel}>
              XP hôm nay
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>
              📚
            </Text>

            <Text style={styles.statValue}>
              {lessons.length}
            </Text>

            <Text style={styles.statLabel}>
              Bài học
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>
              🏆
            </Text>

            <Text style={styles.statValue}>
              0
            </Text>

            <Text style={styles.statLabel}>
              Thành tích
            </Text>
          </View>
        </View>

        {/* PROGRESS BUTTON */}
        <Pressable
          style={({ pressed }) => [
            styles.progressButton,
            pressed && styles.progressButtonPressed,
          ]}
          onPress={() => router.push('/(tabs)/progress')}
        >
          <Text style={styles.progressButtonIcon}>
            📊
          </Text>

          <View style={styles.progressButtonInfo}>
            <Text style={styles.progressButtonTitle}>
              Tiến độ học tập
            </Text>

            <Text style={styles.progressButtonSubtitle}>
              Xem kết quả và XP của bạn
            </Text>
          </View>

          <Text style={styles.progressButtonArrow}>
            ›
          </Text>
        </Pressable>

        {/* LESSON SECTION */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Bài học của bé 📚
            </Text>

            <Text style={styles.sectionSubtitle}>
              Chọn một bài để bắt đầu!
            </Text>
          </View>
        </View>

        {/* LOADING */}
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator
              size="large"
              color={COLORS.primary}
            />

            <Text style={styles.loadingText}>
              Đang tải bài học... ⏳
            </Text>
          </View>
        ) : null}

        {/* ERROR */}
        {!loading && error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorIcon}>
              😿
            </Text>

            <Text style={styles.errorTitle}>
              Không tải được bài học
            </Text>

            <Text style={styles.errorText}>
              {error}
            </Text>

            <Pressable
              style={styles.retryButton}
              onPress={loadLessons}
            >
              <Text style={styles.retryText}>
                Thử lại
              </Text>
            </Pressable>
          </View>
        ) : null}

        {/* EMPTY */}
        {!loading &&
        !error &&
        lessons.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>
              📚
            </Text>

            <Text style={styles.emptyTitle}>
              Chưa có bài học
            </Text>

            <Text style={styles.emptyText}>
              Ba mẹ hãy thêm bài học cho bé nhé!
            </Text>
          </View>
        ) : null}

        {/* LESSON LIST */}
        {!loading && !error
          ? lessons.map(renderLesson)
          : null}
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
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 35,
  },

  /* =========================
     HEADER
  ========================= */

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  logo: {
    width: 58,
    height: 58,
    borderRadius: 16,
    resizeMode: 'cover',
    marginRight: 12,
  },

  welcome: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 2,
  },

  appName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.textHeading,
  },

  logoutButton: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: 21,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoutText: {
    fontSize: 22,
    color: COLORS.textBrand,
    fontWeight: 'bold',
  },

  /* =========================
     WELCOME CARD
  ========================= */

  welcomeCard: {
    minHeight: 125,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 22,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },

  welcomeText: {
    flex: 1,
    paddingRight: 10,
  },

  welcomeTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: COLORS.textHeading,
    marginBottom: 7,
  },

  welcomeDescription: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textLight,
  },

  mascot: {
    fontSize: 55,
  },

  /* =========================
     STATS
  ========================= */

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },

  statCard: {
    flex: 1,
    minHeight: 105,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },

  statIcon: {
    fontSize: 21,
    marginBottom: 3,
  },

  statValue: {
    fontSize: 19,
    fontWeight: 'bold',
    color: COLORS.textBrand,
  },

  statLabel: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 2,
    textAlign: 'center',
  },

  /* =========================
     PROGRESS BUTTON
  ========================= */

  progressButton: {
    minWidth: TOUCH_TARGETS.comfortable,
    minHeight: TOUCH_TARGETS.comfortable,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  progressButtonPressed: {
    opacity: 0.85,
    transform: [
      {
        scale: 0.985,
      },
    ],
  },

  progressButtonIcon: {
    fontSize: 28,
    marginRight: 12,
  },

  progressButtonInfo: {
    flex: 1,
  },

  progressButtonTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },

  progressButtonSubtitle: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.textMuted,
  },

  progressButtonArrow: {
    fontSize: 30,
    color: COLORS.textBrand,
  },

  /* =========================
     SECTION
  ========================= */

  sectionHeader: {
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 3,
  },

  /* =========================
     LESSON CARD
  ========================= */

  lessonCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },

  lessonPressed: {
    opacity: 0.85,
    transform: [
      {
        scale: 0.985,
      },
    ],
  },

  lessonIcon: {
    width: 55,
    height: 55,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  lessonIconText: {
    fontSize: 27,
  },

  lessonContent: {
    flex: 1,
  },

  lessonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  lessonInfo: {
    fontSize: 11,
    color: COLORS.textBrand,
    fontWeight: '600',
    marginTop: 3,
  },

  lessonDescription: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 4,
    lineHeight: 16,
  },

  lessonBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },

  xp: {
    fontSize: 11,
    color: COLORS.warningText,
    fontWeight: 'bold',
    marginRight: 12,
  },

  stars: {
    fontSize: 11,
    color: COLORS.textLight,
  },

  lessonStatus: {
    width: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },

  statusText: {
    fontSize: 19,
  },

  /* =========================
     LOADING
  ========================= */

  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 45,
  },

  loadingText: {
    color: COLORS.textLight,
    fontSize: 13,
    marginTop: 10,
  },

  /* =========================
     ERROR
  ========================= */

  errorCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
    alignItems: 'center',
  },

  errorIcon: {
    fontSize: 38,
    marginBottom: 8,
  },

  errorTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  errorText: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
  },

  retryButton: {
    minWidth: TOUCH_TARGETS.comfortable,
    minHeight: TOUCH_TARGETS.comfortable,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 25,
    paddingVertical: 10,
    marginTop: 14,
  },

  retryText: {
    color: COLORS.onPrimary,
    fontSize: 13,
    fontWeight: 'bold',
  },

  /* =========================
     EMPTY
  ========================= */

  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 28,
    alignItems: 'center',
  },

  emptyIcon: {
    fontSize: 45,
    marginBottom: 8,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  emptyText: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 5,
  },
});
