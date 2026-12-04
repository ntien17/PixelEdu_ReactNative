import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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
import { saveProgress } from "../../services/progressService";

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

export default function LessonLearningScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answersMap, setAnswersMap] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);

  const handleBack = () => {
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
  }, [id]);

  const questions: LessonQuestion[] = lesson?.content?.questions ?? [];

  const { answeredCount, correctCount } = useMemo(() => {
    let answered = 0;
    let correct = 0;
    questions.forEach((q, idx) => {
      const chosen = answersMap[idx];
      if (chosen !== undefined) {
        answered += 1;
        if (chosen === q.answer) {
          correct += 1;
        }
      }
    });
    return { answeredCount: answered, correctCount: correct };
  }, [answersMap, questions]);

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
  const selectedAnswer = answersMap[currentQuestion] ?? null;
  const isCurrentCorrect = selectedAnswer !== null && selectedAnswer === question.answer;

  const handleSelectAnswer = (answer: string) => {
    if (selectedAnswer !== null) return;
    setAnswersMap((prev) => ({
      ...prev,
      [currentQuestion]: answer,
    }));
  };

  const handleSubmit = async () => {
    if (!lesson || saving) return;

    const finalScore = correctCount;
    const xpEarned = Math.round(
      (finalScore / questions.length) * lesson.rewardXP,
    );

    const reviewItems: LessonReviewItem[] = questions.map((q, idx) => {
      const chosen = answersMap[idx] ?? null;
      return {
        id: q.id ?? idx + 1,
        index: idx + 1,
        question: q.question,
        selectedAnswer: chosen,
        correctAnswer: q.answer,
        isCorrect: chosen === q.answer,
        explanation:
          q.explanation || `Đáp án chính xác là "${q.answer}".`,
      };
    });

    setSaving(true);
    try {
      await AsyncStorage.setItem(
        getReviewStorageKey(lesson.id),
        JSON.stringify(reviewItems),
      );

      const savedProgress = await saveProgress(
        lesson.id,
        finalScore,
        questions.length,
        finalScore,
        xpEarned,
        true,
      );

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
            onPress={() => void handleSubmit()}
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
            const chosen = answersMap[idx];
            const isActive = idx === currentQuestion;
            const answered = chosen !== undefined;
            const ok = answered && chosen === q.answer;

            return (
              <Pressable
                key={q.id ?? idx}
                onPress={() => setCurrentQuestion(idx)}
                style={[
                  styles.qPill,
                  answered && (ok ? styles.qPillCorrect : styles.qPillWrong),
                  isActive && styles.qPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.qPillText,
                    answered && (ok ? styles.qPillTextCorrect : styles.qPillTextWrong),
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
              Câu {currentQuestion + 1} / {questions.length} • Đã trả lời {answeredCount}/{questions.length}
            </Text>
            <Text style={styles.progressScore}>⭐ {correctCount} đúng</Text>
          </View>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressValue,
                { width: `${((currentQuestion + 1) / questions.length) * 100}%` },
              ]}
            />
          </View>
        </View>

        {/* QUESTION */}
        <View style={[styles.questionCard, SHADOWS.sm]}>
          <Text style={styles.questionNumber}>CÂU HỎI {currentQuestion + 1}</Text>
          <Text style={styles.questionText}>{question.question}</Text>
        </View>

        {/* OPTIONS */}
        <View style={styles.options}>
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === option;
            const isCorrectOption =
              selectedAnswer !== null && option === question.answer;
            const isWrongOption = isSelected && option !== question.answer;

            return (
              <Pressable
                key={`${option}-${index}`}
                style={[
                  styles.option,
                  isSelected && styles.optionSelected,
                  isCorrectOption && styles.optionCorrect,
                  isWrongOption && styles.optionWrong,
                ]}
                onPress={() => handleSelectAnswer(option)}
                disabled={selectedAnswer !== null}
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
            );
          })}
        </View>

        {/* INSTANT FEEDBACK & EXPLANATION */}
        {selectedAnswer !== null ? (
          <View
            style={[
              styles.explanationBox,
              isCurrentCorrect ? styles.explanationCorrect : styles.explanationWrong,
            ]}
          >
            <Text
              style={[
                styles.explanationTitle,
                isCurrentCorrect ? styles.correctText : styles.wrongText,
              ]}
            >
              {isCurrentCorrect
                ? "🎉 Chính xác!"
                : `❌ Chưa đúng — Đáp án đúng là: ${question.answer}`}
            </Text>
            <Text style={styles.explanationBody}>
              💡 Giải thích:{" "}
              {question.explanation ||
                `Đáp án chính xác cho câu hỏi này là "${question.answer}".`}
            </Text>
          </View>
        ) : null}

        {/* NAVIGATION & EARLY SUBMIT */}
        <View style={styles.navRow}>
          <Pressable
            style={[
              styles.navSecondaryBtn,
              currentQuestion === 0 && styles.disabledBtn,
            ]}
            onPress={() => setCurrentQuestion((v) => Math.max(0, v - 1))}
            disabled={currentQuestion === 0}
          >
            <Text style={styles.navSecondaryText}>← Câu trước</Text>
          </Pressable>

          {currentQuestion < questions.length - 1 ? (
            <Pressable
              style={styles.navPrimaryBtn}
              onPress={() =>
                setCurrentQuestion((v) => Math.min(questions.length - 1, v + 1))
              }
            >
              <Text style={styles.navPrimaryText}>Câu tiếp theo →</Text>
            </Pressable>
          ) : (
            <Pressable
              style={[styles.navPrimaryBtn, saving && styles.disabledBtn]}
              onPress={() => void handleSubmit()}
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
          onPress={() => void handleSubmit()}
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
  questionNumber: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textBrand,
    fontWeight: "700",
    marginBottom: SPACING.xs,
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
  optionSelected: {
    borderColor: COLORS.borderFocus,
  },
  optionCorrect: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  optionWrong: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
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
