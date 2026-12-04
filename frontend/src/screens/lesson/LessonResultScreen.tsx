import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ScreenState from "../../components/ScreenState";
import {
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
  TOUCH_TARGETS,
  TYPOGRAPHY,
} from "../../constants/theme";
import { getMyProgress, type UserProgress } from "../../services/progressService";
import {
  getReviewStorageKey,
  type LessonReviewItem,
} from "./LessonLearningScreen";

export default function LessonResultScreen() {
  const { id, progressId } = useLocalSearchParams<{
    id: string;
    progressId?: string;
  }>();
  const [result, setResult] = useState<UserProgress | null>(null);
  const [reviewItems, setReviewItems] = useState<LessonReviewItem[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const [data, rawReview] = await Promise.all([
        getMyProgress(),
        id ? AsyncStorage.getItem(getReviewStorageKey(id)) : Promise.resolve(null),
      ]);

      const matches = data.filter(
        (item) =>
          item.lessonId === id &&
          item.completed &&
          (!progressId || item.id === progressId),
      );
      matches.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
      setResult(matches[0] || null);

      if (rawReview) {
        const parsed = JSON.parse(rawReview);
        if (Array.isArray(parsed)) {
          setReviewItems(parsed);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể tải kết quả.",
      );
    } finally {
      setLoading(false);
    }
  }, [id, progressId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (loading) {
    return <ScreenState title="Đang tải kết quả..." loading />;
  }

  if (error) {
    return <ScreenState title={error} onAction={() => void load()} />;
  }

  if (!result) {
    return (
      <ScreenState
        title="Chưa có kết quả đã lưu cho bài học này"
        actionLabel="Về bài học"
        onAction={() => router.replace("/(tabs)/lessons")}
      />
    );
  }

  const percentage =
    result.totalQuestions > 0
      ? Math.round((result.correctAnswers / result.totalQuestions) * 100)
      : 0;

  const wrongOrSkipped = reviewItems.filter((item) => !item.isCorrect);
  const displayedItems = showAll ? reviewItems : wrongOrSkipped;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.summaryCard, SHADOWS.md]}>
          <Text style={styles.heroEmoji}>{percentage >= 70 ? "🎉" : "💪"}</Text>
          <Text style={styles.title}>Hoàn thành bài học!</Text>
          <Text style={styles.lessonName}>{result.lesson?.title}</Text>

          <Text style={styles.percentText}>{percentage}%</Text>
          <Text style={styles.scoreSub}>
            Bạn trả lời đúng {result.correctAnswers}/{result.totalQuestions} câu
          </Text>

          <View style={styles.xpPill}>
            <Text style={styles.xpText}>⭐ +{result.xpEarned} XP</Text>
          </View>

          <View style={styles.actionRow}>
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => router.replace("/(tabs)/lessons")}
            >
              <Text style={styles.secondaryBtnText}>Về bài học</Text>
            </Pressable>
            <Pressable
              style={styles.primaryBtn}
              onPress={() => router.replace("/(tabs)/home")}
            >
              <Text style={styles.primaryBtnText}>Về trang chủ</Text>
            </Pressable>
          </View>
        </View>

        {/* REVIEW WRONG ANSWERS & EXPLANATIONS */}
        {reviewItems.length > 0 ? (
          <View style={styles.reviewSection}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewTitle}>
                {showAll
                  ? `Tất cả câu hỏi (${reviewItems.length})`
                  : `Câu cần xem lại (${wrongOrSkipped.length})`}
              </Text>
              <Pressable onPress={() => setShowAll((v) => !v)}>
                <Text style={styles.toggleText}>
                  {showAll ? "Chỉ xem câu sai" : "Xem tất cả"}
                </Text>
              </Pressable>
            </View>

            {displayedItems.length === 0 ? (
              <View style={styles.perfectCard}>
                <Text style={styles.perfectText}>
                  🌟 Tuyệt vời! Bạn đã trả lời đúng tất cả câu hỏi!
                </Text>
              </View>
            ) : (
              displayedItems.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.reviewCard,
                    item.isCorrect ? styles.reviewCorrect : styles.reviewWrong,
                  ]}
                >
                  <Text style={styles.reviewQuestion}>
                    Câu {item.index}: {item.question}
                  </Text>

                  <Text
                    style={[
                      styles.reviewAnswer,
                      item.isCorrect ? styles.textOk : styles.textErr,
                    ]}
                  >
                    {item.selectedAnswer
                      ? `Bạn chọn: ${item.selectedAnswer} ${item.isCorrect ? "✅" : "❌"}`
                      : "Bạn chọn: Chưa trả lời ⏭️"}
                  </Text>

                  {!item.isCorrect ? (
                    <Text style={[styles.reviewAnswer, styles.textOk]}>
                      Đáp án đúng: {item.correctAnswer} ✅
                    </Text>
                  ) : null}

                  <Text style={styles.reviewExplain}>
                    💡 Giải thích: {item.explanation}
                  </Text>
                </View>
              ))
            )}
          </View>
        ) : null}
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
    gap: SPACING.lg,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: "center",
    gap: SPACING.xs,
  },
  heroEmoji: {
    fontSize: 48,
  },
  title: {
    ...TYPOGRAPHY.heading,
    color: COLORS.textHeading,
  },
  lessonName: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
  percentText: {
    ...TYPOGRAPHY.display,
    color: COLORS.textBrand,
    marginTop: SPACING.sm,
  },
  scoreSub: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
  },
  xpPill: {
    backgroundColor: COLORS.warningLight,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
    marginVertical: SPACING.sm,
  },
  xpText: {
    ...TYPOGRAPHY.title,
    color: COLORS.warningText,
  },
  actionRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    width: "100%",
    marginTop: SPACING.sm,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.control,
    borderColor: COLORS.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    ...TYPOGRAPHY.button,
    color: COLORS.text,
  },
  primaryBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
  reviewSection: {
    gap: SPACING.sm,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  reviewTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  toggleText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textBrand,
  },
  perfectCard: {
    backgroundColor: COLORS.successLight,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.borderSuccess,
    padding: SPACING.lg,
    alignItems: "center",
  },
  perfectText: {
    ...TYPOGRAPHY.label,
    color: COLORS.successText,
    fontWeight: "700",
  },
  reviewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.control,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  reviewCorrect: {
    borderColor: COLORS.borderSuccess,
  },
  reviewWrong: {
    borderColor: COLORS.borderDanger,
  },
  reviewQuestion: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: "700",
  },
  reviewAnswer: {
    ...TYPOGRAPHY.label,
  },
  textOk: {
    color: COLORS.successText,
    fontWeight: "700",
  },
  textErr: {
    color: COLORS.dangerText,
    fontWeight: "700",
  },
  reviewExplain: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.xxs,
  },
});
