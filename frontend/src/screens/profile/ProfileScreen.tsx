import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import AvatarPickerModal from '../../components/profile/AvatarPickerModal';
import BadgesModal from '../../components/profile/BadgesModal';
import EditNameModal from '../../components/profile/EditNameModal';
import GradePickerModal from '../../components/profile/GradePickerModal';
import GamificationCard from '../../components/ui/GamificationCard';
import { evaluatePixelBadges } from '../../constants/badges';
import { getGradeConfig, type GradeName } from '../../constants/curriculum';
import { ACCENT_THEMES, COLORS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import {
  getProfile,
  updateProfile,
  type UserProfile,
} from '../../services/authService';
import {
  getMyAchievements,
  getMyProgress,
  getProgressSummary,
  type Achievement,
  type ProgressSummary,
  type UserProgress,
} from '../../services/progressService';
import { styles } from './ProfileScreen.styles';

type ActiveModal = 'avatar' | 'name' | 'grade' | 'badges' | null;

function formatJoinedDate(dateStr?: string | null): string {
  if (!dateStr) return 'Hôm nay';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'Hôm nay';
  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

export default function ProfileScreen() {
  const { session, logout, refreshSession } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [fullNameInput, setFullNameInput] = useState('');
  const [nicknameInput, setNicknameInput] = useState('');

  const loadProfileData = useCallback(async () => {
    try {
      setError('');
      const [profileData, progressData, summaryData, achievementsData] = await Promise.all([
        getProfile().catch(() => null),
        getMyProgress().catch(() => [] as UserProgress[]),
        getProgressSummary().catch(() => null),
        getMyAchievements().catch(() => [] as Achievement[]),
      ]);

      if (profileData) {
        setProfile(profileData);
      }
      setProgress(progressData);
      setSummary(summaryData);
      setAchievements(achievementsData);
    } catch (err: any) {
      setError(err?.message || 'Không thể tải thông tin hồ sơ.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadProfileData();
    }, [loadProfileData]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    void loadProfileData();
  };

  const displayMeta = session?.user?.user_metadata;
  const studentName =
    profile?.fullName ||
    displayMeta?.full_name ||
    session?.user?.email?.split('@')[0] ||
    'Học sinh';
  const nickname =
    profile?.nickname ||
    displayMeta?.nickname ||
    profile?.fullName ||
    displayMeta?.full_name ||
    studentName;
  const currentGrade = (profile?.grade || displayMeta?.grade || 'Lớp 1') as GradeName;
  const avatar = profile?.avatar || displayMeta?.avatar || '🐷';
  const email = profile?.email || session?.user?.email || '';
  const joinedDate = formatJoinedDate(profile?.createdAt || session?.user?.created_at);
  const studentId = profile?.id || session?.user?.id || 'pixeledu-student';
  const shortStudentId = `student-${studentId.slice(0, 12)}`;

  const stats = useMemo(() => {
    const completed = progress.filter((item) => item.completed);
    const totalXP = progress.reduce((sum, item) => sum + (item.xpEarned || 0), 0);
    const totalCorrect = progress.reduce((sum, item) => sum + (item.correctAnswers || 0), 0);
    const totalScore = progress.reduce((sum, item) => sum + (item.score || 0), 0);
    const totalQuestions = progress.reduce((sum, item) => sum + (item.totalQuestions || 0), 0);
    const accuracy =
      totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;

    const badges = completed
      .map((item) => ({
        id: item.lessonId,
        title: item.lesson?.title || 'Bài học',
        badge: item.lesson?.badge || '🏅',
        grade: item.lesson?.grade || currentGrade,
      }))
      .filter((item) => Boolean(item.badge));

    const pixelBadges = evaluatePixelBadges({
      totalXP,
      completedCount: completed.length,
      accuracy,
    });

    return {
      completedCount: completed.length,
      totalXP,
      totalCorrect,
      accuracy,
      badges,
      pixelBadges,
    };
  }, [progress, currentGrade]);

  const gradeConfig = getGradeConfig(currentGrade);
  const gradeAccent = ACCENT_THEMES[gradeConfig.colorKey];

  const handleSaveProfile = async (
    payload: { fullName?: string; nickname?: string; grade?: string; avatar?: string },
    message: string,
  ) => {
    if (saving) return;
    setSaving(true);
    setError('');
    setSuccessMsg('');
    try {
      const updated = await updateProfile(payload);
      setProfile(updated);
      await refreshSession();
      setActiveModal(null);
      setSuccessMsg(message);
    } catch (err: any) {
      setError(err?.message || 'Chưa thể cập nhật hồ sơ. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  const openNameModal = () => {
    setFullNameInput(studentName);
    setNicknameInput(nickname);
    setError('');
    setActiveModal('name');
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setError('');
    try {
      await logout();
    } catch {
      setError('Chưa thể đăng xuất. Vui lòng thử lại.');
    } finally {
      setLoggingOut(false);
    }
  };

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
          <View style={styles.pageHeader}>
            <Text style={styles.pageTitle}>👤 Hồ Sơ</Text>
            {loading ? <ActivityIndicator size="small" color={COLORS.primary} /> : null}
          </View>

          {!!error && (
            <View style={[styles.noticeBanner, styles.errorBanner]}>
              <Text style={styles.errorBannerText}>{error}</Text>
            </View>
          )}

          {!!successMsg && (
            <View style={[styles.noticeBanner, styles.successBanner]}>
              <Text style={styles.successBannerText}>{successMsg}</Text>
            </View>
          )}

          {/* STUDENT INFO CARD */}
          <View style={[styles.card, SHADOWS.sm]}>
            <View style={styles.profileHeader}>
              <Pressable
                onPress={() => setActiveModal('avatar')}
                accessibilityRole="button"
                accessibilityLabel="Đổi avatar"
                style={[styles.avatarCircle, { backgroundColor: ACCENT_THEMES.blue.badgeBg }]}
              >
                <Text style={styles.avatarEmoji}>{avatar}</Text>
              </Pressable>

              <View style={styles.profileIdentity}>
                <Text style={styles.studentName}>{nickname}</Text>
                <Text style={styles.studentRole}>
                  {stats.pixelBadges.currentRank.icon} {stats.pixelBadges.currentRank.title}
                </Text>
              </View>

              <View
                style={[
                  styles.gradeBadge,
                  { backgroundColor: gradeAccent.badgeBg, borderColor: gradeAccent.border },
                ]}
              >
                <Text style={[styles.gradeBadgeText, { color: gradeAccent.text }]}>
                  {gradeConfig.icon} {currentGrade}
                </Text>
              </View>
            </View>

            <View style={styles.infoList}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Tên hiển thị</Text>
                <Text style={styles.infoValue}>{studentName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Biệt danh</Text>
                <Text style={styles.infoValue}>{nickname}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Lớp học</Text>
                <Text style={styles.infoValue}>{currentGrade}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Ngày tham gia</Text>
                <Text style={styles.infoValue}>{joinedDate}</Text>
              </View>
              <View style={[styles.infoRow, styles.infoRowLast]}>
                <Text style={styles.infoLabel}>ID học sinh</Text>
                <Text style={styles.infoValue}>{shortStudentId}</Text>
              </View>
            </View>
          </View>

          {/* GAMIFICATION SUMMARY */}
          <GamificationCard summary={summary} compact />

          {/* LEARNING SHORTCUTS */}
          <View style={styles.menuGroup}>
            <MenuRow
              icon="🏆"
              iconBg={ACCENT_THEMES.orange.badgeBg}
              title="Bảng thành tích học tập"
              subtitle={`${stats.completedCount} bài hoàn thành • ${stats.totalXP} XP`}
              onPress={() => router.push('/(tabs)/progress')}
            />
            <MenuRow
              icon="📊"
              iconBg={ACCENT_THEMES.blue.badgeBg}
              title="Báo cáo học tập"
              subtitle={`Đúng ${stats.totalCorrect} câu • Độ chính xác ${stats.accuracy}%`}
              onPress={() => router.push('/(tabs)/progress')}
            />
            <MenuRow
              icon="📚"
              iconBg={ACCENT_THEMES.green.badgeBg}
              title="Chương trình học hiện tại"
              subtitle={`Xem các môn học của ${currentGrade}`}
              onPress={() =>
                router.push({ pathname: '/(tabs)/lessons', params: { grade: currentGrade } })
              }
            />
            <MenuRow
              icon="🏅"
              iconBg={ACCENT_THEMES.purple.badgeBg}
              title="Huy hiệu Pixel & Bộ sưu tập"
              subtitle={`${stats.pixelBadges.earnedBadges.length}/${stats.pixelBadges.allBadges.length} Huy hiệu Pixel • ${stats.badges.length} huy hiệu bài học`}
              onPress={() => setActiveModal('badges')}
            />
          </View>

          {/* SETTINGS CARD */}
          <View style={[styles.card, SHADOWS.sm]}>
            <Text style={styles.sectionTitle}>⚙️ Cài đặt</Text>

            <View style={styles.settingsList}>
              <MenuRow
                icon="🖼️"
                iconBg={ACCENT_THEMES.blue.badgeBg}
                title="Đổi avatar"
                subtitle={`Avatar hiện tại: ${avatar}`}
                onPress={() => setActiveModal('avatar')}
                compact
              />
              <MenuRow
                icon="✏️"
                iconBg={ACCENT_THEMES.orange.badgeBg}
                title="Đổi tên & biệt danh"
                subtitle={nickname}
                onPress={openNameModal}
                compact
              />
              <MenuRow
                icon="🎓"
                iconBg={ACCENT_THEMES.purple.badgeBg}
                title="Đổi lớp"
                subtitle={`Đang học ${currentGrade} — chọn lại nếu chưa đúng`}
                onPress={() => setActiveModal('grade')}
                compact
              />
              <View style={styles.staticRow}>
                <View style={[styles.rowIconBox, { backgroundColor: COLORS.warningLight }]}>
                  <Text style={styles.rowIconText}>📧</Text>
                </View>
                <View style={styles.rowContent}>
                  <Text style={styles.rowTitle}>Tài khoản</Text>
                  <Text style={styles.rowSubtitle}>{email || 'Chưa có email'}</Text>
                </View>
              </View>
              <MenuRow
                icon="🚪"
                iconBg={COLORS.dangerLight}
                title={loggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
                subtitle={`Dữ liệu học của ${nickname} vẫn được giữ`}
                onPress={() => void handleLogout()}
                danger
                compact
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <AvatarPickerModal
        visible={activeModal === 'avatar'}
        currentAvatar={avatar}
        saving={saving}
        onSelect={(item) => void handleSaveProfile({ avatar: item }, 'Đã cập nhật avatar mới!')}
        onClose={() => setActiveModal(null)}
      />

      <EditNameModal
        visible={activeModal === 'name'}
        fullName={fullNameInput}
        nickname={nicknameInput}
        saving={saving}
        onChangeFullName={setFullNameInput}
        onChangeNickname={setNicknameInput}
        onSave={() =>
          void handleSaveProfile(
            {
              fullName: fullNameInput.trim() || studentName,
              nickname: nicknameInput.trim() || fullNameInput.trim() || nickname,
            },
            'Đã cập nhật tên và biệt danh!',
          )
        }
        onClose={() => setActiveModal(null)}
      />

      <GradePickerModal
        visible={activeModal === 'grade'}
        currentGrade={currentGrade}
        saving={saving}
        onSelect={(grade) =>
          void handleSaveProfile({ grade }, `Đã chuyển sang ${grade}!`)
        }
        onClose={() => setActiveModal(null)}
      />

      <BadgesModal
        visible={activeModal === 'badges'}
        pixelBadges={stats.pixelBadges}
        lessonBadges={stats.badges}
        dbAchievements={achievements}
        onClose={() => setActiveModal(null)}
      />
    </SafeAreaView>
  );
}

interface MenuRowProps {
  icon: string;
  iconBg: string;
  title: string;
  subtitle: string;
  onPress: () => void;
  danger?: boolean;
  compact?: boolean;
}

function MenuRow({
  icon,
  iconBg,
  title,
  subtitle,
  onPress,
  danger = false,
  compact = false,
}: MenuRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.menuRow,
        compact ? styles.menuRowCompact : SHADOWS.sm,
        danger && styles.menuRowDanger,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.rowIconBox, { backgroundColor: iconBg }]}>
        <Text style={styles.rowIconText}>{icon}</Text>
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowTitle, danger && styles.rowTitleDanger]}>{title}</Text>
        <Text style={[styles.rowSubtitle, danger && styles.rowSubtitleDanger]} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <Text style={[styles.chevron, danger && styles.rowTitleDanger]}>›</Text>
    </Pressable>
  );
}

