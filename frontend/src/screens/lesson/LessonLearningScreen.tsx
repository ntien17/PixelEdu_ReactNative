import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ProgressBar from "../../components/ui/ProgressBar";
import ShakeView from "../../components/ui/ShakeView";
import {
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
  TOUCH_TARGETS,
  TYPOGRAPHY,
} from "../../constants/theme";
import {
  getLessonById,
  type Lesson,
  type LessonQuestion,
} from "../../services/lessonService";
import { saveProgress, type AnswerSubmission } from "../../services/progressService";
import { setLastLessonResult } from "../../utils/lessonResultStore";
import { calcQuestionPoints } from "../../utils/quizScoring";

export interface LessonReviewItem {
  id: number;
  index: number;
  question: string;
  selectedAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export const getReviewStorageKey = (lessonId: string) =>
  `pixeledu_review_${lessonId}`;

function createClientAttemptId(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function LessonLearningScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  // Đáp án cuối cùng đã chọn đúng cho từng câu
  const [solvedMap, setSolvedMap] = useState<Record<number, string>>({});
  // Các đáp án đã chọn sai của từng câu
  const [wrongChoicesMap, setWrongChoicesMap] = useState<Record<number, string[]>>({});
  // Số lần trả lời sai của từng câu
  const [wrongCountsMap, setWrongCountsMap] = useState<Record<number, number>>({});
  // Điểm đạt được cho từng câu (bị trừ khi sai)
  const [earnedPointsMap, setEarnedPointsMap] = useState<Record<number, number>>({});
  // Trigger hiệu ứng lắc theo key `${qIdx}::${option}`
  const [shakeTriggers, setShakeTriggers] = useState<Record<string, number>>({});
  // Trạng thái đang chúc mừng và chuẩn bị auto-next
  const [celebrating, setCelebrating] = useState(false);
  const [saving, setSaving] = useState(false);

  const autoNextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clientAttemptIdRef = useRef<string | null>(null);

  const handleBack = () => {
    if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/lessons");
  };

  useEffect(() => {
    const loadLesson = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const data = await getLessonById(id);
        setLesson(data);
      } catch (error) {
        console.error("Load learning lesson error:", error);
      } finally {
        setLoading(false);
      }
    };

    void loadLesson();

    return () => {
      if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
    };
  }, [id]);

  const questions: LessonQuestion[] = useMemo(
    () => lesson?.content?.questions ?? [],
    [lesson?.content?.questions],
  );

  const { answeredCount, correctCount, totalEarnedPoints } = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let points = 0;
    questions.forEach((_q, idx) => {
      if (solvedMap[idx] !== undefined) {
        answered += 1;
        correct += 1;
        points += earnedPointsMap[idx] ?? 1;
      } else if ((wrongCountsMap[idx] || 0) > 0) {
        answered += 1;
      }
    });
    return {
      answeredCount: answered,
      correctCount: correct,
      totalEarnedPoints: points,
    };
  }, [solvedMap, wrongCountsMap, earnedPointsMap, questions]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Đang chuẩn bị bài học...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!lesson) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.errorEmoji}>😢</Text>
          <Text style={styles.errorTitle}>Không tìm thấy bài học</Text>
          <Pressable style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>Quay lại</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (questions.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Text style={styles.errorEmoji}>📚</Text>
          <Text style={styles.errorTitle}>Bài học chưa có nội dung</Text>
          <Text style={styles.errorText}>Vui lòng quay lại sau.</Text>
          <Pressable style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>Quay lại</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const question = questions[currentQuestion];
  const isSolved = solvedMap[currentQuestion] !== undefined;
  const wrongChoices = wrongChoicesMap[currentQuestion] || [];
  const wrongCount = wrongCountsMap[currentQuestion] || 0;
  const showHint = !isSolved && wrongCount > 2;

  const submitLesson = async (
    nextSolvedMap = solvedMap,
    nextEarnedPointsMap = earnedPointsMap,
  ) => {
    if (!lesson || saving) return;

    let finalCorrect = 0;
    let finalPoints = 0;

    const reviewItems: LessonReviewItem[] = questions.map((q, idx) => {
      const solvedAns = nextSolvedMap[idx];
      const isOk = solvedAns === q.answer;
      if (isOk) {
        finalCorrect += 1;
        finalPoints += nextEarnedPointsMap[idx] ?? 1;
      }
      const lastWrong = (wrongChoicesMap[idx] || []).slice(-1)[0] || null;
      return {
        id: q.id ?? idx + 1,
        index: idx + 1,
        question: q.question,
        selectedAnswer: isOk ? solvedAns : lastWrong,
        correctAnswer: q.answer,
        isCorrect: isOk,
        explanation: q.explanation || `Đáp án chính xác là "${q.answer}".`,
      };
    });

    const safeRewardXP = Number(lesson.rewardXP) || 0;
    const xpEarned =
      questions.length > 0
        ? Math.round((finalPoints / questions.length) * safeRewardXP)
        : 0;

    const answersPayload: AnswerSubmission[] = questions.map((q, idx) => {
      const solvedAns = nextSolvedMap[idx];
      const wrongList = wrongChoicesMap[idx] || [];
      const lastWrong = wrongList.slice(-1)[0] || null;
      return {
        questionId: q.id ?? idx + 1,
        type: q.type || "multiple_choice",
        selectedAnswer: solvedAns !== undefined ? solvedAns : lastWrong,
        wrongSelections: wrongList,
      };
    });

    if (!clientAttemptIdRef.current) {
      clientAttemptIdRef.current = createClientAttemptId();
    }

    setSaving(true);
    try {
      await AsyncStorage.setItem(
        getReviewStorageKey(lesson.id),
        JSON.stringify(reviewItems),
      );

      const savedProgress = await saveProgress(
        lesson.id,
        Number(finalPoints.toFixed(2)),
        questions.length,
        finalCorrect,
        xpEarned,
        true,
        answersPayload,
        clientAttemptIdRef.current,
      );

      clientAttemptIdRef.current = null;

      const percentage =
        questions.length > 0
          ? Math.round((finalPoints / questions.length) * 100)
          : 0;
      const computedStars =
        savedProgress.attemptStars ??
        (percentage >= 85 ? 3 : percentage >= 50 ? 2 : 1);

      setLastLessonResult({
        lessonId: lesson.id,
        progressId: savedProgress.id,
        lessonTitle: lesson.title,
        subjectId: lesson.subjectId,
        grade: lesson.grade,
        correctAnswers: finalCorrect,
        totalQuestions: questions.length,
        xpEarned: savedProgress.attemptXpEarned ?? xpEarned,
        stars: computedStars,
        percentage,
        isFirstCompletion: savedProgress.isFirstCompletion ?? true,
        newAchievements: savedProgress.newAchievements || [],
        reviewItems,
      });

      router.replace({
        pathname: "/lesson/result/[id]",
        params: { id: lesson.id, progressId: savedProgress.id },
      });
    } catch (error) {
      console.error("SAVE PROGRESS ERROR:", error);
      Alert.alert(
        "Không thể lưu tiến độ",
        "Kết quả bài học chưa được lưu. Vui lòng thử lại.",
      );
    } finally {
      setSaving(false);
    }
  };

  const triggerHaptic = (isSuccess: boolean) => {
    if (Platform.OS === "web") return;
    try {
      void Haptics.notificationAsync(
        isSuccess
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Error,
      );
    } catch {
      // Ignore on unsupported devices
    }
  };

  const handleSelectAnswer = (option: string) => {
    if (isSolved || celebrating || saving) return;
    if (wrongChoices.includes(option)) return;

    if (option === question.answer) {
      triggerHaptic(true);
      const pts = calcQuestionPoints(wrongCount, 1);
      const nextSolved = { ...solvedMap, [currentQuestion]: option };
      const nextEarned = { ...earnedPointsMap, [currentQuestion]: pts };

      setSolvedMap(nextSolved);
      setEarnedPointsMap(nextEarned);
      setCelebrating(true);

      if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = setTimeout(() => {
        setCelebrating(false);
        if (currentQuestion < questions.length - 1) {
          setCurrentQuestion((v) => v + 1);
        } else {
          void submitLesson(nextSolved, nextEarned);
        }
      }, 900);
    } else {
      triggerHaptic(false);
      const shakeKey = `${currentQuestion}::${option}`;
      setShakeTriggers((prev) => ({
        ...prev,
        [shakeKey]: (prev[shakeKey] || 0) + 1,
      }));
      setWrongCountsMap((prev) => ({
        ...prev,
        [currentQuestion]: (prev[currentQuestion] || 0) + 1,
      }));
      setWrongChoicesMap((prev) => ({
        ...prev,
        [currentQuestion]: [...(prev[currentQuestion] || []), option],
      }));
    }
  };

  const safeRewardXP = Number(lesson.rewardXP) || 0;
  const earnedXpPreview =
    questions.length > 0
      ? Math.round((totalEarnedPoints / questions.length) * safeRewardXP)
      : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable style={styles.backIconButton} onPress={handleBack}>
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>

          <Text style={styles.headerTitle} numberOfLines={1}>
            {lesson.title}
          </Text>

          <Pressable
            style={[styles.submitHeaderBtn, saving && styles.disabledBtn]}
            onPress={() => void submitLesson()}
            disabled={saving}
          >
            <Text style={styles.submitHeaderText}>
              {saving ? "Đang nộp..." : "Nộp bài"}
            </Text>
          </Pressable>
        </View>

        {/* QUESTION NAVIGATOR PILLS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsRow}
          style={styles.pillsScroll}
        >
          {questions.map((q, idx) => {
            const solved = solvedMap[idx] !== undefined;
            const hasWrong = (wrongCountsMap[idx] || 0) > 0;
            const isActive = idx === currentQuestion;

            return (
              <Pressable
                key={q.id ?? idx}
                onPress={() => {
                  if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
                  setCelebrating(false);
                  setCurrentQuestion(idx);
                }}
                style={[
                  styles.qPill,
                  solved && styles.qPillCorrect,
                  !solved && hasWrong && styles.qPillWrong,
                  isActive && styles.qPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.qPillText,
                    solved && styles.qPillTextCorrect,
                    !solved && hasWrong && styles.qPillTextWrong,
                  ]}
                >
                  {idx + 1}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* PROGRESS */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressText}>
              Câu {currentQuestion + 1} / {questions.length} • Đúng {correctCount}/{questions.length}
            </Text>
            <Text style={styles.progressScore}>⭐ ~{earnedXpPreview} XP</Text>
          </View>

          <ProgressBar
            value={((currentQuestion + 1) / questions.length) * 100}
            showPercentage={false}
          />
        </View>

        {/* QUESTION */}
        <View style={[styles.questionCard, SHADOWS.sm]}>
          <View style={styles.questionTopRow}>
            <Text style={styles.questionNumber}>CÂU HỎI {currentQuestion + 1}</Text>
            {wrongCount > 0 && !isSolved ? (
              <Text style={styles.deductBadge}>
                Điểm câu này: {Math.round(calcQuestionPoints(wrongCount, 100))}%
              </Text>
            ) : null}
          </View>
          <Text style={styles.questionText}>{question.question}</Text>
        </View>

        {/* OPTIONS WITH SHAKE */}
        <View style={styles.options}>
          {question.options.map((option, index) => {
            const isCorrectOption = isSolved && option === question.answer;
            const isWrongOption = wrongChoices.includes(option);
            const shakeKey = `${currentQuestion}::${option}`;

            return (
              <ShakeView key={`${option}-${index}`} shakeTrigger={shakeTriggers[shakeKey] || 0}>
                <Pressable
                  style={[
                    styles.option,
                    isCorrectOption && styles.optionCorrect,
                    isWrongOption && styles.optionWrong,
                  ]}
                  onPress={() => handleSelectAnswer(option)}
                  disabled={isSolved || isWrongOption || celebrating}
                >
                  <View style={styles.optionNumber}>
                    <Text style={styles.optionNumberText}>
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.optionText,
                      isCorrectOption && styles.correctText,
                      isWrongOption && styles.wrongText,
                    ]}
                  >
                    {option}
                  </Text>

                  {isCorrectOption && <Text>✅</Text>}
                  {isWrongOption && <Text>❌</Text>}
                </Pressable>
              </ShakeView>
            );
          })}
        </View>

        {/* CELEBRATE WHEN CORRECT */}
        {isSolved ? (
          <View style={[styles.explanationBox, styles.explanationCorrect]}>
            <Text style={[styles.explanationTitle, styles.correctText]}>
              🎉 Chính xác! {celebrating ? "Đang chuyển câu tiếp theo..." : "Tuyệt vời!"}
            </Text>
            <Text style={styles.explanationBody}>
              💡 Giải thích:{" "}
              {question.explanation ||
                `Đáp án chính xác là "${question.answer}".`}
            </Text>
          </View>
        ) : wrongCount > 0 ? (
          /* WRONG FEEDBACK: ONLY SHOW HINT IF wrongCount > 2 */
          <View style={[styles.explanationBox, styles.explanationWrong]}>
            <Text style={[styles.explanationTitle, styles.wrongText]}>
              ❌ Chưa đúng (lần {wrongCount}) — Hãy chọn lại đáp án khác nhé!
            </Text>
            <Text style={styles.deductNote}>
              Điểm câu này hiện còn {Math.round(calcQuestionPoints(wrongCount, 100))}% do trả lời sai.
            </Text>
            {showHint ? (
              <Text style={styles.explanationBody}>
                💡 Gợi ý đáp án: {question.explanation || `Đáp án bắt đầu bằng "${question.answer.slice(0, 3)}..."`}
              </Text>
            ) : (
              <Text style={styles.hintLockedNote}>
                (Trả lời sai quá 2 lần sẽ mở khóa gợi ý đáp án)
              </Text>
            )}
          </View>
        ) : null}

        {/* NAVIGATION & EARLY SUBMIT */}
        <View style={styles.navRow}>
          <Pressable
            style={[
              styles.navSecondaryBtn,
              currentQuestion === 0 && styles.disabledBtn,
            ]}
            onPress={() => {
              if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
              setCelebrating(false);
              setCurrentQuestion((v) => Math.max(0, v - 1));
            }}
            disabled={currentQuestion === 0}
          >
            <Text style={styles.navSecondaryText}>← Câu trước</Text>
          </Pressable>

          {currentQuestion < questions.length - 1 ? (
            <Pressable
              style={styles.navPrimaryBtn}
              onPress={() => {
                if (autoNextTimerRef.current) clearTimeout(autoNextTimerRef.current);
                setCelebrating(false);
                setCurrentQuestion((v) => Math.min(questions.length - 1, v + 1));
              }}
            >
              <Text style={styles.navPrimaryText}>Câu tiếp theo →</Text>
            </Pressable>
          ) : (
            <Pressable
              style={[styles.navPrimaryBtn, saving && styles.disabledBtn]}
              onPress={() => void submitLesson()}
              disabled={saving}
            >
              <Text style={styles.navPrimaryText}>
                {saving ? "Đang lưu..." : "Hoàn thành & Nộp bài 🎉"}
              </Text>
            </Pressable>
          )}
        </View>

        {/* ALWAYS-AVAILABLE SUBMIT BUTTON */}
        <Pressable
          style={[styles.earlySubmitBtn, saving && styles.disabledBtn]}
          onPress={() => void submitLesson()}
          disabled={saving}
        >
          <Text style={styles.earlySubmitText}>
            {saving
              ? "Đang lưu kết quả..."
              : `Nộp bài ngay (đã làm ${answeredCount}/${questions.length} câu)`}
          </Text>
        </Pressable>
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
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
    maxWidth: 780,
    width: "100%",
    alignSelf: "center",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  loadingText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
  },
  errorEmoji: {
    fontSize: 44,
  },
  errorTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  errorText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  backButton: {
    minHeight: TOUCH_TARGETS.comfortable,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
  header: {
    minHeight: TOUCH_TARGETS.comfortable,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  backIconButton: {
    width: TOUCH_TARGETS.minimum,
    height: TOUCH_TARGETS.minimum,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
  },
  backIcon: {
    fontSize: 30,
    lineHeight: 32,
    color: COLORS.text,
  },
  headerTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    flex: 1,
    textAlign: "center",
  },
  submitHeaderBtn: {
    minHeight: TOUCH_TARGETS.minimum,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  submitHeaderText: {
    ...TYPOGRAPHY.label,
    color: COLORS.onSecondary,
    fontWeight: "700",
  },
  pillsScroll: {
    flexGrow: 0,
    marginBottom: SPACING.md,
  },
  pillsRow: {
    gap: SPACING.xs,
    paddingVertical: SPACING.xxs,
  },
  qPill: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.control,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  qPillActive: {
    borderColor: COLORS.primaryDark,
    borderWidth: BORDERS.focus,
  },
  qPillCorrect: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  qPillWrong: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
  },
  qPillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: "700",
  },
  qPillTextCorrect: {
    color: COLORS.successText,
  },
  qPillTextWrong: {
    color: COLORS.dangerText,
  },
  progressSection: {
    marginBottom: SPACING.md,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.xs,
  },
  progressText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: "600",
  },
  progressScore: {
    ...TYPOGRAPHY.label,
    color: COLORS.warningText,
    fontWeight: "700",
  },
  progressBar: {
    height: 10,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.progressTrack,
    overflow: "hidden",
  },
  progressValue: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.pill,
  },
  questionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  questionTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.xs,
  },
  questionNumber: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textBrand,
    fontWeight: "700",
  },
  deductBadge: {
    ...TYPOGRAPHY.caption,
    color: COLORS.warningText,
    backgroundColor: COLORS.warningLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
    borderRadius: BORDER_RADIUS.pill,
    fontWeight: "700",
  },
  questionText: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  options: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    borderColor: COLORS.border,
    padding: SPACING.md,
    minHeight: TOUCH_TARGETS.large,
    gap: SPACING.md,
  },
  optionCorrect: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  optionWrong: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
    opacity: 0.78,
  },
  optionNumber: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  optionNumberText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: "700",
  },
  optionText: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    flex: 1,
  },
  correctText: {
    color: COLORS.successText,
    fontWeight: "700",
  },
  wrongText: {
    color: COLORS.dangerText,
    fontWeight: "700",
  },
  explanationBox: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.xs,
  },
  explanationCorrect: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  explanationWrong: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
  },
  explanationTitle: {
    ...TYPOGRAPHY.label,
  },
  explanationBody: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
  },
  deductNote: {
    ...TYPOGRAPHY.caption,
    color: COLORS.warningText,
    fontWeight: "600",
  },
  hintLockedNote: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  navRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  navSecondaryBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.control,
    borderColor: COLORS.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  navSecondaryText: {
    ...TYPOGRAPHY.button,
    color: COLORS.text,
  },
  navPrimaryBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
  },
  navPrimaryText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
  earlySubmitBtn: {
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.secondaryLight,
    borderWidth: BORDERS.control,
    borderColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
  },
  earlySubmitText: {
    ...TYPOGRAPHY.label,
    color: COLORS.secondaryText,
    fontWeight: "700",
  },
  disabledBtn: {
    opacity: 0.5,
  },
});
