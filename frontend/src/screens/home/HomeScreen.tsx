import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import GradeCard from '../../components/curriculum/GradeCard';
import LeaderboardModal from '../../components/leaderboard/LeaderboardModal';
import GamificationCard from '../../components/ui/GamificationCard';
import { evaluatePixelBadges } from '../../constants/badges';
import { GRADES, type GradeConfig, type GradeName } from '../../constants/curriculum';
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
import { useAuth } from '../../contexts/AuthContext';
import { getLessons, type Lesson } from '../../services/lessonService';
import { getMyGameScores } from '../../services/gameService';
import { getProfile, type UserProfile } from '../../services/authService';
import {
  getMyProgress,
  getProgressSummary,
  type ProgressSummary,
  type UserProgress,
} from '../../services/progressService';

export default function HomeScreen() {
  const { session, logout } = useAuth();
  const { width } = useWindowDimensions();

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [gamePoints, setGamePoints] = useState(0);
  const [leaderboardVisible, setLeaderboardVisible] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<GradeName>(
    (session?.user?.user_metadata?.grade as GradeName) || 'Lớp 1',
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [lessonsData, progressData, gameScoreData, summaryData, profileData] = await Promise.all([
        getLessons(),
        getMyProgress().catch(() => [] as UserProgress[]),
        getMyGameScores().catch(() => ({ scores: [], totalBestScore: 0 })),
        getProgressSummary().catch(() => null),
        getProfile().catch(() => null),
      ]);
      setLessons(lessonsData);
      setProgress(progressData);
      setGamePoints(gameScoreData.totalBestScore || 0);
      setSummary(summaryData);
      setProfile(profileData);
    } catch (err: any) {
      console.error('HomeScreen loadData error:', err);
      setError(err?.message || 'Không thể tải dữ liệu học tập.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    void loadData();
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleSelectGrade = (grade: GradeConfig) => {
    setSelectedGrade(grade.grade);
    router.push({
      pathname: '/(tabs)/lessons',
      params: { grade: grade.grade },
    });
  };

  const lessonCountByGrade = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const lesson of lessons) {
      const g = lesson.grade || 'Lớp 1';
      counts[g] = (counts[g] || 0) + 1;
    }
    return counts;
  }, [lessons]);

  const stats = useMemo(() => {
    const completedLessons = progress.filter((item) => item.completed).length;
    const totalScore = progress.reduce(
      (sum, item) => sum + (item.score ?? item.correctAnswers ?? 0),
      0,
    );
    const totalQuestions = progress.reduce((sum, item) => sum + (item.totalQuestions || 0), 0);
    const totalXP = progress.reduce((sum, item) => sum + (item.xpEarned || 0), 0);
    const accuracy =
      totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;
    const badges = evaluatePixelBadges({
      totalXP,
      completedCount: completedLessons,
      accuracy,
    });
    return { completedLessons, totalScore, totalXP, accuracy, badges };
  }, [progress]);

  const studentName = useMemo(() => {
    const meta = session?.user?.user_metadata;
    const raw =
      profile?.nickname ||
      profile?.fullName ||
      meta?.nickname ||
      meta?.full_name ||
      '';
    return typeof raw === 'string' && raw.trim() ? raw.trim() : 'bé';
  }, [profile, session]);

  const studentAvatar =
    profile?.avatar || session?.user?.user_metadata?.avatar || '🐷';

  const cardWidth = width >= 960 ? '18.5%' : width >= 640 ? '31.5%' : '48%';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.innerContainer}>
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Image
                source={require('../../../assets/images/logo.jpg')}
                style={styles.logo}
              />
              <View style={{ flexShrink: 1 }}>
                <Text style={styles.welcome} numberOfLines={1}>
                  Xin chào, {studentAvatar} {studentName}! 👋
                </Text>
                <Text style={styles.appName}>PixelEdu 🎮</Text>
              </View>
            </View>

            <View style={styles.headerRight}>
              <Pressable
                onPress={() => router.push('/(tabs)/progress')}
                accessibilityRole="button"
                accessibilityLabel="Xem danh hiệu"
                style={({ pressed }) => [
                  styles.rankHeaderPill,
                  {
                    backgroundColor: ACCENT_THEMES[stats.badges.currentRank.colorKey].badgeBg,
                    borderColor: ACCENT_THEMES[stats.badges.currentRank.colorKey].border,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.rankHeaderText,
                    { color: ACCENT_THEMES[stats.badges.currentRank.colorKey].text },
                  ]}
                  numberOfLines={1}
                >
                  {stats.badges.currentRank.icon} {stats.badges.currentRank.title}
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
                onPress={() => void handleLogout()}
                accessibilityRole="button"
                accessibilityLabel="Đăng xuất"
              >
                <Text style={styles.logoutText}>↪</Text>
              </Pressable>
            </View>
          </View>

          {/* WELCOME CARD */}
          <View style={styles.welcomeCard}>
            <View style={styles.welcomeTextWrap}>
              <Text style={styles.welcomeTitle}>Hôm nay {studentName} học gì? 🌸</Text>
              <Text style={styles.welcomeDescription}>
                Chọn lớp học bên dưới để khám phá các môn học và tích lũy XP nhé!
              </Text>
            </View>
            <Text style={styles.mascot}>🎓</Text>
          </View>

          <GamificationCard summary={summary} />

          {/* SMART SUGGESTION BANNER */}
          <Pressable
            onPress={() => {
              if (summary?.dailyGoal?.reached) {
                router.push('/(tabs)/games');
              } else {
                router.push({
                  pathname: '/(tabs)/lessons',
                  params: { grade: selectedGrade },
                });
              }
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.suggestionBanner,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.suggestionIcon}>
              {summary?.dailyGoal?.reached ? '🎉' : '💡'}
            </Text>
            <Text style={styles.suggestionText}>
              {summary?.dailyGoal?.reached
                ? 'Tuyệt vời! Bé đã đạt mục tiêu hôm nay — thử thách Pixel Trò Chơi nhé!'
                : `Gợi ý hôm nay: Làm thêm ${Math.max(1, (summary?.dailyGoal?.target ?? 2) - (summary?.dailyGoal?.completed ?? 0))} bài ${selectedGrade} để giữ chuỗi ngày học!`}
            </Text>
            <Text style={styles.suggestionCta}>
              {summary?.dailyGoal?.reached ? 'Chơi ›' : 'Học ngay ›'}
            </Text>
          </Pressable>

          {/* PIXEL GAMES SHORTCUT */}
          <Pressable
            onPress={() => router.push('/(tabs)/games')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.honorStrip,
              {
                backgroundColor: ACCENT_THEMES.purple.cardBg,
                borderColor: ACCENT_THEMES.purple.border,
                marginTop: 0,
                marginBottom: SPACING.xl,
              },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.honorIcon}>🎮</Text>
            <View style={styles.honorInfo}>
              <Text style={styles.honorTitle}>Pixel Trò Chơi (Lớp 1–5)</Text>
              <Text style={styles.honorSub}>
                Nối từ, điền từ, xếp thẻ, nhanh tay nhanh mắt, lật thẻ, đoán từ vựng & quiz
              </Text>
            </View>
            <Text style={styles.achievementLink}>Chơi ngay ›</Text>
          </Pressable>

          {/* GRADE SELECTION */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Chọn lớp để bắt đầu 📚</Text>
            <Text style={styles.sectionSubtitle}>
              Chương trình gồm 5 khối lớp từ Lớp 1 đến Lớp 5
            </Text>
          </View>

          {loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.loadingText}>Đang tải chương trình học...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorCard}>
              <Text style={styles.errorIcon}>😿</Text>
              <Text style={styles.errorTitle}>Không tải được dữ liệu</Text>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable style={styles.retryButton} onPress={() => void loadData()}>
                <Text style={styles.retryText}>Thử lại</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.gradeGrid}>
              {GRADES.map((grade) => (
                <GradeCard
                  key={grade.id}
                  grade={grade}
                  lessonCount={lessonCountByGrade[grade.grade] || 0}
                  isCurrentGrade={selectedGrade === grade.grade}
                  ctaLabel="Vào học →"
                  onPress={handleSelectGrade}
                  style={{ width: cardWidth }}
                />
              ))}
            </View>
          )}

          {/* ACHIEVEMENTS / STATS */}
          <View style={styles.achievementCard}>
            <View style={styles.achievementHeader}>
              <Text style={styles.achievementTitle}>🏆 Bảng thành tích của bạn</Text>
              <View style={{ flexDirection: 'row', gap: SPACING.md, alignItems: 'center' }}>
                <Pressable
                  onPress={() => setLeaderboardVisible(true)}
                  accessibilityRole="button"
                >
                  <Text style={styles.achievementLink}>🏅 Xếp hạng</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/(tabs)/progress')}
                  accessibilityRole="button"
                >
                  <Text style={styles.achievementLink}>Chi tiết ›</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: COLORS.secondaryLight }]}>
                <Text style={styles.statIcon}>📚</Text>
                <Text style={[styles.statValue, { color: COLORS.secondaryText }]}>
                  {stats.completedLessons}
                </Text>
                <Text style={styles.statLabel}>Bài hoàn thành</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: COLORS.warningLight }]}>
                <Text style={styles.statIcon}>⭐</Text>
                <Text style={[styles.statValue, { color: COLORS.warningText }]}>
                  {stats.totalXP}
                </Text>
                <Text style={styles.statLabel}>XP Bài học</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: COLORS.infoLight }]}>
                <Text style={styles.statIcon}>🎮</Text>
                <Text style={[styles.statValue, { color: COLORS.infoText }]}>
                  {gamePoints}
                </Text>
                <Text style={styles.statLabel}>Điểm Trò chơi</Text>
              </View>
            </View>

            {/* PIXEL BADGE HONOR STRIP */}
            <Pressable
              onPress={() => router.push('/(tabs)/progress')}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.honorStrip,
                {
                  backgroundColor: ACCENT_THEMES[stats.badges.currentRank.colorKey].cardBg,
                  borderColor: ACCENT_THEMES[stats.badges.currentRank.colorKey].border,
                },
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.honorIcon}>{stats.badges.currentRank.icon}</Text>
              <View style={styles.honorInfo}>
                <Text style={styles.honorTitle}>
                  Danh hiệu: {stats.badges.currentRank.title}
                </Text>
                <Text style={styles.honorSub}>
                  {stats.badges.earnedBadges.length}/{stats.badges.allBadges.length} Huy hiệu Pixel
                  {stats.badges.xpToNext > 0
                    ? ` • Còn ${stats.badges.xpToNext} XP lên cấp`
                    : ''}
                </Text>
              </View>
              <Text style={styles.achievementLink}>Xem ›</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <LeaderboardModal
        visible={leaderboardVisible}
        initialTab="lessons"
        onClose={() => setLeaderboardVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  innerContainer: {
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    flex: 1,
    minWidth: 0,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    flexShrink: 0,
  },
  rankHeaderPill: {
    maxWidth: 165,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: BORDERS.thin,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  rankHeaderText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '800',
  },
  suggestionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.infoLight,
    borderWidth: BORDERS.thin,
    borderColor: ACCENT_THEMES.blue.border,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  suggestionIcon: {
    fontSize: 18,
  },
  suggestionText: {
    flex: 1,
    ...TYPOGRAPHY.caption,
    color: COLORS.infoText,
    fontWeight: '600',
  },
  suggestionCta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textBrand,
    fontWeight: '800',
  },
  logo: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.md,
  },
  welcome: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  appName: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  logoutButton: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  pressed: {
    opacity: 0.85,
  },
  welcomeCard: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
    ...SHADOWS.md,
  },
  welcomeTextWrap: {
    flex: 1,
    paddingRight: SPACING.md,
  },
  welcomeTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.onPrimary,
    marginBottom: SPACING.xs,
  },
  welcomeDescription: {
    ...TYPOGRAPHY.label,
    color: COLORS.onPrimary,
  },
  mascot: {
    fontSize: 40,
  },
  sectionHeader: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.heading,
    color: COLORS.textHeading,
    marginBottom: SPACING.xxs,
  },
  sectionSubtitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
  },
  gradeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxxl,
    gap: SPACING.md,
  },
  loadingText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
  },
  errorCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.borderDanger,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  errorIcon: {
    fontSize: 36,
    marginBottom: SPACING.sm,
  },
  errorTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.dangerText,
    marginBottom: SPACING.xs,
  },
  errorText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  retryButton: {
    minHeight: TOUCH_TARGETS.comfortable,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
  achievementCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...SHADOWS.sm,
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  achievementTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  achievementLink: {
    ...TYPOGRAPHY.label,
    color: COLORS.textBrand,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  statCard: {
    flex: 1,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 22,
    marginBottom: SPACING.xs,
  },
  statValue: {
    ...TYPOGRAPHY.heading,
    marginBottom: SPACING.xxs,
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  honorStrip: {
    marginTop: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  honorIcon: {
    fontSize: 26,
  },
  honorInfo: {
    flex: 1,
  },
  honorTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  honorSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
});
