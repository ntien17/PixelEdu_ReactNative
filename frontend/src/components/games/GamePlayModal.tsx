import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { GradeName, SubjectId } from '../../constants/curriculum';
import {
  getDragDropItems,
  getFillBlankItems,
  getMatchPairs,
  getQuizItems,
  getVocabGuessItems,
  type GameDefinition,
  type QuizArcadeItem,
} from '../../constants/games';
import { getGameQuestions } from '../../services/gameService';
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
import { calcQuestionPoints } from '../../utils/quizScoring';
import ShakeView from '../ui/ShakeView';
import PixelRunnerGame from './PixelRunnerGame';
import WhackAMoleGame from './WhackAMoleGame';

interface GamePlayModalProps {
  visible: boolean;
  game: GameDefinition | null;
  grade: GradeName;
  subject: SubjectId | 'all';
  subjectLabel: string;
  onClose: () => void;
  onFinish: (gameId: string, score: number, maxScore: number) => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function GamePlayModal({
  visible,
  game,
  grade,
  subject,
  subjectLabel,
  onClose,
  onFinish,
}: GamePlayModalProps) {
  const [runKey, setRunKey] = useState(0);
  const [finished, setFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [finalMax, setFinalMax] = useState(100);
  const [unlockedQuestions, setUnlockedQuestions] = useState<QuizArcadeItem[]>([]);

  useEffect(() => {
    if (!visible || !game) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setFinished(false);
      setFinalScore(0);
      setRunKey((k) => k + 1);
    });

    const targetSubject = game.id === 'mixed_challenge' ? 'all' : subject;
    getGameQuestions(grade, targetSubject, 50)
      .then((res) => {
        if (active && Array.isArray(res.questions) && res.questions.length > 0) {
          setUnlockedQuestions(res.questions);
        }
      })
      .catch(() => {
        if (active) setUnlockedQuestions([]);
      });

    return () => {
      active = false;
    };
  }, [visible, game, grade, subject]);

  if (!visible || !game) return null;

  const accent = ACCENT_THEMES[game.colorKey];

  const handleComplete = (score: number, maxScore: number) => {
    setFinalScore(Math.round(score));
    setFinalMax(maxScore);
    setFinished(true);
    onFinish(game.id, Math.round(score), maxScore);
  };

  const handleReplay = () => {
    setFinished(false);
    setFinalScore(0);
    setRunKey((k) => k + 1);
  };

  const stars =
    finalMax > 0
      ? finalScore / finalMax >= 0.85
        ? 3
        : finalScore / finalMax >= 0.5
          ? 2
          : 1
      : 1;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.safeArea}>
        {/* TOP BAR */}
        <View style={styles.topBar}>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </Pressable>

          <View style={styles.topTitleWrap}>
            <Text style={styles.topTitle} numberOfLines={1}>
              {game.icon} {game.title}
            </Text>
            <Text style={styles.topSub}>
              {grade} • {subjectLabel}
            </Text>
          </View>

          <View style={[styles.badgePill, { backgroundColor: accent.badgeBg }]}>
            <Text style={[styles.badgeText, { color: accent.text }]}>
              {game.badgeText}
            </Text>
          </View>
        </View>

        {finished ? (
          <View style={styles.resultContainer}>
            <View style={[styles.resultCard, SHADOWS.md]}>
              <Text style={styles.resultEmoji}>
                {stars === 3 ? '🏆' : stars === 2 ? '🎉' : '🌟'}
              </Text>
              <Text style={styles.resultTitle}>Hoàn thành trò chơi!</Text>
              <Text style={styles.resultStars}>
                {'⭐'.repeat(stars) + '☆'.repeat(3 - stars)}
              </Text>
              <Text style={styles.resultScore}>
                Điểm: {finalScore} / {finalMax}
              </Text>

              <View style={styles.resultActions}>
                <Pressable style={styles.secondaryBtn} onPress={onClose}>
                  <Text style={styles.secondaryBtnText}>Chọn trò khác</Text>
                </Pressable>
                <Pressable
                  style={[styles.primaryBtn, { backgroundColor: accent.solid }]}
                  onPress={handleReplay}
                >
                  <Text style={[styles.primaryBtnText, { color: accent.onSolid }]}>
                    Chơi lại 🔄
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : (
          <ScrollView
            key={runKey}
            contentContainerStyle={[
              styles.playArea,
              (game.id === 'pixel_runner' || game.id === 'whack_a_mole') &&
                styles.playAreaWide,
            ]}
            showsVerticalScrollIndicator={false}
          >
            {game.id === 'pixel_runner' && (
              <PixelRunnerGame
                grade={grade}
                subject={subject}
                externalQuestions={unlockedQuestions}
                onComplete={handleComplete}
              />
            )}
            {game.id === 'whack_a_mole' && (
              <WhackAMoleGame
                grade={grade}
                subject={subject}
                externalQuestions={unlockedQuestions}
                onComplete={handleComplete}
              />
            )}
            {game.id === 'match_words' && (
              <MatchWordsGame
                grade={grade}
                subject={subject}
                onComplete={handleComplete}
              />
            )}
            {game.id === 'fill_blank' && (
              <FillBlankGame
                grade={grade}
                subject={subject}
                onComplete={handleComplete}
              />
            )}
            {game.id === 'drag_drop_cards' && (
              <DragDropCardsGame
                grade={grade}
                subject={subject}
                onComplete={handleComplete}
              />
            )}
            {game.id === 'quick_hands' && (
              <QuickHandsGame
                grade={grade}
                subject={subject}
                externalQuestions={unlockedQuestions}
                onComplete={handleComplete}
              />
            )}
            {game.id === 'memory_flip' && (
              <MemoryFlipGame
                grade={grade}
                subject={subject}
                onComplete={handleComplete}
              />
            )}
            {game.id === 'guess_vocab' && (
              <GuessVocabGame
                grade={grade}
                subject={subject}
                onComplete={handleComplete}
              />
            )}
            {(game.id === 'quiz_battle' || game.id === 'mixed_challenge') && (
              <QuizBattleGame
                grade={grade}
                subject={game.id === 'mixed_challenge' ? 'all' : subject}
                externalQuestions={unlockedQuestions}
                onComplete={handleComplete}
              />
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

// ==================================================
// 1. NỐI TỪ (MATCH WORDS)
// ==================================================
function MatchWordsGame({
  grade,
  subject,
  onComplete,
}: {
  grade: GradeName;
  subject: SubjectId | 'all';
  onComplete: (score: number, max: number) => void;
}) {
  const pairs = useMemo(() => getMatchPairs(grade, subject), [grade, subject]);
  const rightList = useMemo(() => shuffleArray(pairs), [pairs]);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongMsg, setWrongMsg] = useState('');
  const [mistakes, setMistakes] = useState(0);
  const [shakeTriggers, setShakeTriggers] = useState<Record<string, number>>({});

  const handlePickRight = (pairId: string) => {
    if (!selectedLeft || matchedIds.includes(pairId)) return;

    if (selectedLeft === pairId) {
      const next = [...matchedIds, pairId];
      setMatchedIds(next);
      setSelectedLeft(null);
      setWrongMsg('');
      if (next.length === pairs.length) {
        const score = Math.max(20, pairs.length * 20 - mistakes * 5);
        setTimeout(() => onComplete(score, pairs.length * 20), 600);
      }
    } else {
      setShakeTriggers((prev) => ({
        ...prev,
        [pairId]: (prev[pairId] || 0) + 1,
      }));
      setMistakes((m) => m + 1);
      setWrongMsg('Chưa khớp! Thử lại nhé (-5 điểm).');
      setSelectedLeft(null);
    }
  };

  return (
    <View style={styles.gameBox}>
      <Text style={styles.gameGuide}>
        Chạm 1 thẻ bên trái rồi chạm thẻ tương ứng bên phải ({matchedIds.length}/{pairs.length})
      </Text>
      {!!wrongMsg && <Text style={styles.errText}>{wrongMsg}</Text>}

      <View style={styles.matchColumns}>
        <View style={styles.matchCol}>
          {pairs.map((p) => {
            const matched = matchedIds.includes(p.id);
            const active = selectedLeft === p.id;
            return (
              <Pressable
                key={p.id}
                disabled={matched}
                onPress={() => setSelectedLeft(p.id)}
                style={[
                  styles.matchCard,
                  active && styles.matchCardActive,
                  matched && styles.matchCardDone,
                ]}
              >
                <Text style={styles.matchText}>{p.left}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.matchCol}>
          {rightList.map((p) => {
            const matched = matchedIds.includes(p.id);
            return (
              <ShakeView key={p.id} shakeTrigger={shakeTriggers[p.id] || 0}>
                <Pressable
                  disabled={matched}
                  onPress={() => handlePickRight(p.id)}
                  style={[styles.matchCard, matched && styles.matchCardDone]}
                >
                  <Text style={styles.matchText}>{p.right}</Text>
                </Pressable>
              </ShakeView>
            );
          })}
        </View>
      </View>
    </View>
  );
}

// ==================================================
// 2. ĐIỀN TỪ (FILL BLANK)
// ==================================================
function FillBlankGame({
  grade,
  subject,
  onComplete,
}: {
  grade: GradeName;
  subject: SubjectId | 'all';
  onComplete: (score: number, max: number) => void;
}) {
  const items = useMemo(() => getFillBlankItems(grade, subject), [grade, subject]);
  const [idx, setIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongChips, setWrongChips] = useState<string[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [shakeMap, setShakeMap] = useState<Record<string, number>>({});
  const [score, setScore] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const item = items[idx];

  const handlePickChip = (chip: string) => {
    if (solved || wrongChips.includes(chip)) return;

    if (chip === item.answer) {
      const gained = calcQuestionPoints(wrongCount, 20);
      const nextScore = score + gained;
      setSolved(true);
      setScore(nextScore);

      timerRef.current = setTimeout(() => {
        if (idx < items.length - 1) {
          setIdx((i) => i + 1);
          setSolved(false);
          setWrongChips([]);
          setWrongCount(0);
        } else {
          onComplete(nextScore, items.length * 20);
        }
      }, 850);
    } else {
      setShakeMap((prev) => ({ ...prev, [chip]: (prev[chip] || 0) + 1 }));
      setWrongChips((prev) => [...prev, chip]);
      setWrongCount((c) => c + 1);
    }
  };

  return (
    <View style={styles.gameBox}>
      <Text style={styles.gameGuide}>
        Câu {idx + 1}/{items.length} • Điểm hiện tại: {Math.round(score)}
      </Text>

      <View style={[styles.promptCard, SHADOWS.sm]}>
        <Text style={styles.promptText}>
          {item.prompt.replace('___', solved ? `[ ${item.answer} ]` : '_____')}
        </Text>
      </View>

      <View style={styles.chipsWrap}>
        {item.chips.map((chip) => {
          const ok = solved && chip === item.answer;
          const bad = wrongChips.includes(chip);
          return (
            <ShakeView key={chip} shakeTrigger={shakeMap[chip] || 0}>
              <Pressable
                disabled={solved || bad}
                onPress={() => handlePickChip(chip)}
                style={[
                  styles.chipBtn,
                  ok && styles.chipCorrect,
                  bad && styles.chipWrong,
                ]}
              >
                <Text style={styles.chipText}>{chip}</Text>
              </Pressable>
            </ShakeView>
          );
        })}
      </View>

      {solved ? (
        <View style={[styles.explainBox, styles.explainOk]}>
          <Text style={styles.explainTitle}>
            🎉 Chính xác! Đang chuyển câu tiếp theo...
          </Text>
          <Text style={styles.explainText}>💡 {item.explanation}</Text>
        </View>
      ) : wrongCount > 0 ? (
        <View style={[styles.explainBox, styles.explainErr]}>
          <Text style={styles.explainTitle}>
            ❌ Chưa đúng (lần {wrongCount}) — Hãy chọn lại!
          </Text>
          <Text style={styles.deductText}>
            Điểm câu này còn {Math.round(calcQuestionPoints(wrongCount, 20))}/20 điểm.
          </Text>
          {wrongCount > 2 ? (
            <Text style={styles.explainText}>💡 Gợi ý: {item.explanation}</Text>
          ) : (
            <Text style={styles.hintLocked}>
              (Sai quá 2 lần sẽ hiện gợi ý đáp án)
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

// ==================================================
// 3. KÉO THẢ / XẾP THẺ ĐÁP ÁN (DRAG DROP CARDS)
// ==================================================
function DragDropCardsGame({
  grade,
  subject,
  onComplete,
}: {
  grade: GradeName;
  subject: SubjectId | 'all';
  onComplete: (score: number, max: number) => void;
}) {
  const items = useMemo(() => getDragDropItems(grade, subject), [grade, subject]);
  const [idx, setIdx] = useState(0);
  const [placed, setPlaced] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [trayShake, setTrayShake] = useState(0);
  const [score, setScore] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const item = items[idx];
  const pool = useMemo(() => shuffleArray(item.slots), [item]);
  const available = pool.filter((card) => !placed.includes(card));

  const handlePlace = (card: string) => {
    if (solved || placed.includes(card)) return;
    setPlaced((prev) => [...prev, card]);
  };

  const handleRemove = (card: string) => {
    if (solved) return;
    setPlaced((prev) => prev.filter((c) => c !== card));
  };

  const handleCheck = () => {
    if (solved) return;
    const isCorrect =
      placed.length === item.correctOrder.length &&
      placed.every((v, i) => v === item.correctOrder[i]);

    if (isCorrect) {
      const gained = calcQuestionPoints(wrongCount, 30);
      const nextScore = score + gained;
      setSolved(true);
      setScore(nextScore);

      timerRef.current = setTimeout(() => {
        if (idx < items.length - 1) {
          setIdx((i) => i + 1);
          setPlaced([]);
          setSolved(false);
          setWrongCount(0);
        } else {
          onComplete(nextScore, items.length * 30);
        }
      }, 900);
    } else {
      setTrayShake((s) => s + 1);
      setWrongCount((c) => c + 1);
    }
  };

  return (
    <View style={styles.gameBox}>
      <Text style={styles.gameGuide}>
        Thử thách {idx + 1}/{items.length} • Chạm các thẻ để xếp đúng thứ tự
      </Text>

      <View style={[styles.promptCard, SHADOWS.sm]}>
        <Text style={styles.promptText}>{item.prompt}</Text>
      </View>

      <Text style={styles.subLabel}>Khay đáp án (chạm thẻ để bỏ ra):</Text>
      <ShakeView shakeTrigger={trayShake}>
        <View style={styles.dropTray}>
          {placed.length === 0 ? (
            <Text style={styles.trayPlaceholder}>Chạm các thẻ bên dưới để xếp vào đây...</Text>
          ) : (
            placed.map((card, i) => (
              <Pressable
                key={`${card}-${i}`}
                onPress={() => handleRemove(card)}
                style={styles.placedCard}
              >
                <Text style={styles.placedCardText}>
                  {i + 1}. {card}
                </Text>
              </Pressable>
            ))
          )}
        </View>
      </ShakeView>

      <Text style={styles.subLabel}>Kho thẻ:</Text>
      <View style={styles.chipsWrap}>
        {available.map((card) => (
          <Pressable
            key={card}
            onPress={() => handlePlace(card)}
            style={styles.chipBtn}
          >
            <Text style={styles.chipText}>{card}</Text>
          </Pressable>
        ))}
      </View>

      {!solved ? (
        <Pressable
          disabled={placed.length < item.correctOrder.length}
          onPress={handleCheck}
          style={[
            styles.nextBtn,
            placed.length < item.correctOrder.length && styles.disabledBtn,
          ]}
        >
          <Text style={styles.nextBtnText}>Kiểm tra đáp án</Text>
        </Pressable>
      ) : null}

      {solved ? (
        <View style={[styles.explainBox, styles.explainOk]}>
          <Text style={styles.explainTitle}>
            🎉 Xếp thẻ hoàn hảo! Đang chuyển tiếp...
          </Text>
          <Text style={styles.explainText}>💡 {item.explanation}</Text>
        </View>
      ) : wrongCount > 0 ? (
        <View style={[styles.explainBox, styles.explainErr]}>
          <Text style={styles.explainTitle}>
            ❌ Thứ tự chưa đúng (lần {wrongCount}) — Chạm thẻ trong khay để xếp lại!
          </Text>
          <Text style={styles.deductText}>
            Điểm câu này còn {Math.round(calcQuestionPoints(wrongCount, 30))}/30 điểm.
          </Text>
          {wrongCount > 2 ? (
            <Text style={styles.explainText}>
              💡 Gợi ý thứ tự: {item.correctOrder.join(' → ')}
            </Text>
          ) : (
            <Text style={styles.hintLocked}>
              (Sai quá 2 lần sẽ hiện gợi ý thứ tự)
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

// ==================================================
// 4. NHANH TAY NHANH MẮT (QUICK HANDS 30s)
// ==================================================
function QuickHandsGame({
  grade,
  subject,
  externalQuestions,
  onComplete,
}: {
  grade: GradeName;
  subject: SubjectId | 'all';
  externalQuestions?: QuizArcadeItem[];
  onComplete: (score: number, max: number) => void;
}) {
  const items = useMemo(
    () =>
      externalQuestions && externalQuestions.length > 0
        ? externalQuestions.slice(0, 20)
        : getQuizItems(grade, subject),
    [externalQuestions, grade, subject],
  );
  const [timeLeft, setTimeLeft] = useState(30);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [wrongOpts, setWrongOpts] = useState<string[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [solved, setSolved] = useState(false);
  const [shakeMap, setShakeMap] = useState<Record<string, number>>({});

  useEffect(() => {
    if (timeLeft <= 0) {
      onComplete(score, items.length * 20);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, score, items.length, onComplete]);

  const item = items[idx % items.length];

  const handlePick = (opt: string) => {
    if (solved || wrongOpts.includes(opt)) return;

    if (opt === item.answer) {
      const gained = calcQuestionPoints(wrongCount, 20) + combo * 3;
      const nextScore = score + gained;
      setSolved(true);
      setCombo((c) => c + 1);
      setScore(nextScore);

      setTimeout(() => {
        if (idx >= items.length - 1) {
          onComplete(nextScore, items.length * 20);
        } else {
          setIdx((i) => i + 1);
          setSolved(false);
          setWrongOpts([]);
          setWrongCount(0);
        }
      }, 550);
    } else {
      setShakeMap((prev) => ({ ...prev, [opt]: (prev[opt] || 0) + 1 }));
      setWrongOpts((prev) => [...prev, opt]);
      setWrongCount((c) => c + 1);
      setCombo(0);
    }
  };

  return (
    <View style={styles.gameBox}>
      <View style={styles.arcadeStats}>
        <View style={styles.statBadge}>
          <Text style={styles.statBadgeText}>⏱️ {timeLeft}s</Text>
        </View>
        <View style={styles.statBadge}>
          <Text style={styles.statBadgeText}>🔥 Combo x{combo}</Text>
        </View>
        <View style={styles.statBadge}>
          <Text style={styles.statBadgeText}>⭐ {Math.round(score)} điểm</Text>
        </View>
      </View>

      <View style={[styles.promptCard, SHADOWS.sm]}>
        <Text style={styles.promptText}>{item.question}</Text>
      </View>

      <View style={styles.optionsList}>
        {item.options.map((opt) => {
          const ok = solved && opt === item.answer;
          const bad = wrongOpts.includes(opt);
          return (
            <ShakeView key={opt} shakeTrigger={shakeMap[opt] || 0}>
              <Pressable
                disabled={solved || bad}
                onPress={() => handlePick(opt)}
                style={[
                  styles.optionBtn,
                  ok && styles.chipCorrect,
                  bad && styles.chipWrong,
                ]}
              >
                <Text style={styles.optionBtnText}>{opt}</Text>
              </Pressable>
            </ShakeView>
          );
        })}
      </View>

      {solved ? (
        <Text style={styles.okBannerText}>🎉 Chính xác! Câu tiếp theo...</Text>
      ) : wrongCount > 0 ? (
        <View style={[styles.explainBox, styles.explainErr]}>
          <Text style={styles.explainTitle}>
            ❌ Chưa đúng (lần {wrongCount}) — Chọn lại nhanh nào!
          </Text>
          {wrongCount > 2 ? (
            <Text style={styles.explainText}>💡 Gợi ý: {item.explanation}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

// ==================================================
// 5. LẬT THẺ GHI NHỚ (MEMORY FLIP)
// ==================================================
function MemoryFlipGame({
  grade,
  subject,
  onComplete,
}: {
  grade: GradeName;
  subject: SubjectId | 'all';
  onComplete: (score: number, max: number) => void;
}) {
  const cards = useMemo(() => {
    const pairs = getMatchPairs(grade, subject).slice(0, 4);
    const flat = pairs.flatMap((p) => [
      { key: `${p.id}-L`, pairId: p.id, label: p.left },
      { key: `${p.id}-R`, pairId: p.id, label: p.right },
    ]);
    return shuffleArray(flat);
  }, [grade, subject]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const handleFlip = (cardKey: string, pairId: string) => {
    if (locked || flipped.includes(cardKey) || matchedPairs.includes(pairId)) {
      return;
    }

    const nextFlipped = [...flipped, cardKey];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = cards.find((c) => c.key === nextFlipped[0]);
      const second = cards.find((c) => c.key === nextFlipped[1]);

      if (first && second && first.pairId === second.pairId) {
        const nextMatched = [...matchedPairs, first.pairId];
        setMatchedPairs(nextMatched);
        setFlipped([]);
        if (nextMatched.length === cards.length / 2) {
          const finalScore = Math.max(40, 100 - moves * 5);
          setTimeout(() => onComplete(finalScore, 100), 600);
        }
      } else {
        setLocked(true);
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 650);
      }
    }
  };

  return (
    <View style={styles.gameBox}>
      <Text style={styles.gameGuide}>
        Lật 2 thẻ để tìm cặp khớp nhau • Đã tìm: {matchedPairs.length}/{cards.length / 2} • Số lượt: {moves}
      </Text>

      <View style={styles.memoryGrid}>
        {cards.map((card) => {
          const isMatched = matchedPairs.includes(card.pairId);
          const isOpen = isMatched || flipped.includes(card.key);
          return (
            <Pressable
              key={card.key}
              onPress={() => handleFlip(card.key, card.pairId)}
              style={[
                styles.memoryCard,
                isOpen && styles.memoryCardOpen,
                isMatched && styles.memoryCardMatched,
              ]}
            >
              <Text style={styles.memoryCardText}>
                {isOpen ? card.label : '❓'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ==================================================
// 6. ĐOÁN TỪ VỰNG (GUESS VOCAB)
// ==================================================
function GuessVocabGame({
  grade,
  subject,
  onComplete,
}: {
  grade: GradeName;
  subject: SubjectId | 'all';
  onComplete: (score: number, max: number) => void;
}) {
  const items = useMemo(() => getVocabGuessItems(grade, subject), [grade, subject]);
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [wordShake, setWordShake] = useState(0);
  const [score, setScore] = useState(0);

  const item = items[idx];
  const letters = useMemo(() => shuffleArray(item.word.split('')), [item]);
  const [usedIndices, setUsedIndices] = useState<number[]>([]);

  const builtWord = guess.join('');

  const pickLetter = (char: string, letterIdx: number) => {
    if (solved || usedIndices.includes(letterIdx)) return;
    setGuess((g) => [...g, char]);
    setUsedIndices((u) => [...u, letterIdx]);
  };

  const clearGuess = () => {
    if (solved) return;
    setGuess([]);
    setUsedIndices([]);
  };

  const handleCheck = () => {
    if (solved) return;
    if (builtWord === item.word) {
      const gained = calcQuestionPoints(wrongCount, 25);
      const nextScore = score + gained;
      setSolved(true);
      setScore(nextScore);

      setTimeout(() => {
        if (idx < items.length - 1) {
          setIdx((i) => i + 1);
          setGuess([]);
          setUsedIndices([]);
          setSolved(false);
          setWrongCount(0);
        } else {
          onComplete(nextScore, items.length * 25);
        }
      }, 850);
    } else {
      setWordShake((s) => s + 1);
      setWrongCount((c) => c + 1);
    }
  };

  return (
    <View style={styles.gameBox}>
      <Text style={styles.gameGuide}>
        Từ {idx + 1}/{items.length} • Gợi ý: {item.hint}
      </Text>

      <View style={[styles.promptCard, SHADOWS.sm]}>
        <Text style={styles.promptText}>{item.clue}</Text>
      </View>

      <ShakeView shakeTrigger={wordShake}>
        <View style={styles.wordDisplay}>
          <Text style={styles.wordDisplayText}>
            {builtWord || '_ '.repeat(item.word.length).trim()}
          </Text>
        </View>
      </ShakeView>

      <View style={styles.chipsWrap}>
        {letters.map((char, i) => {
          const used = usedIndices.includes(i);
          return (
            <Pressable
              key={`${char}-${i}`}
              disabled={used || solved}
              onPress={() => pickLetter(char, i)}
              style={[styles.letterTile, used && styles.disabledBtn]}
            >
              <Text style={styles.letterTileText}>{char}</Text>
            </Pressable>
          );
        })}
      </View>

      {!solved ? (
        <View style={styles.rowActions}>
          <Pressable style={styles.secondaryBtn} onPress={clearGuess}>
            <Text style={styles.secondaryBtnText}>Xóa lại</Text>
          </Pressable>
          <Pressable
            disabled={guess.length < item.word.length}
            style={[
              styles.nextBtn,
              { flex: 1 },
              guess.length < item.word.length && styles.disabledBtn,
            ]}
            onPress={handleCheck}
          >
            <Text style={styles.nextBtnText}>Kiểm tra</Text>
          </Pressable>
        </View>
      ) : null}

      {solved ? (
        <View style={[styles.explainBox, styles.explainOk]}>
          <Text style={styles.explainTitle}>
            🎉 Tuyệt vời! Đang chuyển từ tiếp theo...
          </Text>
        </View>
      ) : wrongCount > 0 ? (
        <View style={[styles.explainBox, styles.explainErr]}>
          <Text style={styles.explainTitle}>
            ❌ Từ chưa đúng (lần {wrongCount}) — Bấm &ldquo;Xóa lại&rdquo; để ghép lại nhé!
          </Text>
          <Text style={styles.deductText}>
            Điểm câu này còn {Math.round(calcQuestionPoints(wrongCount, 25))}/25 điểm.
          </Text>
          {wrongCount > 2 ? (
            <Text style={styles.explainText}>💡 Gợi ý đáp án: {item.word}</Text>
          ) : (
            <Text style={styles.hintLocked}>
              (Sai quá 2 lần sẽ hiện gợi ý từ đúng)
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

// ==================================================
// 7. QUIZ THỬ TÀI & TỔNG HỢP (QUIZ / MIXED)
// ==================================================
function QuizBattleGame({
  grade,
  subject,
  externalQuestions,
  onComplete,
}: {
  grade: GradeName;
  subject: SubjectId | 'all';
  externalQuestions?: QuizArcadeItem[];
  onComplete: (score: number, max: number) => void;
}) {
  const items = useMemo(
    () =>
      externalQuestions && externalQuestions.length > 0
        ? externalQuestions.slice(0, 12)
        : getQuizItems(grade, subject),
    [externalQuestions, grade, subject],
  );
  const [idx, setIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongOpts, setWrongOpts] = useState<string[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [shakeMap, setShakeMap] = useState<Record<string, number>>({});
  const [score, setScore] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const item = items[idx];

  const handlePick = (opt: string) => {
    if (solved || wrongOpts.includes(opt)) return;

    if (opt === item.answer) {
      const gained = calcQuestionPoints(wrongCount, 20);
      const nextScore = score + gained;
      setSolved(true);
      setScore(nextScore);

      timerRef.current = setTimeout(() => {
        if (idx < items.length - 1) {
          setIdx((i) => i + 1);
          setSolved(false);
          setWrongOpts([]);
          setWrongCount(0);
        } else {
          onComplete(nextScore, items.length * 20);
        }
      }, 850);
    } else {
      setShakeMap((prev) => ({ ...prev, [opt]: (prev[opt] || 0) + 1 }));
      setWrongOpts((prev) => [...prev, opt]);
      setWrongCount((c) => c + 1);
    }
  };

  return (
    <View style={styles.gameBox}>
      <Text style={styles.gameGuide}>
        Câu {idx + 1}/{items.length} • Điểm hiện tại: {Math.round(score)}
      </Text>

      <View style={[styles.promptCard, SHADOWS.sm]}>
        <Text style={styles.promptText}>{item.question}</Text>
      </View>

      <View style={styles.optionsList}>
        {item.options.map((opt) => {
          const ok = solved && opt === item.answer;
          const bad = wrongOpts.includes(opt);
          return (
            <ShakeView key={opt} shakeTrigger={shakeMap[opt] || 0}>
              <Pressable
                disabled={solved || bad}
                onPress={() => handlePick(opt)}
                style={[
                  styles.optionBtn,
                  ok && styles.chipCorrect,
                  bad && styles.chipWrong,
                ]}
              >
                <Text style={styles.optionBtnText}>{opt}</Text>
              </Pressable>
            </ShakeView>
          );
        })}
      </View>

      {solved ? (
        <View style={[styles.explainBox, styles.explainOk]}>
          <Text style={styles.explainTitle}>
            🎉 Chính xác! Đang chuyển câu tiếp theo...
          </Text>
          <Text style={styles.explainText}>💡 {item.explanation}</Text>
        </View>
      ) : wrongCount > 0 ? (
        <View style={[styles.explainBox, styles.explainErr]}>
          <Text style={styles.explainTitle}>
            ❌ Chưa đúng (lần {wrongCount}) — Hãy chọn lại đáp án khác!
          </Text>
          <Text style={styles.deductText}>
            Điểm câu này còn {Math.round(calcQuestionPoints(wrongCount, 20))}/20 điểm.
          </Text>
          {wrongCount > 2 ? (
            <Text style={styles.explainText}>💡 Gợi ý: {item.explanation}</Text>
          ) : (
            <Text style={styles.hintLocked}>
              (Sai quá 2 lần sẽ hiện gợi ý đáp án)
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: BORDERS.thin,
    borderBottomColor: COLORS.border,
    gap: SPACING.sm,
  },
  closeBtn: {
    width: TOUCH_TARGETS.minimum,
    height: TOUCH_TARGETS.minimum,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  topTitleWrap: {
    flex: 1,
  },
  topTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  topSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  badgePill: {
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  badgeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  playArea: {
    padding: SPACING.lg,
    maxWidth: 760,
    width: '100%',
    alignSelf: 'center',
  },
  playAreaWide: {
    maxWidth: 1120,
  },
  gameBox: {
    gap: SPACING.md,
  },
  gameGuide: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  errText: {
    ...TYPOGRAPHY.label,
    color: COLORS.dangerText,
    textAlign: 'center',
    fontWeight: '700',
  },
  okBannerText: {
    ...TYPOGRAPHY.label,
    color: COLORS.successText,
    textAlign: 'center',
    fontWeight: '700',
  },
  matchColumns: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  matchCol: {
    flex: 1,
    gap: SPACING.sm,
  },
  matchCard: {
    minHeight: TOUCH_TARGETS.large,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    borderColor: COLORS.border,
    padding: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  matchCardActive: {
    borderColor: ACCENT_THEMES.blue.solid,
    backgroundColor: ACCENT_THEMES.blue.cardBg,
  },
  matchCardDone: {
    borderColor: COLORS.borderSuccess,
    backgroundColor: COLORS.successLight,
    opacity: 0.75,
  },
  matchText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    textAlign: 'center',
    fontWeight: '700',
  },
  promptCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  promptText: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    textAlign: 'center',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  chipBtn: {
    minHeight: TOUCH_TARGETS.comfortable,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.control,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipCorrect: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  chipWrong: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
    opacity: 0.78,
  },
  chipText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  explainBox: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  explainOk: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  explainErr: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
  },
  explainTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  explainText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
  },
  deductText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.warningText,
    fontWeight: '700',
  },
  hintLocked: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  nextBtn: {
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  nextBtnText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
  subLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  dropTray: {
    minHeight: 72,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.purple.border,
    backgroundColor: ACCENT_THEMES.purple.cardBg,
    padding: SPACING.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    alignItems: 'center',
  },
  trayPlaceholder: {
    ...TYPOGRAPHY.label,
    color: COLORS.textMuted,
  },
  placedCard: {
    backgroundColor: ACCENT_THEMES.purple.solid,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  placedCardText: {
    ...TYPOGRAPHY.label,
    color: ACCENT_THEMES.purple.onSolid,
    fontWeight: '700',
  },
  arcadeStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: SPACING.sm,
  },
  statBadge: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  statBadgeText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  optionsList: {
    gap: SPACING.sm,
  },
  optionBtn: {
    minHeight: TOUCH_TARGETS.large,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.control,
    borderColor: COLORS.border,
    padding: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionBtnText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textHeading,
    fontWeight: '600',
  },
  memoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    justifyContent: 'center',
  },
  memoryCard: {
    width: '47%',
    minHeight: 84,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: ACCENT_THEMES.pink.solid,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
  },
  memoryCardOpen: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.pink.border,
  },
  memoryCardMatched: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  memoryCardText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    textAlign: 'center',
    fontWeight: '700',
  },
  wordDisplay: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.blue.border,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  wordDisplayText: {
    ...TYPOGRAPHY.heading,
    color: ACCENT_THEMES.blue.text,
    letterSpacing: 4,
  },
  letterTile: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: ACCENT_THEMES.blue.solid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterTileText: {
    ...TYPOGRAPHY.title,
    color: ACCENT_THEMES.blue.onSolid,
  },
  rowActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  resultCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.xxl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  resultEmoji: {
    fontSize: 56,
  },
  resultTitle: {
    ...TYPOGRAPHY.heading,
    color: COLORS.textHeading,
  },
  resultStars: {
    fontSize: 28,
  },
  resultScore: {
    ...TYPOGRAPHY.title,
    color: COLORS.textBrand,
    marginBottom: SPACING.md,
  },
  resultActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    width: '100%',
  },
  secondaryBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.control,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  secondaryBtnText: {
    ...TYPOGRAPHY.button,
    color: COLORS.text,
  },
  primaryBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  primaryBtnText: {
    ...TYPOGRAPHY.button,
  },
  disabledBtn: {
    opacity: 0.45,
  },
});
