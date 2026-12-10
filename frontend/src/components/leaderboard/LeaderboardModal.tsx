import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GAME_DEFINITIONS, type GameModeId } from '../../constants/games';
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
import {
  getGamesLeaderboard,
  getLessonsLeaderboard,
  type LeaderboardData,
  type LeaderboardEntry,
} from '../../services/leaderboardService';

export type LeaderboardTab = 'lessons' | 'games';

interface LeaderboardModalProps {
  visible: boolean;
  initialTab?: LeaderboardTab;
  initialGameId?: GameModeId | 'all';
  onClose: () => void;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export default function LeaderboardModal({
  visible,
  initialTab = 'lessons',
  initialGameId = 'all',
  onClose,
}: LeaderboardModalProps) {
  const [activeTab, setActiveTab] = useState<LeaderboardTab>(initialTab);
  const [selectedGameId, setSelectedGameId] = useState<GameModeId | 'all'>(initialGameId);
  const [lessonsBoard, setLessonsBoard] = useState<LeaderboardData | null>(null);
  const [gamesBoard, setGamesBoard] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setActiveTab(initialTab);
      setSelectedGameId(initialGameId);
    });
    return () => {
      active = false;
    };
  }, [visible, initialTab, initialGameId]);

  const loadBoards = useCallback(async (gameFilter: GameModeId | 'all') => {
    setLoading(true);
    setError('');
    try {
      const [lessonsData, gamesData] = await Promise.all([
        getLessonsLeaderboard(),
        getGamesLeaderboard(gameFilter === 'all' ? undefined : gameFilter),
      ]);
      setLessonsBoard(lessonsData);
      setGamesBoard(gamesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải bảng xếp hạng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        void loadBoards(selectedGameId);
      }
    });
    return () => {
      active = false;
    };
  }, [visible, selectedGameId, loadBoards]);

  const selectedGameMeta =
    selectedGameId === 'all'
      ? null
      : GAME_DEFINITIONS.find((g) => g.id === selectedGameId) || null;

  const currentBoard = activeTab === 'lessons' ? lessonsBoard : gamesBoard;
  const unitLabel = activeTab === 'lessons' ? 'XP' : 'điểm';
  const subMetricLabel = (entry: LeaderboardEntry) =>
    activeTab === 'lessons'
      ? `${entry.secondaryCount} bài hoàn thành`
      : `${entry.secondaryCount} lượt chơi`;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.safeArea}>
        {/* TOP BAR */}
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.closeBtn} accessibilityRole="button">
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>🏆 Bảng Xếp Hạng</Text>
            <Text style={styles.headerSub}>
              {activeTab === 'games' && selectedGameMeta
                ? `BXH riêng: ${selectedGameMeta.icon} ${selectedGameMeta.title}`
                : 'Tách riêng Bài học & Trò chơi'}
            </Text>
          </View>
          <Pressable
            onPress={() => void loadBoards(selectedGameId)}
            style={styles.refreshBtn}
            accessibilityRole="button"
          >
            <Text style={styles.refreshText}>↻</Text>
          </Pressable>
        </View>

        {/* TAB SWITCHER */}
        <View style={styles.tabWrap}>
          <Pressable
            onPress={() => setActiveTab('lessons')}
            style={[styles.tabBtn, activeTab === 'lessons' && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, activeTab === 'lessons' && styles.tabTextActive]}>
              📚 Bài học (XP)
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab('games')}
            style={[styles.tabBtn, activeTab === 'games' && styles.tabBtnGamesActive]}
          >
            <Text style={[styles.tabText, activeTab === 'games' && styles.tabTextActive]}>
              🎮 Trò chơi (Điểm)
            </Text>
          </Pressable>
        </View>

        {/* GAME FILTER PILLS (ONLY ON GAMES TAB) */}
        {activeTab === 'games' ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.gameFilterScroll}
            contentContainerStyle={styles.gameFilterContent}
          >
            <Pressable
              onPress={() => setSelectedGameId('all')}
              style={[
                styles.gameFilterPill,
                selectedGameId === 'all' && styles.gameFilterPillActive,
              ]}
            >
              <Text
                style={[
                  styles.gameFilterText,
                  selectedGameId === 'all' && styles.gameFilterTextActive,
                ]}
              >
                🏆 Tất cả
              </Text>
            </Pressable>
            {GAME_DEFINITIONS.map((g) => {
              const active = selectedGameId === g.id;
              return (
                <Pressable
                  key={g.id}
                  onPress={() => setSelectedGameId(g.id)}
                  style={[
                    styles.gameFilterPill,
                    active && styles.gameFilterPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.gameFilterText,
                      active && styles.gameFilterTextActive,
                    ]}
                  >
                    {g.icon} {g.title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Đang tải bảng xếp hạng...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerBox}>
            <Text style={styles.emptyEmoji}>😿</Text>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable style={styles.retryBtn} onPress={() => void loadBoards(selectedGameId)}>
              <Text style={styles.retryText}>Thử lại</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* MY RANK CARD */}
            {currentBoard?.myRank ? (
              <View style={[styles.myRankCard, SHADOWS.sm]}>
                <Text style={styles.myRankAvatar}>{currentBoard.myRank.avatar}</Text>
                <View style={styles.myRankInfo}>
                  <Text style={styles.myRankLabel}>Thứ hạng của bé</Text>
                  <Text style={styles.myRankName}>
                    #{currentBoard.myRank.rank} • {currentBoard.myRank.displayName}
                  </Text>
                </View>
                <View style={styles.myRankScorePill}>
                  <Text style={styles.myRankScoreText}>
                    {Math.round(currentBoard.myRank.score)} {unitLabel}
                  </Text>
                </View>
              </View>
            ) : null}

            {/* EMPTY STATE */}
            {!currentBoard || currentBoard.top.length === 0 ? (
              <View style={[styles.emptyCard, SHADOWS.sm]}>
                <Text style={styles.emptyEmoji}>
                  {activeTab === 'lessons' ? '📚' : '🎮'}
                </Text>
                <Text style={styles.emptyTitle}>Chưa có dữ liệu xếp hạng</Text>
                <Text style={styles.emptyDesc}>
                  {activeTab === 'lessons'
                    ? 'Hãy hoàn thành bài học đầu tiên để ghi tên lên bảng vàng nhé!'
                    : 'Hãy chơi một trò chơi bất kỳ để ghi kỷ lục đầu tiên nhé!'}
                </Text>
              </View>
            ) : (
              <View style={styles.listWrap}>
                {currentBoard.top.map((entry) => {
                  const medal = entry.rank <= 3 ? MEDALS[entry.rank - 1] : null;
                  const topTheme =
                    entry.rank === 1
                      ? ACCENT_THEMES.orange
                      : entry.rank === 2
                        ? ACCENT_THEMES.blue
                        : entry.rank === 3
                          ? ACCENT_THEMES.purple
                          : null;

                  return (
                    <View
                      key={`${activeTab}-${entry.rank}-${entry.displayName}`}
                      style={[
                        styles.rowCard,
                        SHADOWS.sm,
                        topTheme && {
                          backgroundColor: topTheme.cardBg,
                          borderColor: topTheme.border,
                        },
                        entry.isMe && styles.rowCardMe,
                      ]}
                    >
                      <View style={styles.rankBadge}>
                        <Text style={styles.rankText}>
                          {medal || `#${entry.rank}`}
                        </Text>
                      </View>

                      <View style={styles.avatarBox}>
                        <Text style={styles.avatarEmoji}>{entry.avatar}</Text>
                      </View>

                      <View style={styles.entryInfo}>
                        <Text style={styles.entryName} numberOfLines={1}>
                          {entry.displayName} {entry.isMe ? '(Bạn)' : ''}
                        </Text>
                        <Text style={styles.entryMeta}>
                          {entry.grade} • {subMetricLabel(entry)}
                        </Text>
                      </View>

                      <View style={styles.scoreBadge}>
                        <Text style={styles.scoreValue}>{Math.round(entry.score)}</Text>
                        <Text style={styles.scoreUnit}>{unitLabel}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: BORDERS.thin,
    borderBottomColor: COLORS.border,
  },
  closeBtn: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  headerSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  refreshBtn: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textBrand,
  },
  tabWrap: {
    flexDirection: 'row',
    gap: SPACING.sm,
    padding: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  tabBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.control,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  tabBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primaryDark,
  },
  tabBtnGamesActive: {
    backgroundColor: ACCENT_THEMES.purple.solid,
    borderColor: ACCENT_THEMES.purple.border,
  },
  tabText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
  },
  tabTextActive: {
    color: COLORS.white,
    fontWeight: '800',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  errorText: {
    ...TYPOGRAPHY.body,
    color: COLORS.dangerText,
    textAlign: 'center',
  },
  retryBtn: {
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
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
    gap: SPACING.md,
    maxWidth: 860,
    width: '100%',
    alignSelf: 'center',
  },
  myRankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.warningLight,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.orange.border,
    padding: SPACING.md,
  },
  myRankAvatar: {
    fontSize: 30,
  },
  myRankInfo: {
    flex: 1,
  },
  myRankLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.warningText,
    fontWeight: '700',
  },
  myRankName: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '800',
  },
  myRankScorePill: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  myRankScoreText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textBrand,
    fontWeight: '800',
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  emptyEmoji: {
    fontSize: 44,
  },
  emptyTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  emptyDesc: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  listWrap: {
    gap: SPACING.sm,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  rowCardMe: {
    borderWidth: BORDERS.focus,
    borderColor: COLORS.primary,
  },
  rankBadge: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textHeading,
  },
  avatarBox: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 22,
  },
  entryInfo: {
    flex: 1,
  },
  entryName: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '800',
  },
  entryMeta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  scoreBadge: {
    alignItems: 'flex-end',
  },
  scoreValue: {
    ...TYPOGRAPHY.title,
    color: COLORS.textBrand,
    fontWeight: '800',
  },
  scoreUnit: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  gameFilterScroll: {
    flexGrow: 0,
    flexShrink: 0,
    minHeight: 40,
    marginBottom: SPACING.xs,
  },
  gameFilterContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.xs,
    paddingBottom: SPACING.xs,
  },
  gameFilterPill: {
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  gameFilterPillActive: {
    backgroundColor: ACCENT_THEMES.purple.solid,
    borderColor: ACCENT_THEMES.purple.border,
  },
  gameFilterText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  gameFilterTextActive: {
    color: COLORS.white,
  },
});
