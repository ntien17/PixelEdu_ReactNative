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
import { useAuth } from '../../contexts/AuthContext';

interface PixelRunnerGameProps {
  grade: GradeName;
  subject: SubjectId | 'all';
  externalQuestions?: QuizArcadeItem[];
  onComplete: (score: number, maxScore: number) => void;
}

type FallingKind = 'star' | 'energy' | 'apple' | 'bomb' | 'answer';

interface FallingObject {
  uid: string;
  kind: FallingKind;
  xPercent: number; // 8 .. 92
  yPx: number;
  speed: number;
  label: string;
  answerValue?: string;
  isCorrectAnswer?: boolean;
}

const PLAYER_WIDTH = 56;
const TICK_MS = 32;
const FULL_ENERGY_BONUS = 20;

export default function PixelRunnerGame({
  grade,
  subject,
  externalQuestions,
  onComplete,
}: PixelRunnerGameProps) {
  const { session } = useAuth();
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const avatar = session?.user?.user_metadata?.avatar || '🦊';

  const quizPool = useMemo(
    () =>
      externalQuestions && externalQuestions.length > 0
        ? externalQuestions
        : getQuizItems(grade, subject),
    [externalQuestions, grade, subject],
  );

  const [allowPortrait, setAllowPortrait] = useState(false);
  const [arenaSize, setArenaSize] = useState({ width: 720, height: 380 });
  const [playerX, setPlayerX] = useState(50); // percentage 6..94
  const [energy, setEnergy] = useState(100);
  const [xp, setXp] = useState(0);
  const [items, setItems] = useState<FallingObject[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<QuizArcadeItem | null>(null);
  const [bannerMsg, setBannerMsg] = useState('Nhặt ⭐ & ⚡ năng lượng, sẵn sàng bắt đáp án!');
  const [bannerTone, setBannerTone] = useState<'info' | 'ok' | 'err'>('info');
  const [quizCount, setQuizCount] = useState(0);

  // Refs for smooth 30fps loop without stale closures
  const dirRef = useRef<-1 | 0 | 1>(0);
  const playerXRef = useRef(50);
  const energyRef = useRef(100);
  const xpRef = useRef(0);
  const activeQuizRef = useRef<QuizArcadeItem | null>(null);
  const arenaRef = useRef(arenaSize);
  const finishedRef = useRef(false);
  const nextQuizAtRef = useRef(0);
  const lastSpawnRef = useRef(0);
  const quizIdxRef = useRef(0);

  useEffect(() => {
    arenaRef.current = arenaSize;
    if (!nextQuizAtRef.current) {
      nextQuizAtRef.current = Date.now() + 4500;
      lastSpawnRef.current = Date.now();
    }
  }, [arenaSize]);

  // Keyboard support on Web / Laptop
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        dirRef.current = -1;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        dirRef.current = 1;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (
        (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') &&
        dirRef.current === -1
      ) {
        dirRef.current = 0;
      } else if (
        (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') &&
        dirRef.current === 1
      ) {
        dirRef.current = 0;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main game loop
  useEffect(() => {
    const isPortraitMobile =
      Platform.OS !== 'web' && winWidth < winHeight && !allowPortrait;
    if (isPortraitMobile) return;

    const interval = setInterval(() => {
      if (finishedRef.current) return;
      const now = Date.now();
      const { width: aWidth, height: aHeight } = arenaRef.current;

      // 1. Move player
      if (dirRef.current !== 0) {
        const nextX = Math.min(93, Math.max(7, playerXRef.current + dirRef.current * 2.1));
        playerXRef.current = nextX;
        setPlayerX(nextX);
      }

      // 2. Drain energy slowly
      const nextEnergy = Math.max(0, energyRef.current - 0.075);
      energyRef.current = nextEnergy;
      setEnergy(Math.round(nextEnergy));

      if (nextEnergy <= 0) {
        finishedRef.current = true;
        clearInterval(interval);
        onComplete(xpRef.current, Math.max(150, xpRef.current));
        return;
      }

      // 3. Random-cycle Quiz wave
      if (!activeQuizRef.current && now >= nextQuizAtRef.current && quizPool.length > 0) {
        const qItem = quizPool[quizIdxRef.current % quizPool.length];
        quizIdxRef.current += 1;
        activeQuizRef.current = qItem;
        setActiveQuiz(qItem);
        setQuizCount((c) => c + 1);
        setBannerMsg('❓ Câu hỏi xuất hiện! Chạy đến nhặt đáp án đúng!');
        setBannerTone('info');

        // Spawn 4 answer orbs across lanes
        const lanes = [16, 39, 62, 85];
        const answerOrbs: FallingObject[] = qItem.options.map((opt, idx) => ({
          uid: `ans-${now}-${idx}`,
          kind: 'answer',
          xPercent: lanes[idx % lanes.length],
          yPx: -24 - idx * 14,
          speed: 2.1 + Math.random() * 0.6,
          label: `${String.fromCharCode(65 + idx)}. ${opt}`,
          answerValue: opt,
          isCorrectAnswer: opt === qItem.answer,
        }));

        setItems((prev) => [...prev, ...answerOrbs]);
      }

      // 4. Spawn regular collectible / energy / hazard items
      if (now - lastSpawnRef.current > 950) {
        lastSpawnRef.current = now;
        const roll = Math.random();
        let kind: FallingKind = 'star';
        let label = '⭐';
        if (roll < 0.25) {
          kind = 'energy';
          label = '⚡';
        } else if (roll < 0.42) {
          kind = 'apple';
          label = '🍎';
        } else if (roll < 0.56) {
          kind = 'bomb';
          label = '💣';
        }

        const newObj: FallingObject = {
          uid: `item-${now}-${Math.random().toString(36).slice(2, 6)}`,
          kind,
          xPercent: 10 + Math.random() * 80,
          yPx: -28,
          speed: 2.6 + Math.random() * 1.4,
          label,
        };
        setItems((prev) => [...prev, newObj]);
      }

      // Helper cộng năng lượng & điểm (thưởng +20 điểm mỗi khi đạt đủ 100% năng lượng)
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

      // 5. Move items & check collisions with player
      const playerCenterPx = (playerXRef.current / 100) * aWidth;
      const catchYTop = aHeight - 86;
      const catchYBottom = aHeight - 16;

      setItems((prev) => {
        const remaining: FallingObject[] = [];
        let quizResolved = false;

        for (const obj of prev) {
          const nextY = obj.yPx + obj.speed;
          const objCenterPx = (obj.xPercent / 100) * aWidth;
          const hitX = Math.abs(objCenterPx - playerCenterPx) < (obj.kind === 'answer' ? 54 : 36);
          const hitY = nextY >= catchYTop && nextY <= catchYBottom;

          if (hitX && hitY) {
            if (obj.kind === 'star') {
              xpRef.current += 10;
              setXp(xpRef.current);
              setBannerMsg('⭐ +10 điểm!');
              setBannerTone('ok');
            } else if (obj.kind === 'energy') {
              const { fullBonus } = applyEnergyGain(25, 0);
              setBannerMsg(
                fullBonus > 0
                  ? `⚡ Đủ 100% Năng lượng! +${fullBonus} điểm thưởng!`
                  : '⚡ +25% Năng lượng!',
              );
              setBannerTone('ok');
            } else if (obj.kind === 'apple') {
              const { fullBonus, totalPoints } = applyEnergyGain(15, 5);
              setBannerMsg(
                fullBonus > 0
                  ? `🍎 Đủ 100% Năng lượng! +${totalPoints} điểm (gồm +${fullBonus} thưởng)!`
                  : '🍎 +15% Năng lượng & +5 điểm!',
              );
              setBannerTone('ok');
            } else if (obj.kind === 'bomb') {
              energyRef.current = Math.max(0, energyRef.current - 20);
              setEnergy(Math.round(energyRef.current));
              setBannerMsg('💣 Trúng bẫy! -20% Năng lượng');
              setBannerTone('err');
            } else if (obj.kind === 'answer' && activeQuizRef.current) {
              quizResolved = true;
              if (obj.isCorrectAnswer) {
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
            }
            continue;
          }

          if (nextY < aHeight + 40) {
            remaining.push({ ...obj, yPx: nextY });
          }
        }

        if (quizResolved) {
          activeQuizRef.current = null;
          setActiveQuiz(null);
          nextQuizAtRef.current = now + 6500 + Math.random() * 3500;
          return remaining.filter((item) => item.kind !== 'answer');
        }

        // If all answer orbs fell off screen without being caught
        if (
          activeQuizRef.current &&
          !remaining.some((item) => item.kind === 'answer')
        ) {
          activeQuizRef.current = null;
          setActiveQuiz(null);
          nextQuizAtRef.current = now + 6000 + Math.random() * 3500;
          setBannerMsg('⏰ Hết lượt câu hỏi! Tiếp tục nhặt item nhé.');
          setBannerTone('info');
        }

        return remaining;
      });
    }, TICK_MS);

    return () => clearInterval(interval);
  }, [allowPortrait, winWidth, winHeight, quizPool, onComplete]);

  const isPortraitMobile =
    Platform.OS !== 'web' && winWidth < winHeight && !allowPortrait;

  if (isPortraitMobile) {
    return (
      <View style={styles.rotatePromptCard}>
        <Text style={styles.rotateIcon}>📱🔄</Text>
        <Text style={styles.rotateTitle}>Xoay ngang điện thoại để chơi!</Text>
        <Text style={styles.rotateDesc}>
          Trò chơi Pixel Runner có đường chạy rộng và nhiều vật phẩm rơi — xoay ngang màn hình sẽ dễ điều khiển và quan sát câu hỏi hơn.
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
          <Text style={styles.quizBannerLabel}>❓ CÂU HỎI SĂN ĐÁP ÁN (+30 XP)</Text>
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

      {/* PLAY ARENA */}
      <View
        style={styles.arena}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          if (width > 0 && height > 0) {
            setArenaSize({ width, height });
          }
        }}
      >
        {/* FALLING ITEMS */}
        {items.map((obj) => (
          <View
            key={obj.uid}
            style={[
              obj.kind === 'answer' ? styles.answerOrb : styles.itemOrb,
              {
                left: `${obj.xPercent}%`,
                top: obj.yPx,
                transform: [{ translateX: obj.kind === 'answer' ? -52 : -18 }],
              },
            ]}
          >
            <Text
              style={obj.kind === 'answer' ? styles.answerOrbText : styles.itemOrbText}
              numberOfLines={2}
            >
              {obj.label}
            </Text>
          </View>
        ))}

        {/* PLAYER CHARACTER */}
        <View
          style={[
            styles.playerBox,
            {
              left: `${playerX}%`,
              transform: [{ translateX: -PLAYER_WIDTH / 2 }],
            },
          ]}
        >
          <Text style={styles.playerAvatar}>{avatar}</Text>
        </View>
      </View>

      {/* TOUCH / KEYBOARD CONTROLS */}
      <View style={styles.controlsRow}>
        <Pressable
          onPressIn={() => {
            dirRef.current = -1;
          }}
          onPressOut={() => {
            if (dirRef.current === -1) dirRef.current = 0;
          }}
          style={({ pressed }) => [styles.ctrlBtn, pressed && styles.ctrlBtnPressed]}
        >
          <Text style={styles.ctrlBtnText}>◀ Chạy Trái</Text>
        </Pressable>

        {Platform.OS === 'web' ? (
          <Text style={styles.keyboardHint}>
            Phím ← / → hoặc A / D để chạy
          </Text>
        ) : null}

        <Pressable
          onPressIn={() => {
            dirRef.current = 1;
          }}
          onPressOut={() => {
            if (dirRef.current === 1) dirRef.current = 0;
          }}
          style={({ pressed }) => [styles.ctrlBtn, pressed && styles.ctrlBtnPressed]}
        >
          <Text style={styles.ctrlBtnText}>Chạy Phải ▶</Text>
        </Pressable>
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
    backgroundColor: ACCENT_THEMES.blue.cardBg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.blue.solid,
    padding: SPACING.md,
    alignItems: 'center',
  },
  quizBannerLabel: {
    ...TYPOGRAPHY.caption,
    color: ACCENT_THEMES.blue.text,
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
  arena: {
    height: 360,
    width: '100%',
    backgroundColor: ACCENT_THEMES.blue.cardBg,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.blue.border,
    overflow: 'hidden',
    position: 'relative',
  },
  itemOrb: {
    position: 'absolute',
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemOrbText: {
    fontSize: 26,
  },
  answerOrb: {
    position: 'absolute',
    width: 104,
    minHeight: 42,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.purple.solid,
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.xs,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  answerOrbText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textHeading,
    fontWeight: '700',
    textAlign: 'center',
  },
  playerBox: {
    position: 'absolute',
    bottom: 12,
    width: PLAYER_WIDTH,
    height: PLAYER_WIDTH,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.focus,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  playerAvatar: {
    fontSize: 32,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  ctrlBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.large,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: ACCENT_THEMES.blue.solid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctrlBtnPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  ctrlBtnText: {
    ...TYPOGRAPHY.button,
    color: ACCENT_THEMES.blue.onSolid,
  },
  keyboardHint: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
