import type { AccentColorKey } from './theme';

export type SubjectId =
  | 'math'
  | 'vietnamese'
  | 'english'
  | 'science'
  | 'history'
  | 'geography';

export type GradeName = 'Lớp 1' | 'Lớp 2' | 'Lớp 3' | 'Lớp 4' | 'Lớp 5';

export type SectionId =
  | 'new_lesson'
  | 'basic_review'
  | 'advanced_review'
  | 'summer_review';

export interface LearningSectionConfig {
  id: SectionId;
  title: string;
  badgeText: string;
  icon: string;
  colorKey: AccentColorKey;
  description: string;
}

export interface SubjectConfig {
  id: SubjectId;
  name: string;
  icon: string;
  colorKey: AccentColorKey;
  description: string;
}

export interface GradeConfig {
  id: string;
  grade: GradeName;
  numberLabel: string;
  icon: string;
  colorKey: AccentColorKey;
  subjectIds: SubjectId[];
}

export const SUBJECTS: Record<SubjectId, SubjectConfig> = {
  math: {
    id: 'math',
    name: 'Toán',
    icon: '🔢',
    colorKey: 'purple',
    description: 'Số học, phép tính và tư duy logic',
  },
  vietnamese: {
    id: 'vietnamese',
    name: 'Tiếng Việt',
    icon: '📖',
    colorKey: 'pink',
    description: 'Đọc hiểu, chính tả, luyện từ và câu',
  },
  english: {
    id: 'english',
    name: 'Tiếng Anh',
    icon: '🌍',
    colorKey: 'blue',
    description: 'Từ vựng, mẫu câu và giao tiếp cơ bản',
  },
  science: {
    id: 'science',
    name: 'Khoa học',
    icon: '🔬',
    colorKey: 'green',
    description: 'Khám phá tự nhiên, con người và môi trường',
  },
  history: {
    id: 'history',
    name: 'Lịch sử',
    icon: '🏯',
    colorKey: 'orange',
    description: 'Tìm hiểu các sự kiện và nhân vật lịch sử',
  },
  geography: {
    id: 'geography',
    name: 'Địa lý',
    icon: '🗺️',
    colorKey: 'red',
    description: 'Khám phá vùng đất, khí hậu và bản đồ',
  },
};

export const GRADES: GradeConfig[] = [
  {
    id: '1',
    grade: 'Lớp 1',
    numberLabel: '1',
    icon: '🌱',
    colorKey: 'blue',
    subjectIds: ['math', 'vietnamese', 'english'],
  },
  {
    id: '2',
    grade: 'Lớp 2',
    numberLabel: '2',
    icon: '🌿',
    colorKey: 'green',
    subjectIds: ['math', 'vietnamese', 'english'],
  },
  {
    id: '3',
    grade: 'Lớp 3',
    numberLabel: '3',
    icon: '🍀',
    colorKey: 'red',
    subjectIds: ['math', 'vietnamese', 'english', 'science'],
  },
  {
    id: '4',
    grade: 'Lớp 4',
    numberLabel: '4',
    icon: '🌸',
    colorKey: 'purple',
    subjectIds: ['math', 'vietnamese', 'english', 'science', 'history', 'geography'],
  },
  {
    id: '5',
    grade: 'Lớp 5',
    numberLabel: '5',
    icon: '⭐',
    colorKey: 'orange',
    subjectIds: ['math', 'vietnamese', 'english', 'science', 'history', 'geography'],
  },
];

export function getGradeConfig(grade?: string | null): GradeConfig {
  return GRADES.find((g) => g.grade === grade) || GRADES[0];
}

export function getSubjectsForGrade(grade?: string | null): SubjectConfig[] {
  const config = getGradeConfig(grade);
  return config.subjectIds.map((id) => SUBJECTS[id]);
}

export function getSubjectConfig(subjectId?: string | null): SubjectConfig | null {
  if (!subjectId) return null;
  const key = subjectId.trim().toLowerCase() as SubjectId;
  return SUBJECTS[key] || null;
}

export function getSubjectName(subjectId?: string | null): string {
  return getSubjectConfig(subjectId)?.name || subjectId || '';
}

export const LEARNING_SECTIONS: Record<SectionId, LearningSectionConfig> = {
  new_lesson: {
    id: 'new_lesson',
    title: 'Học bài mới',
    badgeText: 'MIỄN PHÍ',
    icon: '📐',
    colorKey: 'red',
    description: 'Luyện tập kiến thức trọng tâm theo từng chủ đề',
  },
  basic_review: {
    id: 'basic_review',
    title: 'Ôn tập cơ bản',
    badgeText: 'CƠ BẢN',
    icon: '🎯',
    colorKey: 'blue',
    description: '35 tuần theo chương trình sách giáo khoa',
  },
  advanced_review: {
    id: 'advanced_review',
    title: 'Ôn tập nâng cao',
    badgeText: 'NÂNG CAO',
    icon: '🚀',
    colorKey: 'purple',
    description: 'Bài tập chuyên sâu & phát triển tư duy',
  },
  summer_review: {
    id: 'summer_review',
    title: 'Ôn tập hè',
    badgeText: 'ÔN TẬP HÈ',
    icon: '☀️',
    colorKey: 'green',
    description: 'Ôn toàn bộ chương trình chuẩn bị lên lớp mới',
  },
};

export function getSectionConfig(sectionId?: string | null): LearningSectionConfig {
  const key = (sectionId || 'new_lesson').trim().toLowerCase() as SectionId;
  return LEARNING_SECTIONS[key] || LEARNING_SECTIONS.new_lesson;
}

export function getSectionsForSubject(
  subjectId: SubjectId,
  lessonCountBySection?: Record<string, number>,
): LearningSectionConfig[] {
  const newLessonDesc: Record<SubjectId, string> = {
    math: 'Luyện theo từng dạng toán',
    vietnamese: 'Nhận diện chữ, âm, từ vựng & đọc hiểu',
    english: 'Từ vựng, chữ cái và mẫu câu cơ bản',
    science: 'Khám phá kiến thức khoa học mới',
    history: 'Tìm hiểu các bài học lịch sử',
    geography: 'Khám phá kiến thức địa lý',
  };

  const newLessonIcon: Record<SubjectId, string> = {
    math: '📐',
    vietnamese: '🔤',
    english: '🔤',
    science: '🔬',
    history: '🏯',
    geography: '🗺️',
  };

  const base: LearningSectionConfig[] = [
    {
      ...LEARNING_SECTIONS.new_lesson,
      icon: newLessonIcon[subjectId],
      description: newLessonDesc[subjectId],
    },
    {
      ...LEARNING_SECTIONS.basic_review,
      description:
        subjectId === 'english'
          ? 'Ôn tập theo từng unit chương trình'
          : LEARNING_SECTIONS.basic_review.description,
    },
    LEARNING_SECTIONS.advanced_review,
  ];

  const hasSummerLessons = (lessonCountBySection?.summer_review || 0) > 0;
  if (subjectId === 'english' || hasSummerLessons) {
    base.push(LEARNING_SECTIONS.summer_review);
  }

  return base;
}
