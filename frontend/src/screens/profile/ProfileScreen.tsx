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
import { evaluatePixelBadges } from '../../constants/badges';
import { getGradeConfig, type GradeName } from '../../constants/curriculum';
import { ACCENT_THEMES, COLORS, SHADOWS } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import {
  getProfile,
  updateProfile,
  type UserProfile,
} from '../../services/authService';
import { getMyProgress, type UserProgress } from '../../services/progressService';
import { styles } from './ProfileScreen.styles';

type ActiveModal = 'avatar' | 'name' | 'grade' | 'badges' | null;

function formatJoinedDate(dateStr?: string | null): string {
  if (!dateStr) return 'HÃ´m nay';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return 'HÃ´m nay';
  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

export default function ProfileScreen() {
  const { session, logout, refreshSession } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<UserProgress[]>([]);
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
      const [profileData, progressData] = await Promise.all([
        getProfile().catch(() => null),
        getMyProgress().catch(() => [] as UserProgress[]),
      ]);

      if (profileData) {
        setProfile(profileData);
      }
      setProgress(progressData);
    } catch (err: any) {
      setError(err?.message || 'KhÃ´ng thá»ƒ táº£i thÃ´ng tin há»“ sÆ¡.');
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
    'Há»c sinh';
  const nickname =
    profile?.nickname ||
    displayMeta?.nickname ||
    profile?.fullName ||
    displayMeta?.full_name ||
    studentName;
  const currentGrade = (profile?.grade || displayMeta?.grade || 'Lá»›p 1') as GradeName;
  const avatar = profile?.avatar || displayMeta?.avatar || 'ðŸ·';
  const email = profile?.email || session?.user?.email || '';
  const joinedDate = formatJoinedDate(profile?.createdAt || session?.user?.created_at);
  const studentId = profile?.id || session?.user?.id || 'pixeledu-student';
  const shortStudentId = `student-${studentId.slice(0, 12)}`;

  const stats = useMemo(() => {
    const completed = progress.filter((item) => item.completed);
    const totalXP = progress.reduce((sum, item) => sum + (item.xpEarned || 0), 0);
    const totalCorrect = progress.reduce((sum, item) => sum + (item.correctAnswers || 0), 0);
    const totalQuestions = progress.reduce((sum, item) => sum + (item.totalQuestions || 0), 0);
    const accuracy =
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

    const badges = completed
      .map((item) => ({
        id: item.lessonId,
        title: item.lesson?.title || 'BÃ i há»c',
        badge: item.lesson?.badge || 'ðŸ…',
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
      setError(err?.message || 'ChÆ°a thá»ƒ cáº­p nháº­t há»“ sÆ¡. Vui lÃ²ng thá»­ láº¡i.');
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
      setError('ChÆ°a thá»ƒ Ä‘Äƒng xuáº¥t. Vui lÃ²ng thá»­ láº¡i.');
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
            <Text style={styles.pageTitle}>ðŸ‘¤ Há»“ SÆ¡</Text>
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
                accessibilityLabel="Äá»•i avatar"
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
                <Text style={styles.infoLabel}>TÃªn hiá»ƒn thá»‹</Text>
                <Text style={styles.infoValue}>{studentName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Biá»‡t danh</Text>
                <Text style={styles.infoValue}>{nickname}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Lá»›p há»c</Text>
                <Text style={styles.infoValue}>{currentGrade}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>NgÃ y tham gia</Text>
                <Text style={styles.infoValue}>{joinedDate}</Text>
              </View>
              <View style={[styles.infoRow, styles.infoRowLast]}>
                <Text style={styles.infoLabel}>ID há»c sinh</Text>
                <Text style={styles.infoValue}>{shortStudentId}</Text>
              </View>
            </View>
          </View>

          {/* LEARNING SHORTCUTS */}
          <View style={styles.menuGroup}>
            <MenuRow
              icon="ðŸ†"
              iconBg={ACCENT_THEMES.orange.badgeBg}
              title="Báº£ng thÃ nh tÃ­ch há»c táº­p"
              subtitle={`${stats.completedCount} bÃ i hoÃ n thÃ nh â€¢ ${stats.totalXP} XP`}
              onPress={() => router.push('/(tabs)/progress')}
            />
            <MenuRow
              icon="ðŸ“Š"
              iconBg={ACCENT_THEMES.blue.badgeBg}
              title="BÃ¡o cÃ¡o há»c táº­p"
              subtitle={`ÄÃºng ${stats.totalCorrect} cÃ¢u â€¢ Äá»™ chÃ­nh xÃ¡c ${stats.accuracy}%`}
              onPress={() => router.push('/(tabs)/progress')}
            />
            <MenuRow
              icon="ðŸ“š"
              iconBg={ACCENT_THEMES.green.badgeBg}
              title="ChÆ°Æ¡ng trÃ¬nh há»c hiá»‡n táº¡i"
              subtitle={`Xem cÃ¡c mÃ´n há»c cá»§a ${currentGrade}`}
              onPress={() =>
                router.push({ pathname: '/(tabs)/lessons', params: { grade: currentGrade } })
              }
            />
            <MenuRow
              icon="ðŸ…"
              iconBg={ACCENT_THEMES.purple.badgeBg}
              title="Huy hiá»‡u Pixel & Bá»™ sÆ°u táº­p"
              subtitle={`${stats.pixelBadges.earnedBadges.length}/${stats.pixelBadges.allBadges.length} Huy hiá»‡u Pixel â€¢ ${stats.badges.length} huy hiá»‡u bÃ i há»c`}
              onPress={() => setActiveModal('badges')}
            />
          </View>

          {/* SETTINGS CARD */}
          <View style={[styles.card, SHADOWS.sm]}>
            <Text style={styles.sectionTitle}>âš™ï¸ CÃ i Ä‘áº·t</Text>

            <View style={styles.settingsList}>
              <MenuRow
                icon="ðŸ–¼ï¸"
                iconBg={ACCENT_THEMES.blue.badgeBg}
                title="Äá»•i avatar"
                subtitle={`Avatar hiá»‡n táº¡i: ${avatar}`}
                onPress={() => setActiveModal('avatar')}
                compact
              />
              <MenuRow
                icon="âœï¸"
                iconBg={ACCENT_THEMES.orange.badgeBg}
                title="Äá»•i tÃªn & biá»‡t danh"
                subtitle={nickname}
                onPress={openNameModal}
                compact
              />
              <MenuRow
                icon="ðŸŽ“"
                iconBg={ACCENT_THEMES.purple.badgeBg}
                title="Äá»•i lá»›p"
                subtitle={`Äang há»c ${currentGrade} â€” chá»n láº¡i náº¿u chÆ°a Ä‘Ãºng`}
                onPress={() => setActiveModal('grade')}
                compact
              />
              <View style={styles.staticRow}>
                <View style={[styles.rowIconBox, { backgroundColor: COLORS.warningLight }]}>
                  <Text style={styles.rowIconText}>ðŸ“§</Text>
                </View>
                <View style={styles.rowContent}>
                  <Text style={styles.rowTitle}>TÃ i khoáº£n</Text>
                  <Text style={styles.rowSubtitle}>{email || 'ChÆ°a cÃ³ email'}</Text>
                </View>
              </View>
              <MenuRow
                icon="ðŸšª"
                iconBg={COLORS.dangerLight}
                title={loggingOut ? 'Äang Ä‘Äƒng xuáº¥t...' : 'ÄÄƒng xuáº¥t'}
                subtitle={`Dá»¯ liá»‡u há»c cá»§a ${nickname} váº«n Ä‘Æ°á»£c giá»¯`}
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
        onSelect={(item) => void handleSaveProfile({ avatar: item }, 'ÄÃ£ cáº­p nháº­t avatar má»›i!')}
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
            'ÄÃ£ cáº­p nháº­t tÃªn vÃ  biá»‡t danh!',
          )
        }
        onClose={() => setActiveModal(null)}
      />

      <GradePickerModal
        visible={activeModal === 'grade'}
        currentGrade={currentGrade}
        saving={saving}
        onSelect={(grade) =>
          void handleSaveProfile({ grade }, `ÄÃ£ chuyá»ƒn sang ${grade}!`)
        }
        onClose={() => setActiveModal(null)}
      />

      <BadgesModal
        visible={activeModal === 'badges'}
        pixelBadges={stats.pixelBadges}
        lessonBadges={stats.badges}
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
      <Text style={[styles.chevron, danger && styles.rowTitleDanger]}>â€º</Text>
    </Pressable>
  );
}

