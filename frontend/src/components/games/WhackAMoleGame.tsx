import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { GradeName, SubjectId } from '../../constants/curriculum';
import { getQuizItems, type QuizArcadeItem } from '../../constants/games';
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

interface WhackAMoleGameProps {
  grade: GradeName;
  subject: SubjectId | 'all';
  externalQuestions?: QuizArcadeItem[];
  onComplete: (score: number, maxScore: number) => void;
}

type HoleKind = 'empty' | 'mole' | 'energy' | 'apple' | 'bomb' | 'answer';

interface HoleState {
  id: number;
  kind: HoleKind;
  label: string;
  subLabel?: string;
  isCorrectAnswer?: boolean;
  expiresAt: number;
}

const HOLE_COUNT = 8;
const FULL_ENERGY_BONUS = 20;

function createEmptyHoles(): HoleState[] {
  return Array.from({ length: HOLE_COUNT }, (_, id) => ({
    id,
    kind: 'empty',
    label: '',
    expiresAt: 0,
  }));
}

function getNextQuizTimestamp() {
  return Date.now() + 5500 + Math.random() * 3500;
}

export default function WhackAMoleGame({
  grade,
  subject,
  externalQuestions,
  onComplete,
}: WhackAMoleGameProps) {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const quizPool = useMemo(
    () =>
      externalQuestions && externalQuestions.length > 0
        ? externalQuestions
        : getQuizItems(grade, subject),
    [externalQuestions, grade, subject],
  );

  const [allowPortrait, setAllowPortrait] = useState(false);
  const [holes, setHoles] = useState<HoleState[]>(createEmptyHoles);
  const [energy, setEnergy] = useState(100);
  const [xp, setXp] = useState(0);
  const [activeQuiz, setActiveQuiz] = useState<QuizArcadeItem | null>(null);
  const [quizCount, setQuizCount] = useState(0);
  const [bannerMsg, setBannerMsg] = useState(
    'Đập chuột 🐭 & ⚡ năng lượng, né 💣, chờ câu hỏi xuất hiện!',
  );
  const [bannerTone, setBannerTone] = useState<'info' | 'ok' | 'err'>('info');

  const energyRef = useRef(100);
  const xpRef = useRef(0);
  const activeQuizRef = useRef<QuizArcadeItem | null>(null);
  const nextQuizAtRef = useRef(0);
  const lastSpawnAtRef = useRef(0);
  const quizIdxRef = useRef(0);
  const finishedRef = useRef(false);

  const isPortraitMobile =
    Platform.OS !== 'web' && winWidth < winHeight && !allowPortrait;

  useEffect(() => {
    if (isPortraitMobile) return;
    if (!nextQuizAtRef.current) {
      const initNow = Date.now();
      nextQuizAtRef.current = initNow + 4500;
      lastSpawnAtRef.current = initNow;
    }

    const interval = setInterval(() => {
      if (finishedRef.current) return;
      const now = Date.now();

      // 1. Drain energy gently
      const nextEnergy = Math.max(0, energyRef.current - 0.18);
      energyRef.current = nextEnergy;
      setEnergy(Math.round(nextEnergy));

      if (nextEnergy <= 0) {
        finishedRef.current = true;
        clearInterval(interval);
        onComplete(xpRef.current, Math.max(150, xpRef.current));
        return;
      }

      setHoles((prev) => {
        let updated = prev.map((h) =>
          h.kind !== 'empty' && now >= h.expiresAt
            ? { id: h.id, kind: 'empty' as const, label: '', expiresAt: 0 }
            : h,
        );

        // If active quiz answers all expired without being whacked
        if (
          activeQuizRef.current &&
          !updated.some((h) => h.kind === 'answer')
        ) {
          activeQuizRef.current = null;
          setActiveQuiz(null);
          nextQuizAtRef.current = now + 5500 + Math.random() * 3500;
          setBannerMsg('⏰ Chuột đáp án đã lặn! Tiếp tục đập chuột nhé.');
          setBannerTone('info');
        }

        // 2. Trigger random-cycle quiz wave
        if (
          !activeQuizRef.current &&
          now >= nextQuizAtRef.current &&
          quizPool.length > 0
        ) {
          const qItem = quizPool[quizIdxRef.current % quizPool.length];
          quizIdxRef.current += 1;
          activeQuizRef.current = qItem;
          setActiveQuiz(qItem);
          setQuizCount((c) => c + 1);
          setBannerMsg('❓ Câu hỏi xuất hiện! Đập đúng chú chuột mang đáp án!');
          setBannerTone('info');

          // Pick 4 distinct holes for 4 answer moles
          const indices = [0, 1, 2, 3, 4, 5, 6, 7].sort(
            () => Math.random() - 0.5,
          );
          const chosen = indices.slice(0, 4);
          updated = createEmptyHoles();
          qItem.options.forEach((opt, i) => {
            const holeIdx = chosen[i];
            updated[holeIdx] = {
              id: holeIdx,
              kind: 'answer',
              label: '🐭',
              subLabel: `${String.fromCharCode(65 + i)}. ${opt}`,
              isCorrectAnswer: opt === qItem.answer,
              expiresAt: now + 7500,
            };
          });
          return updated;
        }

        // 3. Normal mole / energy / bomb spawns when no quiz is active
        if (!activeQuizRef.current && now - lastSpawnAtRef.current >= 750) {
          lastSpawnAtRef.current = now;
          const emptyHoles = updated.filter((h) => h.kind === 'empty');
          if (emptyHoles.length > 0) {
            const pick =
              emptyHoles[Math.floor(Math.random() * emptyHoles.length)];
            const roll = Math.random();
            let kind: HoleKind = 'mole';
            let label = '🐭';
            let subLabel = '+10 XP';
            let duration = 1700;

            if (roll < 0.22) {
              kind = 'energy';
              label = '⚡';
              subLabel = '+20% NL';
              duration = 2000;
            } else if (roll < 0.38) {
              kind = 'apple';
              label = '🍎';
              subLabel = '+15% NL';
              duration = 2000;
            } else if (roll < 0.55) {
              kind = 'bomb';
              label = '💣';
              subLabel = 'Né ra!';
              duration = 1600;
            }

            updated[pick.id] = {
              id: pick.id,
              kind,
              label,
              subLabel,
              expiresAt: now + duration,
            };
          }
        }

        return updated;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPortraitMobile, quizPool, onComplete]);

  const applyEnergyGain = (energyDelta: number, basePoints = 0) => {
    const prevEnergy = energyRef.current;
    const nextEnergy = Math.min(100, prevEnergy + energyDelta);
    const fullBonus = prevEnergy < 100 && nextEnergy >= 100 ? FULL_ENERGY_BONUS : 0;
    energyRef.current = nextEnergy;
    setEnergy(Math.round(nextEnergy));
    const totalPoints = basePoints + fullBonus;
    if (totalPoints > 0) {
      xpRef.current += totalPoints;
      setXp(xpRef.current);
    }
    return { fullBonus, totalPoints };
  };

  const handleWhack = (holeId: number) => {
    if (finishedRef.current) return;
    const target = holes[holeId];
    if (!target || target.kind === 'empty') return;

    if (target.kind === 'mole') {
      xpRef.current += 10;
      setXp(xpRef.current);
      setBannerMsg('🔨 Bốp! +10 điểm!');
      setBannerTone('ok');
      setHoles((prev) =>
        prev.map((h) =>
          h.id === holeId ? { id: h.id, kind: 'empty', label: '', expiresAt: 0 } : h,
        ),
      );
    } else if (target.kind === 'energy') {
      const { fullBonus } = applyEnergyGain(20, 0);
      setBannerMsg(
        fullBonus > 0
          ? `⚡ Đủ 100% Năng lượng! +${fullBonus} điểm thưởng!`
          : '⚡ Nạp +20% Năng lượng!',
      );
      setBannerTone('ok');
      setHoles((prev) =>
        prev.map((h) =>
          h.id === holeId ? { id: h.id, kind: 'empty', label: '', expiresAt: 0 } : h,
        ),
      );
    } else if (target.kind === 'apple') {
      const { fullBonus, totalPoints } = applyEnergyGain(15, 5);
      setBannerMsg(
        fullBonus > 0
          ? `🍎 Đủ 100% Năng lượng! +${totalPoints} điểm (gồm +${fullBonus} thưởng)!`
          : '🍎 +15% Năng lượng & +5 điểm!',
      );
      setBannerTone('ok');
      setHoles((prev) =>
        prev.map((h) =>
          h.id === holeId ? { id: h.id, kind: 'empty', label: '', expiresAt: 0 } : h,
        ),
      );
    } else if (target.kind === 'bomb') {
      energyRef.current = Math.max(0, energyRef.current - 20);
      setEnergy(Math.round(energyRef.current));
      setBannerMsg('💥 Đập trúng bom! -20% Năng lượng!');
      setBannerTone('err');
      setHoles((prev) =>
        prev.map((h) =>
          h.id === holeId ? { id: h.id, kind: 'empty', label: '', expiresAt: 0 } : h,
        ),
      );
    } else if (target.kind === 'answer' && activeQuizRef.current) {
      if (target.isCorrectAnswer) {
        const { fullBonus, totalPoints } = applyEnergyGain(10, 30);
        setBannerMsg(
          fullBonus > 0
            ? `🎉 Chính xác & đủ 100% NL! +${totalPoints} điểm!`
            : '🎉 Chính xác! +30 điểm & +10% Năng lượng!',
        );
        setBannerTone('ok');
      } else {
        energyRef.current = Math.max(0, energyRef.current - 15);
        setEnergy(Math.round(energyRef.current));
        setBannerMsg(
          `❌ Sai rồi! Đáp án đúng: ${activeQuizRef.current.answer} (-15% NL)`,
        );
        setBannerTone('err');
      }

      activeQuizRef.current = null;
      setActiveQuiz(null);
      nextQuizAtRef.current = getNextQuizTimestamp();
      setHoles(createEmptyHoles());
    }
  };

  if (isPortraitMobile) {
    return (
      <View style={styles.rotatePromptCard}>
        <Text style={styles.rotateIcon}>📱🔄</Text>
        <Text style={styles.rotateTitle}>Xoay ngang điện thoại để chơi!</Text>
        <Text style={styles.rotateDesc}>
          Game Đập Chuột Tri Thức có 8 hố chuột rộng rãi — xoay ngang màn hình sẽ dễ quan sát và đập nhanh hơn.
        </Text>
        <Pressable
          style={styles.allowPortraitBtn}
          onPress={() => setAllowPortrait(true)}
        >
          <Text style={styles.allowPortraitText}>Vẫn chơi màn hình dọc</Text>
        </Pressable>
      </View>
    );
  }

  const handleFinishEarly = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onComplete(xpRef.current, Math.max(150, xpRef.current));
  };

  const holeWidth = winWidth >= 620 ? '23.5%' : '47%';

  return (
    <View style={styles.wrapper}>
      {/* HUD BAR */}
      <View style={styles.hudBar}>
        <View style={styles.energyBox}>
          <Text style={styles.hudLabel}>⚡ Năng lượng: {energy}%</Text>
          <View style={styles.energyTrack}>
            <View
              style={[
                styles.energyFill,
                {
                  width: `${energy}%`,
                  backgroundColor:
                    energy > 40
                      ? ACCENT_THEMES.green.solid
                      : energy > 20
                        ? ACCENT_THEMES.orange.solid
                        : ACCENT_THEMES.red.solid,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.xpBadge}>
          <Text style={styles.xpBadgeText}>⭐ {xp} XP</Text>
        </View>

        <View style={styles.xpBadge}>
          <Text style={styles.xpBadgeText}>❓ {quizCount} câu</Text>
        </View>

        <Pressable style={styles.stopBtn} onPress={handleFinishEarly}>
          <Text style={styles.stopBtnText}>Dừng & Lưu</Text>
        </Pressable>
      </View>

      {/* ACTIVE QUESTION OR STATUS BANNER */}
      {activeQuiz ? (
        <View style={styles.quizBanner}>
          <Text style={styles.quizBannerLabel}>
            🔨 ĐẬP ĐÚNG CHUỘT MANG ĐÁP ÁN (+30 XP)
          </Text>
          <Text style={styles.quizBannerQuestion}>{activeQuiz.question}</Text>
        </View>
      ) : (
        <View
          style={[
            styles.statusBanner,
            bannerTone === 'ok' && styles.statusOk,
            bannerTone === 'err' && styles.statusErr,
          ]}
        >
          <Text style={styles.statusText}>{bannerMsg}</Text>
        </View>
      )}

      {/* MOLE BOARD */}
      <View style={styles.board}>
        {holes.map((hole) => {
          const isEmpty = hole.kind === 'empty';
          const isBomb = hole.kind === 'bomb';
          const isEnergy = hole.kind === 'energy' || hole.kind === 'apple';
          const isAnswer = hole.kind === 'answer';

          return (
            <Pressable
              key={hole.id}
              onPress={() => handleWhack(hole.id)}
              style={({ pressed }) => [
                styles.holeCard,
                { width: holeWidth },
                isEmpty && styles.holeEmpty,
                isBomb && styles.holeBomb,
                isEnergy && styles.holeEnergy,
                isAnswer && styles.holeAnswer,
                pressed && !isEmpty && styles.holePressed,
              ]}
            >
              {isEmpty ? (
                <View style={styles.emptyMound}>
                  <Text style={styles.emptyMoundText}>🕳️</Text>
                </View>
              ) : (
                <>
                  <Text style={styles.moleEmoji}>{hole.label}</Text>
                  {hole.subLabel ? (
                    <Text
                      style={[
                        styles.moleLabel,
                        isAnswer && styles.answerMoleLabel,
                        isBomb && styles.bombLabel,
                      ]}
                      numberOfLines={2}
                    >
                      {hole.subLabel}
                    </Text>
                  ) : null}
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: SPACING.sm,
    width: '100%',
  },
  rotatePromptCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.control,
    borderColor: COLORS.border,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.md,
    ...SHADOWS.sm,
  },
  rotateIcon: {
    fontSize: 48,
  },
  rotateTitle: {
    ...TYPOGRAPHY.heading,
    color: COLORS.textHeading,
    textAlign: 'center',
  },
  rotateDesc: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  allowPortraitBtn: {
    minHeight: TOUCH_TARGETS.comfortable,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allowPortraitText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
  hudBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flexWrap: 'wrap',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.sm,
  },
  energyBox: {
    flex: 1,
    minWidth: 160,
    gap: SPACING.xxs,
  },
  hudLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  energyTrack: {
    height: 10,
    backgroundColor: COLORS.progressTrack,
    borderRadius: BORDER_RADIUS.pill,
    overflow: 'hidden',
  },
  energyFill: {
    height: '100%',
    borderRadius: BORDER_RADIUS.pill,
  },
  xpBadge: {
    backgroundColor: COLORS.warningLight,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  xpBadgeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.warningText,
    fontWeight: '700',
  },
  stopBtn: {
    minHeight: 36,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.secondaryLight,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopBtnText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.secondaryText,
    fontWeight: '700',
  },
  quizBanner: {
    backgroundColor: ACCENT_THEMES.orange.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.orange.solid,
    padding: SPACING.md,
    alignItems: 'center',
  },
  quizBannerLabel: {
    ...TYPOGRAPHY.caption,
    color: ACCENT_THEMES.orange.text,
    fontWeight: '700',
  },
  quizBannerQuestion: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    textAlign: 'center',
  },
  statusBanner: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.sm,
    alignItems: 'center',
  },
  statusOk: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  statusErr: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
  },
  statusText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    textAlign: 'center',
  },
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    justifyContent: 'center',
    backgroundColor: ACCENT_THEMES.green.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.green.border,
    padding: SPACING.md,
  },
  holeCard: {
    minHeight: 120,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.control,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
    gap: SPACING.xs,
    ...SHADOWS.sm,
  },
  holeEmpty: {
    backgroundColor: COLORS.surfaceMuted,
    borderColor: ACCENT_THEMES.green.border,
  },
  holeBomb: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
  },
  holeEnergy: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  holeAnswer: {
    backgroundColor: ACCENT_THEMES.purple.cardBg,
    borderColor: ACCENT_THEMES.purple.solid,
  },
  holePressed: {
    transform: [{ scale: 0.94 }],
  },
  emptyMound: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyMoundText: {
    fontSize: 30,
    opacity: 0.45,
  },
  moleEmoji: {
    fontSize: 34,
  },
  moleLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textHeading,
    fontWeight: '700',
    textAlign: 'center',
  },
  answerMoleLabel: {
    color: ACCENT_THEMES.purple.text,
  },
  bombLabel: {
    color: COLORS.dangerText,
  },
});
