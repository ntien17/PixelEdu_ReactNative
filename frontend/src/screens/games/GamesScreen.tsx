import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import GamePlayModal from '../../components/games/GamePlayModal';
import LeaderboardModal from '../../components/leaderboard/LeaderboardModal';
import {
  getMyGameScores,
  saveGameScore,
} from '../../services/gameService';
import {
  getGradeConfig,
  getSubjectConfig,
  getSubjectsForGrade,
  GRADES,
  type GradeName,
  type SubjectId,
} from '../../constants/curriculum';
import {
  getGamesForFilter,
  type GameDefinition,
  type GameModeId,
} from '../../constants/games';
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

const GAME_SCORES_KEY = 'pixeledu_game_scores';

export default function GamesScreen() {
  const { session } = useAuth();
  const { width } = useWindowDimensions();

  const [selectedGrade, setSelectedGrade] = useState<GradeName>(
    getGradeConfig(session?.user?.user_metadata?.grade).grade,
  );
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [activeGame, setActiveGame] = useState<GameDefinition | null>(null);
  const [leaderboardVisible, setLeaderboardVisible] = useState(false);
  const [leaderboardGameId, setLeaderboardGameId] = useState<GameModeId | 'all'>('all');
  const [bestScores, setBestScores] = useState<Record<string, number>>({});

  const userId = session?.user?.id || 'guest';
  const userStorageKey = `${GAME_SCORES_KEY}_${userId}`;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      AsyncStorage.getItem(userStorageKey)
        .then((raw) => {
          if (active && raw) setBestScores(JSON.parse(raw));
        })
        .catch(() => {});

      getMyGameScores()
        .then((res) => {
          if (!active) return;
          const serverScores: Record<string, number> = {};
          for (const item of res.scores || []) {
            const k = `${item.grade}::${item.subjectId}::${item.gameId}`;
            serverScores[k] = item.bestScore || 0;
          }
          setBestScores(serverScores);
          void AsyncStorage.setItem(userStorageKey, JSON.stringify(serverScores));
        })
        .catch(() => {});

      return () => {
        active = false;
      };
    }, [userStorageKey]),
  );

  const subjectsForGrade = useMemo(
    () => getSubjectsForGrade(selectedGrade),
    [selectedGrade],
  );

  const games = useMemo(
    () => getGamesForFilter(selectedGrade, selectedSubject),
    [selectedGrade, selectedSubject],
  );

  const subjectLabel = useMemo(() => {
    if (selectedSubject === 'all') return `Tổng hợp ${selectedGrade}`;
    return getSubjectConfig(selectedSubject)?.name || selectedSubject;
  }, [selectedGrade, selectedSubject]);

  const handleFinishGame = (gameId: string, score: number) => {
    const key = `${selectedGrade}::${selectedSubject}::${gameId}`;
    setBestScores((prev) => {
      const nextBest = Math.max(prev[key] || 0, score);
      const updated = { ...prev, [key]: nextBest };
      void AsyncStorage.setItem(userStorageKey, JSON.stringify(updated));
      return updated;
    });
    void saveGameScore({
      grade: selectedGrade,
      subjectId: selectedSubject,
      gameId,
      score,
    })
      .then((saved) => {
        if (!saved) return;
        setBestScores((prev) => {
          const updated = { ...prev, [key]: saved.bestScore };
          void AsyncStorage.setItem(userStorageKey, JSON.stringify(updated));
          return updated;
        });
      })
      .catch(() => {});
  };

  const handleSelectGrade = (grade: GradeName) => {
    setSelectedGrade(grade);
    const validSubjects = getSubjectsForGrade(grade).map((s) => s.id);
    if (selectedSubject !== 'all' && !validSubjects.includes(selectedSubject)) {
      setSelectedSubject('all');
    }
  };

  const totalBestPoints = useMemo(
    () => Object.values(bestScores).reduce((sum, v) => sum + v, 0),
    [bestScores],
  );

  const cardWidth = width >= 960 ? '23.5%' : width >= 620 ? '31.5%' : '48%';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.innerContainer}>
          {/* HEADER */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.pageTitle}>🎮 Pixel Trò Chơi</Text>
              <Text style={styles.pageSubtitle}>
                Điểm trò chơi tách riêng với điểm XP bài học
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: SPACING.sm, alignItems: 'center' }}>
              <View style={styles.pointsPill}>
                <Text style={styles.pointsText}>🎮 {totalBestPoints} điểm</Text>
              </View>
              <Pressable
                onPress={() => {
                  setLeaderboardGameId('all');
                  setLeaderboardVisible(true);
                }}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.pointsPill,
                  {
                    backgroundColor: ACCENT_THEMES.purple.solid,
                    borderColor: ACCENT_THEMES.purple.border,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.pointsText, { color: COLORS.white }]}>
                  🏆 Xếp hạng
                </Text>
              </Pressable>
            </View>
          </View>

          {/* GRADE SWITCHER */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pillsContainer}
            style={styles.pillsScroll}
          >
            {GRADES.map((g) => {
              const active = g.grade === selectedGrade;
              const accent = ACCENT_THEMES[g.colorKey];
              return (
                <Pressable
                  key={g.id}
                  onPress={() => handleSelectGrade(g.grade)}
                  style={[
                    styles.gradePill,
                    {
                      backgroundColor: active ? accent.solid : COLORS.surface,
                      borderColor: active ? accent.solid : COLORS.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.gradePillText,
                      { color: active ? accent.onSolid : COLORS.textSecondary },
                    ]}
                  >
                    {g.icon} {g.grade}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* SUBJECT FILTER (TỔNG HỢP + TỪNG MÔN CỦA LỚP) */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pillsContainer}
            style={styles.pillsScroll}
          >
            <Pressable
              onPress={() => setSelectedSubject('all')}
              style={[
                styles.subjectPill,
                selectedSubject === 'all' && styles.subjectPillActive,
              ]}
            >
              <Text
                style={[
                  styles.subjectPillText,
                  selectedSubject === 'all' && styles.subjectPillTextActive,
                ]}
              >
                🌟 Tổng hợp {selectedGrade}
              </Text>
            </Pressable>

            {subjectsForGrade.map((sub) => {
              const active = selectedSubject === sub.id;
              const accent = ACCENT_THEMES[sub.colorKey];
              return (
                <Pressable
                  key={sub.id}
                  onPress={() => setSelectedSubject(sub.id)}
                  style={[
                    styles.subjectPill,
                    active && {
                      backgroundColor: accent.solid,
                      borderColor: accent.solid,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.subjectPillText,
                      active && { color: accent.onSolid },
                    ]}
                  >
                    {sub.icon} {sub.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* HINT BANNER */}
          <View style={styles.hintBanner}>
            <Text style={styles.hintBannerText}>
              💡 Mẹo: Chơi nhiều môn để tăng tổng Điểm Trò chơi, bấm 🏆 BXH trên từng thẻ để xem xếp hạng riêng!
            </Text>
          </View>

          {/* GAMES GRID */}
          <View style={styles.gamesGrid}>
            {games.map((game) => {
              const accent = ACCENT_THEMES[game.colorKey];
              const scoreKey = `${selectedGrade}::${selectedSubject}::${game.id}`;
              const best = bestScores[scoreKey] || 0;

              return (
                <Pressable
                  key={game.id}
                  onPress={() => setActiveGame(game)}
                  style={({ pressed }) => [
                    styles.gameCard,
                    {
                      width: cardWidth,
                      backgroundColor: accent.cardBg,
                      borderColor: accent.border,
                    },
                    SHADOWS.sm,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.cardTop}>
                    <View
                      style={[styles.iconCircle, { backgroundColor: accent.solid }]}
                    >
                      <Text style={styles.iconText}>{game.icon}</Text>
                    </View>
                    <View
                      style={[styles.typeBadge, { backgroundColor: accent.badgeBg }]}
                    >
                      <Text style={[styles.typeBadgeText, { color: accent.text }]}>
                        {game.badgeText}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.gameTitle}>{game.title}</Text>
                  <Text style={styles.gameSub} numberOfLines={2}>
                    {game.subtitle}
                  </Text>

                  <Text style={styles.bestScoreText}>
                    {best > 0 ? `🏅 Kỷ lục: ${best} điểm` : `${selectedGrade} • ${subjectLabel}`}
                  </Text>

                  <View style={styles.cardActionsRow}>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation?.();
                        setLeaderboardGameId(game.id);
                        setLeaderboardVisible(true);
                      }}
                      accessibilityRole="button"
                      style={[
                        styles.rankMiniBtn,
                        { borderColor: accent.border, backgroundColor: COLORS.surface },
                      ]}
                    >
                      <Text style={[styles.rankMiniBtnText, { color: accent.text }]}>
                        🏆 BXH
                      </Text>
                    </Pressable>
                    <View style={[styles.playBtn, { backgroundColor: accent.solid, flex: 1 }]}>
                      <Text style={[styles.playBtnText, { color: accent.onSolid }]}>
                        Chơi ngay →
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <GamePlayModal
        visible={activeGame !== null}
        game={activeGame}
        grade={selectedGrade}
        subject={selectedSubject}
        subjectLabel={subjectLabel}
        onClose={() => setActiveGame(null)}
        onFinish={handleFinishGame}
      />

      <LeaderboardModal
        visible={leaderboardVisible}
        initialTab="games"
        initialGameId={leaderboardGameId}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  pageTitle: {
    ...TYPOGRAPHY.heading,
    color: COLORS.textHeading,
  },
  pageSubtitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
  },
  pointsPill: {
    backgroundColor: COLORS.warningLight,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  pointsText: {
    ...TYPOGRAPHY.label,
    color: COLORS.warningText,
    fontWeight: '700',
  },
  pillsScroll: {
    flexGrow: 0,
    flexShrink: 0,
    minHeight: TOUCH_TARGETS.minimum + SPACING.xs,
    marginBottom: SPACING.sm,
  },
  pillsContainer: {
    gap: SPACING.sm,
    paddingVertical: SPACING.xxs,
  },
  gradePill: {
    minHeight: TOUCH_TARGETS.minimum,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: BORDERS.control,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradePillText: {
    ...TYPOGRAPHY.label,
    fontWeight: '700',
  },
  subjectPill: {
    minHeight: TOUCH_TARGETS.minimum,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  subjectPillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  subjectPillTextActive: {
    color: COLORS.onPrimary,
  },
  gamesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  gameCard: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.control,
    padding: SPACING.lg,
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  iconCircle: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 22,
  },
  typeBadge: {
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
  },
  typeBadgeText: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    fontWeight: '700',
  },
  gameTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  gameSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    minHeight: 34,
  },
  bestScoreText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  rankMiniBtn: {
    minHeight: TOUCH_TARGETS.minimum,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: BORDERS.thin,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
  },
  rankMiniBtnText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '800',
  },
  playBtn: {
    minHeight: TOUCH_TARGETS.minimum,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  playBtnText: {
    ...TYPOGRAPHY.label,
    fontWeight: '700',
  },
  hintBanner: {
    backgroundColor: COLORS.infoLight,
    borderWidth: BORDERS.thin,
    borderColor: ACCENT_THEMES.blue.border,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },
  hintBannerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.infoText,
    fontWeight: '600',
  },
});
