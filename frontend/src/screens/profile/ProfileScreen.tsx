import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { evaluatePixelBadges } from '../../constants/badges';
import { GRADES, getGradeConfig, type GradeName } from '../../constants/curriculum';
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
import {
  getProfile,
  updateProfile,
  type UserProfile,
} from '../../services/authService';
import { getMyProgress, type UserProgress } from '../../services/progressService';

const AVATAR_OPTIONS = [
  '🐷',
  '🦊',
  '🐼',
  '🐱',
  '🐰',
  '🦁',
  '🐸',
  '🐨',
  '🦄',
  '🐥',
  '🐯',
  '🐙',
];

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
    const totalQuestions = progress.reduce((sum, item) => sum + (item.totalQuestions || 0), 0);
    const accuracy =
      totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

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

      {/* AVATAR MODAL */}
      <Modal
        visible={activeModal === 'avatar'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, SHADOWS.lg]}>
            <Text style={styles.modalTitle}>Chọn avatar yêu thích</Text>
            <View style={styles.avatarGrid}>
              {AVATAR_OPTIONS.map((item) => {
                const selected = item === avatar;
                return (
                  <Pressable
                    key={item}
                    disabled={saving}
                    onPress={() =>
                      void handleSaveProfile({ avatar: item }, 'Đã cập nhật avatar mới!')
                    }
                    style={[
                      styles.avatarOption,
                      selected && {
                        borderColor: ACCENT_THEMES.blue.solid,
                        backgroundColor: ACCENT_THEMES.blue.badgeBg,
                      },
                    ]}
                  >
                    <Text style={styles.avatarOptionText}>{item}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable style={styles.modalCancelBtn} onPress={() => setActiveModal(null)}>
              <Text style={styles.modalCancelText}>Đóng</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* NAME MODAL */}
      <Modal
        visible={activeModal === 'name'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, SHADOWS.lg]}>
            <Text style={styles.modalTitle}>Đổi tên & biệt danh</Text>

            <Text style={styles.inputLabel}>Tên hiển thị</Text>
            <TextInput
              value={fullNameInput}
              onChangeText={setFullNameInput}
              placeholder="Nhập tên của bé"
              placeholderTextColor={COLORS.textPlaceholder}
              style={styles.textInput}
            />

            <Text style={styles.inputLabel}>Biệt danh</Text>
            <TextInput
              value={nicknameInput}
              onChangeText={setNicknameInput}
              placeholder="Nhập biệt danh"
              placeholderTextColor={COLORS.textPlaceholder}
              style={styles.textInput}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalBtn, styles.modalBtnSecondary]}
                onPress={() => setActiveModal(null)}
              >
                <Text style={styles.modalBtnSecondaryText}>Hủy</Text>
              </Pressable>
              <Pressable
                disabled={saving}
                style={[styles.modalBtn, styles.modalBtnPrimary]}
                onPress={() =>
                  void handleSaveProfile(
                    {
                      fullName: fullNameInput.trim() || studentName,
                      nickname: nicknameInput.trim() || fullNameInput.trim() || nickname,
                    },
                    'Đã cập nhật tên và biệt danh!',
                  )
                }
              >
                <Text style={styles.modalBtnPrimaryText}>
                  {saving ? 'Đang lưu...' : 'Lưu'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* GRADE MODAL */}
      <Modal
        visible={activeModal === 'grade'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, SHADOWS.lg]}>
            <Text style={styles.modalTitle}>Chọn lớp học của bé</Text>
            <View style={styles.gradeList}>
              {GRADES.map((g) => {
                const selected = g.grade === currentGrade;
                const accent = ACCENT_THEMES[g.colorKey];
                return (
                  <Pressable
                    key={g.id}
                    disabled={saving}
                    onPress={() =>
                      void handleSaveProfile(
                        { grade: g.grade },
                        `Đã chuyển sang ${g.grade}!`,
                      )
                    }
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
            <Pressable style={styles.modalCancelBtn} onPress={() => setActiveModal(null)}>
              <Text style={styles.modalCancelText}>Đóng</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* BADGES MODAL */}
      <Modal
        visible={activeModal === 'badges'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, SHADOWS.lg]}>
            <Text style={styles.modalTitle}>🏅 Huy hiệu Pixel ({stats.pixelBadges.earnedBadges.length}/{stats.pixelBadges.allBadges.length})</Text>
            <ScrollView style={styles.badgesScroll}>
              {stats.pixelBadges.allBadges.map((item) => (
                <View key={item.id} style={styles.badgeItemRow}>
                  <Text style={styles.badgeItemIcon}>
                    {item.unlocked ? item.icon : '🔒'}
                  </Text>
                  <View style={styles.badgeItemInfo}>
                    <Text style={styles.badgeItemTitle}>{item.title}</Text>
                    <Text style={styles.badgeItemSub}>
                      {item.unlocked ? '✓ Đã vinh danh' : item.requirementLabel}
                    </Text>
                  </View>
                </View>
              ))}
              {stats.badges.length > 0 ? (
                <>
                  <Text style={[styles.inputLabel, { marginTop: SPACING.md }]}>
                    Huy hiệu bài học ({stats.badges.length})
                  </Text>
                  {stats.badges.map((item) => (
                    <View key={item.id} style={styles.badgeItemRow}>
                      <Text style={styles.badgeItemIcon}>{item.badge}</Text>
                      <View style={styles.badgeItemInfo}>
                        <Text style={styles.badgeItemTitle}>{item.title}</Text>
                        <Text style={styles.badgeItemSub}>{item.grade}</Text>
                      </View>
                    </View>
                  ))}
                </>
              ) : null}
            </ScrollView>
            <Pressable style={styles.modalCancelBtn} onPress={() => setActiveModal(null)}>
              <Text style={styles.modalCancelText}>Đóng</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    maxWidth: 860,
    alignSelf: 'center',
    gap: SPACING.md,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  pageTitle: {
    ...TYPOGRAPHY.heading,
    color: COLORS.textHeading,
  },
  noticeBanner: {
    borderRadius: BORDER_RADIUS.md,
    borderWidth: BORDERS.thin,
    padding: SPACING.md,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
  },
  errorBannerText: {
    ...TYPOGRAPHY.label,
    color: COLORS.dangerText,
  },
  successBanner: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  successBannerText: {
    ...TYPOGRAPHY.label,
    color: COLORS.successText,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.blue.border,
  },
  avatarEmoji: {
    fontSize: 30,
  },
  profileIdentity: {
    flex: 1,
  },
  studentName: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  studentRole: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  gradeBadge: {
    borderWidth: BORDERS.thin,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  gradeBadgeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  infoList: {
    borderTopWidth: BORDERS.thin,
    borderTopColor: COLORS.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: BORDERS.thin,
    borderBottomColor: COLORS.progressTrack,
  },
  infoRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  infoLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
  },
  infoValue: {
    ...TYPOGRAPHY.label,
    color: COLORS.text,
    fontWeight: '700',
  },
  menuGroup: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    marginBottom: SPACING.md,
  },
  settingsList: {
    gap: SPACING.sm,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    minHeight: TOUCH_TARGETS.large,
    gap: SPACING.md,
  },
  menuRowCompact: {
    backgroundColor: COLORS.surfaceMuted,
  },
  menuRowDanger: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
  },
  staticRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  pressed: {
    opacity: 0.88,
  },
  rowIconBox: {
    width: TOUCH_TARGETS.minimum,
    height: TOUCH_TARGETS.minimum,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconText: {
    fontSize: 20,
  },
  rowContent: {
    flex: 1,
  },
  rowTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  rowTitleDanger: {
    color: COLORS.dangerText,
  },
  rowSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  rowSubtitleDanger: {
    color: COLORS.dangerText,
  },
  chevron: {
    ...TYPOGRAPHY.title,
    color: COLORS.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
  },
  modalTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  avatarOption: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceMuted,
  },
  avatarOptionText: {
    fontSize: 28,
  },
  inputLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    marginBottom: SPACING.xs,
  },
  textInput: {
    minHeight: TOUCH_TARGETS.comfortable,
    borderWidth: BORDERS.control,
    borderColor: COLORS.borderStrong,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    backgroundColor: COLORS.inputBackground,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  modalBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnSecondary: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.borderStrong,
  },
  modalBtnSecondaryText: {
    ...TYPOGRAPHY.button,
    color: COLORS.text,
  },
  modalBtnPrimary: {
    backgroundColor: COLORS.primary,
  },
  modalBtnPrimaryText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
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
  badgesScroll: {
    maxHeight: 260,
    marginBottom: SPACING.md,
  },
  badgeItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: BORDERS.thin,
    borderBottomColor: COLORS.progressTrack,
  },
  badgeItemIcon: {
    fontSize: 24,
  },
  badgeItemInfo: {
    flex: 1,
  },
  badgeItemTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
  },
  badgeItemSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  emptyBadgeText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  modalCancelBtn: {
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    ...TYPOGRAPHY.button,
    color: COLORS.text,
  },
});
