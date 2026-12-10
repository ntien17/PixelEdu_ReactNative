import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import SectionCard from '../../components/curriculum/SectionCard';
import SubjectCard from '../../components/curriculum/SubjectCard';
import LessonCard from '../../components/home/LessonCard';
import ScreenState from '../../components/ScreenState';
import {
  getGradeConfig,
  getSectionConfig,
  getSectionsForSubject,
  getSubjectConfig,
  getSubjectsForGrade,
  GRADES,
  type GradeName,
  type LearningSectionConfig,
  type SectionId,
  type SubjectConfig,
  type SubjectId,
} from '../../constants/curriculum';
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
import { getLessons, type Lesson } from '../../services/lessonService';

function resolveLessonSection(lesson: Lesson): SectionId {
  const raw = (lesson.section || lesson.content?.section || 'new_lesson')
    .trim()
    .toLowerCase();
  if (
    raw === 'new_lesson' ||
    raw === 'basic_review' ||
    raw === 'advanced_review' ||
    raw === 'summer_review'
  ) {
    return raw;
  }
  return 'new_lesson';
}

export default function LessonsScreen() {
  const params = useLocalSearchParams<{
    grade?: string;
    subjectId?: string;
    section?: string;
  }>();
  const { width } = useWindowDimensions();

  const [selectedGrade, setSelectedGrade] = useState<GradeName>(
    getGradeConfig(params.grade).grade,
  );
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(
    params.subjectId ? (params.subjectId as SubjectId) : null,
  );
  const [selectedSection, setSelectedSection] = useState<SectionId | null>(
    params.section ? (params.section as SectionId) : null,
  );
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!params.grade) return;
    let active = true;
    const validGrade = getGradeConfig(params.grade).grade;
    Promise.resolve().then(() => {
      if (!active) return;
      setSelectedGrade(validGrade);
      setSelectedSubject(params.subjectId ? (params.subjectId as SubjectId) : null);
      setSelectedSection(params.section ? (params.section as SectionId) : null);
    });
    return () => {
      active = false;
    };
  }, [params.grade, params.subjectId, params.section]);

  const loadLessons = useCallback(async () => {
    try {
      setError('');
      const data = await getLessons();
      setLessons(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải bài học.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadLessons();
    }, [loadLessons]),
  );

  const handleRefresh = () => {
    setRefreshing(true);
    void loadLessons();
  };

  const gradeConfig = useMemo(() => getGradeConfig(selectedGrade), [selectedGrade]);
  const gradeAccent = ACCENT_THEMES[gradeConfig.colorKey];
  const subjectsForGrade = useMemo(() => getSubjectsForGrade(selectedGrade), [selectedGrade]);

  const lessonCountBySubject = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const lesson of lessons) {
      if (lesson.grade === selectedGrade) {
        const key = (lesson.subjectId || '').trim().toLowerCase();
        counts[key] = (counts[key] || 0) + 1;
      }
    }
    return counts;
  }, [lessons, selectedGrade]);

  const lessonCountBySection = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!selectedSubject) return counts;
    for (const lesson of lessons) {
      if (
        lesson.grade === selectedGrade &&
        (lesson.subjectId || '').trim().toLowerCase() === selectedSubject
      ) {
        const sec = resolveLessonSection(lesson);
        counts[sec] = (counts[sec] || 0) + 1;
      }
    }
    return counts;
  }, [lessons, selectedGrade, selectedSubject]);

  const sectionsForSubject = useMemo(() => {
    if (!selectedSubject) return [];
    return getSectionsForSubject(selectedSubject, lessonCountBySection);
  }, [selectedSubject, lessonCountBySection]);

  const filteredLessons = useMemo(() => {
    if (!selectedSubject || !selectedSection) return [];
    return lessons.filter(
      (lesson) =>
        lesson.grade === selectedGrade &&
        (lesson.subjectId || '').trim().toLowerCase() === selectedSubject &&
        resolveLessonSection(lesson) === selectedSection,
    );
  }, [lessons, selectedGrade, selectedSubject, selectedSection]);

  const activeSubjectConfig = useMemo(
    () => (selectedSubject ? getSubjectConfig(selectedSubject) : null),
    [selectedSubject],
  );

  const activeSectionConfig = useMemo(
    () => (selectedSection ? getSectionConfig(selectedSection) : null),
    [selectedSection],
  );

  const handleSelectGrade = (grade: GradeName) => {
    setSelectedGrade(grade);
    setSelectedSubject(null);
    setSelectedSection(null);
  };

  const handleSelectSubject = (subject: SubjectConfig) => {
    setSelectedSubject(subject.id);
    setSelectedSection(null);
  };

  const handleSelectSection = (section: LearningSectionConfig) => {
    setSelectedSection(section.id);
  };

  const handleBack = () => {
    if (selectedSection) {
      setSelectedSection(null);
      return;
    }
    if (selectedSubject) {
      setSelectedSubject(null);
      return;
    }
    router.replace('/(tabs)/home');
  };

  if (loading) {
    return <ScreenState title="Đang tải bài học..." loading />;
  }

  if (error) {
    return <ScreenState title={error} onAction={() => void loadLessons()} />;
  }

  const subjectCardWidth = width >= 900 ? '31.5%' : '48%';
  const sectionCardWidth = width >= 900 ? '31.5%' : width >= 600 ? '48%' : '100%';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.innerContainer}>
        {/* TOP HEADER */}
        <View style={styles.topHeader}>
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel={
              selectedSection
                ? 'Quay lại chọn mục học tập'
                : selectedSubject
                  ? 'Quay lại chọn môn học'
                  : 'Quay lại trang chủ'
            }
            style={({ pressed }) => [styles.backButton, SHADOWS.sm, pressed && styles.pressed]}
          >
            <Text style={styles.backButtonText}>←</Text>
          </Pressable>

          <View style={styles.headerTextWrap}>
            <View
              style={[
                styles.gradePill,
                { backgroundColor: gradeAccent.badgeBg, borderColor: gradeAccent.border },
              ]}
            >
              <Text style={[styles.gradePillText, { color: gradeAccent.text }]}>
                {gradeConfig.icon} {gradeConfig.grade}
                {activeSubjectConfig ? ` • ${activeSubjectConfig.name}` : ''}
              </Text>
            </View>

            {activeSectionConfig && activeSubjectConfig ? (
              <Text style={styles.headerTitle}>
                {activeSectionConfig.icon} {activeSectionConfig.title}
              </Text>
            ) : activeSubjectConfig ? (
              <Text style={styles.headerTitle}>
                {activeSubjectConfig.icon} {activeSubjectConfig.name}
              </Text>
            ) : (
              <Text style={styles.headerTitle}>Chọn môn học</Text>
            )}

            <Text style={styles.headerSubtitle}>
              {activeSectionConfig
                ? `${filteredLessons.length} bài học • ${selectedGrade}`
                : activeSubjectConfig
                  ? 'Chọn phần con muốn học'
                  : 'Bấm vào một môn để bắt đầu học nhé!'}
            </Text>
          </View>
        </View>

        {/* GRADE SWITCHER */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.gradeTabsContainer}
          style={styles.gradeTabsScroll}
        >
          {GRADES.map((g) => {
            const isActive = g.grade === selectedGrade;
            const accent = ACCENT_THEMES[g.colorKey];
            return (
              <Pressable
                key={g.id}
                onPress={() => handleSelectGrade(g.grade)}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                style={[
                  styles.gradeTab,
                  {
                    backgroundColor: isActive ? accent.solid : COLORS.surface,
                    borderColor: isActive ? accent.solid : COLORS.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.gradeTabText,
                    { color: isActive ? accent.onSolid : COLORS.textSecondary },
                  ]}
                >
                  {g.icon} {g.grade}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* LEVEL 1: SUBJECT SELECTION */}
        {!selectedSubject ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={COLORS.primary}
              />
            }
          >
            <View style={styles.cardGrid}>
              {subjectsForGrade.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  grade={selectedGrade}
                  lessonCount={lessonCountBySubject[subject.id] || 0}
                  onPress={handleSelectSubject}
                  style={{ width: subjectCardWidth }}
                />
              ))}
            </View>
          </ScrollView>
        ) : !selectedSection ? (
          /* LEVEL 2: LEARNING SECTION SELECTION ("Chọn phần con muốn học") */
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                tintColor={COLORS.primary}
              />
            }
          >
            <View style={styles.cardGrid}>
              {sectionsForSubject.map((section) => (
                <SectionCard
                  key={section.id}
                  section={section}
                  lessonCount={lessonCountBySection[section.id] || 0}
                  onPress={handleSelectSection}
                  style={{ width: sectionCardWidth }}
                />
              ))}
            </View>
          </ScrollView>
        ) : (
          /* LEVEL 3: LESSONS LIST FOR SELECTED (GRADE, SUBJECT, SECTION) */
          <FlatList
            style={{ flex: 1 }}
            data={filteredLessons}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.lessonListContent}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            ListHeaderComponent={
              selectedSection === 'advanced_review' &&
              filteredLessons.length > 0 &&
              filteredLessons.every((l) => !(l.isUnlocked ?? l.unlocked)) ? (
                <View style={styles.lockBanner}>
                  <Text style={styles.lockBannerText}>
                    🔒 {filteredLessons[0].lockReason || 'Hoàn thành mục cơ bản để mở khóa Ôn tập nâng cao.'}
                  </Text>
                </View>
              ) : filteredLessons.some((l) => !(l.isUnlocked ?? l.unlocked)) ? (
                <View style={styles.hintBanner}>
                  <Text style={styles.hintBannerText}>
                    💡 Mẹo: Đạt từ 60% điểm trở lên ở bài trước để tự động mở khóa bài tiếp theo!
                  </Text>
                </View>
              ) : undefined
            }
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyIcon}>{activeSectionConfig?.icon || '📚'}</Text>
                <Text style={styles.emptyTitle}>
                  Chưa có bài học trong mục {activeSectionConfig?.title}
                </Text>
                <Text style={styles.emptySubtitle}>
                  Admin có thể thêm bài học & bài tập cho mục này ({selectedGrade} •{' '}
                  {activeSubjectConfig?.name}).
                </Text>
                <Pressable
                  onPress={() => setSelectedSection(null)}
                  style={styles.emptyButton}
                >
                  <Text style={styles.emptyButtonText}>← Chọn phần khác</Text>
                </Pressable>
              </View>
            }
            renderItem={({ item }) => (
              <LessonCard
                lesson={item}
                onPress={(lesson) =>
                  router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } })
                }
              />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  innerContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 1080,
    alignSelf: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: SPACING.md,
  },
  backButton: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: ACCENT_THEMES.blue.solid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    ...TYPOGRAPHY.title,
    color: ACCENT_THEMES.blue.onSolid,
  },
  pressed: {
    opacity: 0.88,
  },
  headerTextWrap: {
    flex: 1,
  },
  gradePill: {
    alignSelf: 'flex-start',
    borderWidth: BORDERS.thin,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
    marginBottom: SPACING.xs,
  },
  gradePillText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  headerTitle: {
    ...TYPOGRAPHY.heading,
    color: COLORS.textHeading,
  },
  headerSubtitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
  },
  gradeTabsScroll: {
    flexGrow: 0,
    flexShrink: 0,
    minHeight: TOUCH_TARGETS.minimum + SPACING.xs * 2,
    marginBottom: SPACING.sm,
  },
  gradeTabsContainer: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
    gap: SPACING.sm,
  },
  gradeTab: {
    minHeight: TOUCH_TARGETS.minimum,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: BORDERS.control,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradeTabText: {
    ...TYPOGRAPHY.label,
    fontWeight: '700',
  },
  scrollBody: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  lessonListContent: {
    padding: SPACING.lg,
    flexGrow: 1,
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.xxl,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: SPACING.sm,
  },
  emptyTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  emptyButton: {
    minHeight: TOUCH_TARGETS.comfortable,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyButtonText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
  lockBanner: {
    backgroundColor: COLORS.warningLight,
    borderColor: ACCENT_THEMES.orange.border,
    borderWidth: BORDERS.thin,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  lockBannerText: {
    ...TYPOGRAPHY.label,
    color: COLORS.warningText,
  },
  hintBanner: {
    backgroundColor: COLORS.infoLight,
    borderColor: ACCENT_THEMES.blue.border,
    borderWidth: BORDERS.thin,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  hintBannerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.infoText,
    fontWeight: '600',
  },
});
