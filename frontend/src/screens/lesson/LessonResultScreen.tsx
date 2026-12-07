import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AchievementUnlockedModal from "../../components/lesson/AchievementUnlockedModal";
import ScreenState from "../../components/ScreenState";
import {
  ACCENT_THEMES,
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
  TOUCH_TARGETS,
  TYPOGRAPHY,
} from "../../constants/theme";
import { getLessons } from "../../services/lessonService";
import {
  getMyProgress,
  type Achievement,
} from "../../services/progressService";
import {
  getLastLessonResult,
  type StoredLessonResult,
  type StoredReviewItem,
} from "../../utils/lessonResultStore";
import { getReviewStorageKey } from "./LessonLearningScreen";

export default function LessonResultScreen() {
  const { id, progressId } = useLocalSearchParams<{
    id: string;
    progressId?: string;
  }>();

  const [result, setResult] = useState<StoredLessonResult | null>(null);
  const [nextLessonId, setNextLessonId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [achievementModalVisible, setAchievementModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const playCelebration = useCallback(() => {
    scaleAnim.setValue(0.6);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start();

    if (Platform.OS !== "web") {
      try {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {
        // Ignore on unsupported devices
      }
    }
  }, [opacityAnim, scaleAnim]);

  const resolveNextLesson = useCallback(
    async (lessonId: string, grade?: string, subjectId?: string) => {
      if (!grade || !subjectId) return;
      try {
        const siblings = await getLessons({ grade, subjectId });
        const idx = siblings.findIndex((item) => item.id === lessonId);
        if (idx >= 0 && idx + 1 < siblings.length) {
          const next = siblings[idx + 1];
          if (next && (next.isUnlocked ?? next.unlocked)) {
            setNextLessonId(next.id);
          }
        }
      } catch {
        // Ignore non-blocking next-lesson lookup
      }
    },
    [],
  );

  const load = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }

    setError("");
    const cached = getLastLessonResult(id);

    if (cached && (!progressId || cached.progressId === progressId)) {
      setResult(cached);
      setLoading(false);
      playCelebration();
      if (cached.newAchievements.length > 0) {
        setAchievementModalVisible(true);
      }
      void resolveNextLesson(cached.lessonId, cached.grade, cached.subjectId);
      return;
    }

    // Fallback khi F5 trực tiếp trên URL kết quả
    setLoading(true);
    try {
      const [data, rawReview] = await Promise.all([
        getMyProgress(),
        AsyncStorage.getItem(getReviewStorageKey(id)),
      ]);

      const matches = data.filter(
        (item) =>
          item.lessonId === id &&
          item.completed &&
          (!progressId || item.id === progressId),
      );
      matches.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
      const matched = matches[0];

      if (!matched) {
        setResult(null);
      } else {
        let reviewItems: StoredReviewItem[] = [];
        if (rawReview) {
          const parsed = JSON.parse(rawReview);
          if (Array.isArray(parsed)) reviewItems = parsed;
        }
        const pct =
          matched.totalQuestions > 0
            ? Math.round((matched.correctAnswers / matched.totalQuestions) * 100)
            : 0;
        const stars =
          matched.stars ?? (pct >= 85 ? 3 : pct >= 50 ? 2 : 1);

        const fallbackResult: StoredLessonResult = {
          lessonId: id,
          progressId: matched.id,
          lessonTitle: matched.lesson?.title || "Bài học",
          subjectId: matched.lesson?.subjectId || "",
          grade: matched.lesson?.grade || "",
          correctAnswers: matched.correctAnswers,
          totalQuestions: matched.totalQuestions,
          xpEarned: matched.xpEarned,
          stars,
          percentage: pct,
          isFirstCompletion: true,
          newAchievements: [] as Achievement[],
          reviewItems,
        };
        setResult(fallbackResult);
        playCelebration();
        void resolveNextLesson(
          id,
          matched.lesson?.grade,
          matched.lesson?.subjectId,
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể tải kết quả.",
      );
    } finally {
      setLoading(false);
    }
  }, [id, progressId, playCelebration, resolveNextLesson]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useEffect(() => {
    return () => {
      setAchievementModalVisible(false);
    };
  }, []);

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

  const wrongOrSkipped = result.reviewItems.filter((item) => !item.isCorrect);
  const displayedItems = showAll ? result.reviewItems : wrongOrSkipped;

  const praiseMessage =
    result.stars === 3
      ? "Xuất sắc! Bé là siêu sao hôm nay!"
      : result.stars === 2
        ? "Làm tốt lắm! Cố thêm chút nữa để đạt 3 sao nhé!"
        : "Cố lên bé ơi! Thử làm lại để đạt nhiều sao hơn nhé!";

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.summaryCard,
            SHADOWS.md,
            { opacity: opacityAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <Text style={styles.heroEmoji}>
            {result.stars === 3 ? "🏆" : result.stars === 2 ? "🎉" : "🌟"}
          </Text>
          <Text style={styles.title}>Hoàn thành bài học!</Text>
          <Text style={styles.lessonName}>{result.lessonTitle}</Text>

          {/* 1–3 STARS */}
          <View style={styles.starsRow}>
            {[1, 2, 3].map((starNum) => (
              <Text
                key={starNum}
                style={[
                  styles.starIcon,
                  starNum <= result.stars ? styles.starEarned : styles.starEmpty,
                ]}
              >
                {starNum <= result.stars ? "⭐" : "☆"}
              </Text>
            ))}
          </View>

          <Text style={styles.praiseText}>{praiseMessage}</Text>

          <Text style={styles.percentText}>{result.percentage}%</Text>
          <Text style={styles.scoreSub}>
            Bé trả lời đúng {result.correctAnswers}/{result.totalQuestions} câu
          </Text>

          <View style={styles.xpPill}>
            <Text style={styles.xpText}>
              ✨ +{result.xpEarned} XP{" "}
              {result.isFirstCompletion ? "(Hoàn thành lần đầu)" : "(Ôn tập)"}
            </Text>
          </View>

          <View style={styles.actionRow}>
            <Pressable
              style={({ pressed }) => [styles.retryBtn, pressed && styles.pressed]}
              onPress={() =>
                router.replace({
                  pathname: "/lesson/learn/[id]",
                  params: { id: result.lessonId },
                })
              }
            >
              <Text style={styles.retryBtnText}>🔄 Làm lại</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              onPress={() => {
                if (nextLessonId) {
                  router.replace({
                    pathname: "/lesson/[id]",
                    params: { id: nextLessonId },
                  });
                } else {
                  router.replace("/(tabs)/lessons");
                }
              }}
            >
              <Text style={styles.primaryBtnText}>
                {nextLessonId ? "➡️ Bài tiếp theo" : "📚 Danh sách bài"}
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [styles.homeLinkBtn, pressed && styles.pressed]}
            onPress={() => router.replace("/(tabs)/home")}
          >
            <Text style={styles.homeLinkText}>🏠 Về trang chủ</Text>
          </Pressable>
        </Animated.View>

        {/* REVIEW WRONG ANSWERS & EXPLANATIONS */}
        {result.reviewItems.length > 0 ? (
          <View style={styles.reviewSection}>
            <View style={styles.reviewHeader}>
              <Text style={styles.reviewTitle}>
                {showAll
                  ? `Tất cả câu hỏi (${result.reviewItems.length})`
                  : `Các câu sai cần xem lại (${wrongOrSkipped.length})`}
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
                  🌟 Tuyệt vời! Bé đã trả lời đúng tất cả câu hỏi!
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
                      ? `Bé chọn: ${item.selectedAnswer} ${item.isCorrect ? "✅" : "❌"}`
                      : "Bé chọn: Chưa trả lời ⏭️"}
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

      <AchievementUnlockedModal
        visible={achievementModalVisible}
        achievements={result.newAchievements}
        onClose={() => setAchievementModalVisible(false)}
      />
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
  },
  heroEmoji: {
    fontSize: 54,
    marginBottom: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.heading,
    color: COLORS.textHeading,
  },
  lessonName: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginTop: SPACING.xxs,
    textAlign: "center",
  },
  starsRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  starIcon: {
    fontSize: 38,
  },
  starEarned: {
    color: COLORS.warningText,
  },
  starEmpty: {
    color: COLORS.borderStrong,
  },
  praiseText: {
    ...TYPOGRAPHY.label,
    color: ACCENT_THEMES.purple.text,
    marginTop: SPACING.xs,
    textAlign: "center",
  },
  percentText: {
    fontSize: 44,
    fontWeight: "800",
    color: COLORS.primaryDark,
    marginTop: SPACING.sm,
  },
  scoreSub: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    marginTop: SPACING.xxs,
  },
  xpPill: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.warningLight,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  xpText: {
    ...TYPOGRAPHY.label,
    color: COLORS.warningText,
    fontWeight: "800",
  },
  actionRow: {
    flexDirection: "row",
    gap: SPACING.md,
    marginTop: SPACING.xl,
    width: "100%",
  },
  retryBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.large,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.secondaryLight,
    borderWidth: BORDERS.control,
    borderColor: ACCENT_THEMES.purple.border,
    alignItems: "center",
    justifyContent: "center",
  },
  retryBtnText: {
    ...TYPOGRAPHY.button,
    color: COLORS.secondaryText,
  },
  primaryBtn: {
    flex: 1,
    minHeight: TOUCH_TARGETS.large,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
  homeLinkBtn: {
    marginTop: SPACING.md,
    minHeight: TOUCH_TARGETS.minimum,
    paddingHorizontal: SPACING.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  homeLinkText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.88,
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
    fontWeight: "700",
  },
  perfectCard: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
    borderWidth: BORDERS.thin,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  perfectText: {
    ...TYPOGRAPHY.body,
    color: COLORS.successText,
    fontWeight: "700",
    textAlign: "center",
  },
  reviewCard: {
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  reviewCorrect: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.borderSuccess,
  },
  reviewWrong: {
    backgroundColor: COLORS.dangerLight,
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
  },
  textErr: {
    color: COLORS.dangerText,
  },
  reviewExplain: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginTop: 2,
  },
});
