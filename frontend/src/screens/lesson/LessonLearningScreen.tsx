import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { COLORS, TOUCH_TARGETS } from "../../constants/theme";
import {
  getLessonById,
  type Lesson,
  type LessonQuestion,
} from "../../services/lessonService";

import { saveProgress } from "../../services/progressService";

export default function LessonLearningScreen() {
  const { id } = useLocalSearchParams<{
    id?: string;
  }>();

  const [lesson, setLesson] = useState<Lesson | null>(null);

  const [loading, setLoading] = useState(true);

  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const [score, setScore] = useState(0);

  const [saving, setSaving] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/lessons");
  };

  useEffect(() => {
    loadLesson();
  }, [id]);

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

  const questions: LessonQuestion[] = lesson.content?.questions ?? [];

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

  const handleSelectAnswer = (answer: string) => {
    if (selectedAnswer) return;

    setSelectedAnswer(answer);
  };

  const handleNext = async () => {
    if (!selectedAnswer || !lesson || saving) {
      return;
    }

    const isCorrect = selectedAnswer === question.answer;

    const newScore = score + (isCorrect ? 1 : 0);

    if (currentQuestion < questions.length - 1) {
      setScore(newScore);

      setCurrentQuestion((value) => value + 1);

      setSelectedAnswer(null);

      return;
    }

    // ==============================
    // CÂU CUỐI
    // ==============================

    const finalScore = newScore;

    const xpEarned = Math.round(
      (finalScore / questions.length) * lesson.rewardXP,
    );

    console.log("========== SAVE PROGRESS ==========");

    console.log({
      lessonId: lesson.id,
      score: finalScore,
      totalQuestions: questions.length,
      correctAnswers: finalScore,
      xpEarned,
      completed: true,
    });

    setSaving(true);
    try {
      const savedProgress = await saveProgress(
        lesson.id,
        finalScore,
        questions.length,
        finalScore,
        xpEarned,
        true,
      );

      console.log("SAVE PROGRESS SUCCESS:", savedProgress);

      router.replace({ pathname: "/lesson/result/[id]", params: { id: lesson.id, progressId: savedProgress.id } });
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
          <Pressable
            style={styles.backIconButton}
            onPress={handleBack}
          >
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Bài học</Text>

          <View style={styles.headerSpacer} />
        </View>

        {/* LESSON INFO */}

        <View style={styles.lessonCard}>
          <View style={styles.lessonIcon}>
            <Text style={styles.lessonEmoji}>📚</Text>
          </View>

          <View style={styles.lessonInfo}>
            <Text style={styles.lessonTitle}>{lesson.title}</Text>

            <Text style={styles.lessonDescription}>
              {lesson.content?.intro ||
                lesson.description ||
                "Cùng học thật vui nhé!"}
            </Text>
          </View>
        </View>

        {/* PROGRESS */}

        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressText}>
              Câu {currentQuestion + 1} / {questions.length}
            </Text>

            <Text style={styles.progressScore}>⭐ {score}</Text>
          </View>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressValue,
                {
                  width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                },
              ]}
            />
          </View>
        </View>

        {/* QUESTION */}

        <View style={styles.questionCard}>
          <Text style={styles.questionNumber}>CÂU HỎI</Text>

          <Text style={styles.questionText}>{question.question}</Text>
        </View>

        {/* OPTIONS */}

        <View style={styles.options}>
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === option;

            const isCorrect = selectedAnswer && option === question.answer;

            const isWrong = isSelected && option !== question.answer;

            return (
              <Pressable
                key={`${option}-${index}`}
                style={[
                  styles.option,
                  isSelected && styles.optionSelected,
                  isCorrect && styles.optionCorrect,
                  isWrong && styles.optionWrong,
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
                    isCorrect && styles.correctText,
                    isWrong && styles.wrongText,
                  ]}
                >
                  {option}
                </Text>

                {isCorrect && <Text>✅</Text>}

                {isWrong && <Text>❌</Text>}
              </Pressable>
            );
          })}
        </View>

        {/* NEXT */}

        <Pressable
          style={[
            styles.nextButton,
            !selectedAnswer && styles.nextButtonDisabled,
          ]}
          onPress={handleNext}
          disabled={!selectedAnswer || saving}
        >
          <Text style={styles.nextButtonText}>
            {saving ? "Đang lưu kết quả..." : currentQuestion === questions.length - 1
              ? "Hoàn thành 🎉"
              : "Câu tiếp theo →"}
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
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  backIconButton: {
    width: TOUCH_TARGETS.minimum,
    height: TOUCH_TARGETS.minimum,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  backIcon: {
    fontSize: 34,
    lineHeight: 36,
    color: COLORS.text,
    marginTop: -3,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
  },

  headerSpacer: {
    width: 44,
  },

  lessonCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  lessonIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  lessonEmoji: {
    fontSize: 32,
  },

  lessonInfo: {
    flex: 1,
  },

  lessonTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
  },

  lessonDescription: {
    marginTop: 5,
    fontSize: 13,
    color: COLORS.textLight,
    lineHeight: 19,
  },

  progressSection: {
    marginTop: 24,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  progressText: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },

  progressScore: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.warningText,
  },

  progressBar: {
    height: 9,
    backgroundColor: COLORS.progressTrack,
    borderRadius: 10,
    overflow: "hidden",
  },

  progressValue: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },

  questionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 22,
    marginTop: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  questionNumber: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.textBrand,
    letterSpacing: 1,
  },

  questionText: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.text,
    lineHeight: 29,
    marginTop: 8,
  },

  options: {
    marginTop: 18,
    gap: 12,
  },

  option: {
    minHeight: 58,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },

  optionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.surfaceSelected,
  },

  optionCorrect: {
    borderColor: COLORS.borderSuccess,
    backgroundColor: COLORS.successLight,
  },

  optionWrong: {
    borderColor: COLORS.borderDanger,
    backgroundColor: COLORS.dangerLight,
  },

  optionNumber: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.surfaceSelected,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  optionNumberText: {
    fontWeight: "800",
    color: COLORS.textBrand,
  },

  optionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text,
  },

  correctText: {
    color: COLORS.successText,
  },

  wrongText: {
    color: COLORS.dangerText,
  },

  nextButton: {
    minWidth: TOUCH_TARGETS.comfortable,
    height: 56,
    marginTop: 24,
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },

  nextButtonDisabled: {
    backgroundColor: COLORS.disabledBackground,
  },

  nextButtonText: {
    color: COLORS.onPrimary,
    fontSize: 16,
    fontWeight: "800",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },

  loadingText: {
    marginTop: 12,
    color: COLORS.textLight,
  },

  errorEmoji: {
    fontSize: 50,
    marginBottom: 12,
  },

  errorTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
  },

  errorText: {
    color: COLORS.textLight,
    marginTop: 8,
  },

  backButton: {
    minWidth: TOUCH_TARGETS.comfortable,
    minHeight: TOUCH_TARGETS.comfortable,
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
  },

  backButtonText: {
    color: COLORS.onPrimary,
    fontWeight: "700",
  },

  resultContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },

  resultCard: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  resultEmoji: {
    fontSize: 60,
  },

  resultTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.text,
    marginTop: 10,
  },

  resultSubtitle: {
    fontSize: 15,
    color: COLORS.textLight,
    marginTop: 5,
    textAlign: "center",
  },

  scoreCircle: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: COLORS.surfaceSelected,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
  },

  scoreNumber: {
    fontSize: 32,
    fontWeight: "900",
    color: COLORS.textBrand,
  },

  scoreText: {
    marginTop: 18,
    color: COLORS.textLight,
    fontSize: 15,
  },

  rewardBox: {
    marginTop: 18,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.warningLight,
    borderRadius: 14,
  },

  rewardText: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.warningText,
  },

  finishButton: {
    width: "100%",
    height: 54,
    marginTop: 25,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  finishButtonText: {
    color: COLORS.onPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
});
